"use client";
import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap, WORLD_MEDIA, worldOk } from "@/lib/motion";
import { homeOrder } from "@/lib/order";
import { isDrawing, projects } from "@/lib/content";
import Morph from "./Morph";
import ProjectVisual from "./ProjectVisual";
import Roll from "./Roll";
import TLink from "./TLink";

const featured = homeOrder.map((slug) => projects.find((p) => p.slug === slug)!);
const rest = projects.filter((p) => !homeOrder.includes(p.slug));
const pad = (n: number) => String(n).padStart(2, "0");

export default function Work() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      const q = gsap.utils.selector(root);

      mm.add(WORLD_MEDIA, () => {
        if (worldOk()) {
          // Over the 3D scene each caption comes and goes with its screen.
          const count = q(".work-count b")[0];
          const cards = q(".project") as HTMLElement[];
          cards.forEach((card, i) => {
            const parts = card.querySelectorAll(".project-info > *, .project-status, .art-tag");
            gsap
              .timeline({ scrollTrigger: { trigger: card, start: "top 38%", end: "bottom 72%", scrub: 0.4 } })
              // Opacity alone: hidden words would be lost to screen readers and the Tab key.
              .fromTo(parts, { y: 70, opacity: 0 }, { y: 0, opacity: 1, duration: 0.24, stagger: 0.03, ease: "power2.out" })
              .to(parts, { y: -50, opacity: 0, duration: 0.2, stagger: 0.02, ease: "power2.in" }, 0.86);
            gsap.to({}, { scrollTrigger: { trigger: card, start: "top center", end: "bottom center", onToggle: (self) => self.isActive && (count.textContent = pad(i + 1)) } });
          });
          gsap.fromTo(
            q(".work-progress"),
            { autoAlpha: 0 },
            { autoAlpha: 1, duration: 0.6, scrollTrigger: { trigger: cards[0], start: "top center", toggleActions: "play none none reverse" } },
          );
          gsap.to(q(".work-progress i"), {
            scaleX: 1,
            ease: "none",
            scrollTrigger: { trigger: cards[0], start: "top center", endTrigger: cards[cards.length - 1], end: "bottom bottom", scrub: true },
          });
          return;
        }
        const track = q(".work-track")[0] as HTMLElement;
        const count = q(".work-count b")[0];
        const cards = q(".project") as HTMLElement[];
        const distance = () => track.scrollWidth - window.innerWidth;
        const scroll = gsap.to(track, {
          x: () => -distance(),
          ease: "none",
          scrollTrigger: {
            trigger: root.current,
            pin: true,
            scrub: 0.8,
            end: () => "+=" + distance(),
            invalidateOnRefresh: true,
          },
        });
        gsap.to(q(".work-progress i"), {
          scaleX: 1,
          ease: "none",
          scrollTrigger: { trigger: root.current, start: "top top", end: () => "+=" + distance(), scrub: true },
        });
        cards.forEach((card, i) => {
          const st = { trigger: card, containerAnimation: scroll };
          gsap.fromTo(
            card.querySelector(".project-frame"),
            { clipPath: "inset(14% 16% 14% 16% round 4px)" },
            { clipPath: "inset(0% 0% 0% 0% round 4px)", ease: "none", scrollTrigger: { ...st, start: "left right", end: "left 35%", scrub: true } },
          );
          gsap.fromTo(
            card.querySelector(".project-media"),
            { xPercent: -6, scale: 1.14 },
            { xPercent: 6, scale: 1.14, ease: "none", scrollTrigger: { ...st, start: "left right", end: "right left", scrub: true } },
          );
          gsap.fromTo(
            card.querySelector("h3"),
            { xPercent: 22 },
            { xPercent: -4, ease: "none", scrollTrigger: { ...st, start: "left right", end: "right left", scrub: true } },
          );
          gsap.to({}, { scrollTrigger: { ...st, start: "left center", end: "right center", onToggle: (self) => self.isActive && (count.textContent = pad(i + 1)) } });
        });
      });

      mm.add("(max-width: 1023px) and (prefers-reduced-motion: no-preference)", () => {
        q(".project-frame").forEach((frame) => {
          gsap.fromTo(
            frame,
            { clipPath: "inset(10% 6% 10% 6% round 4px)" },
            { clipPath: "inset(0% 0% 0% 0% round 4px)", ease: "none", scrollTrigger: { trigger: frame, start: "top 95%", end: "top 45%", scrub: true } },
          );
        });
      });

      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section className="work" id="work" ref={root} aria-labelledby="work-title">
      <div className="work-track">
        <div className="work-intro">
          <h2 id="work-title" className="display">
            Things
            <br />I <em>shipped</em>
          </h2>
          <p>
            Working projects. Each has a page on how it works and what it cannot do yet.
          </p>
          <TLink className="text-link" href="/work">
            <Roll>{`See all ${projects.length} projects`}</Roll>
          </TLink>
        </div>

        {featured.map((p) => (
          <article className={`project project-${p.slug}`} key={p.slug} style={{ "--tone": p.tone } as React.CSSProperties} aria-labelledby={`${p.slug}-title`}>
            <div className="project-frame">
              {/* Same target as "How it works" below, so it is left out of the tab order. */}
              <TLink href={`/work/${p.slug}`} move="morph" data-cursor="Open" aria-hidden="true" tabIndex={-1}>
                <Morph slug={p.slug}>
                  <div className="project-morph">
                    <div className="project-media">
                      <ProjectVisual project={p} />
                    </div>
                  </div>
                </Morph>
              </TLink>
              {isDrawing(p) && <span className="art-tag">Illustration</span>}
              <span className="project-status">{p.status}</span>
            </div>
            <div className="project-info">
              <h3 id={`${p.slug}-title`}>{p.name}</h3>
              <p>{p.tagline}</p>
              {p.visual === "forecast" && (
                <p className="project-key">
                  <span>Last 60 days</span> <span>Next 30, with the range</span>
                </p>
              )}
              <div className="project-links">
                <TLink href={`/work/${p.slug}`} move="morph" aria-label={`${p.name}: how it works`}>
                  <Roll>How it works</Roll>
                </TLink>
                {p.demo && (
                  <a href={p.demo} target="_blank" rel="noopener noreferrer" aria-label={`${p.name}: ${p.demoLabel ?? "live demo"} (new tab)`}>
                    <Roll>{`${p.demoLabel ?? "Live demo"} ↗`}</Roll>
                  </a>
                )}
              </div>
            </div>
          </article>
        ))}

        <TLink className="work-outro" href="/work" data-cursor="All work">
          <span className="work-fan" aria-hidden="true">
            {rest.map((p, i) => (
              <span key={p.slug} style={{ "--i": i } as React.CSSProperties}>
                <ProjectVisual project={{ ...p, video: undefined }} sizes="320px" />
              </span>
            ))}
          </span>
          <span className="display">
            {rest.length} more <em>projects</em>
          </span>
        </TLink>
      </div>
      <div className="work-progress" aria-hidden="true">
        <span className="work-count">
          <b>01</b> / {pad(featured.length)}
        </span>
        <span className="work-bar">
          <i />
        </span>
      </div>
    </section>
  );
}
