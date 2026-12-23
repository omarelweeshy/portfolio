import { expect, test, type Page } from "@playwright/test";
import { profile, projects } from "../src/lib/content";

function watchErrors(page: Page) {
  const errors: string[] = [];
  page.on("console", (msg) => msg.type() === "error" && errors.push(msg.text()));
  page.on("pageerror", (err) => errors.push(err.message));
  return errors;
}
const sideways = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);

test.describe("home page", () => {
  test("renders every section without console errors", async ({ page }) => {
    const errors = watchErrors(page);
    const res = await page.goto("/");
    expect(res?.status()).toBe(200);
    await expect(page).toHaveTitle(/Omar Ashraf/);

    for (const id of ["work", "services", "about", "contact"]) {
      await expect(page.locator(`#${id}`)).toBeAttached();
    }
    expect(errors).toEqual([]);
  });

  test("shows the featured projects, each linking to its own page", async ({ page }) => {
    await page.goto("/");
    for (const p of projects.filter((p) => p.featured)) {
      const card = page.locator(`article.project-${p.slug}`);
      await expect(card.getByRole("heading", { name: p.name })).toBeAttached();
      await expect(card.locator(`a[href="/work/${p.slug}"]`).first()).toBeAttached();
      await expect(card).toContainText(p.status);
      if (p.demo) await expect(card.locator(`a[href="${p.demo}"]`)).toBeAttached();
      await expect(card.locator(".art-tag")).toHaveCount(p.visual === "image" ? 0 : 1);
    }
    await expect(page.locator('.work-outro[href="/work"]')).toBeAttached();
  });

  test("the 3D scene carries the real links", async ({ page }) => {
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    // Test machines without a graphics chip, phones and reduced motion get the pictures instead.
    test.skip((await page.locator(".world.is-ready").count()) === 0, "no 3D here");
    await page.locator(".project-clientflow .project-links a").first().click();
    await expect(page).toHaveURL(/\/work\/clientflow$/);
  });

  test("exposes contact details", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator(`a[href="mailto:${profile.email}"]`).first()).toBeAttached();
  });

  test("has no horizontal page scroll", async ({ page }) => {
    await page.goto("/");
    expect(await sideways(page)).toBeLessThanOrEqual(1);
  });

  test("skip link moves focus to main content", async ({ page }) => {
    await page.goto("/");
    await page.keyboard.press("Tab");
    await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
  });
});

test("phones can read the first screen before any script runs", async ({ page, isMobile }) => {
  test.skip(!isMobile);
  await page.route("**/*.js", (route) => route.abort());
  await page.goto("/");
  await expect(page.getByText("with a human in control.")).toBeInViewport();
  await expect(page.locator(".hero-name")).toBeVisible();
  await expect(page.locator(".preloader")).toBeHidden();
});

test.describe("project pages", () => {
  for (const p of projects) {
    test(`${p.slug} says what it is, what is real and what is not`, async ({ page }) => {
      const errors = watchErrors(page);
      const res = await page.goto(`/work/${p.slug}`);
      expect(res?.status()).toBe(200);
      await expect(page).toHaveTitle(`${p.name} | Omar Ashraf`);
      await expect(page.getByRole("heading", { level: 1, name: p.name })).toBeAttached();
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", new RegExp(`/work/${p.slug}$`));
      for (const line of [...p.study.real, ...p.study.limits]) await expect(page.getByText(line)).toBeAttached();
      if (p.demo) await expect(page.locator(`.case-hero a[href="${p.demo}"]`)).toBeAttached();
      // Private repos have no source link rather than a dead one.
      if (p.repo) await expect(page.locator(`.case-hero a[href="${p.repo}"]`)).toBeAttached();
      else await expect(page.getByText("Read the code")).toHaveCount(0);
      await expect(page.locator(".case-media .art-tag")).toHaveCount(p.visual === "image" ? 0 : 1);
      expect(await sideways(page)).toBeLessThanOrEqual(1);
      expect(errors).toEqual([]);
    });
  }

  test("every picture and clip exists", async ({ request }) => {
    const files = projects.flatMap((p) => [p.image, p.video, ...p.study.shots.map((s) => s.src)]).filter((f) => f !== undefined);
    for (const f of files) expect((await request.head(f)).status(), f).toBe(200);
    for (const p of projects) expect((await request.get(`/work/${p.slug}/opengraph-image`)).headers()["content-type"]).toBe("image/png");
  });

  test("arrow keys walk through the projects", async ({ page }) => {
    await page.goto(`/work/${projects[0].slug}`);
    await expect(page.locator("html")).not.toHaveClass(/is-loading/);
    await page.waitForLoadState("networkidle");
    await page.keyboard.press("ArrowRight");
    await expect(page).toHaveURL(new RegExp(`/work/${projects[1].slug}$`));
    await expect(page.getByRole("heading", { level: 1, name: projects[1].name })).toBeAttached();
    await page.keyboard.press("ArrowLeft");
    await expect(page).toHaveURL(new RegExp(`/work/${projects[0].slug}$`));
  });

  test("quick arrow presses count from the page in the address", async ({ page }) => {
    await page.goto(`/work/${projects[0].slug}`);
    await expect(page.locator("html")).not.toHaveClass(/is-loading/);
    await page.waitForLoadState("networkidle");
    // Press back the moment the address changes, while the new page is still sliding in.
    for (const [key, at] of [["ArrowRight", 1], ["ArrowRight", 2], ["ArrowLeft", 1], ["ArrowLeft", 0]] as const) {
      await page.keyboard.press(key);
      await page.waitForFunction((path) => location.pathname === path, `/work/${projects[at].slug}`, { polling: 5 });
    }
    await expect(page.getByRole("heading", { level: 1, name: projects[0].name })).toBeAttached();
  });

  test("the next project opens at its top", async ({ page }) => {
    await page.goto(`/work/${projects[0].slug}`);
    await page.waitForLoadState("networkidle");
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await page.locator(".case-next-link").dispatchEvent("click");
    await expect(page).toHaveURL(new RegExp(`/work/${projects[1].slug}$`));
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeLessThanOrEqual(2);
  });
});

test.describe("work index", () => {
  test("lists all projects and filters them", async ({ page }) => {
    const errors = watchErrors(page);
    await page.goto("/work");
    await expect(page.locator(".index-list li")).toHaveCount(projects.length);
    const threeD = projects.filter((p) => p.kinds.includes("3d")).length;
    await page.getByRole("button", { name: /3D and motion/ }).click();
    await expect(page.locator(".index-list li")).toHaveCount(threeD);
    await expect(page.getByRole("status")).toHaveText(`${threeD} projects shown`);
    await page.getByRole("button", { name: /Everything/ }).click();
    await expect(page.locator(".index-list li")).toHaveCount(projects.length);
    expect(await sideways(page)).toBeLessThanOrEqual(1);
    expect(errors).toEqual([]);
  });

  test("Back returns to the place you left", async ({ page }) => {
    await page.goto("/work");
    await page.waitForLoadState("networkidle");
    await page.evaluate(() => window.scrollTo(0, 700));
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(600);
    await page.locator(".index-row").nth(4).dispatchEvent("click");
    await expect(page).toHaveURL(new RegExp(`/work/${projects[4].slug}$`));
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeLessThanOrEqual(2);
    await page.goBack();
    await expect(page).toHaveURL(/\/work$/);
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(600);
  });
});

test.describe("menu", () => {
  test("steps away while you scroll down and returns when you scroll up", async ({ page }) => {
    await page.goto("/work/docintel");
    const header = page.locator("header.header");
    await expect(header).toBeInViewport();
    for (let i = 0; i < 4; i++) await page.mouse.wheel(0, 500);
    await expect(header).not.toBeInViewport();
    for (let i = 0; i < 2; i++) await page.mouse.wheel(0, -300);
    await expect(header).toBeInViewport();
    await page.locator(".menu-toggle").click();
    await expect(page.locator("#site-menu")).toBeVisible();
  });

  test("opens, keeps focus inside, and closes with Escape", async ({ page }) => {
    await page.goto("/work");
    await page.waitForLoadState("networkidle");
    const toggle = page.locator(".menu-toggle");
    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    const menu = page.locator("#site-menu");
    await expect(menu).toBeVisible();
    for (const p of projects) await expect(menu.locator(`a[href="/work/${p.slug}"]`)).toBeVisible();
    await page.keyboard.press("Shift+Tab");
    await page.keyboard.press("Shift+Tab");
    expect(await page.evaluate(() => Boolean(document.activeElement?.closest("#site-menu, .menu-toggle")))).toBe(true);
    await page.keyboard.press("Escape");
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await expect(menu).toBeHidden();
    await expect(toggle).toBeFocused();
  });

  test("goes to a project, and to a home section from another page", async ({ page }) => {
    await page.goto("/work");
    await page.waitForLoadState("networkidle");
    await page.locator(".menu-toggle").click();
    await page.locator('#site-menu a[href="/work/sirab"]').click();
    await expect(page).toHaveURL(/\/work\/sirab$/);
    await expect(page.locator("#site-menu")).toBeHidden();
    await page.locator(".menu-toggle").click();
    await page.locator('#site-menu a[href="/#services"]').click();
    await expect(page.locator("#services")).toBeAttached();
    await expect(page.locator("#site-menu")).toBeHidden();
    await expect.poll(() => page.evaluate(() => Math.abs(document.querySelector("#services")!.getBoundingClientRect().top)), { timeout: 10_000 }).toBeLessThan(120);
  });

  test("motion can be paused and stays paused", async ({ page }) => {
    await page.goto("/work/docintel");
    await page.waitForLoadState("networkidle");
    await page.evaluate(() => localStorage.setItem("motion", "off"));
    await page.reload();
    await page.waitForLoadState("networkidle");
    await page.locator(".case-media").scrollIntoViewIfNeeded();
    expect(await page.locator(".case-media video").evaluate((v: HTMLVideoElement) => v.paused)).toBe(true);
    await page.mouse.wheel(0, -200); // the menu button comes back on the way up
    await page.locator(".menu-toggle").click();
    await expect(page.locator(".motion-toggle")).toHaveText("Play motion");
  });
});

test("sitemap lists every page", async ({ request }) => {
  const xml = await (await request.get("/sitemap.xml")).text();
  for (const p of projects) expect(xml).toContain(`/work/${p.slug}</loc>`);
  expect(await (await request.get("/robots.txt")).text()).toContain("sitemap.xml");
});

test("unlisted concept demos are kept out of search", async ({ request }) => {
  // Any path under /demos gets the header, even a missing one, so this does not depend on which demos exist.
  const res = await request.get("/demos/");
  expect(res.headers()["x-robots-tag"]).toBe("noindex, nofollow");
});

test("Sirab concept site is served at /sirab", async ({ request }) => {
  const res = await request.get("/sirab");
  expect(res.status()).toBe(200);
  expect(await res.text()).toContain("<title>Sirab");
});

test("SYNC concept site and its 3D assets are served at /sync", async ({ request }) => {
  const res = await request.get("/sync");
  expect(res.status()).toBe(200);
  expect(await res.text()).toContain("<title>SYNC");
  const model = await request.get("/sync/assets/models/large_castle_door.glb");
  expect(model.status()).toBe(200);
});

test("per-prospect links serve the demo without shadowing its files", async ({ request }) => {
  for (const [path, title] of [
    ["/sirab/some-prospect", "<title>Sirab"],
    ["/sync/some-prospect", "<title>SYNC"],
  ]) {
    const res = await request.get(path);
    expect(res.status(), path).toBe(200);
    expect(await res.text()).toContain(title);
  }
  // A real file one level down is still the file, not the page.
  const icon = await request.get("/sirab/favicon.svg");
  expect(icon.headers()["content-type"]).toContain("image/svg");
  const sirab = await request.get("/sirab/some-prospect");
  expect(sirab.headers()["content-security-policy"]).toContain("frame-ancestors 'self'");
});

test("BOUNTY concept site and its car model are served at /bounty", async ({ request }) => {
  const res = await request.get("/bounty");
  expect(res.status()).toBe(200);
  expect(await res.text()).toContain("<title>BOUNTY");
  const model = await request.get("/bounty/assets/car.glb");
  expect(model.status()).toBe(200);
});

test("Hourmark app and its script are served at /hourmark", async ({ request }) => {
  const res = await request.get("/hourmark");
  expect(res.status()).toBe(200);
  expect(await res.text()).toContain("<title>Hourmark");
  expect((await request.get("/hourmark/app.js")).status()).toBe(200);
});

test("unknown routes return 404", async ({ request }) => {
  for (const path of ["/this-page-does-not-exist", "/work/no-such-project"]) {
    const res = await request.get(path);
    expect(res.status(), path).toBe(404);
    expect(await res.text()).toContain("Off the");
  }
});

test.describe("script blocking", () => {
  for (const path of ["/", "/work", "/sirab", "/sync", "/bounty", "/hourmark"]) {
    test(`${path} stops a script from another site`, async ({ page }) => {
      const res = await page.goto(path, { waitUntil: "domcontentloaded" });
      const headers = res?.headers() ?? {};
      expect(headers["x-frame-options"]).toBe("SAMEORIGIN");
      expect(headers["x-content-type-options"]).toBe("nosniff");
      // Two policies on one page would both apply and could block the page's own files.
      expect(headers["content-security-policy"]?.match(/default-src/g)).toHaveLength(1);
      const blocked = await page.evaluate(
        () =>
          new Promise<string>((resolve) => {
            document.addEventListener("securitypolicyviolation", (e) => {
              if (e.blockedURI.startsWith("https://example.com")) resolve(e.effectiveDirective);
            });
            const script = document.createElement("script");
            script.src = "https://example.com/x.js";
            document.head.append(script);
          }),
      );
      expect(blocked).toBe("script-src-elem");
    });
  }
});
