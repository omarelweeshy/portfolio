"use client";
import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap, onIntroDone, isPhone, prefersReducedMotion } from "@/lib/motion";
import { profile } from "@/lib/content";
import HeroPicture from "./HeroPicture";
import TLink from "./TLink";

export default function Hero() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      gsap.set(q(".js-hide"), { visibility: "visible" });
      if (prefersReducedMotion()) return;

      // On phones CSS moves the first screen in, so nothing waits for this script.
      let off = () => {};
      if (!isPhone()) {
        const tl = gsap
          .timeline({ paused: true })
          .from(q(".hero-meta > *, .hero-foot > *"), { y: 24, autoAlpha: 0, duration: 1.1, stagger: 0.08, ease: "power3.out" }, 0.7);
        off = onIntroDone(() => tl.play());
      }

      gsap.fromTo(
        q(".hero-content"),
        { yPercent: 0, opacity: 1 },
        { yPercent: 12, opacity: 0, ease: "none", immediateRender: false, scrollTrigger: { trigger: root.current, start: "top top", end: "55% top", scrub: true } },
      );
      return () => off();
    },
    { scope: root },
  );

  return (
    <section className="hero" id="top" ref={root} aria-labelledby="hero-title">
      <HeroPicture />
      <div className="hero-content">
        <div className="hero-meta js-hide">
          <span>{profile.role}</span>
          <span>Based in {profile.location}</span>
          <span className="hero-status">
            <i /> Open to work
          </span>
        </div>
        {/* The picture and the 3D scene both spell the name, so these words show only when neither can. */}
        <h1 className="hero-name" id="hero-title" aria-label={profile.name}>
          <span className="hero-name-line" aria-hidden="true">
            Omar
          </span>
          <span className="hero-name-line" aria-hidden="true">
            Ashraf
          </span>
        </h1>
        <div className="hero-foot js-hide">
          <p>
            AI systems that do real work, <em>with a human in control.</em>
          </p>
          <span className="hero-note">Selected work, 2025 to 2026</span>
          <TLink className="hero-scroll" href="/#work">
            <span>Scroll</span>
            <i />
          </TLink>
        </div>
      </div>
    </section>
  );
}
