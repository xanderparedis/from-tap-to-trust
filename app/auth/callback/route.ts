import { NextRequest, NextResponse } from "next/server";
import { createAuthClient } from "../../../lib/auth/server";
import { siteUrl } from "../../../lib/auth/config";

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  const client = await createAuthClient();
  let success = false;
  if (client && "exchangeCodeForSession" in client.auth && code && !request.nextUrl.searchParams.has("error")) {
    try {
      const { data, error } = await client.auth.exchangeCodeForSession(code);
      success = !error && Boolean(data.user?.email_confirmed_at);
      if (!success) await client.auth.signOut({ scope: "local" });
    } catch { /* Invalid, expired or cancelled authorization. */ }
  }
  // A fixed destination prevents open redirects through callback parameters.
  const response = NextResponse.redirect(new URL(success ? "/account" : "/account?melding=verificatie", siteUrl()));
  response.headers.set("Cache-Control", "private, no-store");
  response.headers.set("Referrer-Policy", "no-referrer");
  return response;
}
