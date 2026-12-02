const { test, expect } = require("@playwright/test");
const { KEY, FIRST_RUN, UNDO_KEY, EDITED_AT, TOUR_KEY, fixtureState, seedAndGoto } = require("./helpers");

const tourFlag = (page) => page.evaluate((k) => localStorage.getItem(k), TOUR_KEY);

test.describe("Guided first-run tour", () => {
  test("shows once, walks through every step, and never shows again", async ({ page }) => {
    await seedAndGoto(page, fixtureState(), "/index.html", { tour: null });
    const tour = page.locator("#tour");
    await expect(tour).toBeVisible();
    await expect(tour).toContainText("A 2-minute tour");
    await page.locator("#tour-next").click(); // Start tour

    const titles = [
      "Sunday is your order of service",
      "Add songs and scripture",
      "Present puts it on the projector",
      "Volunteer mode",
      "Keys and clickers",
      "Help is always here"
    ];
    for (const [i, title] of titles.entries()) {
      await expect(tour).toContainText(title);
      await expect(tour).toContainText(`Step ${i + 1} of ${titles.length}`);
      if (i === 2) await expect(tour).toContainText("usage note");
      if (i < titles.length - 1) await page.locator("#tour-next").click();
    }
    // Back works too.
    await page.locator("#tour-back").click();
    await expect(tour).toContainText("Keys and clickers");
    await page.locator("#tour-next").click();
    await expect(page.locator("#tour-next")).toHaveText("Done");
    await page.locator("#tour-next").click();
    await expect(tour).toHaveCount(0);
    expect(await tourFlag(page)).toBe("done");

    await page.reload();
    await page.waitForSelector("nav button[data-view='plan']");
    await page.waitForTimeout(800);
    await expect(page.locator("#tour")).toHaveCount(0);
  });

  test("Skip closes it, and it does not come back", async ({ page }) => {
    await seedAndGoto(page, fixtureState(), "/index.html", { tour: null });
    await expect(page.locator("#tour")).toBeVisible();
    await page.locator("#tour-skip").click();
    await expect(page.locator("#tour")).toHaveCount(0);
    expect(await tourFlag(page)).toBe("skipped");
    await page.reload();
    await page.waitForSelector("nav button[data-view='plan']");
    await page.waitForTimeout(800);
    await expect(page.locator("#tour")).toHaveCount(0);
  });

  test("Esc skips mid-tour", async ({ page }) => {
    await seedAndGoto(page, fixtureState(), "/index.html", { tour: null });
    await page.locator("#tour-next").click();
    await page.locator("#tour-next").click();
    await page.keyboard.press("Escape");
    await expect(page.locator("#tour")).toHaveCount(0);
    expect(await tourFlag(page)).toBe("skipped");
  });

  test("replay from Help", async ({ page }) => {
    await seedAndGoto(page, fixtureState());
    await expect(page.locator("#tour")).toHaveCount(0);
    await page.locator("nav button[data-view='help']").click();
    await page.locator("#open-tour").click();
    await expect(page.locator("#tour")).toBeVisible();
    await page.locator("#tour-next").click();
    await expect(page.locator("#tour")).toContainText("Sunday is your order of service");
    await expect(page.locator(".tour-spot")).toBeVisible();
    await page.locator("#tour-skip").click();
    await expect(page.locator("#tour")).toHaveCount(0);
  });

  test("brand-new church: setup guide first, then the tour, never both", async ({ page }) => {
    await page.addInitScript(
      ({ key, firstRun, undoKey, editedAt, tourKey }) => {
        if (sessionStorage.getItem("seeded")) return;
        sessionStorage.setItem("seeded", "1");
        [key, firstRun, undoKey, editedAt, tourKey].forEach((k) => localStorage.removeItem(k));
      },
      { key: KEY, firstRun: FIRST_RUN, undoKey: UNDO_KEY, editedAt: EDITED_AT, tourKey: TOUR_KEY }
    );
    await page.route("https://gc.zgo.at/**", (route) => route.abort());
    await page.goto("/index.html");
    await expect(page.locator("#wizard")).toBeVisible();
    await page.waitForTimeout(700);
    await expect(page.locator("#tour")).toHaveCount(0);
    for (let i = 0; i < 4; i++) {
      if (!(await page.locator("#wizard").count())) break;
      await page.locator("#wiz-skip").click();
    }
    await expect(page.locator("#wizard")).toHaveCount(0);
    await expect(page.locator("#tour")).toBeVisible();
    await page.locator("#tour-skip").click();
    await expect(page.locator("#tour")).toHaveCount(0);
  });

  test("never stacks with the first-Present usage-note question", async ({ page }) => {
    await seedAndGoto(page, fixtureState({ usageConsent: undefined }), "/index.html", { tour: null });
    await expect(page.locator("#tour")).toBeVisible();
    // Present starts while the tour is up (e.g. from a clicker): the question waits.
    await page.evaluate(() => { window.open = () => null; startPresent(); });
    await page.waitForTimeout(700);
    await expect(page.locator("#ask-dialog")).toHaveCount(0);
    await page.locator("#tour-skip").click();
    await expect(page.locator("#tour")).toHaveCount(0);
    await expect(page.locator("#ask-dialog")).toBeVisible();
    await page.locator("#ask-no").click();
    await expect(page.locator("#ask-dialog")).toHaveCount(0);
    await expect(page.locator("#tour")).toHaveCount(0);
  });

  test("the guest welcome page never shows the tour", async ({ page }) => {
    await seedAndGoto(page, fixtureState(), "/index.html#welcome", { tour: null });
    await expect(page.locator("#save-guest")).toBeVisible();
    await page.waitForTimeout(800);
    await expect(page.locator("#tour")).toHaveCount(0);
  });
});
