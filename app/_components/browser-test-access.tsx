"use client";
import { useSyncExternalStore, type ReactNode } from "react";
import { demoSession } from "../../lib/auth/demo";
import { AuthForm } from "../account/auth-form";

function subscribe(change:()=>void) {
  window.addEventListener("storage",change);
  window.addEventListener("demo-account-change",change);
  return ()=>{window.removeEventListener("storage",change);window.removeEventListener("demo-account-change",change);};
}
function session() { try{return demoSession();}catch{return null;} }
const empty=()=>null;

export function BrowserTestAccess({children,returnTo}:{children:ReactNode;returnTo:string}) {
  const email=useSyncExternalStore(subscribe,session,empty);
  if(email)return <>{children}</>;
  return <TestSignIn browser returnTo={returnTo}/>;
}

export function TestSignIn({browser=false,returnTo}:{browser?:boolean;returnTo:string}) {
  const Heading=returnTo==="/testresultaten/start"?"h1":"h2";
  return <section className="test-sign-in panel"><p className="section-label">YOUR SELF-TEST</p><Heading>Sign in to start.</Heading><p>Use your account to begin your self-test. You only need your email address and password.</p><AuthForm demo={browser} returnTo={returnTo}/></section>;
}
