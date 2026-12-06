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
              <div className="home-hero-actions"><Link className="button start-button" href="/testresultaten/start">Start my self-test <AppIcon name="arrow" /></Link><a className="home-hero-link" href="#citizen-science">How participation works ↓</a></div>
              <p className="home-hero-note">Sign in · Assess untreated water · Follow your kit</p>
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
          <div className="home-selftest-copy"><p className="section-label">START WITH YOUR TAP</p><h2 id="home-selftest-title">A little curiosity.<br/>A closer look.</h2><p>First describe the taste and smell of untreated tap water and how it affects your drinking habits. Then prepare your kit and take two photos.</p><ol className="home-test-steps"><li><span>01</span>Assess untreated water</li><li><span>02</span>Prepare the kit and take two photos</li><li><span>03</span>Review your self-test</li></ol><div className="actions"><Link className="button" href="/testresultaten/start">Start my self-test <AppIcon name="arrow" /></Link><Link className="text-link" href="/testresultaten#lood">Looking into lead pipes? ↗</Link></div><p className="home-small">Sign in to start. Your experience questions come before the reagents; the timer starts when you collect the sample.</p></div>
          <figure className="home-kit"><span className="home-status">YOUR SELF-TEST</span><Image src="/brand/testkit.webp" alt="Blue test kit packaging concept with original project branding" width={880} height={735} sizes="(max-width: 700px) 100vw, 45vw"/><figcaption><AppIcon name="tests"/><div><strong>Your first look at the self-test.</strong><span>Your kit · Your water · Your next step</span></div></figcaption></figure>
        </div>
      </section>

      <section id="citizen-science" className="home-band home-story home-science" aria-labelledby="home-mission-title">
        <span id="ontdek" className="home-anchor" />
        <div className="home-mission" data-enter lang="en">
          <div><p className="section-label">CITIZEN SCIENCE</p><h2 id="home-mission-title">{start.missie.intro}</h2></div>
          <div className="home-mission-copy">
            <p>{start.missie.tekst}</p>
            <p>Your experience of water matters. Looking at taste and smell alongside chlorine readings can help researchers ask better questions.</p>
          </div>
        </div>
        <div className="home-participation" data-enter>
          <article className="home-participation-now"><span className="home-status">START WITH YOUR WATER</span><h3>Take your self-test.</h3><p>Sign in, describe your untreated tap water and follow the two-photo test. Keep your kit nearby for each step.</p><Link className="text-link" href="/testresultaten/start">Start my self-test <AppIcon name="arrow" /></Link></article>
          <article><span className="home-status home-status-outline">CITIZEN SCIENCE</span><h3>Understand research participation.</h3><p>Research participation is a separate choice. Read the study information and what happens to your data before deciding whether to share a result.</p><details className="home-research-details"><summary>What does participation involve?</summary><ol><li>Read the study purpose, who runs it and what happens to your data.</li><li>Choose whether to enrol, separately from your account.</li><li>Follow the confirmed test method and submit only the agreed study data.</li></ol><p><Link href="/privacy#research">Read about your data and choices ↗</Link></p></details><a className="text-link" href="#nieuwsbrief">Follow project updates ↓</a></article>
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
