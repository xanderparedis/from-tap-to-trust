"use client";

import { useActionState, useState, useSyncExternalStore } from "react";
import { useFormStatus } from "react-dom";
import { registerAccount, loginAccount, type AuthState } from "./actions";
import { demoAuthenticate, demoSession, demoSignOut } from "../../lib/auth/demo";

function subscribeDemo(change: () => void) {
  window.addEventListener("storage", change);
  window.addEventListener("demo-account-change", change);
  return () => {
    window.removeEventListener("storage", change);
    window.removeEventListener("demo-account-change", change);
  };
}
function demoSnapshot() {
  try { return demoSession(); } catch { return "storage-unavailable"; }
}
function serverSnapshot() { return "loading"; }
function noSession() { return null; }
function refreshDemo() { window.dispatchEvent(new Event("demo-account-change")); }

function Submit({ register }: { register: boolean }) {
  const { pending } = useFormStatus();
  return <button className="button" type="submit" disabled={pending}>{pending ? "Please wait…" : register ? "Create account" : "Sign in"}</button>;
}

function CredentialsForm({ register, demo, onDemoLogin }: { register: boolean; demo: boolean; onDemoLogin: (email: string) => void }) {
  async function submit(previous: AuthState, form: FormData): Promise<AuthState> {
    if (!demo) return register ? registerAccount(previous, form) : loginAccount(previous, form);
    try {
      onDemoLogin(await demoAuthenticate(form, register));
      return {};
    } catch (error) {
      return { error: error instanceof Error ? error.message : "We could not save your details. Check that your browser allows local storage." };
    }
  }
  const [state, action, pending] = useActionState(submit, {});
  const [visible, setVisible] = useState(false);

  return (
    <form action={action} className="account-form">
      <fieldset disabled={pending} className="account-fields">
        <label htmlFor="account-email">{"Email address"}</label>
        <input id="account-email" type="email" name="email" autoComplete="email" maxLength={254} placeholder="jij@voorbeeld.be" required />
        <label htmlFor="account-password">{"Password"}</label>
        <input id="account-password" type={visible ? "text" : "password"} name="password"
          autoComplete={register ? "new-password" : "current-password"} minLength={register ? 10 : 1} maxLength={128}
          aria-describedby={register ? "password-help" : undefined} required />
        {register && <p id="password-help" className="account-help">{"Use at least 10 characters."}</p>}
        {register && <>
          <label htmlFor="account-confirm">{"Confirm password"}</label>
          <input id="account-confirm" type={visible ? "text" : "password"} name="confirmPassword" autoComplete="new-password" minLength={10} maxLength={128} required />
        </>}
        <label className="account-show-password"><input type="checkbox" checked={visible} onChange={(event) => setVisible(event.target.checked)} />{"Show password"}</label>
      </fieldset>
      {state.error && <p className="account-message" role="alert">{state.error}</p>}
      {state.message && <p className="account-message" role="status">{state.message}</p>}
      <Submit register={register} />
    </form>
  );
}

export function AuthForm({ demo }: { demo: boolean }) {
  const [register, setRegister] = useState(true);
  const session = useSyncExternalStore(subscribeDemo, demo ? demoSnapshot : noSession, serverSnapshot);
  const email = session !== "loading" && session !== "storage-unavailable" ? session : null;
  const [storageError, setStorageError] = useState(false);

  if (demo && session === "loading") return <p role="status">{"Loading your demo account…"}</p>;

  return (
    <div>
      {demo && <div className="account-unavailable account-demo-notice">
        <strong>{"Local demo"}</strong>
        <p>{"Your account stays in this browser only. No verification email is sent. Use a test password that you do not use anywhere else."}</p>
      </div>}
      {(storageError || session === "storage-unavailable") && <p className="account-message" role="alert">{"Your browser storage is unavailable. Allow local storage to use a demo account."}</p>}
      {demo && email ? <div className="account-demo-profile">
        <span className="account-badge">{"Signed in with a demo account"}</span>
        <h3>{"Welcome to From Tap to Trust"}</h3>
        <p className="account-email">{email}</p>
        <p role="status">{"You are signed in. In future, you will be able to save your own test results here."}</p>
        <button className="button" type="button" onClick={() => {
          try { demoSignOut(); refreshDemo(); setRegister(false); } catch { setStorageError(true); }
        }}>{"Sign out"}</button>
      </div> : <>
        <div className="account-mode" role="group" aria-label={"Create an account or sign in"}>
          <button type="button" aria-pressed={register} onClick={() => setRegister(true)}>{"Create account"}</button>
          <button type="button" aria-pressed={!register} onClick={() => setRegister(false)}>{"Sign in"}</button>
        </div>
        <CredentialsForm key={register ? "register" : "login"} register={register} demo={demo} onDemoLogin={refreshDemo} />
      </>}
    </div>
  );
}
