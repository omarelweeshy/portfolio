"use client";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { gsap, prefersReducedMotion } from "@/lib/motion";
import { kinds, projects, type Kind } from "@/lib/content";
import Morph from "./Morph";
import ProjectVisual from "./ProjectVisual";
import TLink from "./TLink";

const WIDE = "(min-width: 1024px) and (hover: hover) and (pointer: fine)";
const onWide = (fn: () => void) => {
  const mq = window.matchMedia(WIDE);
  mq.addEventListener("change", fn);
  return () => mq.removeEventListener("change", fn);
};

/** Every project as one big list. On a computer the picture follows the pointer; on a phone it sits in the row. */
export default function WorkIndex() {
  const [kind, setKind] = useState<Kind | "all">("all");
  const [active, setActive] = useState<string | null>(null);
  const wide = useSyncExternalStore(
    onWide,
    () => window.matchMedia(WIDE).matches,
    () => false,
  );
  const list = useRef<HTMLUListElement>(null);
  const float = useRef<HTMLDivElement>(null);
  const shown = projects.filter((p) => kind === "all" || p.kinds.includes(kind));

  useEffect(() => {
    const el = float.current;
    if (!el || !wide) return;
    const still = prefersReducedMotion();
    const x = gsap.quickTo(el, "x", { duration: still ? 0 : 0.7, ease: "power3" });
    const y = gsap.quickTo(el, "y", { duration: still ? 0 : 0.7, ease: "power3" });
    const tilt = gsap.quickTo(el, "rotation", { duration: 0.6, ease: "power3" });
    let lastX = window.innerWidth / 2;
    const move = (e: PointerEvent) => {
      const w = el.offsetWidth;
      const h = el.offsetHeight;
      x(Math.min(window.innerWidth - w - 24, Math.max(window.innerWidth * 0.36, e.clientX + 40)));
      y(Math.min(window.innerHeight - h - 24, Math.max(24, e.clientY - h / 2)));
      if (!still) {
        tilt(gsap.utils.clamp(-7, 7, (e.clientX - lastX) * 0.45));
        lastX = e.clientX;
      }
    };
    window.addEventListener("pointermove", move);
    return () => window.removeEventListener("pointermove", move);
  }, [wide]);

  useEffect(() => {
    if (prefersReducedMotion() || !list.current) return;
    const tween = gsap.fromTo(list.current.children, { y: 36, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.8, stagger: 0.04, ease: "power3.out", clearProps: "transform" });
    return () => {
      tween.progress(1).kill();
    };
  }, [kind]);

  return (
    <div className="index">
      <div className="index-filters" role="group" aria-label="Filter projects">
        {[{ id: "all" as const, label: "Everything" }, ...kinds].map((k) => (
          <button key={k.id} type="button" aria-pressed={kind === k.id} onClick={() => setKind(k.id)}>
            {k.label}
            <sup>{k.id === "all" ? projects.length : projects.filter((p) => p.kinds.includes(k.id as Kind)).length}</sup>
          </button>
        ))}
      </div>
      <p className="sr-only" role="status">
        {shown.length} projects shown
      </p>
      <ul className="index-list" ref={list} onPointerLeave={() => setActive(null)}>
        {shown.map((p, i) => (
          <li key={p.slug} style={{ "--tone": p.tone } as React.CSSProperties} data-on={active === p.slug || undefined}>
            <TLink href={`/work/${p.slug}`} move="morph" className="index-row" onPointerEnter={() => setActive(p.slug)} onFocus={() => setActive(p.slug)} onBlur={() => setActive(null)}>
              {!wide && (
                <Morph slug={p.slug}>
                  <span className="index-thumb">
                    <ProjectVisual project={{ ...p, video: undefined }} sizes="(min-width: 700px) 50vw, 100vw" priority={i === 0} />
                  </span>
                </Morph>
              )}
              <h2>{p.name}</h2>
              <span className="index-tagline">{p.tagline}</span>
              <span className="index-meta">
                {p.category.split(" / ")[0]}
                <i>{p.year}</i>
              </span>
            </TLink>
          </li>
        ))}
      </ul>
      {wide && (
        <div className={active ? "index-float is-on" : "index-float"} ref={float} aria-hidden="true">
          {projects.map((p) => (
            <Morph key={p.slug} slug={active === p.slug ? p.slug : undefined}>
              <div className={active === p.slug ? "index-pic is-on" : "index-pic"}>{(active === p.slug || p.image) && <ProjectVisual project={{ ...p, video: undefined }} sizes="460px" />}</div>
            </Morph>
          ))}
        </div>
      )}
    </div>
  );
}
