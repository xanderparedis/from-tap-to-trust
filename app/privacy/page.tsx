import Link from "next/link";
import { authConfig } from "../../lib/auth/config";
import { personalStorageAvailable } from "../../lib/data/availability";
import { Intro } from "../_components/content";
import { DataNotice } from "../_components/data-notice";

export const metadata = { title: "Your data & choices" };

export default function PrivacyPage() {
  const provider = Boolean(authConfig());
  const storage = personalStorageAvailable();
  return <div className="privacy-page">
    <Intro section="YOUR DATA & CHOICES" title="A little clarity about your data."><p>What this version uses, what stays on your screen and what you can choose.</p></Intro>
    <nav className="privacy-jump" aria-label="Data topics"><a href="#accounts">Accounts</a><a href="#tests">Self-tests</a><a href="#research">Research</a><a href="#choices">Your choices</a></nav>
    <section className="panel" id="accounts"><span className="data-notice-label">01 · ACCOUNT ACCESS</span><h2>Only the essentials.</h2>
      <p>{provider ? "Account access uses Supabase. Your email address, password credentials, account identifier and verification status are handled by that service. Confirmation and session cookies support signing in."
        : storage ? "Account access uses this server. Your email address, a salted password hash, account identifier and creation time are stored in its database. A session cookie keeps you signed in for up to seven days; signing out revokes that session. No verification email is sent."
        : "This version offers browser-only accounts. Your email address and a salted password digest are kept in local storage in this browser. Your signed-in session is kept in session storage. No verification email is sent, and this account does not give access to server records. Use a unique password."}</p>
      <p>Your email identifies your account. Your password checks access; it is not a research answer. Name, street address, postcode, city and household information are not required to register or sign in. Login does not ask you to repeat research or storage choices.</p>
      {storage && <p>An optional display name can be saved on this server. Saving it also clears address and housing fields from an older profile. Older saved measurement records may still contain a previous copy of that profile; deleting the relevant record removes that copy from the active database.</p>}
      {!provider && storage && <p>The server also keeps hashed session tokens and temporary failed-login counters to manage access.</p>}
    </section>
    <section className="panel" id="tests"><span className="data-notice-label">02 · SELF-TESTS</span><h2>Understand before you save.</h2>
      <p>Sign in to take a self-test. The chlorine guide starts with your experience of untreated water, before preparing the kit or adding DPD. Your kit code identifies the kit; it does not determine chlorine values. The camera opens after you start the sampling timer and requests video only, without audio. Photos and answers stay in this page’s memory and are lost when you leave or reload it. The guide does not upload photos; chlorine values remain pending until an analysed reading is available.</p>
      <p>The guided test displays randomly generated, labelled simulated results after completion. These are not calculated from your photos or answers and are not saved or submitted as measurements.</p>
      <p>The lead self-check uses construction period, pipe replacement and previous findings to give an indication. “I don’t know” is available. Housing situation and household context are optional and help tailor follow-up on screen. Household context, including possible pregnancy, is excluded from new account saves, together with the urgency derived from it.</p>
      <p>{storage ? "If you sign in and choose Save self-check, this server stores the three pipe-related answers, your optional housing answer, indication score and category, record identifier and save time against your account. No name or address is added to a new result. You can delete saved records in Account Centre."
        : "Saving personal profiles, test results and photos is unavailable in this version. You can still complete the checks and view their on-screen results."}</p>
      {storage && <p>Self-checks saved before this update may still include household answers and urgency. New saves exclude them; you can delete an older record from Account Centre. Existing records are not automatically rewritten.</p>}
      <details className="test-details"><summary>About measurement storage</summary><p>The server storage route, where enabled, accepts manually entered chlorine readings, kit code, procedure timing, the unusual-water safety answer and optional experience answers. It calculates combined chlorine and labels readings as unverified. Photos are optional and require a separate explicit upload choice. The guided test keeps its photos and answers on screen and does not use this storage route. New records do not copy your profile.</p></details>
      <p>Follow-up message drafts stay in the page until you copy them. Optional names, addresses, dates and answer summaries are not sent to a landlord or water company by this app. Review the draft before sending it yourself.</p>
    </section>
    <section id="research"><DataNotice kind="research"/><div className="panel"><h3>Before participation can open</h3><p>The responsible organisation and privacy contact, study purpose and protocol, required dataset, legal basis, recipients, retention period, hosting and international transfers, withdrawal process and rules for younger participants have not been established in the available project information.</p><p>No research or marketing opt-in is collected here. Once a study is ready, its information and any optional consent must be separate from account access, unselected by default and manageable without repeating the choice at login. Account-linked data must not be described as anonymous.</p></div></section>
    <section className="panel" id="choices"><span className="data-notice-label">03 · YOUR CHOICES</span><h2>Keep control as you go.</h2><ul><li>Browse water information freely; sign in when you want to take a self-test.</li><li>Skip optional questions and leave the display name blank.</li><li>Choose whether to save each self-check where server storage is available.</li><li>Delete a saved result and its associated photos through Account Centre.</li><li>For browser-only accounts, clearing this site’s browser storage removes local credentials. Signing out only ends the session.</li></ul><p>Full server-account deletion, data export and a verified request channel are not implemented. Retention and backup deletion periods, service logs and administrator access have not been verified. This page describes the implemented flows; it is not a complete organisational privacy notice.</p><Link className="button" href="/testresultaten">Explore the tests</Link></section>
  </div>;
}
