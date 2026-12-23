// @ts-check
// for-churches.html: refreshed "page for other churches".
const { test, expect } = require("@playwright/test");
const fs = require("fs");
const path = require("path");

const PAGE = "/for-churches.html";

function collectErrors(page) {
  const errors = [];
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push("console: " + msg.text());
  });
  page.on("pageerror", (err) => errors.push("pageerror: " + err.message));
  return errors;
}

test("for-churches loads cleanly with no console or page errors", async ({ page }) => {
  const errors = collectErrors(page);
  const failed = [];
  page.on("requestfailed", (req) => {
    // GoatCounter is the approved visitor counter and may be unreachable in tests.
    if (/gc\.zgo\.at|goatcounter\.com/.test(req.url())) return;
    failed.push(req.url() + " " + (req.failure() && req.failure().errorText));
  });
  const resp = await page.goto(PAGE);
  expect(resp && resp.status()).toBe(200);
  await page.waitForLoadState("networkidle");
  await expect(page.locator("h1")).toContainText("Run your whole Sunday service");
  expect(failed, "failed same-site requests").toEqual([]);
  expect(errors).toEqual([]);
});

test("for-churches shows every built-in feature", async ({ page }) => {
  await page.goto(PAGE);
  const features = page.locator("#feature-list");
  await expect(features.locator("#feature-stage-display h3")).toHaveText("Stage display");
  await expect(features.locator("#feature-lower-thirds h3")).toContainText("OBS lower-thirds");
  await expect(features.locator("#feature-bibles h3")).toHaveText("5 offline Bibles");
  for (const name of ["WEB", "KJV", "ASV", "BSB", "Reina-Valera 1909"]) {
    await expect(features.locator("#feature-bibles .bible-list")).toContainText(name);
  }
  await expect(features.locator("#feature-hymns")).toContainText("108 public-domain hymns");
  await expect(features.locator("#feature-bilingual h3")).toContainText("English / Spanish");
  await expect(features.locator("#feature-song-import h3")).toHaveText("Song import");
  await expect(features.locator("#feature-media h3")).toHaveText("Media library");
  await expect(features.locator("#feature-volunteer h3")).toHaveText("Volunteer mode");
  await expect(features.locator("#feature-volunteer")).toContainText("skippable");
});

test("for-churches has a finished-looking 2-minute demo video slot", async ({ page }) => {
  await page.goto(PAGE);
  const slot = page.locator("#demo-video");
  await expect(slot).toBeVisible();
  await expect(slot).toHaveAttribute("data-demo-video", "slot");
  await expect(page.locator("#demo-title")).toContainText("2 minutes");
  // Responsive 16:9 container.
  const box = await slot.boundingBox();
  expect(box).not.toBeNull();
  expect(Math.abs(box.width / box.height - 16 / 9)).toBeLessThan(0.05);
  // Placeholder links to the live app, and has no "TODO" / broken-looking text.
  const placeholder = slot.locator(".demo-placeholder");
  await expect(placeholder).toBeVisible();
  await expect(placeholder).toHaveAttribute("href", /^\.\/index\.html/);
  const text = (await page.locator("body").innerText()).toLowerCase();
  expect(text).not.toContain("todo");
  // Drop-in instructions for a YouTube embed or local MP4 are in the HTML.
  const html = fs.readFileSync(path.join(__dirname, "..", "for-churches.html"), "utf8");
  expect(html).toContain("2-MINUTE DEMO VIDEO SLOT");
  expect(html).toContain("youtube-nocookie.com/embed/");
  expect(html).toContain("<video controls");
});

test("for-churches shows no prices or billing on the page even though billingEnabled is true", async ({ page }) => {
  await page.goto(PAGE);
  const cfg = await page.evaluate(() => ({
    billing: window.WWM_CONFIG.billingEnabled,
    donate: window.WWM_CONFIG.donateEnabled
  }));
  expect(cfg.billing).toBe(true);
  const text = await page.locator("body").innerText();
  expect(text).not.toMatch(/\$\s?\d/);
  expect(text).not.toMatch(/\/\s?(month|mo|year|yr)\b/i);
  expect(text).not.toMatch(/\bPro plan\b|subscribe|subscription/i);
  await expect(page.locator('a[href*="buy.stripe.com"]')).toHaveCount(0);
  // Existing support-link hook still points at the support email.
  await expect(page.locator("#support-link")).toHaveAttribute("href", /^mailto:churchofx4u@gmail\.com/);
});

test("for-churches keeps GoatCounter wired as before and loads no new third-party scripts", async ({ page }) => {
  await page.goto(PAGE);
  const html = fs.readFileSync(path.join(__dirname, "..", "for-churches.html"), "utf8");
  expect(html).toContain('if (typeof wwmGoatLoad === "function") wwmGoatLoad();');
  expect(html).toContain('<script src="./config.js"></script>');
  expect(html).toContain('<script src="./landing.js"></script>');
  const external = [...html.matchAll(/<(?:script|link)[^>]+(?:src|href)=["'](https?:)?\/\/[^"']+/g)];
  expect(external).toEqual([]);
});

const viewports = [
  { name: "desktop", width: 1280, height: 800 },
  { name: "tablet", width: 820, height: 1180 },
  { name: "mobile (Pixel 7)", width: 412, height: 915 },
  { name: "mobile (iPhone 13)", width: 390, height: 844 },
  { name: "small phone", width: 320, height: 640 }
];

for (const vp of viewports) {
  test(`for-churches has no horizontal overflow on ${vp.name}`, async ({ page }) => {
    const errors = collectErrors(page);
    await page.setViewportSize({ width: vp.width, height: vp.height });
    await page.goto(PAGE);
    await page.waitForLoadState("networkidle");
    const overflow = await page.evaluate(() => {
      const doc = document.documentElement;
      const wide = [...document.querySelectorAll("body *")]
        .filter((el) => el.getBoundingClientRect().right > doc.clientWidth + 1)
        .map((el) => el.tagName + (el.id ? "#" + el.id : "") + "." + String(el.className).split(" ")[0]);
      return { scroll: doc.scrollWidth, client: doc.clientWidth, wide };
    });
    expect(overflow.wide, JSON.stringify(overflow)).toEqual([]);
    expect(overflow.scroll).toBeLessThanOrEqual(overflow.client + 1);
    await expect(page.locator("#feature-bibles")).toBeVisible();
    expect(errors).toEqual([]);
  });
}

test("for-churches internal links resolve and point at existing pages", async ({ page, request }) => {
  await page.goto(PAGE);
  const hrefs = await page.$$eval("a[href^='./'], img[src^='./'], source[srcset^='./']", (els) =>
    els.map((el) => el.getAttribute("href") || el.getAttribute("src") || el.getAttribute("srcset"))
  );
  const unique = [...new Set(hrefs.map((h) => h.split("#")[0].split("?")[0]))];
  expect(unique.length).toBeGreaterThan(5);
  for (const h of unique) {
    const res = await request.get("/" + h.replace(/^\.\//, ""));
    expect(res.status(), h).toBe(200);
  }
  // Anchor links (e.g. the hero "See the 2-minute demo") point at real ids.
  const anchors = await page.$$eval("a[href^='#']", (els) => els.map((el) => el.getAttribute("href")));
  for (const a of anchors) {
    await expect(page.locator(a)).toHaveCount(1);
  }
});

test("service worker caches for-churches.html under church-x-v39", async ({ page, request }) => {
  const sw = await (await request.get("/sw.js")).text();
  expect(sw).toContain('const CACHE = "church-x-v39"');
  expect(sw).toContain('"./for-churches.html"');
  await page.goto("/index.html");
  await page.evaluate(() => navigator.serviceWorker.ready);
  await expect
    .poll(() => page.evaluate(async () => (await caches.keys()).includes("church-x-v39")))
    .toBe(true);
});
