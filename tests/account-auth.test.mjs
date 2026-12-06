import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { webcrypto } from "node:crypto";
import vm from "node:vm";
import ts from "typescript";

function load(file, mocks = {}, globals = {}) {
  const exports = {};
  const context = vm.createContext({ exports, URL, TextEncoder, crypto: webcrypto, ...globals, require(name) {
    if (name in mocks) return mocks[name];
    throw new Error(`Unexpected import ${name}`);
  } });
  const source = readFileSync(new URL(file, import.meta.url), "utf8");
  vm.runInContext(ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText, context);
  return exports;
}

const validation = load("../lib/auth/validation.ts");
function actions(auth = null) {
  return load("../app/account/actions.ts", {
    "next/navigation": { redirect(url) { throw new Error(`REDIRECT:${url}`); } },
    "../../lib/auth/server": { createAuthClient: async () => auth ? { auth } : null },
    "../../lib/auth/config": { siteUrl: () => "https://example.test" },
    "../../lib/auth/validation": validation,
  });
}

function storage() {
  const data = new Map();
  return { getItem: (key) => data.get(key) ?? null, setItem: (key, value) => data.set(key, value), removeItem: (key) => data.delete(key) };
}

function demo() {
  const localStorage = storage();
  const sessionStorage = storage();
  const api = load("../lib/auth/demo.ts", { "./validation": validation }, { localStorage, sessionStorage });
  return { api, localStorage, sessionStorage };
}

function form(values = {}) {
  const data = new FormData();
  for (const [name, value] of Object.entries({ email: "demo@example.test", password: "Test-account-123", confirmPassword: "Test-account-123", ...values })) data.set(name, value);
  return data;
}

test("rejects invalid emails, short passwords and mismatched confirmation before registration", async () => {
  const api = actions({});
  for (const values of [{ email: "invalid" }, { password: "short" }, { confirmPassword: "different" }, { password: "x".repeat(129) }]) {
    assert.ok((await api.registerAccount({}, form(values))).error);
  }
});

test("registration without configuration cannot claim a real account was created", async () => {
  assert.ok((await actions().registerAccount({}, form())).error);
});

test("an existing username can sign in without relaxing email registration or password creation rules", () => {
  const result = validation.accountInput(form({email:' Xander ',password:'abc'}),false);
  assert.equal(result.email,'xander');
  assert.equal(result.password,'abc');
  assert.ok(validation.accountInput(form({email:'xander'}),true).error);
  assert.ok(validation.accountInput(form({email:'bad user',password:'abc'}),false).error);
});

test("real signup uses password and a fixed email confirmation callback", async () => {
  let request;
  const api = actions({ signUp: async (value) => {
    request = value;
    return { error: null, data: { session: null, user: null } };
  } });
  assert.ok((await api.registerAccount({}, form({ email: " DEMO@example.test " }))).message);
  assert.equal(request.email, "demo@example.test");
  assert.equal(request.password, "Test-account-123");
  assert.equal(request.options.emailRedirectTo, "https://example.test/auth/callback");
});

test("login rejects wrong credentials and unconfirmed accounts", async () => {
  for (const response of [
    { error: { message: "invalid" }, data: { user: null } },
    { error: null, data: { user: { email_confirmed_at: null } } },
  ]) {
    assert.ok((await actions({ signInWithPassword: async () => response }).loginAccount({}, form())).error);
  }
});

test("confirmed password login redirects to the account", async () => {
  const api = actions({ signInWithPassword: async () => ({ error: null, data: { user: { email_confirmed_at: "2026-11-25" } } }) });
  await assert.rejects(api.loginAccount({}, form()), /REDIRECT:\/account$/);
});

test("test login returns only to allowlisted in-app destinations", async()=>{
  const api=actions({signInWithPassword:async()=>({error:null,data:{user:{email_confirmed_at:'confirmed'}}})});
  for(const [returnTo,expected] of [['/testresultaten/start','/testresultaten/start'],['/testresultaten#lood','/testresultaten#lood'],['https://unrelated.test','/account'],['//unrelated.test','/account']]){
    await assert.rejects(api.loginAccount({},form({returnTo})),error=>error.message===`REDIRECT:${expected}`);
  }
});

test("test registration preserves a safe return destination in its confirmation link",async()=>{
  let request;
  const api=actions({signUp:async value=>{request=value;return {error:null,data:{session:null,user:null}};}});
  await api.registerAccount({},form({returnTo:'/testresultaten/start'}));
  const url=new URL(request.options.emailRedirectTo);
  assert.equal(url.origin,'https://example.test');assert.equal(url.searchParams.get('next'),'/testresultaten/start');
  await api.registerAccount({},form({returnTo:'https://unrelated.test'}));
  assert.equal(new URL(request.options.emailRedirectTo).searchParams.has('next'),false);
});

test("service failures do not disclose provider details or passwords", async () => {
  const fail = async () => { throw new Error("provider-secret"); };
  const api = actions({ signUp: fail, signInWithPassword: fail });
  for (const result of [await api.registerAccount({}, form()), await api.loginAccount({}, form())]) {
    assert.ok(result.error);
    assert.doesNotMatch(JSON.stringify(result), /provider-secret|Test-account-123/);
  }
});

test("demo registration stores salted password hashes and supports logout and login", async () => {
  const { api, localStorage } = demo();
  assert.equal(await api.demoAuthenticate(form(), true), "demo@example.test");
  assert.equal(api.demoSession(), "demo@example.test");
  const stored = localStorage.getItem("tap-to-trust.demo-accounts.v2");
  assert.doesNotMatch(stored, /Test-account-123/);
  const record = JSON.parse(stored).find(record => record.email === "demo@example.test");
  assert.match(record.salt, /^[a-f0-9]{32}$/);
  assert.match(record.digest, /^[a-f0-9]{64}$/);
  api.demoSignOut();
  assert.equal(api.demoSession(), null);
  await assert.rejects(api.demoAuthenticate(form({ password: "Wrong-password-123" }), false), /incorrect/);
  assert.equal(api.demoSession(), null);
  assert.equal(await api.demoAuthenticate(form(), false), "demo@example.test");
});

test("demo rejects duplicates and cannot log into another browser's account", async () => {
  const first = demo();
  await first.api.demoAuthenticate(form(), true);
  await assert.rejects(first.api.demoAuthenticate(form({ email: "DEMO@example.test" }), true), /already exists/);
  await assert.rejects(demo().api.demoAuthenticate(form(), false), /incorrect/);
});

test("two demo accounts with identical passwords get different salted hashes", async () => {
  const { api, localStorage } = demo();
  await api.demoAuthenticate(form(), true);
  await api.demoAuthenticate(form({ email: "second@example.test" }), true);
  const records = JSON.parse(localStorage.getItem("tap-to-trust.demo-accounts.v2"));
  assert.notEqual(records[0].salt, records[1].salt);
  assert.notEqual(records[0].digest, records[1].digest);
});

test("account reset removes legacy browser accounts and sessions once, preserving accounts created afterwards", async () => {
  const {api,localStorage,sessionStorage} = demo();
  localStorage.setItem("tap-to-trust.demo-accounts.v1", JSON.stringify([{email:"old@example.test",salt:"0".repeat(32),digest:"0".repeat(64)}]));
  sessionStorage.setItem("tap-to-trust.demo-session.v1", "old@example.test");
  assert.equal(api.demoSession(),null);
  api.initialiseDemoAccounts();
  assert.equal(localStorage.getItem("tap-to-trust.demo-accounts.v1"),null);
  assert.equal(sessionStorage.getItem("tap-to-trust.demo-session.v1"),null);
  const accounts = JSON.parse(localStorage.getItem("tap-to-trust.demo-accounts.v2"));
  assert.equal(accounts.length,1);
  assert.equal(accounts[0].email,"xander");
  await assert.rejects(api.demoAuthenticate(form({email:"old@example.test"}),false),/incorrect/);
  await api.demoAuthenticate(form(),true);
  api.initialiseDemoAccounts();
  assert.equal(api.demoSession(),"demo@example.test");
  assert.equal(JSON.parse(localStorage.getItem("tap-to-trust.demo-accounts.v2")).length,2);
});

test("real logout revokes the current session and handles failure", async () => {
  let scope;
  const api = actions({ signOut: async (options) => { scope = options.scope; return { error: null }; } });
  await assert.rejects(api.signOut(), /REDIRECT:\/account$/);
  assert.equal(scope, "local");
  await assert.rejects(actions({ signOut: async () => ({ error: {} }) }).signOut(), /REDIRECT:\/account\?melding=uitloggen$/);
});

