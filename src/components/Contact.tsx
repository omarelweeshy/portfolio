"use client";
import { useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import { profile } from "@/lib/content";
import { gsap, prefersReducedMotion, scrollToTarget } from "@/lib/motion";
import LocalTime from "./LocalTime";
import Magnetic from "./Magnetic";
import Roll from "./Roll";
import Sea from "./Sea";

export default function Contact() {
  const root = useRef<HTMLDivElement>(null);
  const [copied, setCopied] = useState(false);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.fromTo(".contact-dawn", { opacity: 1 }, { opacity: 0, ease: "power1.in", scrollTrigger: { trigger: root.current, start: "top bottom", end: "top 25%", scrub: true } });
    },
    { scope: root },
  );

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${profile.email}`;
    }
  };

  return (
    <div className="contact-clip" id="contact" ref={root} data-sea>
      <footer className="contact" aria-labelledby="contact-title">
        {/* First light: the sun comes up as this screen does. */}
        <Sea tone="#ffa766" from={[0.8, -0.08]} to={[0.76, 0.34]} tall={[[0.74, -0.08], [0.7, 0.8]]} horizon={0.4} stars={0.6} />
        <div className="contact-top">
          <span className="label">Contact</span>
          <span className="hero-status">
            <i /> Taking on new projects
          </span>
        </div>
        <h2 id="contact-title" className="contact-title">
          Have a problem
          <br />
          worth <em>solving?</em>
        </h2>
        <div className="contact-actions">
          <Magnetic strength={0.45}>
            <a className="contact-cta" href={`mailto:${profile.email}`} data-cursor="Say hi">
              <span>Let’s talk</span>
            </a>
          </Magnetic>
          <button className="contact-email" onClick={copy} aria-live="polite">
            <span>{copied ? "Copied to clipboard" : profile.email}</span>
            <small>{copied ? "✓" : "Copy"}</small>
          </button>
        </div>
        <div className="contact-bottom">
          <span>© {new Date().getFullYear()} Omar Ashraf</span>
          <span>
            Cairo <LocalTime />
          </span>
          <nav aria-label="Social">
            <a href={profile.github} target="_blank" rel="noopener noreferrer">
              <Roll>GitHub</Roll>
            </a>
            <a href={profile.linkedin} target="_blank" rel="noopener noreferrer">
              <Roll>LinkedIn</Roll>
            </a>
            <a href={`mailto:${profile.email}`}>
              <Roll>Email</Roll>
            </a>
            <a
              href="#top"
              onClick={(e) => {
                e.preventDefault();
                scrollToTarget(0);
              }}
            >
              <Roll>Top ↑</Roll>
            </a>
          </nav>
        </div>
      </footer>
      <span className="contact-dawn" aria-hidden="true" />
    </div>
  );
}
