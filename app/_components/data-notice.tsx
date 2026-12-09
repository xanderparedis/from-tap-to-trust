import Link from "next/link";

export function DataNotice({ kind, showLink = true }: { kind: "account" | "test" | "research"; showLink?: boolean }) {
  return <aside className="data-notice" aria-label="About your data">
    <span className="data-notice-label">{kind === "research" ? "CITIZEN SCIENCE" : "YOUR DATA, EXPLAINED"}</span>
    <h3>{kind === "account" ? "Just what you need to sign in." : kind === "test" ? "Your test, step by step." : "Research is a separate choice."}</h3>
    <p>{kind === "account" ? "An email address and password give you access. No address, household details or research permission are needed to create an account."
      : kind === "test" ? "Sign in to take a self-test. Assess untreated water first, before preparing the kit or adding DPD. Your photos and experience answers stay on this screen; saving a lead self-check is a separate action."
      : "This version does not submit your tests to a citizen science study. Creating an account or saving a self-check does not enrol you in research."}</p>
    {showLink && <Link className="text-link" href={kind === "research" ? "/privacy#research" : "/privacy"}>How your data is handled <span aria-hidden="true">↗</span></Link>}
  </aside>;
}
