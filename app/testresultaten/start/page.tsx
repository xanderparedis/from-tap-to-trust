import { TestFlow } from "./test-flow";
import { createAuthClient } from "../../../lib/auth/server";
import { TestAccess } from "./test-access";
export const metadata = { title: "Chlorine test", robots: { index: false, follow: false } };
export default async function GuidedTest() {
  const client = await createAuthClient();
  let signedIn = false;
  if (client) {
    try {
      const { data } = await client.auth.getUser();
      signedIn = Boolean(data.user?.email_confirmed_at);
    } catch { /* Keep the test closed when account verification fails. */ }
  }
  return signedIn ? <TestFlow /> : <TestAccess browserAccount={!client} />;
}
