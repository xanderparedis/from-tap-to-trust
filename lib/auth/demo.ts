// Prototype only: browser records never authorize access to server data or uploads.
import { accountInput } from "./validation";

const ACCOUNTS = "tap-to-trust.demo-accounts.v2";
const SESSION = "tap-to-trust.demo-session.v2";
type DemoAccount = { email: string; salt: string; digest: string };
// Public browser-only access; never used to authorize server data.
const initialAccount: DemoAccount = {"email":"xander","salt":"2623eae90b4f50a74953511a75d6d516","digest":"0b29e48f11dbf75ef6232eb3203009dac64e794084923ec2160d940cb89d963d"};

export function initialiseDemoAccounts() {
  if (localStorage.getItem(ACCOUNTS) === null) localStorage.setItem(ACCOUNTS, JSON.stringify([initialAccount]));
  localStorage.removeItem("tap-to-trust.demo-accounts.v1");
  sessionStorage.removeItem("tap-to-trust.demo-session.v1");
}

function readAccounts(): DemoAccount[] {
  const records: unknown = JSON.parse(localStorage.getItem(ACCOUNTS) || JSON.stringify([initialAccount]));
  if (!Array.isArray(records) || records.some((record) => !record || typeof record.email !== "string" ||
    typeof record.salt !== "string" || !/^[a-f0-9]{32}$/.test(record.salt) ||
    typeof record.digest !== "string" || !/^[a-f0-9]{64}$/.test(record.digest))) {
    throw new Error("Your local accounts could not be read. Check your browser storage.");
  }
  return records;
}

function hex(bytes: Uint8Array) {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

async function digest(password: string, salt: string) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({
    name: "PBKDF2", hash: "SHA-256", iterations: 310_000,
    salt: Uint8Array.from(salt.match(/.{2}/g)!, (byte) => parseInt(byte, 16)),
  }, key, 256);
  return hex(new Uint8Array(bits));
}

export function demoSession() {
  const email = sessionStorage.getItem(SESSION);
  return email && readAccounts().some((account) => account.email === email) ? email : null;
}

export async function demoAuthenticate(form: FormData, register: boolean) {
  initialiseDemoAccounts();
  const input = accountInput(form, register);
  if ("error" in input) throw new Error(input.error);
  const accounts = readAccounts();
  const existing = accounts.find((account) => account.email === input.email);
  if (register) {
    if (existing) throw new Error("An account for this email address already exists here. Choose Sign in.");
    const salt = hex(crypto.getRandomValues(new Uint8Array(16)));
    const account = { email: input.email, salt, digest: await digest(input.password, salt) };
    const latest = readAccounts();
    if (latest.some((item) => item.email === input.email)) throw new Error("This account already exists. Choose Sign in.");
    localStorage.setItem(ACCOUNTS, JSON.stringify([...latest, account]));
  } else if (!existing || await digest(input.password, existing.salt) !== existing.digest) {
    throw new Error("The email address or password is incorrect.");
  }
  sessionStorage.setItem(SESSION, input.email);
  return input.email;
}

export function demoSignOut() {
  sessionStorage.removeItem(SESSION);
}
