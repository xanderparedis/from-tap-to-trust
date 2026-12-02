import { cookies } from "next/headers";
import { connection } from "next/server";
import { authenticate, sessionUser, revokeSession } from "../data/database";
import { authCookieOptions } from "./config";

const cookieName = "ttt-session";
export async function localAuthClient() {
  await connection();
  const store = await cookies();
  async function signIn(email: string, password: string, register: boolean) {
    try {
      const token = authenticate(email,password,register);
      store.set(cookieName,token,{...authCookieOptions,maxAge:7*86400});
      return { data: {user:sessionUser(token),session:{active:true}}, error:null };
    } catch { return {data:{user:null,session:null},error:{message:"Authentication failed"}}; }
  }
  return { auth: {
    async getUser() { return {data:{user:sessionUser(store.get(cookieName)?.value ?? "")},error:null}; },
    async signUp(input: {email:string;password:string}) { return signIn(input.email,input.password,true); },
    async signInWithPassword(input: {email:string;password:string}) { return signIn(input.email,input.password,false); },
    async signOut(options?: {scope:string}) { void options; revokeSession(store.get(cookieName)?.value ?? ""); store.delete(cookieName); return {error:null}; },
  } };
}
