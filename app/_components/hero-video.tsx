"use client";

import { useEffect, useRef, useState } from "react";
import "./hero-video.css";

export function HeroVideo() {
  const video = useRef<HTMLVideoElement>(null);
  const player = useRef<HTMLDivElement>(null);
  const manualPlayback = useRef(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [inlinePlayer, setInlinePlayer] = useState(false);

  useEffect(() => {
    function updateFullscreen() {
      setFullscreen(document.fullscreenElement === player.current);
      if (!document.fullscreenElement && video.current) {
        manualPlayback.current = false;
        video.current.muted = true;
      }
    }
    document.addEventListener("fullscreenchange", updateFullscreen);
    return () => document.removeEventListener("fullscreenchange", updateFullscreen);
  }, []);

  useEffect(() => {
    if (!inlinePlayer) return;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function close(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      setInlinePlayer(false);
      manualPlayback.current = false;
      if (video.current) video.current.muted = true;
    }
    document.addEventListener("keydown", close);
    return () => {
      document.body.style.overflow = overflow;
      document.removeEventListener("keydown", close);
    };
  }, [inlinePlayer]);

  async function watchPitch() {
    const element = video.current;
    if (!element) return;
    if (fullscreen) {
      await document.exitFullscreen().catch(() => {});
      return;
    }
    if (inlinePlayer) {
      setInlinePlayer(false);
      manualPlayback.current = false;
      element.muted = true;
      return;
    }
    manualPlayback.current = true;
    element.muted = false;
    element.currentTime = 0;
    // Both calls originate in this click so mobile browsers retain the user gesture.
    const playback = element.play().catch(() => {});
    const mobileVideo = element as HTMLVideoElement & { webkitEnterFullscreen?: () => void };
    try {
      if (player.current?.requestFullscreen) await player.current.requestFullscreen();
      else if (mobileVideo.webkitEnterFullscreen) mobileVideo.webkitEnterFullscreen();
      else setInlinePlayer(true);
    } catch {
      setInlinePlayer(true);
    }
    await playback;
  }

  useEffect(() => {
    const element = video.current;
    if (!element) return;
    let visible = true;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    function sync() {
      if (!element) return;
      if (!visible || document.hidden || (motion.matches && !manualPlayback.current)) element.pause();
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

  return <div ref={player} className={"hero-video" + (inlinePlayer ? " is-inline-player" : "")}>
    <video ref={video} autoPlay muted loop controls playsInline preload="metadata" poster="/media/tyt-pitch-v5-poster.jpg"
      aria-label="Trust your tap — project pitch">
      <source src="/media/tyt-pitch-v5.mp4" type="video/mp4" />
      Your browser does not support this video. <a href="/media/tyt-pitch-v5.mp4">Download the video</a>.
    </video>
    <div className="hero-video-tools">
      <button className="hero-watch" type="button" onClick={watchPitch} aria-label={fullscreen ? "Exit fullscreen pitch" : inlinePlayer ? "Back to background video" : "Watch the pitch fullscreen with sound"}>
        <span aria-hidden="true">{fullscreen || inlinePlayer ? "\u00d7" : "\u25b6"}</span>
        {fullscreen ? "Exit fullscreen" : inlinePlayer ? "Back" : "Watch pitch"}
      </button>
    </div>
  </div>;
}
