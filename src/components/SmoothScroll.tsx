"use client";
import { useEffect, useLayoutEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import { gsap, ScrollTrigger, getLenis, markIntroDone, prefersReducedMotion, scrollToTarget, setLenis } from "@/lib/motion";

/** Smooth scrolling, and where each page starts: the top, a #section, or where Back left it. */
export default function SmoothScroll() {
  const pathname = usePathname();
  const current = useRef(pathname);
  const saved = useRef(new Map<string, number>());
  const popped = useRef(false);
  const target = useRef<number | null>(null);
  const first = useRef(true);

  useEffect(() => {
    history.scrollRestoration = "manual";
    const onPop = () => {
      popped.current = true;
    };
    const onScroll = () => saved.current.set(current.current, window.scrollY);
    // Capture: on Back, React can switch the page before ordinary popstate listeners run.
    window.addEventListener("popstate", onPop, true);
    window.addEventListener("scroll", onScroll, { passive: true });
    let stop = () => {};
    if (!prefersReducedMotion()) {
      const lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 1 });
      lenis.on("scroll", ScrollTrigger.update);
      const tick = (time: number) => lenis.raf(time * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
      setLenis(lenis);
      stop = () => {
        gsap.ticker.remove(tick);
        lenis.destroy();
        setLenis(null);
      };
    }
    return () => {
      window.removeEventListener("popstate", onPop, true);
      window.removeEventListener("scroll", onScroll);
      stop();
    };
  }, []);

  // Decided at the moment the page switches: a late scroll event from the page being left must not
  // be saved as this page's position, nor the other way round.
  useLayoutEffect(() => {
    target.current = popped.current ? (saved.current.get(pathname) ?? 0) : null;
    popped.current = false;
    current.current = pathname;
  }, [pathname]);

  useEffect(() => {
    const isFirst = first.current;
    first.current = false;
    // Someone who lands on a project first should not get the opening titles on the way home.
    if (pathname !== "/") markIntroDone();
    const back = target.current !== null;
    const y = target.current ?? 0;
    const hash = window.location.hash;
    let frame = 0;
    // Two frames: pinned sections must add their height before a position on the page means anything.
    frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => {
        ScrollTrigger.refresh();
        const lenis = getLenis();
        lenis?.resize();
        if (!document.documentElement.classList.contains("is-loading")) lenis?.start();
        if (!back && hash && document.querySelector(hash)) scrollToTarget(hash, true);
        else if (!isFirst) scrollToTarget(y, true);
      });
    });
    return () => cancelAnimationFrame(frame);
  }, [pathname]);

  return null;
}
