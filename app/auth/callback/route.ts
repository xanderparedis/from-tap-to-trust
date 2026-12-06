import { NextRequest, NextResponse } from "next/server";
import { createAuthClient } from "../../../lib/auth/server";
import { siteUrl } from "../../../lib/auth/config";
import { authDestination } from "../../../lib/auth/validation";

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
  // Only known in-app test destinations are accepted; external redirects are rejected.
  const response = NextResponse.redirect(new URL(success ? authDestination(request.nextUrl.searchParams.get("next")) : "/account?melding=verificatie", siteUrl()));
  response.headers.set("Cache-Control", "private, no-store");
  response.headers.set("Referrer-Policy", "no-referrer");
  return response;
}
