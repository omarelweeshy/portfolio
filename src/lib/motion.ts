"use client";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import type Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger, SplitText);

export { gsap, ScrollTrigger, SplitText };

export const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Phones go straight to the page: no opening titles, and the first screen is readable before any script runs. */
export const isPhone = () => typeof window !== "undefined" && window.matchMedia("(max-width: 767px)").matches;

/** Where the 3D scene on the home page runs. The same words are in globals.css, so keep them alike. */
export const WORLD_MEDIA = "(min-width: 1024px) and (prefers-reduced-motion: no-preference)";
let gpu: boolean | null = null;
/** False on computers that would have to draw the 3D scene without a graphics chip: they get the picture instead. */
export function worldOk() {
  if (typeof window === "undefined") return false;
  if (gpu === null) {
    const gl = document.createElement("canvas").getContext("webgl2", { failIfMajorPerformanceCaveat: true });
    // Some browsers say yes and then draw on the processor. The name gives them away.
    const info = gl?.getExtension("WEBGL_debug_renderer_info");
    const name = gl && info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : "";
    gpu = !!gl && !/swiftshader|llvmpipe|softpipe|software|basic render/i.test(name);
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
    document.documentElement.classList.toggle("no-world", !gpu);
  }
  return gpu;
}

// Lenis instance shared across components (set by SmoothScroll).
let lenis: Lenis | null = null;
export const setLenis = (instance: Lenis | null) => {
  lenis = instance;
};
export const getLenis = () => lenis;

export function scrollToTarget(target: string | number, immediate = false) {
  if (lenis) {
    lenis.scrollTo(target, immediate ? { immediate: true, force: true } : { duration: 1.6 });
    return;
  }
  if (typeof target === "number") window.scrollTo({ top: target });
  else document.querySelector(target)?.scrollIntoView();
}

// The preloader plays once per tab. It announces when the page is revealed so the hero can start.
const INTRO_KEY = "intro-seen";
let introDone = false;
const listeners = new Set<() => void>();
export const isIntroDone = () => introDone;
export function introSeen() {
  if (introDone) return true;
  try {
    return sessionStorage.getItem(INTRO_KEY) === "1";
  } catch {
    return false;
  }
}
export function markIntroDone() {
  if (introDone) return;
  introDone = true;
  try {
    sessionStorage.setItem(INTRO_KEY, "1");
  } catch {
    // Private mode without storage: the intro simply plays again on the next full load.
  }
  listeners.forEach((fn) => fn());
  listeners.clear();
}
export function onIntroDone(fn: () => void) {
  if (introDone) {
    fn();
    return () => {};
  }
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

// Visitor switch for background motion (clips and the contour field), remembered in this browser.
const MOTION_KEY = "motion";
const motionListeners = new Set<() => void>();
let motionOn: boolean | null = null;
export const motionStore = {
  get(): boolean {
    if (motionOn === null) {
      let saved: string | null = null;
      try {
        saved = localStorage.getItem(MOTION_KEY);
      } catch {
        // Storage blocked: fall back to the system preference.
      }
      motionOn = saved ? saved === "on" : !prefersReducedMotion();
    }
    return motionOn;
  },
  set(on: boolean) {
    motionOn = on;
    try {
      localStorage.setItem(MOTION_KEY, on ? "on" : "off");
    } catch {
      // Not remembered, but still applied to this visit.
    }
    motionListeners.forEach((fn) => fn());
  },
  subscribe(fn: () => void) {
    motionListeners.add(fn);
    return () => {
      motionListeners.delete(fn);
    };
  },
};
