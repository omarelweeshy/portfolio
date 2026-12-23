"use client";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import { gsap, onIntroDone, prefersReducedMotion, SplitText } from "@/lib/motion";
import { isDrawing, nextProject, previousProject, type Project } from "@/lib/content";
import { ForecastTest } from "./ForecastChart";
import Magnetic from "./Magnetic";
import Morph from "./Morph";
import ProjectVisual from "./ProjectVisual";
import Roll from "./Roll";
import Sea from "./Sea";
import TLink from "./TLink";

// Capitals are wider, so each one counts as a letter and a quarter.
const longestWord = (name: string) =>
  Math.max(...name.split(" ").map((w) => w.length + (w.match(/[A-Z]/g)?.length ?? 0) / 4));

export default function CaseStudy({ project }: { project: Project }) {
  const root = useRef<HTMLElement>(null);
  const router = useRouter();
  // The next picture is only offered for the move when it is the one clicked; otherwise it would
  // pair up with the same picture on the page the visitor came from.
  const [leaving, setLeaving] = useState(false);
  const next = nextProject(project.slug);
  const previous = previousProject(project.slug);
  const { study } = project;

  // Left and right arrows walk through the projects. The address is read at the key press: while a
  // page slides in, the one leaving still hears the keys, and would count from the wrong project.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey || document.querySelector(".menu:not([inert])")) return;
      if ((e.target as HTMLElement | null)?.closest("input, textarea, select, [contenteditable]")) return;
      const here = window.location.pathname.split("/").pop() ?? "";
      if (e.key === "ArrowRight") router.push(`/work/${nextProject(here).slug}`, { transitionTypes: ["nav-forward"] });
      if (e.key === "ArrowLeft") router.push(`/work/${previousProject(here).slug}`, { transitionTypes: ["nav-back"] });
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [router]);

  useGSAP(
    (_, contextSafe) => {
      const q = gsap.utils.selector(root);
      if (prefersReducedMotion()) {
        gsap.set(q(".js-hide"), { visibility: "visible" });
        return;
      }
      let split: SplitText | undefined;
      let off = () => {};
      let dead = false;
      document.fonts.ready.then(
        contextSafe!(() => {
          if (dead || !root.current) return;
          split = SplitText.create(q(".case-title span"), { type: "words,chars", mask: "words" });
          gsap.set(q(".js-hide"), { visibility: "visible" });
          const tl = gsap
            .timeline({ paused: true })
            .from(split.chars, { yPercent: 110, duration: 1.2, stagger: 0.022, ease: "expo.out" }, 0.15)
            .from(q(".case-rise"), { y: 28, autoAlpha: 0, duration: 1, stagger: 0.07, ease: "power3.out" }, 0.45);
          off = onIntroDone(() => tl.play());
        }),
      );

      gsap.to(q(".case-field"), { yPercent: 18, ease: "none", scrollTrigger: { trigger: q(".case-hero"), start: "top top", end: "bottom top", scrub: true } });
      // The picture starts as a card and opens to the full width of the screen.
      gsap.fromTo(
        q(".case-media"),
        { scale: 0.86, borderRadius: 10 },
        { scale: 1, borderRadius: 0, ease: "none", scrollTrigger: { trigger: q(".case-stage"), start: "top 85%", end: "top 8%", scrub: true } },
      );
      gsap.fromTo(q(".case-line i"), { scaleY: 0 }, { scaleY: 1, ease: "none", scrollTrigger: { trigger: q(".case-path"), start: "top 70%", end: "bottom 60%", scrub: true } });
      q(".case-steps li").forEach((li) => {
        gsap.to({}, { scrollTrigger: { trigger: li, start: "top 68%", toggleClass: "is-on", end: "max" } });
      });
      q(".case-shot").forEach((shot, i) => {
        gsap.from(shot, { clipPath: `inset(${i % 2 ? "0% 0% 0% 100%" : "0% 100% 0% 0%"})`, duration: 1.3, ease: "expo.out", scrollTrigger: { trigger: shot, start: "top 82%", once: true } });
      });
      gsap.fromTo(q(".case-next-media"), { scale: 0.8 }, { scale: 1, ease: "none", scrollTrigger: { trigger: q(".case-next"), start: "top bottom", end: "bottom bottom", scrub: true } });

      return () => {
        dead = true;
        off();
        split?.revert();
      };
    },
    { scope: root },
  );

  return (
    <article className="case" ref={root} style={{ "--tone": project.tone, "--l": longestWord(project.name) } as React.CSSProperties}>
      <header className="case-hero">
        <Sea className="case-field" tone={project.tone} from={[0.91, 0.5]} to={[0.86, 0.04]} tall={[[0.76, 0.95], [0.72, 0.1]]} />
        <div className="case-top js-hide">
          <TLink className="case-back case-rise" href="/work" move="back">
            <Roll>← All work</Roll>
          </TLink>
          <span className="case-rise">{project.category}</span>
          <span className="case-rise">{project.year}</span>
        </div>
        <h1 className="case-title js-hide" aria-label={project.name}>
          <span aria-hidden="true">{project.name}</span>
        </h1>
        <div className="case-intro js-hide">
          <p className="case-rise">{project.tagline}</p>
          <div className="case-actions case-rise">
            {project.demo && (
              <Magnetic>
                <a className="pill is-solid" href={project.demo} target="_blank" rel="noopener noreferrer">
                  <span>{project.demoLabel ?? "Open the live demo"} ↗</span>
                </a>
              </Magnetic>
            )}
            {project.repo && (
              <Magnetic>
                <a className="pill" href={project.repo} target="_blank" rel="noopener noreferrer">
                  <span>Read the code ↗</span>
                </a>
              </Magnetic>
            )}
          </div>
        </div>
      </header>

      <div className="case-stage">
        <Morph slug={project.slug}>
          <div className="case-media">
            <ProjectVisual project={project} sizes="100vw" priority />
            {isDrawing(project) && <span className="art-tag">Illustration</span>}
          </div>
        </Morph>
      </div>

      <section className="case-story section" aria-labelledby="story-title">
        <h2 id="story-title" className="case-lead" data-split>
          {study.problem}
        </h2>
        <div className="case-cols">
          <p data-reveal>{study.approach}</p>
          <dl data-reveal>
            <div>
              <dt>Status</dt>
              <dd>{project.status}</dd>
            </div>
            <div>
              <dt>Built with</dt>
              <dd>{project.stack.join(", ")}</dd>
            </div>
          </dl>
        </div>
      </section>

      <section className="case-steps section" aria-labelledby="steps-title">
        <h2 id="steps-title" className="display" data-split>
          How it <em>works</em>
        </h2>
        <div className="case-path">
          <span className="case-line" aria-hidden="true">
            <i />
          </span>
          <ol>
            {study.steps.map((s) => (
              <li key={s.title}>
                <h3>{s.title}</h3>
                <p>{s.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="case-numbers" aria-label="In numbers">
        <dl>
          {study.numbers.map((n) => (
            <div key={n.label} data-reveal>
              <dt>{n.label}</dt>
              <dd>{n.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      {project.visual === "forecast" && <ForecastTest />}
      {study.shots.length > 0 && (
        <section className={`case-shots section has-${study.shots.length}`} aria-label={`${project.name} screens`}>
          {study.shots.map((shot) => (
            <figure key={shot.src} className={shot.phone ? "case-shot is-phone" : "case-shot"}>
              <Image src={shot.src} alt={shot.alt} width={shot.phone ? 780 : 1600} height={shot.phone ? 1688 : 1000} sizes={shot.phone ? "(min-width: 861px) 32vw, 70vw" : "(min-width: 861px) 64vw, 100vw"} />
            </figure>
          ))}
        </section>
      )}

      <section className="case-ledger section" aria-labelledby="ledger-title">
        <h2 id="ledger-title" className="display" data-split>
          Good to <em>know</em>
        </h2>
        <div className="case-ledger-cols">
          <div data-reveal>
            <h3>What works</h3>
            <ul>
              {study.real.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </div>
          <div data-reveal>
            <h3>Limits</h3>
            <ul>
              {study.limits.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <nav className="case-next" aria-label="More projects" style={{ "--tone": next.tone, "--l": longestWord(next.name) } as React.CSSProperties}>
        <TLink className="case-next-link" href={`/work/${next.slug}`} move="morph" onClick={() => setLeaving(true)} data-cursor="Next">
          <Morph slug={leaving ? next.slug : undefined}>
            <span className="case-next-media" aria-hidden="true">
              <ProjectVisual project={{ ...next, video: undefined }} sizes="100vw" />
            </span>
          </Morph>
          <span className="case-next-copy">
            <span>Next project </span>
            <b>{next.name}</b>
          </span>
        </TLink>
        <div className="case-next-foot">
          <TLink href={`/work/${previous.slug}`} move="back">
            <Roll>{`← ${previous.name}`}</Roll>
          </TLink>
          <span className="case-keys">
            Or use <kbd>←</kbd> <kbd>→</kbd>
          </span>
          <TLink href="/work" move="back">
            <Roll>All work</Roll>
          </TLink>
        </div>
      </nav>
    </article>
  );
}
