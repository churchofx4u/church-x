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
  const features = page.locator("#features-title").locator("xpath=..");
  await expect(features.locator("#feature-stage-display h3")).toHaveText("Stage display");
  await expect(features.locator("#feature-lower-thirds h3")).toContainText("OBS lower-thirds");
  await expect(features.locator("#feature-bibles h3")).toHaveText("5 offline Bibles + 108 hymns");
  for (const name of ["WEB", "KJV", "ASV", "BSB", "Reina-Valera 1909"]) {
    await expect(features.locator("#feature-bibles .bible-list")).toContainText(name);
  }
  await expect(features.locator("#feature-hymns")).toContainText("108 public-domain hymns");
  await expect(features.locator("#feature-bilingual h3")).toContainText("English/Español");
  await expect(features.locator("#feature-song-import h3")).toHaveText("Song import");
  await expect(features.locator("#feature-media h3")).toHaveText("Media library");
  await expect(features.locator("#feature-volunteer h3")).toHaveText("Volunteer Mode + Phone Remote");
  await expect(features.locator("#feature-volunteer")).toContainText("skippable");
  await expect(page.locator("#feature-list article, #feature-more article")).toHaveCount(12);
});

test("for-churches leads with the 4 pain-killer cards, then 'Also ready when you grow'", async ({ page }) => {
  await page.goto(PAGE);
  const lead = page.locator("#feature-list");
  await expect(lead.locator("article h3")).toHaveText([
    "No install & works offline",
    "5 offline Bibles + 108 hymns",
    "Volunteer Mode + Phone Remote",
    "English/Español bilingual"
  ]);
  await expect(page.locator("#grow-title")).toHaveText("Also ready when you grow");
  const more = page.locator("#feature-more");
  await expect(more.locator("article")).toHaveCount(8);
  // The "grow" strip comes after the 4 leading cards.
  const order = await page.evaluate(() => {
    const lead = document.querySelector("#feature-list");
    const grow = document.querySelector("#grow-title");
    const more = document.querySelector("#feature-more");
    const after = (a, b) => !!(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);
    return after(lead, grow) && after(grow, more);
  });
  expect(order).toBe(true);
  // Leading cards are visually larger than the "grow" cards.
  const leadSize = await lead.locator("h3").first().evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
  const moreSize = await more.locator("h3").first().evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
  expect(leadSize).toBeGreaterThan(moreSize);
});

test("for-churches highlights Phone Remote and install-to-home-screen in plain language", async ({ page }) => {
  await page.goto(PAGE);
  await expect(page.locator("#feature-volunteer")).toContainText("Phone Remote");
  await expect(page.locator("#feature-volunteer")).toContainText(/QR code|room code/);
  await expect(page.locator("#feature-offline")).toContainText(/home screen/i);
  await expect(page.locator("#feature-offline")).toContainText(/dock/i);
  await expect(page.locator("#feature-offline")).toContainText(/laptop or tablet/i);
  const text = await page.locator("body").innerText();
  expect(text).not.toMatch(/supabase/i);
});

test("for-churches offers the 2-minute YouTube demo as click-to-play, with no YouTube request before Play", async ({ page }) => {
  const youtube = [];
  await page.route(/youtube|ytimg|googlevideo|ggpht/, (route) => {
    youtube.push(route.request().url());
    return route.abort();
  });
  await page.route(/gc\.zgo\.at|goatcounter\.com/, (route) => route.abort());
  await page.goto(PAGE);
  await page.waitForLoadState("networkidle");
  const slot = page.locator("#demo-video");
  await expect(slot).toBeVisible();
  await expect(slot).toHaveAttribute("data-demo-id", "CjambXaRnIs");
  await expect(page.locator("#demo-title")).toContainText("2 minutes");
  const box = await slot.boundingBox();
  expect(box).not.toBeNull();
  expect(Math.abs(box.width / box.height - 16 / 9)).toBeLessThan(0.05);
  // Nothing loaded from YouTube yet, and no iframe on the page.
  expect(youtube).toEqual([]);
  await expect(page.locator("iframe")).toHaveCount(0);
  await expect(slot.locator("#demo-play")).toBeVisible();
  await expect(slot).not.toContainText(/coming soon/i);
  // Always-visible fallback link to the demo on YouTube.
  await expect(page.locator("#demo-youtube-link")).toHaveAttribute("href", "https://youtu.be/CjambXaRnIs");
  const text = (await page.locator("body").innerText()).toLowerCase();
  expect(text).not.toContain("todo");
  expect(text).not.toContain("coming soon");

  // Pressing Play adds the privacy-enhanced YouTube player for the demo.
  await slot.locator("#demo-play").click();
  const frame = slot.locator("iframe");
  await expect(frame).toHaveCount(1);
  await expect(frame).toHaveAttribute("src", /^https:\/\/www\.youtube-nocookie\.com\/embed\/CjambXaRnIs\?/);
  await expect(frame).toHaveAttribute("title", /2-minute/);
  const fbox = await frame.boundingBox();
  expect(Math.abs(fbox.width - box.width)).toBeLessThan(4);
  expect(Math.abs(fbox.height - box.height)).toBeLessThan(4);
});

test("for-churches demo degrades gracefully offline with a clear YouTube link", async ({ page, context, browserName }) => {
  await page.route(/youtube|ytimg|googlevideo|ggpht/, (route) => route.abort());
  await page.route(/gc\.zgo\.at|goatcounter\.com/, (route) => route.abort());
  // for-churches.html does not register the service worker itself; the app does.
  await page.goto("/index.html");
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.goto(PAGE);
  await expect
    .poll(() => page.evaluate(async () => !!(await caches.match("./for-churches.html"))))
    .toBe(true);
  if (browserName === "chromium") {
    // Firefox + Playwright blocks offline navigations (NS_ERROR_OFFLINE), so reload only in Chromium.
    await context.setOffline(true);
    await page.reload();
  } else {
    await context.setOffline(true);
  }
  await expect(page.locator("h1")).toContainText("Run your whole Sunday service");
  await page.locator("#demo-play").click();
  await expect(page.locator("#demo-video iframe")).toHaveCount(0);
  const note = page.locator("#demo-offline");
  await expect(note).toBeVisible();
  await expect(note).toContainText(/offline/i);
  await expect(note.locator('a[href="https://youtu.be/CjambXaRnIs"]')).toHaveCount(1);
  await expect(page.locator("#demo-youtube-link")).toBeVisible();
  await context.setOffline(false);
});

test("for-churches hero screenshot is large and readable, with no sideways overflow, at 390px", async ({ page }) => {
  await page.route(/gc\.zgo\.at|goatcounter\.com/, (route) => route.abort());
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(PAGE);
  const closeups = page.locator(".hero-closeups img");
  await expect(closeups).toHaveCount(2);
  for (let i = 0; i < 2; i++) {
    const img = closeups.nth(i);
    await expect(img).toBeVisible();
    const info = await img.evaluate((el) => ({
      shown: el.getBoundingClientRect().width,
      natural: el.naturalWidth,
      complete: el.complete
    }));
    expect(info.complete).toBe(true);
    expect(info.natural).toBeGreaterThan(0);
    expect(info.shown).toBeGreaterThanOrEqual(340);
    // Shown at least ~80% of its own pixel width, so the text stays readable.
    expect(info.shown / info.natural).toBeGreaterThan(0.8);
  }
  await expect(page.locator(".hero-full")).toBeHidden();
  const scroll = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(scroll).toBeLessThanOrEqual(390);

  // Desktop: the full laptop screenshot spans the content width.
  await page.setViewportSize({ width: 1366, height: 850 });
  const full = page.locator(".hero-full img");
  await expect(full).toBeVisible();
  await expect(closeups.first()).toBeHidden();
  const w = await full.evaluate((el) => el.getBoundingClientRect().width);
  expect(w).toBeGreaterThanOrEqual(900);
});

test("for-churches comparison table shows competitor prices and keeps Worship With Me free with zero Stripe/X Money links", async ({ page }) => {
  await page.route(/gc\.zgo\.at|goatcounter\.com/, (route) => route.abort());
  await page.goto(PAGE);
  const cfg = await page.evaluate(() => ({
    billing: window.WWM_CONFIG.billingEnabled,
    donate: window.WWM_CONFIG.donateEnabled
  }));
  expect(cfg.billing).toBe(true);

  const table = page.locator("#compare .compare-table");
  await expect(table).toBeVisible();
  await expect(table).toContainText("Worship With Me");
  await expect(table).toContainText("Free — $0/yr");
  await expect(table).toContainText("ProPresenter");
  await expect(table).toContainText("$289/yr");
  await expect(table).toContainText("EasyWorship");
  await expect(table).toContainText("$210–$330/yr");
  await expect(table).toContainText("Proclaim");
  await expect(table).toContainText("$270–$400/yr");
  await expect(table).toContainText("One-click song import");

  const body = await page.locator("body").innerText();
  expect(body).not.toMatch(/\$9|\$79|supporter plan|subscribe|subscription|Pro plan/i);
  await expect(page.locator('a[href*="buy.stripe.com"]')).toHaveCount(0);
  await expect(page.locator('a[href*="x.com/i/money"]')).toHaveCount(0);
  await expect(page.locator("#live-demo-cta")).toHaveAttribute("href", "./index.html?demo=sunday");
  await expect(page.locator("#support-link")).toHaveAttribute("href", /^mailto:churchofx4u@gmail\.com/);
});

test("for-churches comparison table has no page-level horizontal overflow at 390px", async ({ page }) => {
  await page.route(/gc\.zgo\.at|goatcounter\.com/, (route) => route.abort());
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(PAGE);
  await expect(page.locator("#compare .compare-table")).toBeVisible();
  const scroll = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(scroll).toBeLessThanOrEqual(390);
  const region = page.locator(".compare-scroll");
  await expect(region).toBeVisible();
  const canScroll = await region.evaluate((el) => el.scrollWidth > el.clientWidth);
  expect(canScroll).toBe(true);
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
        .filter((el) => !el.closest(".compare-scroll"))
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

test("service worker caches for-churches.html under church-x-v44", async ({ page, request }) => {
  const sw = await (await request.get("/sw.js")).text();
  expect(sw).toContain('const CACHE = "church-x-v44"');
  expect(sw).toContain('"./for-churches.html"');
  await page.goto("/index.html");
  await page.evaluate(() => navigator.serviceWorker.ready);
  await expect
    .poll(() => page.evaluate(async () => (await caches.keys()).includes("church-x-v44")))
    .toBe(true);
});
