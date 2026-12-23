"use client";
import { useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import { gsap, getLenis, introSeen, isIntroDone, isPhone, markIntroDone, prefersReducedMotion } from "@/lib/motion";

const words = ["Automation", "Prediction", "Retrieval", "Judgment"];

/** Opening titles. Once per tab: coming back to the home page goes straight in. */
export default function Preloader() {
  const root = useRef<HTMLDivElement>(null);
  const [gone, setGone] = useState(isIntroDone);

  useGSAP(
    () => {
      const el = root.current;
      if (!el) return;
      const done = () => {
        document.documentElement.classList.remove("is-loading");
        getLenis()?.start();
        setGone(true);
      };
      if (prefersReducedMotion() || isPhone() || introSeen() || window.location.hash) {
        markIntroDone();
        done();
        return;
      }

      window.scrollTo(0, 0);
      document.documentElement.classList.add("is-loading");
      getLenis()?.stop();

      gsap
        .timeline({ onComplete: done })
        .to(".preloader-bar i", { scaleX: 1, duration: 1.15, ease: "power3.inOut" }, 0)
        .to(".preloader-word", { yPercent: (-100 / words.length) * (words.length - 1), duration: 1.05, ease: `steps(${words.length - 1})` }, 0.05)
        .to(".preloader-inner", { yPercent: -30, autoAlpha: 0, duration: 0.45, ease: "power3.in" })
        .add(markIntroDone, "-=0.1")
        .to(el, { clipPath: "inset(0 0 100% 0)", duration: 0.95, ease: "expo.inOut" }, "-=0.15");
      return () => document.documentElement.classList.remove("is-loading");
    },
    { scope: root },
  );

  if (gone) return null;
  return (
    <div className="preloader" ref={root} aria-hidden="true">
      <div className="preloader-inner">
        <div className="preloader-top">
          <span>Omar Ashraf</span>
          <span>Cairo</span>
        </div>
        <div className="preloader-words">
          <div className="preloader-word">
            {words.map((w) => (
              <span key={w}>{w}</span>
            ))}
          </div>
        </div>
        <div className="preloader-bar">
          <i />
        </div>
      </div>
    </div>
  );
}
