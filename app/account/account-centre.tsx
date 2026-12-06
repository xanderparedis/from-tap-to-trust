"use client";

import Link from "next/link";
import { useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { AppIcon } from "../_components/app-icon";
import { demoSession } from "../../lib/auth/demo";
import "./account-centre.css";
import { TestHistory } from "./personal-data";
import { DataNotice } from "../_components/data-notice";

const sections = [
  ["overview", "Overview", "discover"],
  ["measurements", "Measurements", "tests"],
  ["checks", "Self-checks", "water"],
  ["profile", "Profile", "account"],
] as const;
type Section = typeof sections[number][0];

function subscribe(change: () => void) {
  window.addEventListener("storage", change);
  window.addEventListener("demo-account-change", change);
  return () => {
    window.removeEventListener("storage", change);
    window.removeEventListener("demo-account-change", change);
  };
}
function localEmail() {
  try { return demoSession(); } catch { return null; }
}
function noEmail() { return null; }

export function AccountCentre({ email, demo, profile, notice, storageAvailable = true }: {
  email?: string; demo: boolean; profile: ReactNode; notice?: ReactNode; storageAvailable?: boolean;
}) {
  const demoEmail = useSyncExternalStore(subscribe, demo ? localEmail : noEmail, noEmail);
  const signedIn = Boolean(email || demoEmail);
  const [section, setSection] = useState<Section>(notice || !signedIn ? "profile" : "overview");
  const heading = useRef<HTMLHeadingElement>(null);

  function openSection(next: Section) {
    setSection(next);
    requestAnimationFrame(() => {
      const element = heading.current;
      if (!element) return;
      element.focus({ preventScroll: true });
      const bounds = element.getBoundingClientRect();
      if (bounds.top < 80 || bounds.bottom > window.innerHeight - 100) {
        element.scrollIntoView({ block: "start", behavior: "instant" });
      }
    });
  }

  return <div className="centre">
    <header className="centre-header">
      <div>
        <p className="centre-eyebrow">YOUR PERSONAL SPACE</p>
        <h1>Account Centre<span className="centre-heading-dot" aria-hidden="true">.</span></h1>
        <p>Your water. Your next step.</p>
      </div>
      <button className="centre-identity" onClick={() => openSection("profile")}>
        <span className="centre-icon"><AppIcon name="account" /></span>
        <span><strong>{signedIn ? "Welcome back" : "Make yourself at home"}</strong>
          <span>{signedIn ? "View your profile" : "Sign in or create an account"}</span></span>
        <AppIcon name="arrow" />
      </button>
    </header>

    <nav className="centre-nav" aria-label="Account Centre sections">
      {sections.map(([id, label, icon]) => <button key={id} type="button"
        aria-pressed={section === id} aria-controls={`centre-${id}`} onClick={() => openSection(id)}>
        <AppIcon name={icon} /><span>{label}</span>
      </button>)}
    </nav>

    <div className="centre-section-heading">
      <div><p className="centre-eyebrow">{section === "overview" ? "A LITTLE CLARITY, EVERY DAY" : "YOUR ACCOUNT CENTRE"}</p>
        <h2 ref={heading} tabIndex={-1}>{sections.find(([id]) => id === section)?.[1]}</h2></div>
      <span className="centre-status"><span aria-hidden="true" />{signedIn ? "Signed in" : "Exploring as a guest"}</span>
    </div>

    <section id="centre-overview" hidden={section !== "overview"} aria-label="Overview" className="centre-view">
      <div className="centre-overview-grid">
        <section className="centre-feature">
          <p className="centre-eyebrow">START WITH YOUR TAP</p>
          <h3>A little curiosity.<br />A clearer picture.</h3>
          <p>Explore a sample chlorine result or take a closer look at your home’s pipes. Start wherever you are curious.</p>
          <Link className="button centre-light-button" href="/testresultaten">Explore the tests <AppIcon name="arrow" /></Link>
        </section>
        <section className="centre-next">
          <span className="centre-icon"><AppIcon name="account" /></span>
          <p className="centre-eyebrow">{signedIn ? "YOUR PERSONAL SPACE" : "YOUR NEXT STEP"}</p>
          <h3>{signedIn ? "Good to have you here." : "One place for your water."}</h3>
          <p>{signedIn ? "Your profile, measurements and self-checks are together here." : "Set up your profile, or explore the tests first. You can get to know the project without an account."}</p>
          <button type="button" className="text-link" onClick={() => openSection("profile")}>{signedIn ? "View my profile" : "Sign in / create account"} <span aria-hidden="true">↗</span></button>
        </section>
      </div>
      <div className="centre-collection">
        <div className="centre-collection-heading"><h3>Your personal records.</h3><span>Your records</span></div>
        <button className="centre-row" onClick={() => openSection("measurements")}>
          <span className="centre-icon"><AppIcon name="tests" /></span><span><strong>My measurements</strong><span>View your saved measurements and test photos.</span></span><AppIcon name="arrow" />
        </button>
        <button className="centre-row" onClick={() => openSection("checks")}>
          <span className="centre-icon"><AppIcon name="water" /></span><span><strong>My self-checks</strong><span>View your saved self-checks or start a new one.</span></span><AppIcon name="arrow" />
        </button>
      </div>
      <DataNotice kind="research" />
    </section>

    <section id="centre-measurements" hidden={section !== "measurements"} aria-label="Measurements" className="centre-view">
      {section === "measurements" && (storageAvailable && signedIn ? <TestHistory kind="chlorine" /> : <section className="panel"><h3>Your measurements</h3><p>{storageAvailable?"Sign in to view your saved records, or explore the demo without an account.":"Saving personal results is not available on this version yet."}</p><Link className="button" href="/testresultaten#chloor">Explore a sample result</Link></section>)}
    </section>
    <section id="centre-checks" hidden={section !== "checks"} aria-label="Self-checks" className="centre-view">
      {section === "checks" && (storageAvailable && signedIn ? <TestHistory kind="lead" /> : <section className="panel"><h3>Your self-checks</h3><p>{storageAvailable?"Sign in to view your saved checks. You can complete a new check without an account.":"You can complete the self-check. Saving its history is not available on this version yet."}</p><Link className="button" href="/testresultaten#lood">Start the self-check</Link></section>)}
    </section>
    <section id="centre-profile" hidden={section !== "profile"} aria-label="Profile" className="centre-view">
      {notice}
      <div className="centre-profile-grid">
        <section className="centre-profile-form">{profile}</section>
        <aside className="centre-profile-note">
          <span className="centre-icon"><AppIcon name="water" /></span>
          <h3>A little space.<br/>Your own pace.</h3>
          <p>Account access and research participation are separate. No address or household details are needed to sign in.</p>
          <Link className="text-link" href="/privacy">Your data & choices ↗</Link>
          <div className="centre-divider" />
          <p>You can already explore the water journey, refill map and tests without signing in.</p>
          <Link className="text-link" href="/ontdek">Keep exploring <span aria-hidden="true">↗</span></Link>
        </aside>
      </div>
    </section>
  </div>;
}
