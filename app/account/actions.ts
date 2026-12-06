"use server";

import { redirect } from "next/navigation";
import { createAuthClient } from "../../lib/auth/server";
import { siteUrl } from "../../lib/auth/config";
import { accountInput } from "../../lib/auth/validation";

export type AuthState = { error?: string; message?: string };

export async function registerAccount(_state: AuthState, form: FormData): Promise<AuthState> {
  const input = accountInput(form, true);
  if ("error" in input) return input;
  const client = await createAuthClient();
  if (!client) return { error: "The account service has not been configured yet. Use the local demo." };
  let signedIn = false;
  try {
    const { data, error } = await client.auth.signUp({
      email: input.email,
      password: input.password,
      options: { emailRedirectTo: new URL("/auth/callback", siteUrl()).href },
    });
    if (error) return { error: "We could not create your account. Try again, or sign in if you already have an account." };
    signedIn = Boolean(data.session && data.user?.email_confirmed_at);
  } catch {
    return { error: "The account service is temporarily unavailable. Please try again later." };
  }
  if (signedIn) redirect("/account");
  return { message: "Check your inbox and confirm your email address using the link. You can then sign in. Already have an account? Choose Sign in." };
}

export async function loginAccount(_state: AuthState, form: FormData): Promise<AuthState> {
  const input = accountInput(form, false);
  if ("error" in input) return input;
  const client = await createAuthClient();
  if (!client) return { error: "The account service has not been configured yet. Use the local demo." };
  try {
    const { data, error } = await client.auth.signInWithPassword({ email: input.email, password: input.password });
    if (error || !data.user?.email_confirmed_at) return { error: "Sign-in failed. Check your details. If you received a verification email, confirm it first." };
  } catch {
    return { error: "The account service is temporarily unavailable. Please try again later." };
  }
  redirect("/account");
}

export async function signOut() {
  const client = await createAuthClient();
  let failed = false;
  if (client) {
    try {
      const { error } = await client.auth.signOut({ scope: "local" });
      failed = Boolean(error);
    } catch { failed = true; }
  }
  if (failed) redirect("/account?melding=uitloggen");
  redirect("/account");
}
