import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { authConfig, authCookieOptions } from "./config";
import { localAuthClient } from "./local-server";
import { personalStorageAvailable } from "../data/availability";

export async function createAuthClient() {
  const config = authConfig();
  if (!config) return personalStorageAvailable() ? localAuthClient() : null;
  const store = await cookies();
  return createServerClient(config.url, config.key, {
    cookieOptions: authCookieOptions,
    cookies: {
      getAll: () => store.getAll(),
      setAll(values) {
        try {
          values.forEach(({ name, value, options }) => store.set(name, value, options));
        } catch {
          // Server Components cannot write cookies. The proxy refreshes them first.
        }
      },
    },
  });
}
