const fs = require("fs");
const path = require("path");
const { test, expect } = require("@playwright/test");
const { fixtureState, seedAndGoto } = require("./helpers");

const LANG_KEY = "churchx.lang";

/** Start in Spanish (set once, so a reload keeps whatever the app saved). */
async function goSpanish(page, opts) {
  await page.addInitScript((key) => {
    if (!sessionStorage.getItem("lang-seeded")) {
      localStorage.setItem(key, "es");
      sessionStorage.setItem("lang-seeded", "1");
    }
  }, LANG_KEY);
  await seedAndGoto(page, fixtureState(), "/index.html", opts);
}

const ES = {};
new Function("window", fs.readFileSync(path.join(__dirname, "..", "i18n-es.js"), "utf8"))({ set WWM_ES(v) { Object.assign(ES, v); } });
const KEYS = new Set(Object.keys(ES));

// Plain English words that should not show up on a Spanish screen. User content (song titles,
// lyrics, the church name) is not checked: only the app's own text.
const ENGLISH = /\b(the|and|your|this|with|for|from|you|are|is|to|of|it|will|can|not|Add|Save|Delete|Open|Start|Stop|Export|Import|Print|Back|Next|Previous|Cancel)\b/;

async function screenText(page, view) {
  await page.locator(`nav button[data-view='${view}']`).click();
  // Song titles, scripture samples and Bible book names are content, not interface text.
  return page.evaluate(() => {
    const clone = document.querySelector("#view").cloneNode(true);
    clone.querySelectorAll("#hymn-pick, #scripture-pick, #bible-book, #bible-translation, #hymn-source, #template-pick, .item strong, .pre-pick").forEach((el) => el.remove());
    document.body.appendChild(clone);
    const text = clone.innerText;
    clone.remove();
    return text;
  });
}

test.describe("Spanish interface", () => {
  test("English is the default and nothing is saved until you choose", async ({ page }) => {
    await seedAndGoto(page, fixtureState());
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.locator("nav button[data-view='plan']")).toHaveText("Sunday");
    await expect(page.locator("#view h1")).toHaveText("Sunday");
    expect(await page.evaluate((k) => localStorage.getItem(k), LANG_KEY)).toBeNull();
    await expect(page.locator("#lang-switch [data-lang-set='en']")).toHaveAttribute("aria-pressed", "true");
  });

  test("the language choice is easy to find and is remembered after a reload", async ({ page }) => {
    await seedAndGoto(page, fixtureState());
    await page.locator("#lang-switch [data-lang-set='es']").click();
    await expect(page.locator("html")).toHaveAttribute("lang", "es");
    await expect(page.locator("nav button[data-view='plan']")).toHaveText("Domingo");
    await expect(page.locator("#view h1")).toHaveText("Domingo");
    expect(await page.evaluate((k) => localStorage.getItem(k), LANG_KEY)).toBe("es");
    await page.reload();
    await page.waitForSelector("nav button[data-view='plan']");
    await expect(page.locator("html")).toHaveAttribute("lang", "es");
    await expect(page.locator("nav button[data-view='plan']")).toHaveText("Domingo");
    await expect(page.locator("#lang-switch [data-lang-set='es']")).toHaveAttribute("aria-pressed", "true");
    // and back to English
    await page.locator("#lang-switch [data-lang-set='en']").click();
    await expect(page.locator("nav button[data-view='plan']")).toHaveText("Sunday");
    await page.reload();
    await page.waitForSelector("nav button[data-view='plan']");
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
  });

  test("Sunday builder, buttons and dialogs are in Spanish; user content is not touched", async ({ page }) => {
    await goSpanish(page);
    await expect(page.locator("#present")).toHaveText("Presentar");
    await expect(page.locator("#rehearse")).toHaveText("Ensayar");
    await expect(page.locator("#volunteer-mode")).toHaveText("Modo voluntario");
    await expect(page.locator("#add-hymn")).toHaveText("Agregar himno");
    await expect(page.locator("#add-scripture")).toHaveText("Agregar pasaje");
    await expect(page.locator("#view")).toContainText("Test Sunday"); // service name is user data
    await expect(page.locator("#view")).toContainText("In Christ Alone"); // song title is untouched
    await expect(page.locator("#hymn-pick")).toContainText("Amazing Grace");
    // a confirmation dialog
    await page.locator("nav button[data-view='report']").click();
    await page.locator("#new-ccli-period").click();
    await expect(page.locator("#ask-dialog")).toContainText("¿Empezar un nuevo periodo de CCLI?");
    await expect(page.locator("#ask-yes")).toHaveText("Empezar nuevo periodo");
    await expect(page.locator("#ask-no")).toHaveText("Cancelar");
  });

  test("every screen in the sidebar shows Spanish and no leftover English", async ({ page }) => {
    await goSpanish(page);
    const expected = {
      plan: "Domingo",
      volunteer: null,
      media: "Multimedia",
      songs: "Canciones",
      run: "Programa del culto",
      people: "Visitas",
      report: "Registro CCLI",
      setup: "Iglesia",
      help: "Ayuda",
      about: "Acerca de"
    };
    const problems = [];
    for (const [view, h1] of Object.entries(expected)) {
      if (view === "volunteer") continue;
      const text = await screenText(page, view);
      if (h1) expect(await page.locator("#view h1").first().innerText()).toBe(h1);
      text.split("\n").forEach((line) => {
        // skip user content and product names
        if (/Test Sunday|Test Chapel|In Christ|Amazing|Worship With Me|Church X|Supabase|OBS|CCLI|SongSelect|ChordPro|King James|WEB|KJV|ASV|Reina|Berean|YouTube|Sunday gathering|Pastor Test/.test(line) && !ENGLISH.test(line.replace(/Test Sunday|Worship With Me|Church X|Supabase|King James/g, ""))) return;
        if (KEYS.has(line.trim()) && ES[line.trim()] !== line.trim()) problems.push(view + " (untranslated phrase): " + line);
        const clean = line.replace(/Worship With Me|Church X|Test Sunday|Test Chapel|Pastor Test|King James|Berean Standard Bible|World English Bible/g, "");
        if (ENGLISH.test(clean)) problems.push(view + ": " + line);
      });
    }
    expect(problems, problems.join("\n")).toEqual([]);
    // sidebar
    const rail = await page.locator(".rail").innerText();
    expect(rail).toContain("Voluntario");
    expect(rail).toContain("Canciones");
    expect(rail).toContain("Presentar abre la ventana del proyector");
  });

  test("Bible picker offers Reina-Valera 1909 first in Spanish without forcing it", async ({ page }) => {
    await goSpanish(page);
    const options = await page.locator("#bible-translation option").allTextContents();
    expect(options[0]).toContain("RV1909");
    expect(options.some((o) => o.includes("KJV"))).toBeTruthy();
    await expect(page.locator("#bible-translation")).toHaveValue("rv1909");
    // choosing another translation is respected, also after a reload
    await page.locator("#bible-translation").selectOption("kjv");
    await page.reload();
    await page.waitForSelector("nav button[data-view='plan']");
    await expect(page.locator("#bible-translation")).toHaveValue("kjv");
    await expect(page.locator("#bible-translation option").first()).toContainText("RV1909");
  });

  test("Bible picker in English still defaults to WEB", async ({ page }) => {
    await seedAndGoto(page, fixtureState());
    await expect(page.locator("#bible-translation")).toHaveValue("web");
    const options = await page.locator("#bible-translation option").allTextContents();
    expect(options[0]).toContain("WEB");
  });

  test("Volunteer mode is in Spanish", async ({ page }) => {
    await goSpanish(page);
    await page.locator("#volunteer-mode").click();
    await expect(page.locator("#volunteer")).toBeVisible();
    await expect(page.locator("#vol-prev")).toContainText("Anterior");
    await expect(page.locator("#vol-next-btn")).toContainText("Siguiente");
    await expect(page.locator("#vol-blank")).toHaveText("Pantalla negra");
    await expect(page.locator("#vol-exit")).toHaveText("Salir");
    await expect(page.locator("#vol-pos")).toContainText("Diapositiva 1 de");
    await expect(page.locator("#volunteer")).toContainText("En pantalla ahora");
    await expect(page.locator("#volunteer")).toContainText("Sigue");
    await page.locator("#vol-blank").click();
    await expect(page.locator("#vol-blank")).toHaveText("Mostrar diapositiva");
    await expect(page.locator("#vol-current")).toContainText("La pantalla está en negro");
  });

  test("the guided tour is in Spanish, can be skipped, and does not come back", async ({ page }) => {
    await goSpanish(page, { tour: null });
    await page.locator("nav button[data-view='help']").click();
    await page.locator("#open-tour").click();
    const tour = page.locator("#tour");
    await expect(tour).toBeVisible();
    await expect(tour).toContainText("Un recorrido de 2 minutos");
    await expect(page.locator("#tour-skip")).toHaveText("Omitir recorrido");
    await expect(page.locator("#tour-next")).toHaveText("Empezar recorrido");
    await page.locator("#tour-next").click();
    await expect(tour).toContainText("1. Domingo es el orden de tu culto");
    await expect(tour).toContainText("Paso 1 de 6");
    await expect(page.locator("#tour-back")).toHaveText("Atrás");
    await page.locator("#tour-skip").click();
    await expect(page.locator("#tour")).toHaveCount(0);
    await page.reload();
    await page.waitForSelector("nav button[data-view='plan']");
    await expect(page.locator("#tour")).toHaveCount(0);
  });

  test("the setup guide has the language switch and speaks Spanish", async ({ page }) => {
    await page.route("https://gc.zgo.at/**", (route) => route.abort());
    await page.goto("/index.html");
    await expect(page.locator("#wizard")).toBeVisible();
    await page.locator("#wizard [data-lang-set='es']").click();
    await expect(page.locator("#wizard")).toContainText("¿Cómo se llama tu iglesia?");
    await expect(page.locator("#wiz-next")).toHaveText("Siguiente");
  });

  test("Rehearse, projector badge and stage display labels are in Spanish", async ({ page }) => {
    await goSpanish(page);
    await page.locator("#rehearse").click();
    await expect(page.locator("#rehearse-badge")).toHaveText("Ensayo: no cuenta para CCLI");
    await expect(page.locator("#exit-stage")).toHaveText("Salir");
  });

  test("the app makes no new network calls in Spanish", async ({ page }) => {
    const external = [];
    page.on("request", (req) => {
      const u = new URL(req.url());
      if (u.hostname !== "127.0.0.1" && u.protocol.startsWith("http")) external.push(req.url());
    });
    await goSpanish(page);
    for (const view of ["media", "songs", "run", "people", "report", "setup", "help", "about"]) {
      await page.locator(`nav button[data-view='${view}']`).click();
    }
    // GoatCounter (aborted by the helper) is the only third-party host the app ever asks for
    expect(external.filter((u) => !u.startsWith("https://gc.zgo.at/"))).toEqual([]);
    await expect(page.locator("#remote-start")).toHaveCount(0); // phone remote stays off
  });

  test("every phrase in the code has a Spanish entry", async () => {
    const root = path.join(__dirname, "..");
    const es = {};
    new Function("window", fs.readFileSync(path.join(root, "i18n-es.js"), "utf8"))({ set WWM_ES(v) { Object.assign(es, v); } });
    const files = ["app.js", "volunteer.js", "onboarding.js", "bible.js", "remote.js", "song-import.js", "cloud-sync.js"];
    const missing = [];
    for (const f of files) {
      const src = fs.readFileSync(path.join(root, f), "utf8");
      const re = /\b(?:tl|tk|L)\(\s*"((?:[^"\\]|\\.)*)"/g;
      let m;
      while ((m = re.exec(src))) {
        const key = JSON.parse('"' + m[1] + '"');
        if (!(key in es)) missing.push(f + ": " + key);
      }
    }
    const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
    const re2 = /\bdata-i18n(?:-[a-z-]+)?[^>]*>([^<]+)</g;
    let m2;
    while ((m2 = re2.exec(html))) if (!(m2[1].trim() in es)) missing.push("index.html: " + m2[1].trim());
    // phrases looked up by value (theme names, type sizes, item types)
    ["Midnight", "Parchment", "Harvest", "River", "small", "regular", "large", "hymn", "word", "scripture", "video", "youtube",
      "{n} song", "{n} songs", "The current period started {date} and has {n} song entry.", "The current period started {date} and has {n} song entries."]
      .forEach((k) => { if (!(k in es)) missing.push("dynamic: " + k); });
    expect(missing, missing.join("\n")).toEqual([]);
  });
});
