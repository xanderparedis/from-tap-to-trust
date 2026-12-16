"use client";

import Image from "next/image";
import Hls from "hls.js";
import { useCallback, useEffect, useRef, useState } from "react";

const films = [
  { title: "The project pitch", description: "A quick introduction to Trust your tap.", duration: "1:05", src: "/media/project-pitch-4k/index.m3u8", poster: "/media/project-pitch-poster-4k-20261216.jpg", label: "THE SHORT VERSION" },
  { title: "The full story", description: "From a first sip to testing, refilling and everything in between.", duration: "5:24", src: "/media/project-film-4k/index.m3u8", poster: "/media/project-film-poster-20261216.jpg", label: "TAKE A CLOSER LOOK" },
] as const;
type Film = (typeof films)[number];

export function FilmGallery() {
  const dialog = useRef<HTMLDialogElement>(null);
  const playerShell = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const stream = useRef<Hls | null>(null);
  const enteredFullscreen = useRef(false);
  const orientationLocked = useRef(false);
  const swipe = useRef<{ x: number; y: number } | null>(null);
  const [open, setOpen] = useState(false);
  const [mobileView, setMobileView] = useState(false);
  const [selected, setSelected] = useState<Film>(films[0]);
  const [failed, setFailed] = useState(false);

  const releasePlayer = useCallback(() => {
    stream.current?.destroy();
    stream.current = null;
    const element = video.current;
    if (element) {
      element.pause();
      element.removeAttribute("src");
      element.load();
    }
    setOpen(false);
    swipe.current = null;
    if (orientationLocked.current) {
      screen.orientation?.unlock();
      orientationLocked.current = false;
    }
  }, []);

  const closePlayer = useCallback(() => {
    const modal = dialog.current;
    modal?.close();
    releasePlayer();
    if (document.fullscreenElement === playerShell.current) void document.exitFullscreen().catch(() => {});
  }, [releasePlayer]);

  useEffect(() => {
    function fullscreenChanged() {
      if (document.fullscreenElement === playerShell.current) enteredFullscreen.current = true;
      else if (enteredFullscreen.current) {
        enteredFullscreen.current = false;
        closePlayer();
      }
    }
    document.addEventListener("fullscreenchange", fullscreenChanged);
    return () => { document.removeEventListener("fullscreenchange", fullscreenChanged); };
  }, [closePlayer]);

  useEffect(() => () => { stream.current?.destroy(); }, []);

  useEffect(() => {
    if (!open) return;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = overflow; };
  }, [open]);

  function openFilm(film: Film) {
    const element = video.current;
    if (!element || !dialog.current) return;
    setSelected(film);
    setFailed(false);
    setOpen(true);
    const mobile = window.matchMedia("(max-width: 700px), (pointer: coarse)").matches;
    setMobileView(mobile);
    element.muted = false;
    if (film.src.endsWith(".m3u8") && !element.canPlayType("application/vnd.apple.mpegurl") && Hls.isSupported()) {
      const hls = new Hls({ maxBufferLength: 12, backBufferLength: 8, maxBufferSize: 40000000 });
      stream.current = hls;
      hls.on(Hls.Events.ERROR, (_event, data) => { if (data.fatal) setFailed(true); });
      hls.loadSource(film.src);
      hls.attachMedia(element);
    } else {
      element.src = film.src;
      element.load();
    }
    dialog.current.showModal();
    if (mobile && playerShell.current?.requestFullscreen) {
      void playerShell.current.requestFullscreen({ navigationUI: "hide" }).then(async () => {
        if (!dialog.current?.open) { await document.exitFullscreen(); return; }
        const orientation = screen.orientation as ScreenOrientation & { lock?: (mode: string) => Promise<void> };
        try {
          await orientation.lock?.("landscape");
          orientationLocked.current = Boolean(orientation.lock);
          if (!dialog.current?.open && orientationLocked.current) {
            orientation.unlock();
            orientationLocked.current = false;
          }
        } catch { /* The portrait layout also presents the video in landscape. */ }
      }).catch(() => {});
    }
    // Keep playback in the click handler for mobile browsers.
    void element.play().catch(() => {});
  }

  return <>
    <div className="film-grid">
      {films.map(film => <button className="film-card" key={film.src} type="button"
        onClick={() => openFilm(film)} aria-label={`Watch ${film.title}`} aria-haspopup="dialog">
        <span className="film-poster">
          <Image src={film.poster} alt="" fill sizes="(max-width: 700px) 100vw, 50vw" />
          <span className="film-duration">{film.duration}</span>
          <span className="film-play" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z" fill="currentColor" /></svg></span>
        </span>
        <span className="film-copy"><span className="film-label">{film.label}</span>
          <span className="film-title">{film.title}</span><span className="film-description">{film.description}</span>
        </span>
      </button>)}
    </div>
    <dialog ref={dialog} className="film-dialog" data-mobile={mobileView} aria-labelledby="film-player-title"
      onClose={() => { if (!dialog.current?.open) closePlayer(); }}
      onCancel={event => { event.preventDefault(); closePlayer(); }}
      onClick={event => { if (!mobileView && event.target === dialog.current) closePlayer(); }}
      onPointerDownCapture={event => {
        if (mobileView && event.isPrimary && event.clientY < window.innerHeight * .35 && !(event.target as Element).closest("button")) {
          swipe.current = { x: event.clientX, y: event.clientY };
          event.currentTarget.setPointerCapture(event.pointerId);
        }
      }}
      onPointerCancel={() => { swipe.current = null; }}
      onPointerUpCapture={event => {
        const start = swipe.current;
        swipe.current = null;
        if (!start) return;
        const down = event.clientY - start.y;
        if (down > 80 && down > Math.abs(event.clientX - start.x) * 1.5) closePlayer();
      }}>
      <div ref={playerShell} className="film-player-shell">
        <div className="film-swipe-area" aria-hidden="true" />
        <div className="film-player-top"><h2 id="film-player-title">{selected.title}</h2>
          <button type="button" className="film-close" onClick={closePlayer} aria-label="Close video"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg></button>
        </div>
        <div className="film-video-plane"><video ref={video} controls controlsList={mobileView ? "nofullscreen" : undefined} playsInline preload="none" onError={() => setFailed(true)} aria-label={selected.title} /></div>
        {failed && <p className="film-error" role="alert">The video could not be loaded. <a href={selected.src}>Open the video directly</a>.</p>}
      </div>
    </dialog>
  </>;
}
