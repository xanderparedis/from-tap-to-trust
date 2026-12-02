"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AppIcon } from "./app-icon";
import "./newsletter-carousel.css";

type Entry = {
  rubriek: string;
  titel: string;
  tekst: string;
  beeldPlaceholder?: string;
  afbeelding?: { pad: string; alt: string } | null;
  link?: { adres: string; tekst: string } | null;
  inhoud?: { titel: string; tekst: string }[];
};

function ArticlePhoto({ entry }: { entry: Entry }) {
  return entry.afbeelding ? <Image className="news-photo" src={entry.afbeelding.pad}
    alt={entry.afbeelding.alt} width={880} height={550} /> :
    <div className="news-photo news-photo-placeholder">
      <span>Photo to follow</span><span>{entry.beeldPlaceholder ?? "Article photo"}</span>
    </div>;
}

export function NewsletterCarousel({ entries }: { entries: Entry[] }) {
  const rail = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const [active, setActive] = useState<Entry | null>(null);
  const [edges, setEdges] = useState({ start: true, end: false });

  useEffect(() => {
    const element = rail.current;
    if (!element) return;
    function measure() {
      if (!element) return;
      setEdges({ start: element.scrollLeft <= 2, end: element.scrollLeft + element.clientWidth >= element.scrollWidth - 2 });
    }
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    element.addEventListener("scroll", measure, { passive: true });
    return () => { observer.disconnect(); element.removeEventListener("scroll", measure); };
  }, []);

  useEffect(() => {
    if (!active) return;
    const element = dialog.current;
    if (!element) return;
    element.showModal();
    element.scrollTop = 0;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = previousOverflow; };
  }, [active]);

  function move(direction: number) {
    const element = rail.current;
    if (!element) return;
    const card = element.querySelector<HTMLElement>(".news-card");
    const gap = Number.parseFloat(getComputedStyle(element).columnGap) || 0;
    element.scrollBy({ left: direction * ((card?.offsetWidth ?? element.clientWidth) + gap),
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  }

  return <div className="news-carousel">
    <div className="news-controls">
      <p>Browse the latest stories</p>
      <div>
        <button type="button" aria-label="Previous articles" aria-controls="newsletter-articles" disabled={edges.start} onClick={() => move(-1)}><span aria-hidden="true">←</span></button>
        <button type="button" aria-label="Next articles" aria-controls="newsletter-articles" disabled={edges.end} onClick={() => move(1)}><span aria-hidden="true">→</span></button>
      </div>
    </div>
    <div className="news-rail" id="newsletter-articles" ref={rail} role="region" aria-label="Newsletter articles" tabIndex={0}>
      {entries.map(entry => <article className="news-card" key={entry.titel}>
        <ArticlePhoto entry={entry} />
          <div className="news-card-copy">
            <p className="news-category">{entry.rubriek}</p>
            <h3>{entry.titel}</h3>
            <p className="news-excerpt">{entry.tekst}</p>
            <button type="button" className="news-read" aria-label={`Read article: ${entry.titel}`} aria-haspopup="dialog" onClick={() => setActive(entry)}>Read article <AppIcon name="arrow" /></button>
          </div>
      </article>)}
    </div>
    <dialog ref={dialog} className="news-dialog" aria-labelledby="news-article-title" onClose={() => setActive(null)}
      onClick={event => { if (event.target === event.currentTarget) dialog.current?.close(); }}>
      {active && <div className="news-article">
        <button type="button" className="news-close" aria-label="Close article" onClick={() => dialog.current?.close()}>×</button>
        <ArticlePhoto entry={active} />
        <div className="news-article-copy">
          <p className="news-category">{active.rubriek}</p>
          <h2 id="news-article-title">{active.titel}</h2>
          <p className="news-article-intro">{active.tekst}</p>
          {active.inhoud?.map(part => <section key={part.titel}><h3>{part.titel}</h3><p>{part.tekst}</p></section>)}
          {active.link && <Link className="text-link" href={active.link.adres}>{active.link.tekst} ↗</Link>}
        </div>
      </div>}
    </dialog>
  </div>;
}
