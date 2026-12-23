"use client";
import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap, SplitText, motionStore, onIntroDone, isPhone, prefersReducedMotion } from "@/lib/motion";
import { profile } from "@/lib/content";
import ShaderField from "./ShaderField";
import TLink from "./TLink";

export default function Hero() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    (_, contextSafe) => {
      const q = gsap.utils.selector(root);
      if (prefersReducedMotion()) {
        gsap.set(q(".js-hide"), { visibility: "visible" });
        return;
      }

      let split: SplitText | undefined;
      let off = () => {};
      let stopWeight = () => {};
      let dead = false;
      const start = contextSafe!(() => {
        if (dead || !root.current) return;
        split = SplitText.create(q(".hero-name-line"), { type: "chars", mask: "chars" });
        gsap.set(q(".js-hide"), { visibility: "visible" });
        const tl = gsap.timeline({ paused: true });
        tl.from(split.chars, { yPercent: 115, duration: 1.4, stagger: 0.045, ease: "expo.out" })
          .from(q(".hero-meta > *, .hero-foot > *"), { y: 24, autoAlpha: 0, duration: 1, stagger: 0.08, ease: "power3.out" }, 0.35)
          .from(q(".hero-rule"), { scaleX: 0, duration: 1.4, ease: "expo.inOut" }, 0.2);
        off = onIntroDone(() => tl.play());
        stopWeight = weigh(split.chars as HTMLElement[], root.current);
      });
      // On phones CSS shows the first screen and moves it in, so nothing waits for this script.
      if (!isPhone()) document.fonts.ready.then(start);

      // Scroll-out: name drifts apart and the field sinks.
      gsap
        .timeline({ scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true } })
        .to(q(".hero-name-line:first-child"), { xPercent: -8, ease: "none" }, 0)
        .to(q(".hero-name-line:last-child"), { xPercent: 8, ease: "none" }, 0)
        .to(q(".hero-content"), { yPercent: 25, autoAlpha: 0.2, ease: "none" }, 0)
        .to(q(".hero-field"), { yPercent: 20, scale: 1.1, ease: "none" }, 0);

      return () => {
        dead = true;
        off();
        stopWeight();
        split?.revert();
      };
    },
    { scope: root },
  );

  return (
    <section className="hero" id="top" ref={root} aria-labelledby="hero-title">
      <ShaderField className="hero-field" />
      <div className="hero-content">
        <div className="hero-meta js-hide">
          <span>{profile.role}</span>
          <span>Based in {profile.location}</span>
          <span className="hero-status">
            <i /> Open to work
          </span>
        </div>
        <h1 className="hero-name js-hide" id="hero-title" aria-label={profile.name}>
          <span className="hero-name-line" aria-hidden="true">
            Omar
          </span>
          <span className="hero-name-line" aria-hidden="true">
            Ashraf<em>*</em>
          </span>
        </h1>
        <div className="hero-rule js-hide" />
        <div className="hero-foot js-hide">
          <p>
            AI systems that do real work, <em>with a human in control.</em>
          </p>
          <span className="hero-note">*Selected work, 2025 to 2026</span>
          <TLink className="hero-scroll" href="/#work">
            <span>Scroll</span>
            <i />
          </TLink>
        </div>
      </div>
    </section>
  );
}

/** Letters thin out near the pointer, the way the contour lines behind them give way. */
function weigh(chars: HTMLElement[], area: HTMLElement) {
  if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return () => {};
  const base = 600;
  const now = chars.map(() => base);
  let px = -1e4;
  let py = -1e4;
  let boxes: { x: number; y: number }[] = [];
  const measure = () => {
    boxes = chars.map((c) => {
      const r = c.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    });
  };
  const move = (e: PointerEvent) => {
    px = e.clientX;
    py = e.clientY;
  };
  const leave = () => {
    px = py = -1e4;
  };
  let frame = 0;
  let still = true;
  const tick = () => {
    // Nothing to do until the pointer comes by, and again once every letter is back at its own weight.
    if (px === -1e4 && still) return;
    if (!motionStore.get() || window.scrollY > window.innerHeight) return;
    still = px === -1e4 && now.every((w) => Math.abs(w - base) < 0.5);
    if (frame++ % 12 === 0) measure();
    const reach = window.innerWidth * 0.26;
    chars.forEach((c, i) => {
      const d = Math.hypot(px - boxes[i].x, (py - boxes[i].y) * 0.8);
      const pull = Math.max(0, 1 - d / reach);
      const want = base - 330 * pull * pull;
      now[i] += (want - now[i]) * 0.12;
      const w = Math.round(now[i]);
      if (c.dataset.w !== String(w)) {
        c.dataset.w = String(w);
        c.style.fontWeight = String(w);
      }
    });
  };
  area.addEventListener("pointermove", move);
  area.addEventListener("pointerleave", leave);
  gsap.ticker.add(tick);
  return () => {
    area.removeEventListener("pointermove", move);
    area.removeEventListener("pointerleave", leave);
    gsap.ticker.remove(tick);
  };
}
