"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import "./hero-video.css";

export function HeroVideo() {
  const video = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const element = video.current;
    if (!element) return;
    let visible = true;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    function sync() {
      if (!element) return;
      if (!visible || document.hidden || motion.matches) element.pause();
      else void element.play().catch(() => {});
    }
    const observer = new IntersectionObserver(entries => {
      visible = entries[0]?.isIntersecting ?? false;
      sync();
    });
    observer.observe(element);
    document.addEventListener("visibilitychange", sync);
    motion.addEventListener("change", sync);
    sync();
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
      motion.removeEventListener("change", sync);
      element.pause();
    };
  }, []);
  return <div className="hero-video">
    <video ref={video} autoPlay muted loop playsInline preload="metadata" aria-hidden="true"
      disablePictureInPicture disableRemotePlayback tabIndex={-1}
      poster="/media/project-pitch-poster-20261216.jpg">
      <source src="/media/project-pitch.mp4?v=20261216-1830" type="video/mp4" />
    </video>
    <Link className="hero-film-link" href="/videos"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor" /></svg>View our films</Link>
  </div>;
}
