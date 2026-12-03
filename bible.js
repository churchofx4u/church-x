/* Offline Bible loader — public-domain translations only. No remote APIs, no API keys.
 * Each translation lives in ./bible/<id>/ (index.json + one JSON file per book) and is
 * lazy-loaded: the index is precached by sw.js, books are cached on first use. */
(function (global) {
  const TRANSLATIONS = [
    { id: "web", label: "WEB", name: "World English Bible", language: "en" },
    { id: "kjv", label: "KJV", name: "King James Version", language: "en" },
    { id: "asv", label: "ASV", name: "American Standard Version (1901)", language: "en" },
    { id: "bsb", label: "BSB", name: "Berean Standard Bible", language: "en" },
    { id: "rv1909", label: "RV1909", name: "Reina-Valera 1909 (Español)", language: "es" }
  ];
  const DEFAULT_ID = "web";
  const PREF_KEY = "churchx.bibleTranslation";

  // Error messages go through the app's translator when it is loaded.
  const L = (en, vars) => (typeof global.tl === "function" ? global.tl(en, vars) : en.replace(/\{(\w+)\}/g, (m, k) => (vars && k in vars ? vars[k] : m)));

  const indexData = Object.create(null);
  const indexPromises = Object.create(null);
  const bookCache = Object.create(null);
  const bookPromises = Object.create(null);

  function known(id) {
    return TRANSLATIONS.some((t) => t.id === id);
  }

  // A translation the user picked on purpose is remembered. Until then the default follows the app
  // language: Reina-Valera 1909 when the app is in Spanish, WEB otherwise. A saved pick always wins.
  function readPref() {
    try {
      const v = global.localStorage && global.localStorage.getItem(PREF_KEY);
      return v && known(v) ? v : "";
    } catch (e) {
      return "";
    }
  }

  function defaultId() {
    return typeof global.wwmLang === "function" && global.wwmLang() === "es" ? "rv1909" : DEFAULT_ID;
  }

  let picked = readPref();

  function effective() {
    return picked || defaultId();
  }

  function resolve(id) {
    const t = String(id || effective()).toLowerCase();
    return known(t) ? t : DEFAULT_ID;
  }

  function translationInfo(id) {
    const t = resolve(id);
    return TRANSLATIONS.find((x) => x.id === t);
  }

  function setTranslation(id) {
    picked = resolve(id);
    try { global.localStorage && global.localStorage.setItem(PREF_KEY, picked); } catch (e) { /* private mode */ }
    return picked;
  }

  function getTranslation() {
    return effective();
  }

  const WEB_BASE = "./bible/web/";

  function base(id) {
    const t = resolve(id);
    return t === "web" ? WEB_BASE : "./bible/" + t + "/";
  }

  function loadIndex(translationId) {
    const t = resolve(translationId);
    if (indexData[t]) return Promise.resolve(indexData[t]);
    if (indexPromises[t]) return indexPromises[t];
    indexPromises[t] = fetch(base(t) + "index.json", { cache: "force-cache" })
      .then((r) => {
        if (!r.ok) throw new Error(L("Could not load Bible index ({status})", { status: r.status }));
        return r.json();
      })
      .then((data) => {
        indexData[t] = data;
        return data;
      })
      .catch((err) => {
        delete indexPromises[t];
        throw err;
      });
    return indexPromises[t];
  }

  function loadBook(bookId, translationId) {
    const t = resolve(translationId);
    const id = String(bookId || "").toLowerCase();
    const key = t + "/" + id;
    if (bookCache[key]) return Promise.resolve(bookCache[key]);
    if (bookPromises[key]) return bookPromises[key];
    bookPromises[key] = loadIndex(t)
      .then((idx) => {
        const meta = (idx.books || []).find((b) => b.id === id);
        if (!meta) throw new Error(L("Unknown book: {id}", { id: id }));
        return fetch(base(t) + meta.file, { cache: "force-cache" }).then((r) => {
          if (!r.ok) throw new Error(L("Could not load {name} ({status})", { name: meta.name, status: r.status }));
          return r.json().then((chapters) => {
            bookCache[key] = { meta, chapters, translation: t };
            return bookCache[key];
          });
        });
      })
      .catch((err) => {
        delete bookPromises[key];
        throw err;
      });
    return bookPromises[key];
  }

  /** Fetch every book of a translation so it works with no network later (the service worker caches each file). */
  function saveForOffline(translationId, onProgress) {
    const t = resolve(translationId);
    return loadIndex(t).then((idx) => {
      const books = idx.books || [];
      let done = 0;
      return books.reduce((p, b) => p.then(() => loadBook(b.id, t).then(() => {
        done += 1;
        if (typeof onProgress === "function") onProgress(done, books.length);
      })), Promise.resolve()).then(() => books.length);
    });
  }

  function enDashRange(a, b) {
    if (a === b) return String(a);
    return a + "\u2013" + b;
  }

  function formatRef(bookName, chapter, fromVerse, toVerse) {
    const ch = Number(chapter);
    const a = Number(fromVerse);
    const b = Number(toVerse);
    if (!b || a === b) return bookName + " " + ch + ":" + a;
    return bookName + " " + ch + ":" + enDashRange(a, b);
  }

  /** Build body text with verse numbers; blank line every `group` verses for slide splits.
   *  Verses a translation leaves out (e.g. BSB Matthew 17:21) are skipped. */
  function passageBody(chapters, chapter, fromVerse, toVerse, group) {
    const ch = String(chapter);
    const map = chapters[ch];
    if (!map) throw new Error(L("Chapter {n} not found", { n: chapter }));
    const a = Number(fromVerse);
    const b = Number(toVerse);
    const lines = [];
    let count = 0;
    for (let v = a; v <= b; v++) {
      const text = map[String(v)];
      if (text == null) continue;
      lines.push(v + "  " + text);
      count += 1;
      if (group > 0 && count % group === 0 && v < b) lines.push("");
    }
    if (!count) throw new Error(L("Verse {ref} not found", { ref: chapter + ":" + a }));
    while (lines.length && lines[lines.length - 1] === "") lines.pop();
    return lines.join("\n");
  }

  /** Highest verse number in a chapter. */
  function verseCount(chapters, chapter) {
    const map = chapters[String(chapter)];
    if (!map) return 0;
    return Object.keys(map).reduce((m, k) => Math.max(m, Number(k) || 0), 0);
  }

  global.WwmBible = {
    translations: TRANSLATIONS.slice(),
    translationInfo,
    setTranslation,
    getTranslation,
    loadIndex,
    loadBook,
    saveForOffline,
    formatRef,
    passageBody,
    verseCount,
    get translationLabel() {
      return translationInfo(effective()).label;
    }
  };
})(typeof window !== "undefined" ? window : globalThis);
