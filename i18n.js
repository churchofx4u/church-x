/* Language choice (English / Español) for the app's own screens.
 *
 * - English is the default. The choice is saved on this computer only (localStorage), never sent anywhere.
 * - tl("English text", { name: value }) returns the Spanish text from i18n-es.js when Spanish is on.
 *   If a phrase has no Spanish entry it falls back to the English text, so nothing ever breaks.
 *   {name} placeholders are filled from the second argument. A Spanish entry can hold a singular and a
 *   plural form separated by "|" ("1 canción|{n} canciones"); the first is used when vars.n is 1.
 * - Static text in index.html is marked data-i18n (text), data-i18n-title, data-i18n-placeholder or
 *   data-i18n-aria-label; the English original is remembered on the element.
 * - Hymn lyrics and Bible text are never translated here.
 * No network calls and no tracking: this file only reads and writes one localStorage key. */
(function (global) {
  var LANG_KEY = "churchx.lang";
  var lang = "en";
  try {
    if (global.localStorage && global.localStorage.getItem(LANG_KEY) === "es") lang = "es";
  } catch (e) { /* private mode: stay English */ }

  function dict() { return lang === "es" ? global.WWM_ES : null; }

  function tl(en, vars) {
    var d = dict();
    var out = en;
    if (d && Object.prototype.hasOwnProperty.call(d, en)) out = d[en];
    if (out.indexOf("|") !== -1 && vars && Object.prototype.hasOwnProperty.call(vars, "n") && out.indexOf("<") === -1) {
      var parts = out.split("|");
      out = Number(vars.n) === 1 ? parts[0] : parts[parts.length - 1];
    }
    if (vars) {
      out = out.replace(/\{(\w+)\}/g, function (m, k) {
        return Object.prototype.hasOwnProperty.call(vars, k) ? String(vars[k]) : m;
      });
    }
    return out;
  }

  var ATTRS = ["title", "placeholder", "aria-label"];

  function applyStatic(root) {
    var scope = root || document;
    scope.querySelectorAll("[data-i18n]").forEach(function (el) {
      if (el.getAttribute("data-en") === null) el.setAttribute("data-en", el.textContent.trim());
      el.textContent = tl(el.getAttribute("data-en"));
    });
    ATTRS.forEach(function (attr) {
      scope.querySelectorAll("[data-i18n-" + attr + "]").forEach(function (el) {
        var store = "data-en-" + attr;
        if (el.getAttribute(store) === null) el.setAttribute(store, el.getAttribute("data-i18n-" + attr) || el.getAttribute(attr) || "");
        el.setAttribute(attr, tl(el.getAttribute(store)));
      });
    });
    document.documentElement.setAttribute("lang", lang);
    document.querySelectorAll("[data-lang-set]").forEach(function (btn) {
      btn.setAttribute("aria-pressed", btn.getAttribute("data-lang-set") === lang ? "true" : "false");
    });
  }

  function setLang(next) {
    next = next === "es" ? "es" : "en";
    if (next === lang) return;
    lang = next;
    try { global.localStorage.setItem(LANG_KEY, lang); } catch (e) { /* private mode */ }
    changed();
  }

  function changed() {
    applyStatic();
    try { document.dispatchEvent(new CustomEvent("wwm-lang-change", { detail: { lang: lang } })); } catch (e) { /* old browser */ }
  }

  // A small English / Español switch that overlays (setup guide, tour) can show. The one in the
  // sidebar is in index.html. Both use data-lang-set and the click handler below.
  function langSwitchHtml() {
    return '<div class="lang-switch lang-switch-inline" role="group" aria-label="Language / Idioma">' +
      '<button type="button" data-lang-set="en" lang="en" aria-pressed="' + (lang === "en") + '">English</button>' +
      '<button type="button" data-lang-set="es" lang="es" aria-pressed="' + (lang === "es") + '">Español</button></div>';
  }

  document.addEventListener("click", function (e) {
    var btn = e.target && e.target.closest ? e.target.closest("[data-lang-set]") : null;
    if (!btn) return;
    e.preventDefault();
    setLang(btn.getAttribute("data-lang-set"));
  });

  // Another window of the app (projector, stage display) follows the choice made on the laptop.
  global.addEventListener("storage", function (e) {
    if (e.key !== LANG_KEY) return;
    var v = e.newValue === "es" ? "es" : "en";
    if (v === lang) return;
    lang = v;
    changed();
  });

  global.tl = tl;
  global.langSwitchHtml = langSwitchHtml;
  global.wwmLang = function () { return lang; };
  global.wwmSetLang = setLang;
  global.wwmApplyStatic = applyStatic;
  applyStatic();
})(window);
