import { createRequire } from "node:module";
import { mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { randomBytes, randomUUID, scryptSync, timingSafeEqual, createHash } from "node:crypto";

type Value = string | number | null | Uint8Array;
type Row = Record<string, Value>;
type Database = { exec(sql: string): void; prepare(sql: string): {
  run(...values: Value[]): { changes: number | bigint }; get(...values: Value[]): Row | undefined; all(...values: Value[]): Row[];
} };
let database: Database;
export function db() {
  if (database) return database;
  if (process.env.NODE_ENV === "production" && !process.env.TTT_DATABASE_PATH) throw new Error("Persistent database volume not configured.");
  const path = process.env.TTT_DATABASE_PATH || join(process.cwd(), ".data", "tap-to-trust.sqlite");
  mkdirSync(dirname(path), { recursive: true });
  const { DatabaseSync } = createRequire(join(process.cwd(), "package.json"))("node:sqlite") as { DatabaseSync: new(path: string) => Database };
  database = new DatabaseSync(path);
  database.exec(`PRAGMA journal_mode=WAL; PRAGMA busy_timeout=5000;
    CREATE TABLE IF NOT EXISTS users(id TEXT PRIMARY KEY, email TEXT UNIQUE NOT NULL, salt TEXT NOT NULL, password TEXT NOT NULL, created TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY, user_id TEXT NOT NULL, expires INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS profiles(user_id TEXT PRIMARY KEY, name TEXT NOT NULL, address TEXT NOT NULL, postcode TEXT NOT NULL, city TEXT NOT NULL, housing TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS attempts(key TEXT PRIMARY KEY, count INTEGER NOT NULL, until INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS tests(id TEXT PRIMARY KEY, user_id TEXT NOT NULL, kind TEXT NOT NULL, created TEXT NOT NULL, payload TEXT NOT NULL);
    CREATE INDEX IF NOT EXISTS tests_owner ON tests(user_id,created);
    CREATE TABLE IF NOT EXISTS photos(test_id TEXT NOT NULL, user_id TEXT NOT NULL, stage TEXT NOT NULL, mime TEXT NOT NULL, image BLOB NOT NULL, PRIMARY KEY(test_id,stage));`);
  return database;
}
const digest = (value: string) => createHash("sha256").update(value).digest("hex");
export function authenticate(email: string, password: string, register: boolean) {
  const database = db();
  const key = digest(email);
  const now = Date.now();
  const attempt = database.prepare("SELECT * FROM attempts WHERE key=?").get(key);
  if (attempt && Number(attempt.until) > now && Number(attempt.count) >= 8) throw new Error("Too many attempts. Try again in 15 minutes.");
  database.prepare("INSERT INTO attempts VALUES(?,1,?) ON CONFLICT(key) DO UPDATE SET count=CASE WHEN until<? THEN 1 ELSE count+1 END, until=CASE WHEN until<? THEN excluded.until ELSE until END").run(key, now + 900000, now, now);
  if (register) {
    if (database.prepare("SELECT id FROM users WHERE email=?").get(email)) throw new Error("Account creation failed. Try signing in instead.");
    const salt = randomBytes(32).toString("hex");
    database.prepare("INSERT INTO users VALUES(?,?,?,?,?)").run(randomUUID(), email, salt, scryptSync(password, salt, 64).toString("hex"), new Date().toISOString());
  }
  const user = database.prepare("SELECT * FROM users WHERE email=?").get(email);
  const candidate = scryptSync(password, String(user?.salt ?? "missing-account-salt"), 64);
  if (!user || !timingSafeEqual(candidate, Buffer.from(String(user.password), "hex"))) throw new Error("Sign-in failed. Check your email and password.");
  database.prepare("DELETE FROM attempts WHERE key=?").run(key);
  const token = randomBytes(32).toString("base64url");
  database.prepare("DELETE FROM sessions WHERE expires<?").run(now);
  database.prepare("INSERT INTO sessions VALUES(?,?,?)").run(digest(token), user.id, now + 7 * 86400000);
  return token;
}
export function sessionUser(token: string) {
  const row = db().prepare("SELECT users.id,users.email,users.created FROM users JOIN sessions ON users.id=sessions.user_id WHERE sessions.token=? AND sessions.expires>?").get(digest(token), Date.now());
  return row ? { id: String(row.id), email: String(row.email), email_confirmed_at: String(row.created) } : null;
}
export function revokeSession(token: string) { db().prepare("DELETE FROM sessions WHERE token=?").run(digest(token)); }
export type Profile = { name: string; address: string; postcode: string; city: string; housing: string };
export function profileFor(id: string): Profile | null {
  const row = db().prepare("SELECT name,address,postcode,city,housing FROM profiles WHERE user_id=?").get(id);
  return row ? Object.fromEntries(Object.entries(row).map(([k,v]) => [k,String(v)])) as Profile : null;
}
export function saveProfile(id: string, profile: Profile) {
  db().prepare("INSERT INTO profiles VALUES(?,?,?,?,?,?) ON CONFLICT(user_id) DO UPDATE SET name=excluded.name,address=excluded.address,postcode=excluded.postcode,city=excluded.city,housing=excluded.housing").run(id, profile.name, profile.address, profile.postcode, profile.city, profile.housing);
}
export type SavedTest = { id: string; kind: string; created: string; data: Record<string, unknown> };
export function testsFor(id: string): SavedTest[] {
  return db().prepare("SELECT id,kind,created,payload FROM tests WHERE user_id=? ORDER BY created DESC").all(id).map(row => ({ id: String(row.id), kind: String(row.kind), created: String(row.created), data: JSON.parse(String(row.payload)) }));
}
export function saveTest(user: string, kind: string, data: Record<string, unknown>, photos: {stage:string; mime:string; image:Uint8Array}[] = []) {
  const database = db();
  const id = randomUUID();
  database.exec("BEGIN IMMEDIATE");
  try {
    database.prepare("INSERT INTO tests VALUES(?,?,?,?,?)").run(id,user,kind,new Date().toISOString(),JSON.stringify(data));
    for (const photo of photos) database.prepare("INSERT INTO photos VALUES(?,?,?,?,?)").run(id,user,photo.stage,photo.mime,photo.image);
    database.exec("COMMIT");
  } catch (error) { database.exec("ROLLBACK"); throw error; }
  return id;
}
export function deleteTest(user: string, id: string) {
  const database = db();
  database.exec("BEGIN IMMEDIATE");
  try { database.prepare("DELETE FROM photos WHERE user_id=? AND test_id=?").run(user,id); database.prepare("DELETE FROM tests WHERE user_id=? AND id=?").run(user,id); database.exec("COMMIT"); }
  catch(error) { database.exec("ROLLBACK"); throw error; }
}
