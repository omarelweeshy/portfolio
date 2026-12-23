# Omar Ashraf / Portfolio

Live: https://omarelweeshy.vercel.app

A motion-led portfolio built with Next.js 16, React 19, GSAP (ScrollTrigger, SplitText) and Lenis. Every page is prerendered.

## Pages

- `/`: hero, statement, a pinned sideways gallery of featured projects (stacked on phones), services, about and contact.
- `/work`: every project in one list, with filters and a picture that follows the pointer.
- `/work/<slug>`: one page per project: the problem, how it works, real numbers, screens, and what is real and what is not.
- `/sirab`, `/sync`, `/bounty`, `/hourmark`: separate apps built from their own repos into `public/`.
- Unknown addresses get an "Off the map" page.

## How the motion works

- **Between pages:** React `<ViewTransition>`. Links carry a type (`nav-forward`, `nav-back`, `nav-morph`, set by `TLink`), and `src/app/styles/chrome.css` decides what each one looks like. `nav-morph` carries the project's picture into its page.
- **On the page:** GSAP scroll effects live in the component they belong to; shared reveals use `data-split` and `data-reveal`.
- **Background:** `Sea` draws the same dusk as the home page in raw WebGL: sky, hills, water and a sun that moves as you scroll, in the project's colour. It starts in a pause between scrolls, stops offscreen, lowers its resolution on slow graphics chips and falls back to a gradient.
- **Forecast graph:** `ForecastChart` draws the donation project's own output on its sample data (`src/lib/forecast.json`). The 3D scene builds its wall of light from the same numbers.
- **Clips** are short silent recordings of the running projects. They play only while on screen, and never when the visitor asked to save data.

## Accessibility

- `prefers-reduced-motion` turns off the opening titles, smooth scrolling, pinning, scroll effects, clips and page transitions. "Pause motion" in the menu does the same for clips and the background, for anyone.
- The menu opens with a button or the M key, keeps focus inside, and closes with Escape. Left and right arrows move between projects.
- Checked with axe on every page at laptop and phone size, and with Lighthouse in CI.

## Local preview

```powershell
npm ci
npm run dev
```

Open http://localhost:3000.

## Checks

```powershell
npm run lint
npm run typecheck
npm run build
npm run test:e2e
```

CI runs the same steps, plus Lighthouse budgets. Set `BASE_URL` to run the browser tests against a deployed site.

## Editing

- `src/lib/content.ts`: all copy, projects and links. A new project there gets its page, menu entry, sitemap entry and share image by itself.
- `public/work/`: screenshots (`<slug>-1.jpg`, phone `<slug>-m.jpg`) and clips (`<slug>.mp4`), taken from the running projects.
- `src/app/globals.css` and `src/app/styles/`: tokens, then header and transitions, work, and project pages.
- `src/lib/motion.ts`: shared GSAP setup, scrolling, the intro and the motion switch.

Two projects use a drawing instead of a screenshot. Those are always labelled "Illustration".

## Deployment

Vercel deploys from `main`.
