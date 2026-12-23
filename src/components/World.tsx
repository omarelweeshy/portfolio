"use client";
import { useEffect, useRef } from "react";
import { projects } from "@/lib/content";
import { ScrollTrigger, WORLD_MEDIA, motionStore, onIntroDone, scrollToTarget, worldOk } from "@/lib/motion";
import { homeOrder } from "@/lib/order";
import type { World as Scene } from "./world/scene";

const FIRST_STOP = 4;
/** Seconds of a clip that say nothing on a big screen: a black section, a page still loading. */
const skip: Record<string, [number, number]> = { sirab: [2.4, 5.9], clientflow: [2.6, 5] };

/**
 * The 3D scene behind the first half of the home page. The words, links and buttons are ordinary page content
 * scrolling over it. This only turns the scroll position into a place for the camera.
 */
export default function World({ children }: { children: React.ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current!;
    const mq = window.matchMedia(WORLD_MEDIA);
    let stop = () => {};

    const start = () => {
      let dead = false;
      let scene: Scene | undefined;
      // A fresh one each time: a canvas whose graphics memory was handed back cannot be used again.
      const canvas = document.createElement("canvas");
      stage.current!.append(canvas);
      const off: (() => void)[] = [];

      // Scroll positions and the camera place that belongs to each. Between two of them it glides.
      let marks: [number, number][] = [[0, 0]];
      const measure = () => {
        const vh = window.innerHeight;
        const top = (q: string | Element) => {
          const n = typeof q === "string" ? el.querySelector(q)! : q;
          return n.getBoundingClientRect().top + window.scrollY;
        };
        const cards = [...el.querySelectorAll(".project")];
        marks = [[0, 0], [vh * 1.15, 1], [top(".statement") + vh * 0.2, 2.5], [top(".work-intro") + vh * 0.1, 3.1]];
        cards.forEach((c, i) => {
          const t = top(c);
          marks.push([t - vh * 0.05, FIRST_STOP + i * 2], [t + c.getBoundingClientRect().height - vh * 0.9, FIRST_STOP + i * 2]);
        });
        marks.push([top(".work-outro"), FIRST_STOP + cards.length * 2 - 1]);
        travel();
      };
      const travel = () => {
        const y = window.scrollY;
        let i = marks.findIndex((m) => m[0] > y);
        if (i < 0) i = marks.length;
        const a = marks[Math.max(0, i - 1)];
        const b = marks[Math.min(marks.length - 1, i)];
        const f = b[0] > a[0] ? (y - a[0]) / (b[0] - a[0]) : 0;
        scene?.travel(a[1] + (b[1] - a[1]) * (a[1] >= FIRST_STOP ? f * f * (3 - 2 * f) : f));
      };
      // The clickable areas and captions sit where the screens are.
      const place = () => {
        const cards = el.querySelectorAll<HTMLElement>(".project");
        scene?.boxes().forEach((b, i) => {
          for (const k of ["left", "top", "width", "height"] as const) cards[i].style.setProperty(`--${k}`, `${(b[k] * 100).toFixed(2)}%`);
          cards[i].dataset.side = b.side > 0 ? "right" : "left";
        });
      };

      import("./world/scene").then(async ({ createWorld }) => {
        if (dead) return;
        const screens = homeOrder.map((slug) => {
          const p = projects.find((x) => x.slug === slug)!;
          return { slug, tone: p.tone, image: p.image, video: p.video, skip: skip[slug], kind: p.visual === "receptionist" ? ("bars" as const) : p.visual === "forecast" ? ("ridge" as const) : undefined };
        });
        // If the graphics driver refuses, this throws and the page stays with its ordinary pictures.
        const s = await createWorld(
          canvas,
          screens,
          () => {
            el.classList.add("is-ready");
            off.push(onIntroDone(() => scene?.rise()));
          },
          () => requestAnimationFrame(place),
          // Still crawling after giving up all it can: the pictures are the better page here.
          () => stop(),
        );
        if (dead) {
          s.stop();
          return;
        }
        scene = s;
        place();
        s.calm(!motionStore.get());
        off.push(motionStore.subscribe(() => s.calm(!motionStore.get())));

        let near = false;
        const run = () => s.play(near && !document.hidden);
        const io = new IntersectionObserver(([e]) => {
          near = e.isIntersecting;
          run();
        });
        io.observe(el);
        document.addEventListener("visibilitychange", run);
        const move = (e: PointerEvent) => s.point((e.clientX / window.innerWidth) * 2 - 1, 1 - (e.clientY / window.innerHeight) * 2);
        window.addEventListener("pointermove", move, { passive: true });
        // Tabbing to a project's links takes the camera to its screen.
        const focus = (e: FocusEvent) => {
          const link = e.target as HTMLElement;
          const card = link.closest(".project");
          if (card && link.matches(":focus-visible")) scrollToTarget(card.getBoundingClientRect().top + window.scrollY + window.innerHeight * 0.3);
        };
        el.addEventListener("focusin", focus);
        window.addEventListener("scroll", travel, { passive: true });
        ScrollTrigger.addEventListener("refresh", measure);
        measure();
        off.push(() => {
          io.disconnect();
          document.removeEventListener("visibilitychange", run);
          window.removeEventListener("pointermove", move);
          el.removeEventListener("focusin", focus);
          window.removeEventListener("scroll", travel);
          ScrollTrigger.removeEventListener("refresh", measure);
        });
      }).catch(() => {});

      return () => {
        dead = true;
        off.forEach((f) => f());
        scene?.stop();
        canvas.remove();
        el.classList.remove("is-ready");
      };
    };

    const sync = () => {
      stop();
      stop = mq.matches && worldOk() ? start() : () => {};
    };
    sync();
    mq.addEventListener("change", sync);
    return () => {
      mq.removeEventListener("change", sync);
      stop();
    };
  }, []);

  return (
    <div className="world" ref={root}>
      <div className="world-layer" aria-hidden="true">
        <div className="world-stage" ref={stage} />
      </div>
      {children}
    </div>
  );
}
