"use client";

import { useActionState, useEffect, useState, useSyncExternalStore } from "react";
import { useFormStatus } from "react-dom";
import { registerAccount, loginAccount, type AuthState } from "./actions";
import { demoAuthenticate, demoSession, demoSignOut, initialiseDemoAccounts } from "../../lib/auth/demo";
import Link from "next/link";
import { DataNotice } from "../_components/data-notice";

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

function CredentialsForm({ register, demo, onDemoLogin, email, onEmailChange, returnTo }: { register: boolean; demo: boolean; onDemoLogin: (email: string) => void; email: string; onEmailChange: (email: string) => void; returnTo:string }) {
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
      <input type="hidden" name="returnTo" value={returnTo}/>
      {register && <DataNotice kind="account" />}
      <fieldset disabled={pending} className="account-fields">
        <legend className="sr-only">{register ? "Create your account" : "Sign in with your existing account"}</legend>
        <label htmlFor="account-email">{register ? "Email address" : "Username or email address"}</label>
        <input id="account-email" type={register ? "email" : "text"} name="email" autoComplete={register ? "email" : "username"} maxLength={254} value={email} onChange={event=>onEmailChange(event.target.value)} placeholder={register ? "jij@voorbeeld.be" : "Your username or email"} required />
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
      <p className="account-help">{register ? "Creating an account does not sign you up for research or marketing. " : "Use your existing details. Your choices are not requested again. "}<Link className="text-link" href="/privacy">Your data & choices ↗</Link></p>
    </form>
  );
}

export function AuthForm({ demo, returnTo="/account" }: { demo: boolean; returnTo?:string }) {
  const [register, setRegister] = useState(false);
  const [emailInput,setEmailInput]=useState("");
  const session = useSyncExternalStore(subscribeDemo, demo ? demoSnapshot : noSession, serverSnapshot);
  const email = session !== "loading" && session !== "storage-unavailable" ? session : null;
  const [storageError, setStorageError] = useState(false);

  useEffect(() => {
    if (!demo) return;
    let active = true;
    Promise.resolve().then(() => {
      if (!active) return;
      try { initialiseDemoAccounts(); refreshDemo(); } catch { setStorageError(true); }
    });
    return () => { active = false; };
  }, [demo]);

  if (demo && session === "loading") return <p role="status">{"Loading your account…"}</p>;

  return (
    <div>
      {demo && <div className="account-unavailable account-demo-notice">
        <strong>{"On this device"}</strong>
        <p>{"Your account stays in this browser only. No verification email is sent. Use a unique password for this account."}</p>
      </div>}
      {(storageError || session === "storage-unavailable") && <p className="account-message" role="alert">{"Your browser storage is unavailable. Allow local storage to use your account."}</p>}
      {demo && email ? <div className="account-demo-profile">
        <span className="account-badge">{"Signed in on this device"}</span>
        <h3>{"Welcome to From Tap to Trust"}</h3>
        <p className="account-email">{email}</p>
        <p role="status">{"You are signed in. Choose a self-test to continue."}</p>
        <Link className="text-link" href="/testresultaten">Go to my tests ↗</Link>
        <button className="button" type="button" onClick={() => {
          try { demoSignOut(); refreshDemo(); setRegister(false); } catch { setStorageError(true); }
        }}>{"Sign out"}</button>
      </div> : <>
        <div className="account-mode" role="group" aria-label={"Create an account or sign in"}>
          <button type="button" aria-pressed={register} onClick={() => setRegister(true)}>{"Create account"}</button>
          <button type="button" aria-pressed={!register} onClick={() => setRegister(false)}>{"Sign in"}</button>
        </div>
        <CredentialsForm key={register ? "register" : "login"} register={register} demo={demo} onDemoLogin={refreshDemo} email={emailInput} onEmailChange={setEmailInput} returnTo={returnTo} />
      </>}
    </div>
  );
}
