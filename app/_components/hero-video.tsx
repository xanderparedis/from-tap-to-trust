"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import Hls from "hls.js";
import "./hero-video.css";

export function HeroVideo() {
  const video = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const element = video.current;
    if (!element) return;
    let visible = true;
    let stream: Hls | null = null;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    function sync() {
      if (!element) return;
      if (!visible || document.hidden || motion.matches) element.pause();
      else void element.play().catch(() => {});
    }
    const source = "/media/project-pitch-4k/index.m3u8";
    if (element.canPlayType("application/vnd.apple.mpegurl")) {
      element.src = source;
      element.addEventListener("loadedmetadata", sync);
    } else if (Hls.isSupported()) {
      stream = new Hls({ maxBufferLength: 12, backBufferLength: 8, maxBufferSize: 40000000 });
      stream.on(Hls.Events.MANIFEST_PARSED, sync);
      stream.loadSource(source);
      stream.attachMedia(element);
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
      element.removeEventListener("loadedmetadata", sync);
      stream?.destroy();
    };
  }, []);
  return <div className="hero-video">
    <video ref={video} autoPlay muted loop playsInline preload="metadata" aria-hidden="true"
      disablePictureInPicture disableRemotePlayback tabIndex={-1}
      poster="/media/project-pitch-poster-4k-20261216.jpg" />
    <Link className="hero-film-link" href="/videos"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor" /></svg>View our films</Link>
  </div>;
}
