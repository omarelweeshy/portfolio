"use client";
import { useEffect, useRef } from "react";
import { WORLD_MEDIA, motionStore } from "@/lib/motion";

// Upright phones and tablets. A phone on its side gets the wide picture.
const UPRIGHT = "(max-width: 1023px) and (max-aspect-ratio: 4/5)";

/** The first screen as a picture: what phones, reduced motion and the first moments on a laptop see. On phones it moves. */
export default function HeroPicture() {
  const video = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const el = video.current!;
    const small = window.matchMedia(UPRIGHT);
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    let near = false;
    let settled = false;
    const sync = () => {
      if (settled && near && small.matches && motionStore.get() && !saveData) {
        if (!el.src) el.src = "/hero/phone.mp4";
        el.play().catch(() => {});
      } else el.pause();
      if (!small.matches) el.classList.remove("is-playing");
    };
    // The words come first. The clip starts loading once the page has nothing better to do.
    let wait: ReturnType<typeof setTimeout>;
    const later = () => {
      wait = setTimeout(() => {
        settled = true;
        sync();
      }, 1200);
    };
    if (document.readyState === "complete") later();
    else window.addEventListener("load", later, { once: true });
    const io = new IntersectionObserver(([e]) => {
      near = e.isIntersecting;
      sync();
    });
    io.observe(el);
    const off = motionStore.subscribe(sync);
    const show = () => el.classList.add("is-playing");
    el.addEventListener("playing", show);
    small.addEventListener("change", sync);
    return () => {
      clearTimeout(wait);
      window.removeEventListener("load", later);
      io.disconnect();
      off();
      el.removeEventListener("playing", show);
      small.removeEventListener("change", sync);
    };
  }, []);

  return (
    <div className="hero-picture" aria-hidden="true">
      <picture>
        <source media={WORLD_MEDIA} srcSet="/hero/sea.webp" />
        <source media="(max-aspect-ratio: 4/5)" srcSet="/hero/phone.webp" />
        <source media="(max-aspect-ratio: 3/2)" srcSet="/hero/tab.webp" />
        {/* Already the right size and format for each screen. */}
        <img src="/hero/desk.webp" alt="" fetchPriority="high" />
      </picture>
      <video ref={video} muted loop playsInline preload="none" tabIndex={-1} />
    </div>
  );
}
