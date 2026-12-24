const { test, expect } = require("@playwright/test");
const { fixtureState, seedAndGoto } = require("./helpers");

// The service worker would serve config.js from its cache and skip the
// switched-off copy that one test serves in its place.
test.use({ serviceWorkers: "block" });

test.describe("Phone remote (Supabase Realtime, on with the free Supabase project)", () => {
  test("shipped config turns phone remote on with the Supabase URL and publishable key", async ({ page }) => {
    await seedAndGoto(page, fixtureState());
    const flags = await page.evaluate(() => {
      const c = window.WWM_CONFIG || {};
      return {
        remoteEnabled: !!c.remoteEnabled,
        url: c.supabaseUrl || "",
        key: c.supabaseAnonKey || "",
        configured: typeof wwmRemoteConfigured === "function" && wwmRemoteConfigured()
      };
    });
    expect(flags.remoteEnabled).toBe(true);
    expect(flags.url).toBe("https://ndmclmqfipdhhiickyhp.supabase.co");
    expect(flags.key).toMatch(/^sb_publishable_/);
    expect(flags.key).not.toMatch(/service_role|sb_secret_/);
    expect(flags.configured).toBe(true);
  });

  test("wwmRemoteConfigured still rejects off, empty, or secret credentials", async ({ page }) => {
    await seedAndGoto(page, fixtureState());
    const checks = await page.evaluate(() => {
      const saved = Object.assign({}, window.WWM_CONFIG);
      const run = (patch) => {
        Object.assign(window.WWM_CONFIG, saved, patch);
        return wwmRemoteConfigured();
      };
      const out = {
        off: run({ remoteEnabled: false }),
        emptyUrl: run({ supabaseUrl: "" }),
        emptyKey: run({ supabaseAnonKey: "" }),
        secret: run({ supabaseAnonKey: "sb_secret_0123456789abcdefghijklmnop" }),
        serviceRole: run({ supabaseAnonKey: "service_role_0123456789abcdefghij" }),
        restored: run({})
      };
      Object.assign(window.WWM_CONFIG, saved);
      return out;
    });
    expect(checks).toEqual({ off: false, emptyUrl: false, emptyKey: false, secret: false, serviceRole: false, restored: true });
  });

  test("disabled remote (config switched off) makes zero Supabase network calls and never injects supabase.js", async ({ page }) => {
    await page.context().route("**/config.js", async (route) => {
      const res = await route.fetch();
      const body = (await res.text()).replace(/remoteEnabled:\s*true,/, "remoteEnabled: false");
      await route.fulfill({ response: res, body, contentType: "application/javascript" });
    });
    const hits = [];
    page.on("request", (req) => {
      const u = req.url();
      if (/supabase\.(co|in)|supabase\.js/i.test(u) && !/\/vendor\/supabase\.js$/i.test(u)) {
        hits.push(u);
      }
      // Also flag any attempt to fetch vendor/supabase.js while disabled
      if (/\/vendor\/supabase\.js/i.test(u)) hits.push(u);
    });
    await seedAndGoto(page, fixtureState());
    await page.getByRole("button", { name: "Present" }).click();
    const dialog = page.locator("#ask-dialog");
    if (await dialog.isVisible().catch(() => false)) await dialog.locator("#ask-no").click();
    await expect(page.locator(".booth-remote-controls")).toContainText(/Off|clicker/i);
    await page.waitForTimeout(500);
    // Visit remote screen too
    await page.goto("/index.html?screen=remote&room=TEST01");
    await expect(page.locator("body")).toHaveClass(/remote-mode/);
    await expect(page.locator("#remote-status")).toContainText(/off|config\.js/i);
    await page.waitForTimeout(500);
    expect(hits).toEqual([]);
    const injected = await page.evaluate(() => !!document.querySelector("script[data-wwm-supabase]"));
    expect(injected).toBe(false);
    const hasGlobal = await page.evaluate(() => typeof supabase !== "undefined");
    expect(hasGlobal).toBe(false);
  });

  for (const lang of ["en", "es"]) {
    test("Help screen does not say phone remote is off while it is enabled (" + lang + ")", async ({ page }) => {
      if (lang === "es") await page.addInitScript(() => localStorage.setItem("churchx.lang", "es"));
      await seedAndGoto(page, fixtureState());
      await page.locator("nav button[data-view='help']").click();
      const text = await page.locator("body").innerText();
      expect(text).not.toMatch(/is off until Church X sets remoteEnabled/i);
      expect(text).not.toMatch(/It is off until/i);
      expect(text).not.toMatch(/Est[aá] apagado hasta que Church X active remoteEnabled/i);
      expect(text).not.toMatch(/Mientras est[eé] apagado, la aplicaci[oó]n nunca carga Supabase/i);
      expect(text).toMatch(lang === "es" ? /control remoto desde el tel[eé]fono est[aá] activado/i : /Phone remote is on\./i);
    });
  }

  test("Help screen keeps the off wording only when phone remote is switched off", async ({ page }) => {
    await page.context().route("**/config.js", async (route) => {
      const res = await route.fetch();
      const body = (await res.text()).replace(/remoteEnabled:\s*true,/, "remoteEnabled: false,");
      await route.fulfill({ response: res, body, contentType: "application/javascript" });
    });
    await seedAndGoto(page, fixtureState());
    await page.locator("nav button[data-view='help']").click();
    const text = await page.locator("body").innerText();
    expect(text).toMatch(/off until Church X sets remoteEnabled/i);
    expect(text).not.toMatch(/Phone remote is on\./i);
  });

  test("vendor supabase UMD and remote.js are present; sw is v41", async ({ request }) => {
    const sw = await (await request.get("/sw.js")).text();
    expect(sw).toContain("church-x-v42");
    expect(sw).toContain("./remote.js");
    expect(sw).toContain("./vendor/supabase.js");
    const remote = await (await request.get("/remote.js")).text();
    expect(remote).toContain("WwmRemote");
    expect(remote).toContain("vendor/supabase.js");
    expect(remote).not.toMatch(/cdn\.jsdelivr|unpkg\.com/);
    const umd = await (await request.get("/vendor/supabase.js")).text();
    expect(umd).toContain("createClient");
    expect(umd.length).toBeGreaterThan(1000);
  });

  test("PageDown / PageUp advance slides like a USB clicker", async ({ page }) => {
    await seedAndGoto(page, fixtureState());
    await page.getByRole("button", { name: "Present" }).click();
    const dialog = page.locator("#ask-dialog");
    if (await dialog.isVisible().catch(() => false)) await dialog.locator("#ask-no").click();
    await expect(page.locator("#go-next")).toBeVisible();
    const before = await page.evaluate(() => slideIndex);
    await page.keyboard.press("PageDown");
    await expect.poll(async () => page.evaluate(() => slideIndex)).toBe(before + 1);
    await page.keyboard.press("PageUp");
    await expect.poll(async () => page.evaluate(() => slideIndex)).toBe(before);
  });

  test("mock host applies next/prev/black/goto without network", async ({ page }) => {
    await seedAndGoto(page, fixtureState());
    await page.getByRole("button", { name: "Present" }).click();
    const dialog = page.locator("#ask-dialog");
    if (await dialog.isVisible().catch(() => false)) await dialog.locator("#ask-no").click();

    await page.evaluate(() => {
      // Mock remote layer — no supabase
      window.WwmRemote = {
        configured: () => true,
        startHost: (handlers) => {
          window.__remoteHandlers = handlers;
          return Promise.resolve("MOCK01");
        },
        joinPhone: () => Promise.resolve(),
        sendCommand: () => Promise.resolve(),
        sendStatus: () => Promise.resolve(),
        leave: () => {},
        get roomCode() { return "MOCK01"; },
        get role() { return "host"; }
      };
      window.wwmRemoteConfigured = () => true;
      render();
    });
    await expect(page.locator("#remote-start")).toBeVisible();
    await page.locator("#remote-start").click();
    await expect(page.locator(".remote-code-big")).toContainText("MOCK01");

    const start = await page.evaluate(() => slideIndex);
    await page.evaluate(() => applyRemoteCommand({ cmd: "next" }));
    expect(await page.evaluate(() => slideIndex)).toBe(start + 1);
    await page.evaluate(() => applyRemoteCommand({ cmd: "prev" }));
    expect(await page.evaluate(() => slideIndex)).toBe(start);
    await page.evaluate(() => applyRemoteCommand({ cmd: "black" }));
    expect(await page.evaluate(() => black)).toBe(true);
    await page.evaluate(() => applyRemoteCommand({ cmd: "goto", index: 3 }));
    expect(await page.evaluate(() => slideIndex)).toBe(2);
    expect(await page.evaluate(() => black)).toBe(false);
  });

  test("help mentions phone remote and USB/Bluetooth clicker", async ({ page }) => {
    await seedAndGoto(page, fixtureState());
    await page.locator("nav button[data-view='help']").click();
    await expect(page.locator("#view h3").filter({ hasText: /Phone remote/i })).toBeVisible();
    await expect(page.locator("#view")).toContainText(/QR code/i);
    await expect(page.locator("#view")).toContainText(/Page Down/i);
    await expect(page.locator("#view")).toContainText(/clicker/i);
  });

  test("uses plain English (no Supabase Realtime jargon) and places Phone Remote near slide controls", async ({ page }) => {
    await seedAndGoto(page, fixtureState());
    // Help screen has no Supabase Realtime jargon
    await page.locator("nav button[data-view='help']").click();
    const helpText = await page.locator("body").innerText();
    expect(helpText).not.toMatch(/Supabase Realtime/i);

    // Present screen: plain wording + Phone Remote sits above Stage display & Lower-thirds
    await page.locator("nav button[data-view='plan']").click();
    await page.getByRole("button", { name: "Present" }).click();
    const dialog = page.locator("#ask-dialog");
    if (await dialog.isVisible().catch(() => false)) await dialog.locator("#ask-no").click();

    const remoteCard = page.locator(".booth-remote-controls");
    const stageCard = page.locator(".booth-stage-controls");
    const lowerCard = page.locator(".booth-lower-controls");
    await expect(remoteCard).toBeVisible();
    expect(await remoteCard.innerText()).not.toMatch(/Supabase Realtime/i);

    const [remoteBox, stageBox, lowerBox] = await Promise.all([
      remoteCard.boundingBox(),
      stageCard.boundingBox(),
      lowerCard.boundingBox(),
    ]);
    expect(remoteBox.y).toBeLessThan(stageBox.y);
    expect(remoteBox.y).toBeLessThan(lowerBox.y);
  });
});
