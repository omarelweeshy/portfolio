"use client";
import Image from "next/image";
import { useEffect, useRef } from "react";
import type { Project } from "@/lib/content";
import { WORLD_MEDIA, motionStore, worldOk } from "@/lib/motion";
import { ForecastChart } from "./ForecastChart";

/** Drawings move only while they are on screen. */
function useLive() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current!;
    const io = new IntersectionObserver(([entry]) => {
      el.classList.toggle("is-live", entry.isIntersecting);
      if (entry.isIntersecting) el.classList.add("is-seen");
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return ref;
}

// Drawn in code for projects without a public screen to photograph. Always labelled "Illustration".
function Vision() {
  const ref = useLive();
  return (
    <div className="art art-vision" ref={ref}>
      <div className="art-grid">
        {Array.from({ length: 96 }, (_, i) => (
          <i key={i} />
        ))}
      </div>
      <div className="art-scan" />
      <div className="art-vision-label">
        <span className="art-kicker">DenseNet201 / transfer learning</span>
        <b>94.6%</b>
        <span>test accuracy</span>
      </div>
    </div>
  );
}

// An invented conversation in the assistant's own style.
function Receptionist() {
  const ref = useLive();
  return (
    <div className="art art-chat" ref={ref}>
      <div className="art-wave" aria-hidden="true">
        {Array.from({ length: 48 }, (_, i) => (
          <i key={i} style={{ "--h": `${22 + Math.round(Math.abs(Math.sin(i * 0.9) * Math.cos(i * 0.31)) * 78)}%`, "--d": `${(i % 9) * -0.17}s` } as React.CSSProperties} />
        ))}
      </div>
      <div className="art-talk" dir="rtl" lang="ar">
        <p className="is-caller">عايز أحجز appointment بكرة بعد العصر</p>
        <p>تمام، بكرة فاضي ٤:٣٠ و ٥:١٥. أنهي أنسب لحضرتك؟</p>
        <p className="is-caller">٥:١٥ كويس</p>
        <p>اتحجز لحضرتك بكرة ٥:١٥.</p>
      </div>
    </div>
  );
}

function Forecast({ live }: { live?: boolean }) {
  const ref = useLive();
  return (
    <div className="art art-forecast" ref={ref}>
      <ForecastChart live={live} />
    </div>
  );
}

type Props = {
  project: Project;
  sizes?: string;
  /** The one big picture on a project's own page. */
  priority?: boolean;
};

/** A project's picture. If it has a clip, the clip fades in while the picture is on screen. */
export default function ProjectVisual({ project, sizes = "(min-width: 1024px) 70vw, 100vw", priority }: Props) {
  const video = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const el = video.current;
    if (!el) return;
    // The 3D scene plays this clip on its own screen.
    const inScene = () => !!el.closest(".world") && window.matchMedia(WORLD_MEDIA).matches && worldOk();
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    let near = false;
    const sync = () => {
      if (near && motionStore.get() && !saveData && !inScene()) el.play().catch(() => {});
      else el.pause();
    };
    const io = new IntersectionObserver(
      ([entry]) => {
        near = entry.intersectionRatio > 0.35;
        sync();
      },
      { threshold: [0, 0.35, 0.6] },
    );
    io.observe(el);
    const off = motionStore.subscribe(sync);
    const show = () => el.classList.add("is-playing");
    el.addEventListener("playing", show);
    return () => {
      io.disconnect();
      off();
      el.removeEventListener("playing", show);
    };
  }, []);

  if (project.visual === "receptionist") return <Receptionist />;
  if (project.visual === "forecast") return <Forecast live={priority} />;
  if (project.visual === "vision" || !project.image) return <Vision />;
  return (
    <>
      <Image
        src={project.image}
        alt={`${project.name} on screen`}
        fill
        sizes={sizes}
        preload={priority}
        fetchPriority={priority ? "high" : undefined}
        className="project-img"
      />
      {project.video && (
        <video ref={video} className="project-video" src={project.video} muted loop playsInline preload="none" aria-hidden="true" tabIndex={-1} />
      )}
    </>
  );
}
