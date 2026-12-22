import { expect, test } from "@playwright/test";
import { profile, projects } from "../src/lib/content";

test.describe("home page", () => {
  test("renders every section without console errors", async ({ page }) => {
    const errors: string[] = [];
    page.on("console", (msg) => msg.type() === "error" && errors.push(msg.text()));
    page.on("pageerror", (err) => errors.push(err.message));

    const res = await page.goto("/");
    expect(res?.status()).toBe(200);
    await expect(page).toHaveTitle(/Omar Ashraf/);

    for (const id of ["work", "services", "about", "contact"]) {
      await expect(page.locator(`#${id}`)).toBeAttached();
    }
    expect(errors).toEqual([]);
  });

  test("lists every project with its demo and source links", async ({ page }) => {
    await page.goto("/");
    for (const p of projects) {
      const card = page.locator(`article.project-${p.slug}`);
      await expect(card.getByRole("heading", { name: p.name })).toBeAttached();
      // Every card links somewhere; private repos have no source link rather than a dead one.
      expect(p.repo ?? p.demo).toBeTruthy();
      if (p.repo) await expect(card.locator(`a[href="${p.repo}"]`).first()).toBeAttached();
      else await expect(card.getByText("Source ↗")).toHaveCount(0);
      if (p.demo) await expect(card.locator(`a[href="${p.demo}"]`).first()).toBeAttached();
    }
  });

  test("labels generated art as illustration", async ({ page }) => {
    await page.goto("/");
    for (const p of projects.filter((p) => p.visual !== "image")) {
      await expect(page.locator(`article.project-${p.slug} .art-tag`)).toHaveText("Illustration");
    }
  });

  test("exposes contact details", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator(`a[href="mailto:${profile.email}"]`).first()).toBeAttached();
  });

  test("has no horizontal page scroll", async ({ page }) => {
    await page.goto("/");
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(1);
  });

  test("skip link moves focus to main content", async ({ page }) => {
    await page.goto("/");
    await page.keyboard.press("Tab");
    await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
  });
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
  expect(sirab.headers()["content-security-policy"]).toBe("frame-ancestors 'self'");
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
  const res = await request.get("/this-page-does-not-exist");
  expect(res.status()).toBe(404);
});
