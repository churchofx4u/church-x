const { test, expect } = require("@playwright/test");
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const { fixtureState, seedAndGoto, readState } = require("./helpers");

const ROOT = path.join(__dirname, "..");

function loadHymns() {
  const ctx = { window: {} };
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(ROOT, "hymns.js"), "utf8"), ctx);
  return ctx.window.WWM_HYMNS;
}

const ORIGINAL_13 = [
  "Amazing Grace", "Holy, Holy, Holy", "It Is Well with My Soul", "Come, Thou Fount",
  "Blessed Assurance", "A Mighty Fortress Is Our God", "What a Friend We Have in Jesus", "Doxology",
  "Be Thou My Vision", "When I Survey the Wondrous Cross", "Abide with Me",
  "Hark! the Herald Angels Sing", "Christ the Lord Is Risen Today"
];

const BIBLES = [
  { id: "web", label: "WEB", john316: /God so loved the world/, bookName: "John" },
  { id: "kjv", label: "KJV", john316: /only begotten Son, that whosoever believeth/, bookName: "John" },
  { id: "asv", label: "ASV", john316: /only begotten Son, that whosoever believeth on him/, bookName: "John" },
  { id: "bsb", label: "BSB", john316: /He gave His one and only Son/, bookName: "John" },
  { id: "rv1909", label: "RV1909", john316: /de tal manera amó Dios al mundo/, bookName: "Juan" }
];

test.describe("Built-in hymn library", () => {
  test("has 100+ public-domain hymns, each with a recorded source", () => {
    const hymns = loadHymns();
    expect(Array.isArray(hymns)).toBe(true);
    expect(hymns.length).toBeGreaterThanOrEqual(100);

    const titles = new Set();
    for (const h of hymns) {
      expect(h.title, "title").toBeTruthy();
      expect(titles.has(h.title), "duplicate " + h.title).toBe(false);
      titles.add(h.title);
      expect(h.pd, h.title).toBe(true);
      expect(h.author, h.title).toBeTruthy();
      expect(h.tune, h.title + " tune").toBeTruthy();
      expect(h.verses.length, h.title).toBeGreaterThan(0);
      for (const v of h.verses) {
        const body = typeof v === "string" ? v : v.body;
        expect(String(body || "").trim().length, h.title).toBeGreaterThan(0);
      }
      expect(h.source, h.title + " source").toBeTruthy();
      expect(h.source.textPage, h.title).toMatch(/^https:\/\/hymnary\.org\/text\//);
      // Words printed before 1930 when a printed source is recorded.
      if (h.source.printed) {
        const year = Number((h.source.printed.match(/\((\d{4})\)/) || [])[1]);
        expect(year, h.title + " printed year").toBeLessThan(1930);
        expect(h.source.printedUrl, h.title).toMatch(/^https:\/\/hymnary\.org\/hymn\//);
      }
      if (h.tuneYear && /^\d{4}$/.test(h.tuneYear)) {
        expect(Number(h.tuneYear), h.title + " tune year").toBeLessThan(1930);
      }
    }
  });

  test("keeps the original 13 hymns first and in order, and the sources file lists every hymn", () => {
    const hymns = loadHymns();
    expect(hymns.slice(0, 13).map((h) => h.title)).toEqual(ORIGINAL_13);
    const md = fs.readFileSync(path.join(ROOT, "hymns", "SOURCES.md"), "utf8");
    for (const h of hymns) expect(md, h.title).toContain("| " + h.title + " |");
    expect(md).not.toMatch(/Great Is Thy Faithfulness \|/);
  });

  test("picker lists every hymn, filters by search, and adds a new hymn with its source", async ({ page }) => {
    await seedAndGoto(page, fixtureState());
    const total = await page.evaluate(() => window.WWM_HYMNS.length);
    expect(total).toBeGreaterThanOrEqual(100);
    await expect(page.locator("#hymn-pick option")).toHaveCount(total);
    await expect(page.locator("#hymn-count")).toContainText(String(total));

    await page.locator("#hymn-filter").fill("many crowns");
    await expect(page.locator("#hymn-pick option")).toHaveCount(1);
    await expect(page.locator("#hymn-pick")).toHaveValue("Crown Him with Many Crowns");
    await expect(page.locator("#hymn-source")).toContainText(/Public domain/);
    await expect(page.locator("#hymn-source")).toContainText(/Source:/);

    await page.locator("#add-hymn").click();
    const state = await readState(page);
    const service = state.services.find((s) => s.id === state.activeId);
    const item = service.items.find((it) => it.title === "Crown Him with Many Crowns");
    expect(item).toBeTruthy();
    expect(item.pd).toBe(true);
    expect(item.id).toMatch(/^[a-z0-9]+$/);
    expect(item.source && item.source.textPage).toMatch(/hymnary\.org/);
    expect(item.verses.length).toBeGreaterThan(1);
  });
});

test.describe("Free Bible translations", () => {
  for (const b of BIBLES) {
    test(`${b.label}: public-domain index, 66 books, source recorded, John 3:16`, async ({ request }) => {
      const idx = await (await request.get(`/bible/${b.id}/index.json`)).json();
      expect(idx.translation).toBe(b.label);
      expect(idx.license).toBe("public-domain");
      expect(idx.licenseNote.length).toBeGreaterThan(20);
      expect(idx.books.length).toBe(66);
      if (b.id !== "web") expect(idx.sourceUrl).toMatch(/^https:\/\/ebible\.org\//);
      const john = idx.books.find((x) => x.id === "john");
      expect(john.name).toBe(b.bookName);
      const book = await (await request.get(`/bible/${b.id}/${john.file}`)).json();
      expect(book["3"]["16"]).toMatch(b.john316);
      expect(JSON.stringify(book)).not.toMatch(/[[\]¶]/);
    });
  }

  test("BSB records its public-domain dedication", async ({ request }) => {
    const idx = await (await request.get("/bible/bsb/index.json")).json();
    expect(idx.licenseUrl).toBe("https://berean.bible/terms.htm");
    expect(idx.licenseNote).toMatch(/dedicated to the public domain/);
  });

  test("only free translations are bundled, and sw.js precaches every index", async ({ request }) => {
    const dirs = fs.readdirSync(path.join(ROOT, "bible"), { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort();
    expect(dirs).toEqual(["asv", "bsb", "kjv", "rv1909", "web"]);
    const sw = await (await request.get("/sw.js")).text();
    expect(sw).toContain("church-x-v37");
    expect(sw).toContain("./hymns.js");
    for (const b of BIBLES) expect(sw).toContain(`./bible/${b.id}/index.json`);
  });

  for (const b of BIBLES.filter((x) => x.id !== "web")) {
    test(`picker adds John 3:16 from ${b.label}`, async ({ page }) => {
      await seedAndGoto(page, fixtureState());
      await expect(page.locator("#bible-translation option")).toHaveCount(BIBLES.length);
      await page.locator("#bible-translation").selectOption(b.id);
      await expect
        .poll(async () => page.locator("#bible-book option").count(), { timeout: 10000 })
        .toBeGreaterThan(10);
      await expect.poll(async () => page.locator("#bible-book option[value=john]").innerText()).toBe(b.bookName);
      await page.locator("#bible-book").selectOption("john");
      await expect.poll(async () => page.locator("#bible-status").innerText()).toContain(b.label);
      await page.locator("#bible-chapter").fill("3");
      await page.locator("#bible-chapter").dispatchEvent("change");
      await page.waitForTimeout(200);
      await page.locator("#bible-from").fill("16");
      await page.locator("#bible-to").fill("16");
      await page.locator("#add-bible").click();
      await expect(page.locator("#file-note")).toContainText(`${b.bookName} 3:16 (${b.label})`);

      const state = await readState(page);
      const service = state.services.find((s) => s.id === state.activeId);
      const item = [...service.items].reverse().find((it) => it.type === "scripture");
      expect(item.title).toBe(`${b.bookName} 3:16 (${b.label})`);
      expect(item.body).toMatch(b.john316);
      // The choice is remembered for next time.
      expect(await page.evaluate(() => localStorage.getItem("churchx.bibleTranslation"))).toBe(b.id);
    });
  }

  test("BSB skips a verse the translation omits instead of failing", async ({ page }) => {
    await seedAndGoto(page, fixtureState());
    const body = await page.evaluate(async () => {
      const pack = await window.WwmBible.loadBook("matt", "bsb");
      return window.WwmBible.passageBody(pack.chapters, 17, 20, 22, 0);
    });
    expect(body).toMatch(/^20 /);
    expect(body).toMatch(/\n22 /);
    expect(body).not.toMatch(/\n21 /);
  });
});
