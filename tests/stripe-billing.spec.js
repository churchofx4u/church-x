const { test, expect } = require("@playwright/test");
const { fixtureState, seedAndGoto } = require("./helpers");

// One-time gifts go through Church X's X Money transfer link; supporter plans use Stripe Payment Links.
const DONATE = "https://x.com/i/money/transfer/realchurchx"; // one-time gift on X Money
const OLD_DONATE = "8x24gz9TX9nb5vYffCdby06"; // old monthly Stripe donate link, must be gone
const MONTHLY = "https://buy.stripe.com/3cI3cvc251UJ1fId7udby04"; // $9 a month
const YEARLY = "https://buy.stripe.com/28EaEX1nr56V4rU7Nadby05"; // $79 a year

function collectErrors(page) {
  const errors = [];
  page.on("console", (m) => {
    if (m.type() !== "error") return;
    // The shared test helper blocks GoatCounter (gc.zgo.at) so tests never count visits.
    if (/gc\.zgo\.at|goatcounter/.test(m.location().url || "")) return;
    errors.push(m.text() + " " + (m.location().url || ""));
  });
  page.on("pageerror", (e) => errors.push(String(e)));
  return errors;
}

async function readConfig(page) {
  return page.evaluate(() => ({
    donateEnabled: window.WWM_CONFIG.donateEnabled,
    billingEnabled: window.WWM_CONFIG.billingEnabled,
    goatcounterCode: window.WWM_CONFIG.goatcounterCode,
    remoteEnabled: window.WWM_CONFIG.remoteEnabled,
    donate: window.wwmDonateUrl(),
    billing: window.wwmBillingLinks().map((p) => ({ label: p.label, url: p.url }))
  }));
}

test.describe("X Money gifts and Stripe billing (on)", () => {
  test("config turns one-time gifts on with the X Money link and keeps the Stripe plan links", async ({ page }) => {
    await seedAndGoto(page, fixtureState());
    const c = await readConfig(page);
    expect(c.donateEnabled).toBe(true);
    expect(c.billingEnabled).toBe(true);
    expect(c.donate).toBe(DONATE);
    expect(c.billing).toEqual([
      { label: "$9 a month", url: MONTHLY },
      { label: "$79 a year", url: YEARLY }
    ]);
    // Phone remote is on in the same release (see phone-remote.spec.js).
    expect(c.goatcounterCode).toBe("churchx");
    expect(c.remoteEnabled).toBe(true);
  });

  for (const lang of ["en", "es"]) {
    test(`Help screen shows the "Support Worship With Me" card with the plan and gift links as safe external links (${lang})`, async ({ page }) => {
      const errors = collectErrors(page);
      await page.addInitScript((l) => localStorage.setItem("churchx.lang", l), lang);
      await seedAndGoto(page, fixtureState());
      await page.locator("nav button[data-view='help']").click();

      const donate = page.locator(`a[href="${DONATE}"]`);
      const monthly = page.locator(`a[href="${MONTHLY}"]`);
      const yearly = page.locator(`a[href="${YEARLY}"]`);
      await expect(donate).toBeVisible();
      await expect(monthly).toBeVisible();
      await expect(yearly).toBeVisible();
      await expect(donate).toHaveText(lang === "es" ? "Dar un regalo con X Money" : "Give a gift on X Money");
      await expect(monthly).toHaveText(lang === "es" ? "$9 al mes" : "$9 a month");
      await expect(yearly).toHaveText(lang === "es" ? "$79 al año" : "$79 a year");

      const card = page.locator("#support-card");
      await expect(card).toBeVisible();
      await expect(card.locator("h3")).toHaveText(lang === "es" ? "Apoya Worship With Me" : "Support Worship With Me");
      await expect(card).toContainText(lang === "es"
        ? "Worship With Me es gratis para usar el domingo."
        : "Worship With Me is free to run on Sunday.");
      await expect(card).toContainText(lang === "es" ? "iglesias pequeñas" : "small churches");
      // Both Stripe plan links and the X Money gift link live inside the support card.
      await expect(card.locator("a[href*='buy.stripe.com']")).toHaveCount(2);
      await expect(card.locator("a[href='" + DONATE + "']")).toHaveCount(1);
      // The card says which service handles plans (Stripe) and gifts (X Money).
      await expect(card).toContainText("Stripe");
      await expect(card).toContainText("X Money");
      await expect(card).toContainText("@realchurchx");
      await expect(card).toContainText(lang === "es" ? "usuarios de X Money en EE. UU." : "U.S. X Money users");
      await expect(card).toContainText(lang === "es" ? "Los planes de apoyo ($9 al mes o $79 al año)" : "Supporter plans ($9 a month or $79 a year)");
      if (lang === "es") {
        // No leftover English button labels in Spanish.
        for (const en of ["$9 a month", "$79 a year", "Give a gift on X Money", "Give a $10 gift", "Donate"]) {
          await expect(card.getByText(en, { exact: true })).toHaveCount(0);
        }
      }

      for (const link of [donate, monthly, yearly]) {
        await expect(link).toHaveAttribute("target", "_blank");
        expect(await link.getAttribute("rel")).toMatch(/\bnoopener\b/);
      }
      expect(await donate.getAttribute("rel")).toMatch(/\bnoreferrer\b/);
      // The stale "Billing is not connected." note is gone while billing is on.
      await expect(page.locator("body")).not.toContainText("Billing is not connected.");
      await expect(page.locator("body")).not.toContainText("El cobro no está conectado.");
      // Internal launch notes are gone from Help, in both languages.
      for (const gone of ["Before anyone is charged", "Antes de cobrar a alguien", "Do not charge until", "No cobres hasta",
        "Payment is not turned on", "El pago no está activado", "nothing to buy yet", "nada que comprar"]) {
        await expect(page.locator("body")).not.toContainText(gone);
      }
      // No old Payment Links are left on the page, and the broken monthly donate link is gone.
      await expect(page.locator("a[href*='buy.stripe.com']")).toHaveCount(2);
      await expect(page.locator("a[href*='" + OLD_DONATE + "']")).toHaveCount(0);
      expect(errors).toEqual([]);
    });
  }

  test("for-churches.html loads the new config cleanly with no errors", async ({ page }) => {
    const errors = collectErrors(page);
    await page.goto("/for-churches.html");
    const c = await readConfig(page);
    expect(c.donate).toBe(DONATE);
    expect(c.billing.map((p) => p.url)).toEqual([MONTHLY, YEARLY]);
    // The church page has no Donate / plan buttons today; if any Stripe link is
    // added later it must be one of the three new links and open safely.
    const links = page.locator("a[href*='buy.stripe.com']");
    const n = await links.count();
    for (let i = 0; i < n; i++) {
      const a = links.nth(i);
      expect([DONATE, MONTHLY, YEARLY]).toContain(await a.getAttribute("href"));
      expect(await a.getAttribute("rel")).toMatch(/\bnoopener\b/);
    }
    await expect(page.locator("#support-link")).toHaveAttribute("href", /^mailto:churchofx4u@gmail\.com/);
    expect(errors).toEqual([]);
  });
});

test.describe("X Money one-time gifts, explained in English and Español", () => {
  for (const lang of ["en", "es"]) {
    for (const view of ["help", "about"]) {
      test(view + " says supporter plans go through Stripe and one-time gifts through X Money (" + lang + ")", async ({ page }) => {
        const errors = collectErrors(page);
        await page.addInitScript((l) => localStorage.setItem("churchx.lang", l), lang);
        await seedAndGoto(page, fixtureState());
        await page.locator("nav button[data-view='" + view + "']").click();
        const area = view === "help" ? page.locator("#support-card") : page.locator("body");
        await expect(area).toContainText("Stripe");
        await expect(area).toContainText("X Money");
        await expect(area).toContainText("@realchurchx");
        await expect(area).toContainText(lang === "es" ? "X Money en EE. UU." : "U.S. X Money users");
        await expect(area).toContainText(lang === "es"
          ? "Los regalos de una sola vez ($10 o cualquier cantidad)"
          : "One-time gifts ($10 or any amount)");
        if (view === "help") {
          const gift = page.locator("#support-card a[data-support='gift']");
          await expect(gift).toHaveAttribute("href", DONATE);
          await expect(gift).toHaveAttribute("target", "_blank");
          await expect(gift).toHaveAttribute("rel", "noopener noreferrer");
        }
        expect(errors).toEqual([]);
      });
    }

    test("privacy.html and terms.html explain Stripe plans and X Money gifts (" + lang + ")", async ({ page }) => {
      for (const path of ["/privacy.html", "/terms.html"]) {
        const res = await page.goto(path);
        expect(res.status()).toBe(200);
        const area = lang === "es" ? page.locator("div[lang='es']") : page.locator("main");
        await expect(area).toContainText("Stripe");
        await expect(area).toContainText("X Money");
        await expect(area).toContainText("@realchurchx");
        await expect(area).toContainText(lang === "es" ? "usuarios de X Money en EE. UU." : "U.S. X Money users");
        if (lang === "es") await expect(area).toContainText("de una sola vez ($10 o cualquier cantidad)");
        else await expect(area).toContainText(/one-time gifts? \(\$10 or any amount\)/i);
        await expect(page.locator("a[href*='" + OLD_DONATE + "']")).toHaveCount(0);
      }
    });
  }

  test("thank-you.html names Stripe for plans and X Money for one-time gifts, in English and Español", async ({ page }) => {
    await page.goto("/thank-you.html");
    const en = page.locator("section[lang='en']");
    const es = page.locator("section[lang='es']");
    await expect(en).toContainText("supporter plan on Stripe");
    await expect(en).toContainText("One-time gifts ($10 or any amount) are sent through X Money to @realchurchx");
    await expect(es).toContainText("plan de apoyo mensual o anual en Stripe");
    await expect(es).toContainText("se envían por X Money a @realchurchx");
  });

  test("config.js no longer contains the old monthly Stripe donate link", async ({ request }) => {
    const cfg = await (await request.get("/config.js")).text();
    expect(cfg).not.toContain(OLD_DONATE);
    expect(cfg).toContain(DONATE);
    expect(cfg).toContain(MONTHLY);
    expect(cfg).toContain(YEARLY);
  });
});

test.describe("Billing and trust cleanup", () => {
  for (const lang of ["en", "es"]) {
    test(`About no longer says payment is not turned on (${lang})`, async ({ page }) => {
      const errors = collectErrors(page);
      await page.addInitScript((l) => localStorage.setItem("churchx.lang", l), lang);
      await seedAndGoto(page, fixtureState());
      await page.locator("nav button[data-view='about']").click();
      const body = page.locator("body");
      await expect(body).toContainText(lang === "es"
        ? "Worship With Me es gratis para usar el domingo. Nada está bloqueado detrás de un pago."
        : "Worship With Me is free to run on Sunday. Nothing is locked behind a payment.");
      await expect(body).toContainText(lang === "es" ? "ofrendas opcionales de apoyo" : "Optional supporter giving");
      for (const gone of ["Payment is not turned on", "El pago no está activado", "nothing to buy yet", "nada que comprar",
        "After a church that is not Church X", "Después de que una iglesia que no sea Church X"]) {
        await expect(body).not.toContainText(gone);
      }
      expect(errors).toEqual([]);
    });
  }

  for (const [path, gone] of [
    ["/privacy.html", ["Payment is not turned on", "adding accounts or payments"]],
    ["/terms.html", ["while payment is not turned on", "Planned pricing", "if paid plans exist"]]
  ]) {
    test(`${path} matches live optional supporter giving`, async ({ page, request }) => {
      const res = await request.get(path);
      expect(res.status()).toBe(200);
      await page.goto(path);
      const body = page.locator("body");
      await expect(body).toContainText("free to use");
      await expect(body).toContainText("Stripe");
      for (const g of gone) await expect(body).not.toContainText(g);
    });
  }

  test("thank-you.html returns 200, shows a warm bilingual thank-you, and links back to the app", async ({ page, request }) => {
    const errors = collectErrors(page);
    const res = await request.get("/thank-you.html");
    expect(res.status()).toBe(200);
    await page.goto("/thank-you.html");
    await expect(page).toHaveTitle(/Thank You/);
    await expect(page.getByRole("heading", { name: "Thank you!" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "¡Gracias!" })).toBeVisible();
    const back = page.getByRole("link", { name: /Back to the app/ });
    await expect(back).toBeVisible();
    await expect(back).toHaveAttribute("href", "./index.html");
    // No payment links or external resources on the thank-you page.
    await expect(page.locator("a[href*='buy.stripe.com']")).toHaveCount(0);
    const external = await page.evaluate(() =>
      [...document.querySelectorAll("[src], link[href]")].map((e) => e.getAttribute("src") || e.getAttribute("href")).filter((u) => /^https?:/.test(u)));
    expect(external).toEqual([]);
    await back.click();
    await expect(page).toHaveURL(/index\.html|\/church-x\/?$|127\.0\.0\.1:\d+\/$/);
    expect(errors).toEqual([]);
  });

  test("service worker precaches thank-you.html under church-x-v42", async ({ page, request }) => {
    const sw = await (await request.get("/sw.js")).text();
    expect(sw).toContain('const CACHE = "church-x-v42"');
    expect(sw).toContain('"./thank-you.html"');
    await page.goto("/index.html");
    await expect.poll(() => page.evaluate(async () => {
      const c = await caches.open("church-x-v42");
      return !!(await c.match("./thank-you.html"));
    }), { timeout: 15000 }).toBe(true);
  });

  test("support card respects billingEnabled and donateEnabled in config.js", async ({ page }) => {
    await seedAndGoto(page, fixtureState());
    // Turn billing off at runtime: gift stays, plans go.
    await page.evaluate(() => { window.WWM_CONFIG.billingEnabled = false; });
    await page.locator("nav button[data-view='about']").click();
    await page.locator("nav button[data-view='help']").click();
    await expect(page.locator("#support-card a[data-support='gift']")).toBeVisible();
    await expect(page.locator("#support-card a[data-support='monthly'], #support-card a[data-support='yearly']")).toHaveCount(0);
    // Turn donations off too: the whole card goes away, no broken links.
    await page.evaluate(() => { window.WWM_CONFIG.donateEnabled = false; });
    await page.locator("nav button[data-view='about']").click();
    await page.locator("nav button[data-view='help']").click();
    await expect(page.locator("#support-card")).toHaveCount(0);
    await expect(page.locator("a[href*='buy.stripe.com']")).toHaveCount(0);
  });
});
