"use client";

import { useEffect, useRef } from "react";

const restingWave = "M0 50 Q150 24 300 50 T600 50 T900 50 T1200 50 V100 H0Z";
const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));

/** A bounded spring surface. Only visible water animates; no React renders per frame. */
export function WaterSurface({ className = "" }: { className?: string }) {
  const surface = useRef<HTMLSpanElement>(null);
  const front = useRef<SVGPathElement>(null);
  const back = useRef<SVGPathElement>(null);

  useEffect(() => {
    const element = surface.current;
    if (!element) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const heights = Array<number>(49).fill(0);
    const speeds = Array<number>(49).fill(0);
    let visible = false;
    let frame = 0;
    let lastFrame = 0;
    let lastScroll = window.scrollY;
    let lastScrollTime = performance.now();
    let lastPointer: { x: number; y: number } | null = null;
    let bounds = element.getBoundingClientRect();

    function path(time: number, rear: boolean) {
      const points = heights.map((height, index) => {
        const x = index * 25;
        const baseline = 50 + Math.sin(index / 48 * Math.PI * 3 + time * .00055 + (rear ? 1.8 : 0)) * (rear ? 12 : 9);
        return [x, clamp(baseline + height * (rear ? .6 : 1), 8, 88)];
      });
      let d = `M0 ${points[0][1].toFixed(2)}`;
      for (let index = 1; index < points.length; index++) {
        const previous = points[index - 1];
        const point = points[index];
        d += ` Q${previous[0]} ${previous[1].toFixed(2)} ${(previous[0] + point[0]) / 2} ${((previous[1] + point[1]) / 2).toFixed(2)}`;
      }
      return d + ` L1200 ${points[48][1].toFixed(2)} V100 H0Z`;
    }
    function animate(time: number) {
      frame = 0;
      if (!visible || motion.matches || document.hidden) { lastFrame = 0; return; }
      const dt = lastFrame ? clamp((time - lastFrame) / 16.67, .2, 1.5) : 1;
      lastFrame = time;
      for (let index = 0; index < heights.length; index++) {
        const left = heights[Math.max(0, index - 1)];
        const right = heights[Math.min(48, index + 1)];
        speeds[index] = clamp((speeds[index] + (-heights[index] * .018 + (left + right - 2 * heights[index]) * .14) * dt) * Math.pow(.93, dt), -12, 12);
      }
      for (let index = 0; index < heights.length; index++) heights[index] = clamp(heights[index] + speeds[index] * dt, -34, 34);
      front.current?.setAttribute("d", path(time, false));
      back.current?.setAttribute("d", path(time, true));
      frame = requestAnimationFrame(animate);
    }
    function sync() {
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      lastFrame = 0;
      if (motion.matches) {
        heights.fill(0); speeds.fill(0);
        front.current?.setAttribute("d", restingWave);
        back.current?.setAttribute("d", restingWave);
      } else if (visible && !document.hidden) frame = requestAnimationFrame(animate);
    }
    function scroll() {
      const time = performance.now();
      const delta = window.scrollY - lastScroll;
      const velocity = delta / Math.max(16, time - lastScrollTime) * 16;
      lastScroll = window.scrollY; lastScrollTime = time;
      bounds = element!.getBoundingClientRect();
      if (!visible || motion.matches || document.hidden) return;
      const impulse = clamp(velocity / 10, -9, 9);
      for (let index = 0; index < speeds.length; index++) speeds[index] += -impulse * Math.sin(index / 48 * Math.PI);
    }
    function pointer(event: PointerEvent) {
      if (event.pointerType !== "mouse" || !visible || motion.matches || document.hidden) return;
      const nearWater = Math.abs(event.clientY - (bounds.top + bounds.height / 2)) < 150;
      if (!nearWater) { lastPointer = null; return; }
      const index = clamp((event.clientX - bounds.left) / Math.max(1, bounds.width) * 48, 0, 48);
      const impulse = lastPointer ? clamp((event.clientY - lastPointer.y) * .12 + Math.abs(event.clientX - lastPointer.x) * .025, -3, 3) : 1;
      for (let point = 0; point < speeds.length; point++) speeds[point] += impulse * Math.exp(-Math.pow((point - index) / 4, 2));
      lastPointer = { x: event.clientX, y: event.clientY };
    }
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; bounds = element.getBoundingClientRect(); sync(); }, { rootMargin: "100px" });
    observer.observe(element);
    window.addEventListener("scroll", scroll, { passive: true });
    window.addEventListener("pointermove", pointer, { passive: true });
    window.addEventListener("resize", scroll);
    document.addEventListener("visibilitychange", sync);
    motion.addEventListener("change", sync);
    return () => {
      observer.disconnect(); cancelAnimationFrame(frame);
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("pointermove", pointer);
      window.removeEventListener("resize", scroll);
      document.removeEventListener("visibilitychange", sync);
      motion.removeEventListener("change", sync);
    };
  }, []);

  return <span ref={surface} className={"water-surface " + className} aria-hidden="true">
    <svg viewBox="0 0 1200 100" preserveAspectRatio="none" focusable="false"><path ref={back} className="water-surface-back" d={restingWave}/><path ref={front} className="water-surface-front" d={restingWave}/></svg>
  </span>;
}
