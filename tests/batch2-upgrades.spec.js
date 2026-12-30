const { test, expect } = require("@playwright/test");
const path = require("path");
const fs = require("fs");
const { fixtureState, seedAndGoto, readState, uid } = require("./helpers");

const FIX = path.join(__dirname, "..", "test", "fixtures");
const ROOT = path.join(__dirname, "..");

async function blockTrackers(page) {
  await page.route(/gc\.zgo\.at|goatcounter\.com/, (route) => route.abort());
}

test.describe("Batch 2 — multi-format song importer", () => {
  test("one-click import accepts SongSelect, OpenLyrics, ProPresenter, EasyWorship and dedupes", async ({ page }) => {
    await blockTrackers(page);
    const serviceId = uid();
    await seedAndGoto(
      page,
      fixtureState({
        songs: [],
        services: [{ id: serviceId, name: "Test Sunday", date: "2026-11-09", items: [] }],
        activeId: serviceId
      })
    );

    await page.locator("nav button[data-view='songs']").click();
    await expect(page.locator("#song-import-drop")).toBeVisible();
    await expect(page.locator("label.file-btn").filter({ hasText: "Import song library" })).toBeVisible();

    await page.locator("#import-songs").setInputFiles([
      path.join(FIX, "songselect-sample.txt"),
      path.join(FIX, "openlyrics-sample.xml"),
      path.join(FIX, "propresenter-sample.pro6"),
      path.join(FIX, "easyworship-sample.txt"),
      path.join(FIX, "openlyrics-sample.xml") // in-batch duplicate
    ]);

    const batch = page.locator("#song-import-batch");
    await expect(batch).toBeVisible({ timeout: 5000 });
    await expect(batch).toContainText(/Found 5 songs/i);
    await expect(batch).toContainText(/duplicates skipped/i);
    await expect(batch).toContainText("Save all to library");

    await page.locator("#save-import-batch").click();
    await expect(page.locator(".songs")).toContainText("River of Mercy", { timeout: 5000 });
    await expect(page.locator("#song-import-note")).toContainText(/Import finished: 4 added/i);
    await expect(page.locator(".songs")).toContainText("River of Mercy");
    await expect(page.locator(".songs")).toContainText("Anchor of Hope");
    await expect(page.locator(".songs")).toContainText("Steadfast Love");
    await expect(page.locator(".songs")).toContainText("Cornerstone of Peace");

    const state = await readState(page);
    expect(state.songs.length).toBe(4);
    expect(state.songs.find((s) => s.ccli === "900001")).toBeTruthy();
    expect(state.songs.find((s) => s.ccli === "900003")).toBeTruthy();
    expect(state.songs.find((s) => s.ccli === "900004")).toBeTruthy();
    expect(state.songs.find((s) => s.ccli === "900005")).toBeTruthy();
  });
});

test.describe("Batch 2 — live Sunday demo", () => {
  test("?demo=sunday skips 4-step setup, loads sample Sunday, shows dismissible ribbon", async ({ page }) => {
    await blockTrackers(page);
    await page.addInitScript(() => {
      try {
        localStorage.clear();
      } catch (e) {}
    });
    await page.goto("/index.html?demo=sunday");
    await expect(page.locator("#demo-ribbon")).toBeVisible();
    await expect(page.locator("#demo-ribbon")).toContainText(/Live Sunday demo/i);
    await expect(page.locator("#ask-dialog, #wizard-title, #wiz-next")).toHaveCount(0);
    await expect(page.getByRole("heading", { name: "Sunday", exact: true })).toBeVisible();
    const items = await page.locator(".item").count();
    expect(items).toBeGreaterThanOrEqual(3);
    await expect(page.getByRole("button", { name: "Rehearse" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Present" })).toBeVisible();
    await page.locator("#demo-ribbon-dismiss").click();
    await expect(page.locator("#demo-ribbon")).toHaveCount(0);
  });

  test("normal first visit without ?demo=sunday still shows 4-step setup", async ({ page }) => {
    await blockTrackers(page);
    await page.addInitScript(() => {
      try {
        localStorage.clear();
      } catch (e) {}
    });
    await page.goto("/index.html");
    await expect(page.locator("#wizard-title")).toBeVisible({ timeout: 5000 });
    await expect(page.locator("#wiz-next")).toBeVisible();
  });
});

test.describe("Batch 2 — Cloud Sync (Free)", () => {
  test("shows setup-ready card when cloudSyncEnabled is false", async ({ page }) => {
    await blockTrackers(page);
    await seedAndGoto(page, fixtureState());
    await page.locator("nav button[data-view='help']").click();
    const card = page.locator("#cloud-sync-card");
    await expect(card).toBeVisible();
    await expect(card).toContainText("Cloud Sync (Free)");
    await expect(card).toContainText(/cloudSyncEnabled/i);
    await expect(page.locator("#cloud-sync-push")).toHaveCount(0);
  });

  test("Push and Pull work with mocked Supabase RPC when enabled", async ({ page }) => {
    await blockTrackers(page);
    await seedAndGoto(page, fixtureState({ churchName: "Local Church" }));
    await page.evaluate(() => {
      window.WWM_CONFIG.cloudSyncEnabled = true;
      const hash = async (syncCode, passphrase) => {
        const material = "wwm-cloud-sync-v1|" + String(syncCode).toUpperCase() + "|" + String(passphrase || "");
        const data = new TextEncoder().encode(material);
        const digest = await crypto.subtle.digest("SHA-256", data);
        return Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, "0")).join("");
      };
      window.WwmCloudSync = Object.assign({}, window.WwmCloudSync, {
        configured: () => true,
        online: () => true,
        statusText: () => "Cloud Sync is on. Choose a Church Sync Code and passphrase, then Push or Pull.",
        readMeta: () => (window.__wwmCloudMeta || {}),
        writeMeta: (patch) => {
          window.__wwmCloudMeta = Object.assign({}, window.__wwmCloudMeta || {}, patch || {});
          return window.__wwmCloudMeta;
        },
        generateSyncCode: () => "GRACE-7429",
        pushSnapshot: async (syncCode, passphrase) => {
          const code = String(syncCode || "").trim().toUpperCase();
          if (!code || !String(passphrase || "").trim()) return { ok: false, message: "Enter a Church Sync Code (for example GRACE-7429)." };
          const passHash = await hash(code, passphrase);
          window.__wwmLastPush = { p_sync_id: code, p_passcode_hash: passHash };
          window.WwmCloudSync.writeMeta({ syncCode: code, lastSyncAt: "2026-12-30T15:00:00.000Z", lastAction: "push" });
          return { ok: true, updatedAt: "2026-12-30T15:00:00.000Z", message: "Pushed to cloud. Last synced 2026-12-30T15:00:00.000Z." };
        },
        pullSnapshot: async (syncCode, passphrase) => {
          const code = String(syncCode || "").trim().toUpperCase();
          if (!code || !String(passphrase || "").trim()) return { ok: false, message: "Enter a Church Sync Code (for example GRACE-7429)." };
          await hash(code, passphrase);
          return {
            ok: true,
            updatedAt: "2026-12-30T15:00:00.000Z",
            message: "Pulled from cloud. Last synced 2026-12-30T15:00:00.000Z.",
            snapshot: {
              version: 1,
              churchName: "Cloud Chapel",
              pastor: "",
              theme: "midnight",
              size: "regular",
              services: [{ id: "cloud-sun", name: "Cloud Sunday", date: "2026-12-28", items: [{ id: "w1", type: "word", title: "From Cloud", body: "Hello" }] }],
              activeId: "cloud-sun",
              songs: [{ id: "cs1", title: "Cloud Song", author: "A", ccli: "777", copyright: "", pd: false, verses: ["Line"] }],
              roles: { greeter: "", sound: "", slides: "", prayer: "", preacher: "", notes: "" },
              templates: [],
              guests: [],
              usage: [],
              usageConsent: false
            }
          };
        }
      });
    });
    await page.locator("nav button[data-view='help']").click();
    await page.locator("nav button[data-view='about']").click();
    await page.locator("nav button[data-view='help']").click();
    await expect(page.locator("#cloud-sync-push")).toBeVisible();
    await page.locator("#cloud-sync-code").fill("GRACE-7429");
    await page.locator("#cloud-sync-pass").fill("secret-pass");
    await page.evaluate(async () => { await window.runCloudSyncPush(); });
    await expect(page.locator("#cloud-sync-status")).toContainText(/Pushed to cloud|Last synced/i, { timeout: 8000 });
    const pushed = await page.evaluate(() => window.__wwmLastPush);
    expect(pushed).toBeTruthy();
    expect(String(pushed.p_sync_id).toUpperCase()).toBe("GRACE-7429");
    expect(String(pushed.p_passcode_hash)).toHaveLength(64);
    await page.locator("#cloud-sync-pull").click();
    const dialog = page.locator("#ask-dialog");
    await expect(dialog).toBeVisible();
    await dialog.locator("#ask-yes").click();
    await expect.poll(async () => (await readState(page)).churchName).toBe("Cloud Chapel");
    const state = await readState(page);
    expect(state.services.some((s) => s.name === "Cloud Sunday")).toBeTruthy();
    expect(state.songs.some((s) => s.title === "Cloud Song")).toBeTruthy();
  });

    test("schema SQL and cloud-sync.js ship in the repo", async () => {
    expect(fs.existsSync(path.join(ROOT, "supabase", "cloud-sync-schema.sql"))).toBeTruthy();
    expect(fs.existsSync(path.join(ROOT, "cloud-sync.js"))).toBeTruthy();
    const sw = fs.readFileSync(path.join(ROOT, "sw.js"), "utf8");
    expect(sw).toContain("church-x-v44");
    expect(sw).toContain("./cloud-sync.js");
    const schema = fs.readFileSync(path.join(ROOT, "supabase", "cloud-sync-schema.sql"), "utf8");
    expect(schema).toContain("upsert_church_snapshot");
    expect(schema).toContain("fetch_church_snapshot");
    expect(schema).toContain("church_sync_snapshots");
  });
});
