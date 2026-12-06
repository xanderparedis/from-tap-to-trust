import type { ReactNode } from "react";
import { createAuthClient } from "../../lib/auth/server";
import { BrowserTestAccess, TestSignIn } from "./browser-test-access";

export async function TestAccess({children,returnTo}:{children:ReactNode;returnTo:string}) {
  const client=await createAuthClient();
  if(!client)return <BrowserTestAccess returnTo={returnTo}>{children}</BrowserTestAccess>;
  let signedIn=false;
  try{
    const {data,error}=await client.auth.getUser();
    signedIn=!error && Boolean(data.user?.email_confirmed_at);
  }catch{ /* A service error never grants test access. */ }
  if(signedIn)return <>{children}</>;
  return <TestSignIn returnTo={returnTo}/>;
}
