import Link from "next/link";
import Image from "next/image";
import { AppIcon } from "./_components/app-icon";
import { NewsletterCarousel } from "./_components/newsletter-carousel";
import { MascotSlot } from "./_components/mascot-slot";
import { StartMotion } from "./_components/start-motion";
import { start, nieuwsbrief } from "../inhoud.json";
import { HeroVideo } from "./_components/hero-video";
import "./home-story.css";
import { RefillImpact } from "./_components/refill-impact";

const featureIcons = { "/ontdek": "water", "/kaart": "map", "/testresultaten": "tests" } as const;

export default function Home() {
  return (
    <StartMotion>
      <div className="start-film-track" data-film-track>
        <section className="start-scene" data-film-scene aria-labelledby="start-title">
          <div className="start-hero frame">
            <div className="start-hero-copy">
              <p className="section-label">{start.label}</p>
              <h1 id="start-title">{start.titel}</h1>
              <p>{start.intro}</p>
              <div className="home-hero-actions"><Link className="button start-button" href="/testresultaten/start">Try the self-test demo <AppIcon name="arrow" /></Link><a className="home-hero-link" href="#citizen-science">How participation works ↓</a></div>
              <p className="home-hero-note">No account needed · Fictional results · No research submission</p>
            </div>
            <div className="start-hero-art" data-film-target>
              <div className="start-film">
                <HeroVideo />
              </div>
              <MascotSlot slot="start" />
            </div>
          </div>
        </section>
      </div>

      <section id="zelftest" className="home-band home-selftest" aria-labelledby="home-selftest-title">
        <div className="home-selftest-grid" data-enter>
          <div className="home-selftest-copy"><p className="section-label">START WITH YOUR TAP</p><h2 id="home-selftest-title">A little curiosity.<br/>A closer look.</h2><p>Explore the steps of a chlorine self-test, from your sample to what you notice. Use sample photos, or choose your camera.</p><ol className="home-test-steps"><li><span>01</span>Explore the steps</li><li><span>02</span>Add an experience, if you like</li><li><span>03</span>View a fictional result</li></ol><div className="actions"><Link className="button" href="/testresultaten/start">Try the self-test demo <AppIcon name="arrow" /></Link><Link className="text-link" href="/testresultaten#lood">Looking into lead pipes? ↗</Link></div><p className="home-small">The app does not analyse photos or establish water safety. Trying the demo does not enrol you in research.</p></div>
          <figure className="home-kit"><span className="home-status">DEMO AVAILABLE</span><Image src="/brand/testkit.webp" alt="Blue From Tap to Trust test kit packaging concept" width={880} height={735} sizes="(max-width: 700px) 100vw, 45vw"/><figcaption><AppIcon name="tests"/><div><strong>Your first look at the self-test.</strong><span>Kit concept · App results are simulated</span></div></figcaption></figure>
        </div>
      </section>

      <section id="citizen-science" className="home-band home-story home-science" aria-labelledby="home-mission-title">
        <span id="ontdek" className="home-anchor" />
        <div className="home-mission" data-enter lang="en">
          <div><p className="section-label">CITIZEN SCIENCE</p><h2 id="home-mission-title">{start.missie.intro}</h2></div>
          <div className="home-mission-copy">
            <p>{start.missie.tekst}</p>
            <p>Learning about water together is the aim. This version lets you explore the idea; it does not collect research measurements.</p>
          </div>
        </div>
        <div className="home-participation" data-enter>
          <article className="home-participation-now"><span className="home-status">TRY IT NOW</span><h3>Explore the demo.</h3><p>Use the guided self-test without an account. Photos and experience answers stay on the page. Results are fictional.</p><Link className="text-link" href="/testresultaten/start">Open the demo <AppIcon name="arrow" /></Link></article>
          <article><span className="home-status home-status-outline">RESEARCH · NOT OPEN YET</span><h3>Take part in a future study.</h3><p>A study needs a confirmed method, participant information and a separate enrolment step. Creating an account or exploring a test does not sign you up.</p><details className="home-research-details"><summary>What would participation involve?</summary><ol><li>Read the study purpose, who runs it and what happens to your data.</li><li>Choose whether to enrol, separately from your account.</li><li>Follow the confirmed test method and submit only the agreed study data.</li></ol><p>Dates, organisers, eligibility and a research submission route are not confirmed here. <Link href="/privacy#research">See what still needs to be established ↗</Link></p></details><a className="text-link" href="#nieuwsbrief">Follow project updates ↓</a></article>
        </div>
      </section>

      <section className="home-band home-why" data-header-tone="light" aria-labelledby="home-why-title">
        <div className="home-why-inner" data-enter>
          <div lang="en">
            <h2 id="home-why-title">{start.waarom.titel}</h2>
            <p className="home-why-statement">{start.waarom.tekst}</p>
          </div>
          <p>{"Discover "}<Link href="/ontdek">{"where your tap water comes from"}</Link>{" and browse the "}<Link href="/veelgestelde-vragen">{"frequently asked questions"}</Link>.</p>
        </div>
        <RefillImpact />
      </section>

      <section className="home-band start-features home-actions" lang="en" aria-labelledby="start-features-title">
        <h2 id="start-features-title" data-enter>{start.functiesTitel}</h2>
        <div className="start-grid">
          {start.functies.map(({ titel, tekst, adres, actie }) => (
            <Link className="start-tile" data-enter key={adres} href={adres}>
              <span className="tile-icon"><AppIcon name={featureIcons[adres as keyof typeof featureIcons] ?? "arrow"} /></span>
              <div>
                <h3>{titel}</h3>
                <p>{tekst}</p>
              </div>
              <span className="tile-action">{actie}<span className="tile-arrow"><AppIcon name="arrow" /></span></span>
            </Link>
          ))}
        </div>
      </section>

      <section id="nieuwsbrief" className="home-band home-news newsletter" aria-labelledby="newsletter-title">
        <header className="newsletter-header" data-enter>
          <div>
            <h2 id="newsletter-title">{nieuwsbrief.titel}</h2>
            <p>{nieuwsbrief.intro}</p>
          </div>
          <MascotSlot slot="nieuwsbrief" />
        </header>

        <NewsletterCarousel entries={nieuwsbrief.berichten} />
      </section>
    </StartMotion>
  );
}
