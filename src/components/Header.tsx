"use client";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import Image from "next/image";
import { gsap, getLenis, prefersReducedMotion } from "@/lib/motion";
import { profile, projects } from "@/lib/content";
import LocalTime from "./LocalTime";
import MotionToggle from "./MotionToggle";
import Roll from "./Roll";
import TLink from "./TLink";

const links = [
  { href: "/work", label: "Work" },
  { href: "/#services", label: "Services" },
  { href: "/#about", label: "About" },
  { href: "#contact", label: "Contact" },
];

export default function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [page, setPage] = useState(pathname);
  const [covered, setCovered] = useState(false);
  const [condensed, setCondensed] = useState(false);
  const [away, setAway] = useState(false);
  const [hover, setHover] = useState(0);
  const menu = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const mounted = useRef(false);

  // From the menu, the next page loads behind it and the menu then lifts away.
  if (page !== pathname) {
    setPage(pathname);
    setOpen(false);
  }

  // The four links sit in the bar at the top of a page and fold into Menu once you scroll.
  useEffect(() => {
    let last = window.scrollY;
    // It also steps out of the way on the way down, so it never sits on the text being read.
    const onScroll = () => {
      const y = window.scrollY;
      setCondensed(y > window.innerHeight * 0.5);
      if (y < 120) setAway(false);
      else if (Math.abs(y - last) > 6) setAway(y > last);
      if (Math.abs(y - last) > 6) last = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [pathname]);

  // Links to a part of this page close the menu at once; the others close it when their page arrives.
  const pick = (href: string) => {
    const path = href.split("#")[0];
    if (path === "" || path === pathname) setOpen(false);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        return;
      }
      const el = e.target as HTMLElement | null;
      if (e.metaKey || e.ctrlKey || e.altKey || el?.closest("input, textarea, select, [contenteditable]")) return;
      if (e.key.toLowerCase() === "m") setOpen((v) => !v);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    const el = menu.current;
    if (!el) return;
    if (!mounted.current) {
      mounted.current = true;
      return;
    }
    const still = prefersReducedMotion();
    if (open) {
      getLenis()?.stop();
      const button = toggle.current;
      gsap.set(el, { visibility: "visible" });
      gsap.fromTo(el, { clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0% 0)", duration: still ? 0 : 0.8, ease: "expo.inOut", overwrite: true, onComplete: () => setCovered(true) });
      if (!still) {
        gsap.fromTo(el.querySelectorAll(".menu-link"), { yPercent: 110 }, { yPercent: 0, duration: 0.9, stagger: 0.05, ease: "expo.out", delay: 0.3 });
        gsap.fromTo(el.querySelectorAll(".menu-project"), { y: 24, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.7, stagger: 0.03, ease: "power3.out", delay: 0.4 });
      }
      el.querySelector<HTMLElement>("a")?.focus({ preventScroll: true });
      return () => button?.focus({ preventScroll: true });
    }
    if (!document.documentElement.classList.contains("is-loading")) getLenis()?.start();
    gsap.to(el, {
      clipPath: "inset(0 0 100% 0)",
      duration: still ? 0 : 0.6,
      ease: "expo.inOut",
      overwrite: true,
      onComplete: () => {
        gsap.set(el, { visibility: "hidden" });
        setCovered(false);
      },
    });
  }, [open]);

  // Keep Tab inside the open menu and its button.
  const trap = (e: React.KeyboardEvent) => {
    if (!open || e.key !== "Tab") return;
    const items = [toggle.current!, ...menu.current!.querySelectorAll<HTMLElement>("a, button")].filter((n) => n.offsetParent !== null || n === toggle.current);
    const i = items.indexOf(document.activeElement as HTMLElement);
    e.preventDefault();
    items[(i + (e.shiftKey ? -1 : 1) + items.length) % items.length]?.focus();
  };

  const shown = projects[hover];

  return (
    <div onKeyDown={trap} style={{ display: "contents" }}>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <header className={["header", (open || covered) && "is-on-accent", (condensed || open || covered) && "is-condensed", away && !open && !covered && "is-away"].filter(Boolean).join(" ")}>
        <TLink className="header-mark" href="/" move={open ? "none" : "back"} onClick={() => pick("/")} aria-label="Omar Ashraf, home">
          <Roll>Omar Ashraf</Roll>
          <sup>©</sup>
        </TLink>
        <span className="header-time">
          Cairo <LocalTime />
        </span>
        <div className="header-right">
          <nav className="header-nav" aria-label="Main">
            {links.map((l) => (
              <TLink key={l.href} href={l.href} aria-current={pathname.startsWith("/work") && l.href === "/work" ? "page" : undefined}>
                <Roll>{l.label}</Roll>
              </TLink>
            ))}
          </nav>
          <button ref={toggle} type="button" className="menu-toggle" aria-expanded={open} aria-controls="site-menu" aria-keyshortcuts="m" onClick={() => setOpen((v) => !v)}>
            <Roll>{open ? "Close" : "Menu"}</Roll>
            <i aria-hidden="true" />
          </button>
        </div>
      </header>

      <div className="menu" id="site-menu" ref={menu} inert={!open} role="dialog" aria-label="Menu">
        <nav className="menu-main" aria-label="Menu">
          {[{ href: "/", label: "Home" }, ...links].map((l) => (
            <TLink key={l.href} href={l.href} move="none" onClick={() => pick(l.href)}>
              <span className="menu-link">{l.label}</span>
            </TLink>
          ))}
        </nav>
        <div className="menu-projects">
          <div className="menu-preview" aria-hidden="true">
            {projects.map((p, i) =>
              p.image ? (
                <Image key={p.slug} src={p.image} alt="" fill sizes="360px" className={i === hover ? "is-on" : undefined} />
              ) : (
                <span key={p.slug} className={i === hover ? "menu-swatch is-on" : "menu-swatch"} style={{ background: p.tone }}>
                  {p.name}
                </span>
              ),
            )}
          </div>
          <p className="menu-tagline" aria-hidden="true">
            {shown.tagline}
          </p>
          <ul>
            {projects.map((p, i) => (
              <li key={p.slug} className="menu-project">
                <TLink href={`/work/${p.slug}`} move="none" onClick={() => pick(`/work/${p.slug}`)} onPointerEnter={() => setHover(i)} onFocus={() => setHover(i)} aria-current={pathname === `/work/${p.slug}` ? "page" : undefined}>
                  <span>{p.name}</span>
                  <small>{p.category.split(" / ")[0]}</small>
                </TLink>
              </li>
            ))}
          </ul>
        </div>
        <div className="menu-foot">
          <a href={`mailto:${profile.email}`}>{profile.email}</a>
          <MotionToggle />
          <span className="menu-key">
            Press <kbd>M</kbd> any time
          </span>
        </div>
      </div>
    </div>
  );
}
