const { test, expect } = require("@playwright/test");
const fs = require("fs");
const os = require("os");
const path = require("path");
const { fixtureState, seedAndGoto, readState, KEY, FIRST_RUN, TOUR_KEY, EDITED_AT, BACKED_UP_AT } = require("./helpers");

// Valid 4x4 gold PNG (base64)
const SAMPLE_PNG_BASE64 =
  "iVBORw0KGgoAAAANSUhEUgAAAAQAAAAECAIAAAAmkwkpAAAADElEQVR4nGP4z8AAAAMBAQDJ/pLvAAAAAElFTkSuQmCC";

function writeSamplePng(name) {
  const filePath = path.join(os.tmpdir(), `${Date.now()}-${Math.random().toString(36).slice(2, 6)}-${name}`);
  fs.writeFileSync(filePath, Buffer.from(SAMPLE_PNG_BASE64, "base64"));
  return filePath;
}

async function seedOnceAndGoto(page, state = fixtureState()) {
  await page.route("https://gc.zgo.at/**", (route) => route.abort());
  await page.route("https://*.goatcounter.com/**", (route) => route.abort());
  await page.route("https://formsubmit.co/**", (route) =>
    route.fulfill({ status: 200, contentType: "application/json", body: '{"success":"true"}' })
  );
  await page.addInitScript(
    ({ key, firstRun, tourKey, editedAt, backedUpAt, packed }) => {
      if (sessionStorage.getItem("batch1-seeded")) return;
      sessionStorage.setItem("batch1-seeded", "1");
      localStorage.setItem(key, packed);
      localStorage.setItem(firstRun, "done");
      localStorage.setItem(tourKey, "done");
      localStorage.setItem(editedAt, String(Date.now()));
      localStorage.setItem(backedUpAt, String(Date.now()));
    },
    {
      key: KEY,
      firstRun: FIRST_RUN,
      tourKey: TOUR_KEY,
      editedAt: EDITED_AT,
      backedUpAt: BACKED_UP_AT,
      packed: JSON.stringify(state)
    }
  );
  await page.goto("/index.html");
  await page.waitForSelector("nav button[data-view='plan']");
}

test.describe("Batch 1 upgrades", () => {
  test("1. Export Sunday bundles IndexedDB background media and restores cleanly in a fresh browser context", async ({
    page,
    browser,
    baseURL
  }) => {
    await seedOnceAndGoto(page, fixtureState());

    // Upload a background photo into IndexedDB on Media screen
    await page.locator("nav button[data-view='media']").click();
    const pngPath = writeSamplePng("sunday-bg.png");
    await page.locator("#local-photo").setInputFiles(pngPath);
    await page.locator("#set-photo").click();
    await expect(page.locator("#media-note")).toContainText("A background picture is set for this Sunday.");

    const origState = await readState(page);
    const bgId = origState.services[0].backgroundId;
    expect(bgId).toBeTruthy();

    // Go back to Sunday and export Sunday JSON
    await page.locator("nav button[data-view='plan']").click();
    const [download] = await Promise.all([
      page.waitForEvent("download"),
      page.locator("#export-sunday").click()
    ]);
    const exportPath = path.join(os.tmpdir(), `wwm-batch1-export-${Date.now()}.json`);
    await download.saveAs(exportPath);

    const exported = JSON.parse(fs.readFileSync(exportPath, "utf8"));
    expect(Array.isArray(exported.bundledMedia)).toBeTruthy();
    expect(exported.bundledMedia.length).toBe(1);
    expect(exported.bundledMedia[0].id).toBe(bgId);
    expect(exported.bundledMedia[0].dataBase64).toBeTruthy();
    await expect(page.locator("#file-note")).toContainText("1 media file");

    // Import into a brand-new fresh browser context (empty IndexedDB + empty localStorage)
    const freshContext = await browser.newContext({ baseURL });
    try {
      const freshPage = await freshContext.newPage();
      await seedOnceAndGoto(freshPage, fixtureState({ churchName: "Empty Church" }));

      await freshPage.locator("#import-sunday").setInputFiles(exportPath);
      const dialog = freshPage.locator("#ask-dialog");
      await expect(dialog).toBeVisible();
      await dialog.locator('[data-choice="replace"]').click();

      await expect(freshPage.locator("#import-toast")).toBeVisible({ timeout: 5000 });
      await expect(freshPage.locator("#file-note")).toContainText("Restored 1 media file.");

      // Verify localStorage does NOT store bloated bundledMedia
      const importedState = await readState(freshPage);
      expect(importedState.bundledMedia).toBeUndefined();
      expect(importedState.services[0].backgroundId).toBe(bgId);

      // Verify blob exists in IndexedDB and renders with naturalWidth > 0 on the projector screen
      const housePage = await freshContext.newPage();
      await housePage.route("https://gc.zgo.at/**", (route) => route.abort());
      await housePage.goto("/index.html?screen=house");
      await expect(housePage.locator("#screen")).toHaveClass(/has-photo/, { timeout: 10_000 });

      const rendered = await housePage.evaluate(async (id) => {
        const db = await new Promise((resolve, reject) => {
          const req = indexedDB.open("churchx-media", 1);
          req.onsuccess = () => resolve(req.result);
          req.onerror = () => reject(req.error);
        });
        const blob = await new Promise((resolve, reject) => {
          const tx = db.transaction("files", "readonly");
          const req = tx.objectStore("files").get(id);
          req.onsuccess = () => resolve(req.result || null);
          req.onerror = () => reject(req.error);
        });
        if (!blob) return { ok: false, naturalWidth: 0, bg: "" };
        const bg = document.getElementById("screen").style.backgroundImage;
        const url = URL.createObjectURL(blob);
        const dims = await new Promise((resolve) => {
          const img = new Image();
          img.onload = () => resolve({ w: img.naturalWidth, h: img.naturalHeight });
          img.onerror = () => resolve({ w: 0, h: 0 });
          img.src = url;
        });
        URL.revokeObjectURL(url);
        return { ok: true, naturalWidth: dims.w, naturalHeight: dims.h, bg };
      }, bgId);

      expect(rendered.ok).toBe(true);
      expect(rendered.naturalWidth).toBeGreaterThan(0);
      expect(rendered.bg).toContain("blob:");
    } finally {
      await freshContext.close();
    }
  });

  test("2. Live on-the-fly KJV Bible projection works offline without altering the run sheet", async ({
    page,
    context
  }) => {
    await seedOnceAndGoto(page, fixtureState());
    const initialCount = (await readState(page)).services[0].items.length;

    const popupPromise = context.waitForEvent("page");
    await page.locator("#present").click();
    const house = await popupPromise;
    await house.waitForLoadState("domcontentloaded");
    await expect(house.locator("#screen")).toContainText("Test Chapel");

    // Enter John 3:16 and project live
    await page.locator("#quick-kjv-input").fill("John 3:16");
    await page.locator("#quick-kjv-project").click();

    await expect(page.locator("#quick-kjv-active")).toContainText("John 3:16 (KJV)");
    await expect(house.locator("#screen")).toContainText("John 3:16 (KJV)");
    await expect(house.locator("#screen")).toContainText(
      "For God so loved the world, that he gave his only begotten Son"
    );

    // Keyword search works offline too
    await page.locator("#quick-kjv-input").fill("shepherd");
    await page.locator("#quick-kjv-search").click();
    await expect(page.locator("#quick-kjv-results .quick-kjv-hit").first()).toBeVisible({ timeout: 15_000 });

    // Return to Sunday slide restores run sheet cleanly without changing items
    await page.locator("#quick-kjv-return").click();
    await expect(page.locator("#quick-kjv-active")).toHaveCount(0);
    await expect(house.locator("#screen")).toContainText("Test Chapel");
    expect((await readState(page)).services[0].items.length).toBe(initialCount);
  });

  test("3. Inline Edit updates projector immediately and persists after reload; Jump-to-Slide grid jumps live", async ({
    page,
    context
  }) => {
    await seedOnceAndGoto(page, fixtureState());

    const popupPromise = context.waitForEvent("page");
    await page.locator("#present").click();
    const house = await popupPromise;
    await house.waitForLoadState("domcontentloaded");

    // Jump-to-Slide grid: click tile for slide #2 (Welcome item, index 1)
    const tiles = page.locator("#booth-jump-grid .jump-tile");
    expect(await tiles.count()).toBeGreaterThan(3);
    await page.locator('#booth-jump-grid [data-jump-slide="1"]').click();
    await expect(page.locator('#booth-jump-grid [data-jump-slide="1"]')).toHaveClass(/is-live/);
    await expect(house.locator("#screen")).toContainText("Hello from the test suite.");

    // Test Cancel discards edits
    await page.locator("#booth-edit-slide").click();
    await expect(page.locator("#booth-inline-editor")).toBeVisible();
    await page.locator("#inline-edit-body").fill("Unsaved typo draft");
    await page.locator("#inline-edit-cancel").click();
    await expect(page.locator("#booth-inline-editor")).toHaveCount(0);
    await expect(house.locator("#screen")).toContainText("Hello from the test suite.");

    // Test Save & update live updates projector immediately AND persists after reload
    await page.locator("#booth-edit-slide").click();
    await page.locator("#inline-edit-title").fill("Warm Welcome");
    await page.locator("#inline-edit-body").fill("Fixed live welcome message for Sunday.");
    await page.locator("#inline-edit-save").click();

    await expect(house.locator("#screen")).toContainText("Warm Welcome");
    await expect(house.locator("#screen")).toContainText("Fixed live welcome message for Sunday.");

    // Jump to a hymn verse (index 3) and verify projector jumps cleanly
    await page.locator('#booth-jump-grid [data-jump-slide="3"]').click();
    await expect(house.locator("#screen")).toContainText("In Christ alone my hope is found");

    // Reload laptop page and confirm inline edit persisted in localStorage
    await page.reload({ waitUntil: "domcontentloaded" });
    await page.waitForSelector("nav button[data-view='plan']");
    const persisted = await readState(page);
    expect(persisted.services[0].items[0].title).toBe("Warm Welcome");
    expect(persisted.services[0].items[0].body).toBe("Fixed live welcome message for Sunday.");
  });

  test("4. Nursery / parent-alert corner banner shows over slide without hiding lyrics and dismisses cleanly", async ({
    page,
    context
  }) => {
    await seedOnceAndGoto(page, fixtureState());

    const popupPromise = context.waitForEvent("page");
    await page.locator("#present").click();
    const house = await popupPromise;
    await house.waitForLoadState("domcontentloaded");

    // Move to a lyric slide first
    await page.locator('#booth-jump-grid [data-jump-slide="3"]').click();
    await expect(house.locator("#screen")).toContainText("In Christ alone my hope is found");
    await expect(house.locator("#nursery-banner")).toBeHidden();

    // Show alert #42
    await page.locator("#nursery-alert-input").fill("42");
    await page.locator("#nursery-alert-show").click();

    await expect(page.locator("#nursery-active-note")).toContainText("Parent alert: #42");
    await expect(house.locator("#nursery-banner")).toBeVisible();
    await expect(house.locator("#nursery-banner")).toContainText("Parent alert: #42");
    // Slide text remains visible underneath
    await expect(house.locator("#screen")).toContainText("In Christ alone my hope is found");

    // Dismiss alert
    await page.locator("#nursery-alert-dismiss").click();
    await expect(page.locator("#nursery-active-note")).toHaveCount(0);
    await expect(house.locator("#nursery-banner")).toBeHidden();
  });

  test("5. Bilingual EN/ES and zero horizontal overflow on desktop (1366x850) and mobile (390x844)", async ({
    page
  }) => {
    await seedOnceAndGoto(page, fixtureState());

    for (const vp of [
      { width: 1366, height: 850 },
      { width: 390, height: 844 }
    ]) {
      await page.setViewportSize(vp);
      for (const lang of ["en", "es"]) {
        await page.locator(`#lang-switch button[data-lang-set="${lang}"]`).click();
        await page.locator("nav button[data-view='plan']").click();
        await page.locator("#present").click();
        await expect(page.locator("#booth-jump-grid")).toBeVisible();
        await expect(page.locator("#booth-quick-kjv")).toBeVisible();
        await expect(page.locator("#booth-nursery-card")).toBeVisible();

        if (lang === "es") {
          await expect(page.locator("#booth-quick-kjv")).toContainText("Versículo KJV rápido");
          await expect(page.locator("#booth-nursery-card")).toContainText("Aviso de guardería / padres");
          await expect(page.locator("#booth-jump-card")).toContainText("Saltar a diapositiva");
        }

        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth
        );
        expect(overflow, `overflow on ${vp.width}x${vp.height} (${lang})`).toBeLessThanOrEqual(1);
        await page.locator("#leave-booth").click();
      }
    }
  });
});
