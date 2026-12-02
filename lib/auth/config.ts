export function authConfig() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY;
  return url && key ? { url, key } : null;
}

export function siteUrl() {
  return process.env.AUTH_SITE_URL || "https://from-tap-to-trust.vercel.app";
}

// Authentication lives entirely on the server; no browser SDK needs these cookies.
export const authCookieOptions = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
};
