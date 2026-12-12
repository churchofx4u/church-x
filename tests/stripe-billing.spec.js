const { test, expect } = require("@playwright/test");
const { fixtureState, seedAndGoto } = require("./helpers");

// Donations and billing turned on with Church X's Stripe Payment Links.
const DONATE = "https://buy.stripe.com/8x24gz9TX9nb5vYffCdby06"; // $10 donate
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

test.describe("Stripe donations and billing (on)", () => {
  test("config turns donations and billing on with the new Payment Links", async ({ page }) => {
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
    test(`Help screen shows Donate and the two plan links as safe external links (${lang})`, async ({ page }) => {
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
      await expect(donate).toHaveText(lang === "es" ? "Donar" : "Donate");
      await expect(monthly).toHaveText("$9 a month");
      await expect(yearly).toHaveText("$79 a year");

      for (const link of [donate, monthly, yearly]) {
        await expect(link).toHaveAttribute("target", "_blank");
        expect(await link.getAttribute("rel")).toMatch(/\bnoopener\b/);
      }
      // The stale "Billing is not connected." note is gone while billing is on.
      await expect(page.locator("body")).not.toContainText("Billing is not connected.");
      await expect(page.locator("body")).not.toContainText("El cobro no está conectado.");
      // The rest of the pricing note is still there, in the right language.
      await expect(page.locator("body")).toContainText(lang === "es" ? "$9 al mes o $79 al año." : "$9 a month or $79 a year.");
      // No old Payment Links are left on the page.
      await expect(page.locator("a[href*='buy.stripe.com']")).toHaveCount(3);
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
