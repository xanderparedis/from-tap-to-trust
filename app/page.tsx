import Link from "next/link";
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
              <a className="button start-button" href="#ontdek">{"Explore the app "}<span aria-hidden="true">↓</span></a>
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

      <section id="ontdek" className="home-band home-story" aria-labelledby="home-mission-title">
        <div className="home-mission" data-enter lang="en">
          <h2 id="home-mission-title">{start.missie.titel}</h2>
          <div className="home-mission-copy">
            <p className="home-mission-lead">{start.missie.intro}</p>
            <p>{start.missie.tekst}</p>
          </div>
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
