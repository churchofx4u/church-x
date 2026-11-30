const { test, expect } = require("@playwright/test");
const { fixtureState, seedAndGoto } = require("./helpers");

async function live(page) {
  return page.evaluate(() => JSON.parse(localStorage.getItem("churchx.live") || "null"));
}

test.describe("Volunteer mode", () => {
  test("reachable from Sunday and the nav; shows current and next slide", async ({ page }) => {
    await seedAndGoto(page, fixtureState());
    await expect(page.locator("#volunteer-mode")).toBeVisible();
    await page.locator("#volunteer-mode").click();
    await expect(page.locator("#volunteer")).toBeVisible();
    // The side rail is hidden so the volunteer sees only the big screen.
    await expect(page.locator(".rail")).toBeHidden();
    await expect(page.locator("#vol-current")).toContainText("Test Chapel"); // title slide
    await expect(page.locator("#vol-next")).toContainText("Hello from the test suite");
    await expect(page.locator("#vol-pos")).toContainText("Slide 1 of");
    await page.locator("#vol-exit").click();
    await expect(page.locator("#volunteer")).toHaveCount(0);
    await expect(page.locator(".rail")).toBeVisible();

    await page.locator("nav button[data-view='volunteer']").click();
    await expect(page.locator("#volunteer")).toBeVisible();
  });

  test("Next, Previous and Blank drive the live slide", async ({ page }) => {
    await seedAndGoto(page, fixtureState());
    await page.locator("#volunteer-mode").click();
    await expect(page.locator("#vol-prev")).toBeDisabled();

    await page.locator("#vol-next-btn").click();
    await expect(page.locator("#vol-current")).toContainText("Hello from the test suite");
    await expect(page.locator("#vol-next")).toContainText("In Christ Alone");
    await expect(page.locator("#vol-pos")).toContainText("Slide 2 of");
    expect((await live(page)).slideIndex).toBe(1);

    await page.locator("#vol-next-btn").click();
    await page.locator("#vol-next-btn").click();
    await expect(page.locator("#vol-current")).toContainText("In Christ alone my hope is found");
    expect((await live(page)).slideIndex).toBe(3);
    await page.locator("#vol-prev").click();
    await expect(page.locator("#vol-current")).toContainText("In Christ Alone");
    expect((await live(page)).slideIndex).toBe(2);

    await page.locator("#vol-blank").click();
    await expect(page.locator("#vol-blank")).toHaveText("Show slide");
    await expect(page.locator("#vol-current")).toContainText("The screen is blank");
    expect((await live(page)).black).toBe(true);
    await page.locator("#vol-blank").click();
    await expect(page.locator("#vol-blank")).toHaveText("Blank");
    expect((await live(page)).black).toBe(false);

    // Next is disabled on the last slide.
    for (let i = 0; i < 20; i++) {
      if (await page.locator("#vol-next-btn").isDisabled()) break;
      await page.locator("#vol-next-btn").click();
    }
    await expect(page.locator("#vol-next")).toContainText("End of service");
  });

  test("keyboard: arrows, space, PageDown clicker, B blank, Esc exits", async ({ page }) => {
    await seedAndGoto(page, fixtureState());
    await page.locator("#volunteer-mode").click();
    await page.keyboard.press("ArrowRight");
    await expect(page.locator("#vol-pos")).toContainText("Slide 2 of");
    await page.keyboard.press("Space");
    await expect(page.locator("#vol-pos")).toContainText("Slide 3 of");
    await page.keyboard.press("PageDown");
    await expect(page.locator("#vol-pos")).toContainText("Slide 4 of");
    await page.keyboard.press("PageUp");
    await page.keyboard.press("ArrowLeft");
    await expect(page.locator("#vol-pos")).toContainText("Slide 2 of");
    await page.keyboard.press("b");
    await expect(page.locator("#vol-blank")).toHaveText("Show slide");
    await page.keyboard.press("b");
    await expect(page.locator("#vol-blank")).toHaveText("Blank");
    await page.keyboard.press("Escape");
    await expect(page.locator("#volunteer")).toHaveCount(0);
    await expect(page.locator("#present")).toBeVisible();
  });

  test("Start projector opens the projector window and stays in volunteer mode", async ({ page }) => {
    await seedAndGoto(page, fixtureState({ usageConsent: undefined }));
    await page.locator("#volunteer-mode").click();
    await expect(page.locator("#vol-present")).toBeVisible();
    const popupPromise = page.waitForEvent("popup");
    await page.locator("#vol-present").click();
    const popup = await popupPromise;
    await expect(popup).toHaveURL(/screen=house/);
    await expect(page.locator("#volunteer")).toBeVisible();
    // First Present asks the usage-note question once; answer it.
    await expect(page.locator("#ask-dialog")).toBeVisible();
    await page.locator("#ask-no").click();
    await expect(page.locator("#ask-dialog")).toHaveCount(0);
    await expect(page.locator(".vol-status")).toHaveText("Projector is on");
    await page.locator("#vol-next-btn").click();
    await expect(popup.locator("#screen")).toContainText("Hello from the test suite");
    await popup.close();
  });
});

for (const device of [
  { name: "phone", viewport: { width: 390, height: 844 } },
  { name: "tablet", viewport: { width: 820, height: 1180 } }
]) {
  test.describe(`Volunteer mode on a ${device.name}`, () => {
    test.use({ viewport: device.viewport, hasTouch: true });

    test("big buttons fit the screen and respond to taps and swipes", async ({ page }) => {
      await seedAndGoto(page, fixtureState());
      await page.locator("nav button[data-view='volunteer']").tap();
      await expect(page.locator("#volunteer")).toBeVisible();

      for (const id of ["#vol-prev", "#vol-blank", "#vol-next-btn"]) {
        const box = await page.locator(id).boundingBox();
        expect(box).toBeTruthy();
        expect(box.height).toBeGreaterThanOrEqual(64);
        expect(box.width).toBeGreaterThanOrEqual(120);
        expect(box.x).toBeGreaterThanOrEqual(0);
        expect(box.x + box.width).toBeLessThanOrEqual(device.viewport.width + 1);
      }
      const scrollsSideways = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
      expect(scrollsSideways).toBe(false);

      await page.locator("#vol-next-btn").tap();
      await expect(page.locator("#vol-pos")).toContainText("Slide 2 of");
      await page.locator("#vol-blank").tap();
      await expect(page.locator("#vol-blank")).toHaveText("Show slide");
      await page.locator("#vol-blank").tap();
      await page.locator("#vol-prev").tap();
      await expect(page.locator("#vol-pos")).toContainText("Slide 1 of");

      // Swipe left on the slide = next.
      const panel = await page.locator("#vol-current").boundingBox();
      const y = panel.y + panel.height / 2;
      await page.mouse.move(panel.x + panel.width - 20, y);
      await page.mouse.down();
      await page.mouse.move(panel.x + 20, y, { steps: 5 });
      await page.mouse.up();
      await expect(page.locator("#vol-pos")).toContainText("Slide 2 of");
    });
  });
}
