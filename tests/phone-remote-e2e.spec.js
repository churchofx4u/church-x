// End-to-end phone remote: a laptop (booth) page and a phone page, each in its
// own browser context, talking through the REAL remote.js and app.js.
// Supabase is replaced by a tiny fake (served in place of vendor/supabase.js)
// whose broadcasts are relayed by the test runner. No network, no keys.
const { test, expect, devices } = require("@playwright/test");
const { fixtureState, seedAndGoto } = require("./helpers");

// Service workers would answer from cache and skip the fakes below.
test.use({ serviceWorkers: "block" });

const FAKE_URL = "https://wwm-test.supabase.co";
const FAKE_KEY = "sb_publishable_test_0123456789abcdefghij";

const FAKE_SUPABASE = `
(function () {
  window.__sbChannels = [];
  window.__sbCreated = [];
  window.supabase = {
    createClient: function (url, key, opts) {
      window.__sbCreated.push({ url: url, key: key, opts: opts });
      return {
        channel: function (topic) {
          var handlers = [];
          var ch = {
            topic: topic,
            on: function (type, filter, cb) { handlers.push({ event: filter.event, cb: cb }); return ch; },
            subscribe: function (cb) {
              window.__sbChannels.push(ch);
              setTimeout(function () { cb("SUBSCRIBED"); }, 0);
              return ch;
            },
            send: function (msg) {
              window.__sbRelay(JSON.stringify({ topic: topic, event: msg.event, payload: msg.payload }));
              return Promise.resolve("ok");
            },
            unsubscribe: function () {
              window.__sbChannels = window.__sbChannels.filter(function (c) { return c !== ch; });
            },
            _deliver: function (event, payload) {
              handlers.filter(function (h) { return h.event === event; })
                .forEach(function (h) { h.cb({ type: "broadcast", event: event, payload: payload }); });
            }
          };
          return ch;
        },
        removeChannel: function () {}
      };
    }
  };
  window.__sbDeliver = function (json) {
    var m = JSON.parse(json);
    window.__sbChannels.filter(function (c) { return c.topic === m.topic; })
      .forEach(function (c) { c._deliver(m.event, m.payload); });
  };
})();
`;

/** Turn the remote on (fake URL/key) and serve the fake Supabase for one context. */
async function wireContext(context, hub, cloudHits) {
  await context.route("**/config.js", async (route) => {
    const res = await route.fetch();
    let body = await res.text();
    // Shipped config has the real project; point the test at the fake instead.
    body = body
      .replace(/remoteEnabled:\s*(true|false)/, "remoteEnabled: true")
      .replace(/supabaseUrl:\s*"[^"]*"/, `supabaseUrl: "${FAKE_URL}"`)
      .replace(/supabaseAnonKey:\s*"[^"]*"/, `supabaseAnonKey: "${FAKE_KEY}"`);
    await route.fulfill({ response: res, body, contentType: "application/javascript" });
  });
  await context.route("**/vendor/supabase.js", (route) =>
    route.fulfill({ status: 200, contentType: "application/javascript", body: FAKE_SUPABASE })
  );
  await context.route(/supabase\.(co|in)/, (route) => { cloudHits.push(route.request().url()); return route.abort(); });
  await context.routeWebSocket(/supabase\.(co|in)/, (ws) => { cloudHits.push(ws.url()); ws.close(); });
  await context.route("https://gc.zgo.at/**", (route) => route.abort());
  await context.exposeBinding("__sbRelay", async (source, json) => {
    for (const page of hub) {
      if (page === source.page || page.isClosed()) continue;
      await page.evaluate((j) => window.__sbDeliver && window.__sbDeliver(j), json).catch(() => {});
    }
  });
}

function phoneProfiles(browserName) {
  const strip = (d) => {
    const { defaultBrowserType, ...rest } = d;
    // Firefox in Playwright cannot emulate isMobile; keep size, touch and UA.
    if (browserName === "firefox") delete rest.isMobile;
    return rest;
  };
  return [
    { name: "Pixel 7", opts: strip(devices["Pixel 7"]) },
    { name: "iPhone 13", opts: strip(devices["iPhone 13"]) }
  ];
}

for (const profileName of ["Pixel 7", "iPhone 13"]) {
  test(`phone (${profileName}) pairs with the laptop and drives slides`, async ({ browser, browserName, page, baseURL }) => {
    const profile = phoneProfiles(browserName).find((p) => p.name === profileName);
    const hub = [];
    const cloudHits = [];

    // Laptop (booth)
    const laptopCtx = page.context();
    await wireContext(laptopCtx, hub, cloudHits);
    hub.push(page);
    laptopCtx.on("page", (p) => hub.push(p));
    await seedAndGoto(page, fixtureState());
    await page.getByRole("button", { name: "Present" }).click();
    const dialog = page.locator("#ask-dialog");
    if (await dialog.isVisible().catch(() => false)) await dialog.locator("#ask-no").click();
    await page.locator("#remote-start").click();
    const codeEl = page.locator(".remote-code-big");
    await expect(codeEl).toHaveText(/^[A-Z2-9]{6}$/);
    const code = (await codeEl.textContent()).trim();
    await expect(page.locator(".booth-remote-controls img.remote-qr")).toBeVisible();
    await expect(page.locator(".booth-remote-controls")).toContainText(`screen=remote&room=${code}`);
    const total = await page.evaluate(() => slidesFor(active()).length);
    const start = await page.evaluate(() => slideIndex);

    // Phone: fresh device, nothing in localStorage, opened from the QR link.
    const phoneCtx = await browser.newContext({ ...profile.opts, baseURL, serviceWorkers: "block" });
    await wireContext(phoneCtx, hub, cloudHits);
    const phone = await phoneCtx.newPage();
    hub.push(phone);
    await phone.goto(`/index.html?screen=remote&room=${code}`);
    await expect(phone.locator("body")).toHaveClass(/remote-mode/);
    await expect(phone.locator("#remote-status")).toContainText(`Laptop found (${code})`);
    await expect(phone.locator("#remote-pad")).toBeVisible();
    // First-run setup guide must not cover the phone remote.
    await expect(phone.locator("#wizard")).toHaveCount(0);
    // The 2-minute guided tour must not cover the phone remote either.
    await expect(phone.locator("#tour")).toHaveCount(0);
    // Phone learns the current slide as soon as it joins.
    await expect(phone.locator("#remote-pos")).toContainText(`Slide ${start + 1} / ${total}`);

    // Fits a phone screen: no sideways scroll, finger-sized buttons.
    const layout = await phone.evaluate(() => {
      const r = (id) => document.getElementById(id).getBoundingClientRect();
      return {
        scrollW: document.documentElement.scrollWidth,
        innerW: window.innerWidth,
        next: r("remote-next"),
        prev: r("remote-prev"),
        black: r("remote-black")
      };
    });
    expect(layout.scrollW).toBeLessThanOrEqual(layout.innerW);
    for (const b of [layout.next, layout.prev, layout.black]) {
      expect(b.height).toBeGreaterThanOrEqual(44);
      expect(b.right).toBeLessThanOrEqual(layout.innerW);
    }

    const tap = (sel) => (profile.opts.hasTouch ? phone.locator(sel).tap() : phone.locator(sel).click());

    await tap("#remote-next");
    await expect.poll(() => page.evaluate(() => slideIndex)).toBe(start + 1);
    await expect(phone.locator("#remote-pos")).toContainText(`Slide ${start + 2} / ${total}`);

    await tap("#remote-prev");
    await expect.poll(() => page.evaluate(() => slideIndex)).toBe(start);

    await tap("#remote-black");
    await expect.poll(() => page.evaluate(() => black)).toBe(true);
    await expect(phone.locator("#remote-pos")).toHaveText("Screen blank");
    await tap("#remote-black");
    await expect.poll(() => page.evaluate(() => black)).toBe(false);

    await phone.locator("#remote-goto").fill(String(total));
    await tap("#remote-goto-btn");
    await expect.poll(() => page.evaluate(() => slideIndex)).toBe(total - 1);
    await expect(phone.locator("#remote-pos")).toContainText(`Slide ${total} / ${total}`);

    // Laptop moves with a clicker; phone follows.
    await page.keyboard.press("PageUp");
    await expect(phone.locator("#remote-pos")).toContainText(`Slide ${total - 1} / ${total}`);

    // Anon key only, no saved login on either side.
    const created = await phone.evaluate(() => window.__sbCreated);
    expect(created[0].url).toBe(FAKE_URL);
    expect(created[0].opts.auth.persistSession).toBe(false);

    // Stop remote: laptop broadcasts stopped and leaves; phone immediately shows "Remote stopped" and disables controls.
    await page.locator("#remote-stop").click();
    await expect(page.locator("#remote-start")).toBeVisible();
    await expect(phone.locator("#remote-status")).toContainText("Remote stopped");
    await expect(phone.locator("#remote-next")).toBeDisabled();
    const before = await page.evaluate(() => slideIndex);
    await phone.locator("#remote-next").click({ force: true });
    await page.waitForTimeout(300);
    expect(await page.evaluate(() => slideIndex)).toBe(before);

    expect(cloudHits).toEqual([]);
    await phoneCtx.close();
  });
}

test("phone page with remote off is simple, has no setup guide, and loads nothing", async ({ browser, browserName, baseURL }) => {
  const profile = phoneProfiles(browserName)[0];
  const ctx = await browser.newContext({ ...profile.opts, baseURL, serviceWorkers: "block" });
  const hits = [];
  ctx.on("request", (r) => { if (/supabase|gc\.zgo\.at|goatcounter/i.test(r.url())) hits.push(r.url()); });
  await ctx.route("https://gc.zgo.at/**", (route) => route.abort());
  // Shipped config has remote on; serve it switched off for this check.
  await ctx.route("**/config.js", async (route) => {
    const res = await route.fetch();
    const body = (await res.text()).replace(/remoteEnabled:\s*true,/, "remoteEnabled: false");
    await route.fulfill({ response: res, body, contentType: "application/javascript" });
  });
  await ctx.route(/supabase\.(co|in)/, (route) => { hits.push(route.request().url()); return route.abort(); });
  const phone = await ctx.newPage();
  await phone.goto("/index.html?screen=remote&room=ABC123");
  await expect(phone.locator("body")).toHaveClass(/remote-mode/);
  await expect(phone.locator("#remote-lede")).toContainText(/off/i);
  await expect(phone.locator("#wizard")).toHaveCount(0);
  await expect(phone.locator(".app")).toBeHidden();
  await phone.waitForTimeout(500);
  expect(hits).toEqual([]);
  await ctx.close();
});

test("phone shows 'No laptop with that code' when no laptop answers a wrong room code", async ({ browser, browserName, baseURL }) => {
  const profile = phoneProfiles(browserName)[0];
  const hub = [];
  const cloudHits = [];
  const phoneCtx = await browser.newContext({ ...profile.opts, baseURL, serviceWorkers: "block" });
  await wireContext(phoneCtx, hub, cloudHits);
  const phone = await phoneCtx.newPage();
  await phone.addInitScript(() => {
    window.__WWM_REMOTE_TIMINGS = { handshakeMs: 500, retryMs: 400 };
  });
  hub.push(phone);

  await phone.goto("/index.html?screen=remote&room=WRONG9");
  await expect(phone.locator("#remote-status")).toContainText("No laptop with that code", { timeout: 5000 });
  await expect(phone.locator("#remote-pad")).toBeHidden();
  expect(cloudHits).toEqual([]);
  await phoneCtx.close();
});

test("phone shows 'Reconnecting…' when offline and recovers to 'Laptop found' when back online", async ({ browser, browserName, page, baseURL }) => {
  const profile = phoneProfiles(browserName)[0];
  const hub = [];
  const cloudHits = [];

  const laptopCtx = page.context();
  await wireContext(laptopCtx, hub, cloudHits);
  hub.push(page);
  await seedAndGoto(page, fixtureState());
  await page.getByRole("button", { name: "Present" }).click();
  const dialog = page.locator("#ask-dialog");
  if (await dialog.isVisible().catch(() => false)) await dialog.locator("#ask-no").click();
  await page.locator("#remote-start").click();
  const code = (await page.locator(".remote-code-big").textContent()).trim();

  const phoneCtx = await browser.newContext({ ...profile.opts, baseURL, serviceWorkers: "block" });
  await wireContext(phoneCtx, hub, cloudHits);
  const phone = await phoneCtx.newPage();
  await phone.addInitScript(() => {
    window.__WWM_REMOTE_TIMINGS = { handshakeMs: 1200, retryMs: 300 };
  });
  hub.push(phone);

  await phone.goto(`/index.html?screen=remote&room=${code}`);
  await expect(phone.locator("#remote-status")).toContainText(`Laptop found (${code})`);
  await expect(phone.locator("#remote-next")).toBeEnabled();

  // Drop network -> phone immediately shows Reconnecting… and disables controls
  await phone.evaluate(() => window.dispatchEvent(new Event("offline")));
  await expect(phone.locator("#remote-status")).toContainText("Reconnecting…");
  await expect(phone.locator("#remote-next")).toBeDisabled();

  // Back online -> phone automatically reconnects and restores Laptop found
  await phone.evaluate(() => window.dispatchEvent(new Event("online")));
  await expect(phone.locator("#remote-status")).toContainText(`Laptop found (${code})`);
  await expect(phone.locator("#remote-next")).toBeEnabled();

  expect(cloudHits).toEqual([]);
  await phoneCtx.close();
});
