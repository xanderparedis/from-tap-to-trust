import { createAuthClient } from "../auth/server";
export async function currentUser() {
  const client = await createAuthClient();
  if (!client) return null;
  try { const result = await client.auth.getUser(); return result.data.user?.email_confirmed_at ? result.data.user : null; }
  catch { return null; }
}
