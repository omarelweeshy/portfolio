"use client";
import { usePathname } from "next/navigation";
import { useGSAP } from "@gsap/react";
import { gsap, ScrollTrigger, SplitText, prefersReducedMotion } from "@/lib/motion";

// Shared scroll reveals: [data-split] headings rise line by line, [data-reveal] blocks fade up.
export default function Reveals() {
  const pathname = usePathname();

  useGSAP(
    (_, contextSafe) => {
      if (prefersReducedMotion()) return;
      const splits: SplitText[] = [];
      let dead = false;

      document.fonts.ready.then(
        contextSafe!(() => {
          if (dead) return;
          document.querySelectorAll<HTMLElement>("[data-split]").forEach((el) => {
            splits.push(
              SplitText.create(el, {
                type: "lines",
                linesClass: "line",
                mask: "lines",
                autoSplit: true,
                onSplit: (self) =>
                  gsap.from(self.lines, {
                    yPercent: 110,
                    duration: 1.2,
                    stagger: 0.09,
                    ease: "expo.out",
                    scrollTrigger: { trigger: el, start: "top 85%", once: true },
                  }),
              }),
            );
          });
          ScrollTrigger.refresh();
        }),
      );

      if (document.querySelector("[data-reveal]")) {
        gsap.set("[data-reveal]", { y: 40, autoAlpha: 0 });
        ScrollTrigger.batch("[data-reveal]", {
          start: "top 90%",
          once: true,
          onEnter: (batch) =>
            gsap.to(batch, { y: 0, autoAlpha: 1, duration: 1.1, stagger: 0.08, ease: "power3.out", overwrite: true }),
        });
      }

      return () => {
        dead = true;
        splits.forEach((s) => s.revert());
      };
    },
    { dependencies: [pathname], revertOnUpdate: true },
  );
  return null;
}
