"use client";
import { useSyncExternalStore } from "react";
import { demoSession } from "../../../lib/auth/demo";
import { AuthForm } from "../../account/auth-form";
import { TestFlow } from "./test-flow";

function subscribe(change: () => void) {
  window.addEventListener("demo-account-change", change);
  window.addEventListener("storage", change);
  return () => { window.removeEventListener("demo-account-change", change); window.removeEventListener("storage", change); };
}
function session() { try { return demoSession(); } catch { return null; } }
const empty = () => null;

export function TestAccess({ browserAccount }: { browserAccount: boolean }) {
  const user = useSyncExternalStore(subscribe, browserAccount ? session : empty, empty);
  if (user) return <TestFlow />;
  return <section className="section-space" style={{maxWidth:"38rem",marginInline:"auto",paddingBlock:"2rem"}}>
    <p className="section-label">YOUR SELF-TEST</p><h1 style={{fontSize:"clamp(2rem,5vw,3.5rem)",marginBlock:"1rem"}}>Sign in to start your test.</h1>
    <p style={{marginBottom:"2rem"}}>Sign in or create an account to continue.</p>
    <AuthForm demo={browserAccount}/>
  </section>;
}
