import type { Metadata } from "next";
import { createAuthClient } from "../../lib/auth/server";
import { AuthForm } from "./auth-form";
import { AccountCentre } from "./account-centre";
import { signOut } from "./actions";
import { ProfileEditor } from "./personal-data";
import { profileFor } from "../../lib/data/database";
import { authConfig } from "../../lib/auth/config";
import { personalStorageAvailable } from "../../lib/data/availability";

export const metadata: Metadata = { title: "Account Centre", robots: { index: false, follow: false } };

const messages: Record<string, string> = {
  verificatie: "Sign-in was cancelled or has expired. Please try again.",
  uitloggen: "Sign-out failed. Please try again.",
};

export default async function AccountPage({ searchParams }: { searchParams: Promise<{ melding?: string }> }) {
  const { melding } = await searchParams;
  const client = await createAuthClient();
  let user = null;
  let unavailable = false;
  if (client) {
    try {
      const result = await client.auth.getUser();
      user = result.data.user;
      unavailable = Boolean(result.error && result.error.name !== "AuthSessionMissingError");
    } catch { unavailable = true; }
  }
  const verified = Boolean(user?.email_confirmed_at);
  const local = !authConfig();
  const storageAvailable = personalStorageAvailable();

  return <AccountCentre email={verified ? user?.email : undefined} demo={false} storageAvailable={storageAvailable}
    notice={(Boolean(melding && messages[melding]) || unavailable) ? <>
      {melding && messages[melding] && <p role="alert" className="account-message">{messages[melding]}</p>}
      {unavailable && <p role="alert" className="account-message">The account service is temporarily unavailable. Please try again later.</p>}
    </> : undefined}
    profile={<>
          {verified ? (
            <>
              <span className="account-badge">{local ? "Local server account" : "Account verified"}</span>
              <h2 id="account-title">{"Welcome back"}</h2>
              <p className="account-email">{user?.email}</p>
              <p>{local ? "Your account and results are saved on this local server. No email verification is sent." : "Your personal research account."}</p>
              {storageAvailable ? <ProfileEditor profile={user ? profileFor(user.id) : null} /> : <p>Saving personal profiles and test results is not available on this version yet.</p>}
              <form action={signOut}><button className="button" type="submit">{"Sign out"}</button></form>
            </>
          ) : user ? (
            <>
              <h2 id="account-title">{"Verify your account"}</h2>
              <p>{"Your email address has not been confirmed yet. Sign in again to complete verification."}</p>
              <form action={signOut}><button className="button" type="submit">{"Sign out and sign in again"}</button></form>
            </>
          ) : (
            <>
              <h2 id="account-title">{"Account access"}</h2>
              <p>{"Manage your access to From Tap to Trust."}</p>
              {client ? <AuthForm demo={false} /> : <p>Accounts are not available on this version yet. You can already explore the tests, water journey and refill map without an account.</p>}
            </>
          )}
    </>} />;
}
