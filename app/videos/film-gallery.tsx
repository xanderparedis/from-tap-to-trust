"use client";

import Image from "next/image";
import Hls from "hls.js";
import { useEffect, useRef, useState } from "react";

const films = [
  { title: "The project pitch", description: "A quick introduction to Trust your tap.", duration: "1:05", src: "/media/project-pitch.mp4?v=20261216-1830", poster: "/media/project-pitch-poster-20261216.jpg", label: "THE SHORT VERSION" },
  { title: "The full story", description: "From a first sip to testing, refilling and everything in between.", duration: "5:24", src: "/media/project-film-stream/index.m3u8", poster: "/media/project-film-poster-20261216.jpg", label: "TAKE A CLOSER LOOK" },
] as const;
type Film = (typeof films)[number];

export function FilmGallery() {
  const dialog = useRef<HTMLDialogElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const stream = useRef<Hls | null>(null);
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<Film>(films[0]);
  const [failed, setFailed] = useState(false);

  function releasePlayer() {
    stream.current?.destroy();
    stream.current = null;
    const element = video.current;
    if (element) {
      element.pause();
      element.removeAttribute("src");
      element.load();
    }
    setOpen(false);
  }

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
    element.muted = false;
    if (film.src.endsWith(".m3u8") && !element.canPlayType("application/vnd.apple.mpegurl") && Hls.isSupported()) {
      const hls = new Hls({ maxBufferLength: 30 });
      stream.current = hls;
      hls.on(Hls.Events.ERROR, (_event, data) => { if (data.fatal) setFailed(true); });
      hls.loadSource(film.src);
      hls.attachMedia(element);
    } else {
      element.src = film.src;
      element.load();
    }
    dialog.current.showModal();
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
    <dialog ref={dialog} className="film-dialog" aria-labelledby="film-player-title"
      onClose={releasePlayer} onClick={event => { if (event.target === dialog.current) dialog.current.close(); }}>
      <div className="film-player-shell">
        <div className="film-player-top"><h2 id="film-player-title">{selected.title}</h2>
          <button type="button" className="film-close" onClick={() => dialog.current?.close()} aria-label="Close video">✕</button>
        </div>
        <video ref={video} controls playsInline preload="none" onError={() => setFailed(true)} aria-label={selected.title} />
        {failed && <p className="film-error" role="alert">The video could not be loaded. <a href={selected.src}>Open the video directly</a>.</p>}
      </div>
    </dialog>
  </>;
}
