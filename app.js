// Built-in public-domain hymns live in hymns.js (window.WWM_HYMNS), with a `source` record for
// each one. See hymns/SOURCES.md. The first 13 keep the original order so templates still work.
const HYMNS = (typeof window !== "undefined" && Array.isArray(window.WWM_HYMNS)) ? window.WWM_HYMNS : [];

const SCRIPTURES = [
  {
    ref: "Psalm 23:1–6",
    text: "The Lord is my shepherd; I shall not want.\nHe maketh me to lie down in green pastures: he leadeth me beside the still waters.\nHe restoreth my soul: he leadeth me in the paths of righteousness for his name's sake.\nYea, though I walk through the valley of the shadow of death, I will fear no evil: for thou art with me; thy rod and thy staff they comfort me.\nThou preparest a table before me in the presence of mine enemies: thou anointest my head with oil; my cup runneth over.\nSurely goodness and mercy shall follow me all the days of my life: and I will dwell in the house of the Lord for ever."
  },
  {
    ref: "John 3:16–17",
    text: "For God so loved the world, that he gave his only begotten Son, that whosoever believeth in him should not perish, but have everlasting life.\nFor God sent not his Son into the world to condemn the world; but that the world through him might be saved."
  },
  {
    ref: "Numbers 6:24–26",
    text: "The Lord bless thee, and keep thee:\nThe Lord make his face shine upon thee, and be gracious unto thee:\nThe Lord lift up his countenance upon thee, and give thee peace."
  },
  {
    ref: "1 Corinthians 11:23–26",
    text: "For I have received of the Lord that which also I delivered unto you, That the Lord Jesus the same night in which he was betrayed took bread:\nAnd when he had given thanks, he brake it, and said, Take, eat: this is my body, which is broken for you: this do in remembrance of me.\nAfter the same manner also he took the cup, when he had supped, saying, This cup is the new testament in my blood: this do ye, as oft as ye drink it, in remembrance of me.\nFor as often as ye eat this bread, and drink this cup, ye do shew the Lord's death till he come."
  },
  {
    ref: "Luke 2:8–14",
    text: "And there were in the same country shepherds abiding in the field, keeping watch over their flock by night.\nAnd, lo, the angel of the Lord came upon them, and the glory of the Lord shone round about them: and they were sore afraid.\nAnd the angel said unto them, Fear not: for, behold, I bring you good tidings of great joy, which shall be to all people.\nFor unto you is born this day in the city of David a Saviour, which is Christ the Lord.\nAnd this shall be a sign unto you; Ye shall find the babe wrapped in swaddling clothes, lying in a manger.\nAnd suddenly there was with the angel a multitude of the heavenly host praising God, and saying,\nGlory to God in the highest, and on earth peace, good will toward men."
  },
  {
    ref: "Matthew 28:1–7",
    text: "In the end of the sabbath, as it began to dawn toward the first day of the week, came Mary Magdalene and the other Mary to see the sepulchre.\nAnd, behold, there was a great earthquake: for the angel of the Lord descended from heaven, and came and rolled back the stone from the door, and sat upon it.\nHis countenance was like lightning, and his raiment white as snow:\nAnd for fear of him the keepers did shake, and became as dead men.\nAnd the angel answered and said unto the women, Fear not ye: for I know that ye seek Jesus, which was crucified.\nHe is not here: for he is risen, as he said. Come, see the place where the Lord lay.\nAnd go quickly, and tell his disciples that he is risen from the dead; and, behold, he goeth before you into Galilee; there shall ye see him: lo, I have told you."
  },
  {
    ref: "John 14:1–3",
    text: "Let not your heart be troubled: ye believe in God, believe also in me.\nIn my Father's house are many mansions: if it were not so, I would have told you. I go to prepare a place for you.\nAnd if I go and prepare a place for you, I will come again, and receive you unto myself; that where I am, there ye may be also."
  },
  {
    ref: "Psalm 46:1–2",
    text: "God is our refuge and strength, a very present help in trouble.\nTherefore will not we fear, though the earth be removed, and though the mountains be carried into the midst of the sea."
  }
];

const KEY = "churchx.v1";
const VERSION = "1.2";
const THEMES = [
  { id: "midnight", name: "Midnight" },
  { id: "parchment", name: "Parchment" },
  { id: "harvest", name: "Harvest" },
  { id: "river", name: "River" }
];

function uid() {
  return Math.random().toString(36).slice(2, 9);
}

function sampleService() {
  return {
    id: uid(),
    name: tl("Sunday gathering"),
    date: new Date().toISOString().slice(0, 10),
    items: [
      { id: uid(), type: "word", title: tl("Welcome"), body: tl("We are glad you are here.") },
      { id: uid(), type: "hymn", title: "Amazing Grace", author: "John Newton", year: "1779", pd: true, ccli: "", verses: HYMNS[0].verses },
      { id: uid(), type: "scripture", title: "Psalm 23:1–6", body: SCRIPTURES[0].text },
      { id: uid(), type: "word", title: tl("Sermon"), body: tl("Title goes here.\nText: Psalm 23") },
      { id: uid(), type: "hymn", title: "Doxology", author: "Thomas Ken", year: "1674", pd: true, ccli: "", verses: HYMNS[7].verses },
      { id: uid(), type: "scripture", title: "Numbers 6:24–26", body: SCRIPTURES[2].text }
    ]
  };
}

function sampleSunday() {
  const hymn = (title) => {
    const h = HYMNS.find((x) => x.title === title);
    return { id: uid(), type: "hymn", title: h.title, author: h.author, year: h.year, pd: true, ccli: "", verses: h.verses };
  };
  const word = (title, body) => ({ id: uid(), type: "word", title, body });
  const verse = (i) => ({ id: uid(), type: "scripture", title: SCRIPTURES[i].ref, body: SCRIPTURES[i].text });
  return {
    id: uid(),
    name: tl("Sample Sunday"),
    date: new Date().toISOString().slice(0, 10),
    items: [
      word(tl("Welcome"), tl("Good morning, and welcome.\nWe are glad you are here.")),
      word(tl("Call to worship"), tl("This is the day which the Lord hath made;\nwe will rejoice and be glad in it.\nPsalm 118:24")),
      hymn("Holy, Holy, Holy"),
      hymn("Come, Thou Fount"),
      word(tl("Prayer"), tl("Let us pray.")),
      verse(0),
      word(tl("Sermon"), tl("The Lord Is My Shepherd\nPsalm 23")),
      hymn("It Is Well with My Soul"),
      word(tl("Offering"), tl("We give with glad and generous hearts.\nGiving cards are at the back, or give online.")),
      hymn("Doxology"),
      word(tl("Announcements"), tl("Coffee and fellowship after the service.\nNew here? Stop by the welcome table.")),
      verse(2),
      word(tl("Go in peace"), tl("Thank you for worshiping with us."))
    ],
    roles: { greeter: tl("Greeter at the front door"), sound: tl("Sound desk"), slides: tl("Slides on this laptop"), prayer: tl("Opening prayer"), preacher: tl("Pastor"), notes: tl("Doors open 30 minutes before. Black the screen during prayer.") }
  };
}

function blankService() {
  return { id: uid(), name: tl("Sunday gathering"), date: new Date().toISOString().slice(0, 10), items: [] };
}

function hymnByTitle(title) {
  const h = HYMNS.find((x) => x.title === title);
  if (!h) throw new Error("Missing hymn " + title);
  return { id: uid(), type: "hymn", title: h.title, author: h.author, year: h.year, pd: true, ccli: "", verses: h.verses.slice() };
}

/** A Sunday item for a built-in hymn. Keeps the source note so credits can show where it came from. */
function hymnItem(h) {
  const item = { id: uid(), type: "hymn", title: h.title, author: h.author, year: h.year, pd: true, ccli: "", verses: h.verses.slice() };
  if (h.tune) item.tune = h.tune;
  if (h.source) item.source = Object.assign({}, h.source);
  return item;
}

function hymnSourceLine(h) {
  if (!h) return "";
  const parts = [];
  if (h.author) parts.push("Words: " + h.author + (h.year ? " (" + h.year + ")" : ""));
  if (h.tune) parts.push("Tune: " + h.tune + (h.tuneComposer ? ", " + h.tuneComposer : "") + (h.tuneYear ? " (" + h.tuneYear + ")" : ""));
  const src = h.source || {};
  if (src.printed) parts.push("Source: " + src.printed);
  else if (src.textPage) parts.push("Source: hymnary.org");
  return parts.join(" · ") + " · Public domain";
}

function scriptureByRef(ref) {
  const s = SCRIPTURES.find((x) => x.ref === ref);
  if (!s) throw new Error("Missing scripture " + ref);
  return { id: uid(), type: "scripture", title: s.ref, body: s.text };
}

function wordSlide(title, body) {
  return { id: uid(), type: "word", title: title, body: body };
}

// Next calendar Sunday after fromIso. If fromIso is already a Sunday, returns the following Sunday (+7).
function nextSundayDate(fromIso) {
  const d = new Date((fromIso || new Date().toISOString().slice(0, 10)) + "T12:00:00");
  const add = d.getDay() === 0 ? 7 : (7 - d.getDay());
  d.setDate(d.getDate() + add);
  return d.toISOString().slice(0, 10);
}

function cloneServiceItems(items) {
  return JSON.parse(JSON.stringify(items || [])).map((item) => {
    item.id = uid();
    return item;
  });
}

function mostRecentService() {
  const list = (state.services || []).slice();
  if (!list.length) return null;
  list.sort((a, b) => String(b.date || "").localeCompare(String(a.date || "")) || String(b.name || "").localeCompare(String(a.name || "")));
  return list[0];
}

// Safer copy: keep the full order, songs, word slides, and run-sheet roles.
// Only the date moves to the next Sunday; the user edits announcements etc.
function copyLastSunday() {
  const src = mostRecentService();
  if (!src) return null;
  const copy = {
    id: uid(),
    name: src.name || tl("Sunday gathering"),
    date: nextSundayDate(src.date || new Date().toISOString().slice(0, 10)),
    items: cloneServiceItems(src.items)
  };
  state.services.unshift(copy);
  state.activeId = copy.id;
  if (src.roles) state.roles = JSON.parse(JSON.stringify(src.roles));
  // else keep current state.roles (same team from week to week)
  save();
  return copy;
}

function ensureTemplates() {
  if (!Array.isArray(state.templates)) state.templates = [];
}

function builtinTemplateDefs() {
  return [
    {
      id: "builtin-communion",
      name: tl("Communion Sunday"),
      builtin: true,
      build: () => ({
        name: tl("Communion Sunday"),
        items: [
          wordSlide(tl("Welcome"), tl("Welcome. Today we gather at the Lord's table.")),
          wordSlide(tl("Call to worship"), tl("O taste and see that the Lord is good:\nblessed is the man that trusteth in him.\nPsalm 34:8")),
          hymnByTitle("Holy, Holy, Holy"),
          hymnByTitle("When I Survey the Wondrous Cross"),
          wordSlide(tl("Prayer"), tl("Let us pray.")),
          scriptureByRef("1 Corinthians 11:23–26"),
          wordSlide(tl("Sermon"), tl("In Remembrance of Me\n1 Corinthians 11")),
          wordSlide(tl("The Lord's Supper"), tl("The bread and the cup.\nThis do in remembrance of me.")),
          hymnByTitle("Amazing Grace"),
          hymnByTitle("Doxology"),
          scriptureByRef("Numbers 6:24–26"),
          wordSlide(tl("Go in peace"), tl("Thanks be to God."))
        ],
        roles: { greeter: "", sound: "", slides: "", prayer: "", preacher: "", notes: tl("Prepare the table before the service. Black the screen during the supper.") }
      })
    },
    {
      id: "builtin-funeral",
      name: tl("Funeral or memorial"),
      builtin: true,
      build: () => ({
        name: tl("Funeral or memorial"),
        items: [
          wordSlide(tl("Welcome"), tl("We gather to remember and to commend our loved one to the Lord.")),
          hymnByTitle("Abide with Me"),
          scriptureByRef("Psalm 23:1–6"),
          scriptureByRef("John 14:1–3"),
          hymnByTitle("Amazing Grace"),
          wordSlide(tl("Remembrance"), tl("A time to share memories.")),
          wordSlide(tl("Message"), tl("Title goes here.")),
          hymnByTitle("It Is Well with My Soul"),
          scriptureByRef("Psalm 46:1–2"),
          scriptureByRef("Numbers 6:24–26"),
          wordSlide(tl("Commendation"), tl("Into your hands, O Lord, we commend your servant."))
        ],
        roles: { greeter: "", sound: "", slides: "", prayer: "", preacher: "", notes: tl("Keep the order gentle. Black the screen during prayer.") }
      })
    },
    {
      id: "builtin-holiday",
      name: tl("Christmas / Easter holiday"),
      builtin: true,
      build: () => ({
        name: tl("Christmas / Easter holiday"),
        items: [
          wordSlide(tl("Welcome"), tl("Welcome. Christ is born — and Christ is risen. Edit this for the day you are celebrating.")),
          wordSlide(tl("Call to worship"), tl("This is the day which the Lord hath made;\nwe will rejoice and be glad in it.\nPsalm 118:24")),
          hymnByTitle("Hark! the Herald Angels Sing"),
          hymnByTitle("Christ the Lord Is Risen Today"),
          scriptureByRef("Luke 2:8–14"),
          scriptureByRef("Matthew 28:1–7"),
          wordSlide(tl("Prayer"), tl("Let us pray.")),
          wordSlide(tl("Sermon"), tl("Title goes here.")),
          hymnByTitle("Amazing Grace"),
          hymnByTitle("Doxology"),
          scriptureByRef("John 3:16–17"),
          scriptureByRef("Numbers 6:24–26"),
          wordSlide(tl("Go in peace"), tl("Thanks be to God. Merry Christmas — or He is risen indeed."))
        ],
        roles: { greeter: "", sound: "", slides: "", prayer: "", preacher: "", notes: tl("Remove the Christmas or Easter pieces you are not using this Sunday.") }
      })
    }
  ];
}

function allTemplates() {
  ensureTemplates();
  const user = state.templates.map((t) => ({ id: t.id, name: t.name, builtin: false }));
  return builtinTemplateDefs().map((t) => ({ id: t.id, name: t.name, builtin: true })).concat(user);
}

function getTemplateById(id) {
  const builtin = builtinTemplateDefs().find((t) => t.id === id);
  if (builtin) return { id: builtin.id, name: builtin.name, builtin: true, data: builtin.build() };
  ensureTemplates();
  const user = state.templates.find((t) => t.id === id);
  if (!user) return null;
  return { id: user.id, name: user.name, builtin: false, data: JSON.parse(JSON.stringify({ name: user.name, items: user.items || [], roles: user.roles || null })) };
}

function serviceFromTemplate(templateId) {
  const tpl = getTemplateById(templateId);
  if (!tpl) return null;
  const data = tpl.data;
  const service = {
    id: uid(),
    name: data.name || tpl.name,
    date: nextSundayDate(new Date().toISOString().slice(0, 10)),
    items: cloneServiceItems(data.items)
  };
  state.services.unshift(service);
  state.activeId = service.id;
  if (data.roles) state.roles = JSON.parse(JSON.stringify(data.roles));
  save();
  return service;
}

function saveActiveAsTemplate(name) {
  ensureTemplates();
  const src = active();
  const label = (name || src.name || "Template").trim();
  if (!label) return null;
  const tpl = {
    id: uid(),
    name: label,
    items: cloneServiceItems(src.items),
    roles: JSON.parse(JSON.stringify(state.roles || {}))
  };
  state.templates.unshift(tpl);
  save();
  return tpl;
}

function renameUserTemplate(id, name) {
  ensureTemplates();
  const tpl = state.templates.find((t) => t.id === id);
  if (!tpl) return false;
  const label = (name || "").trim();
  if (!label) return false;
  tpl.name = label;
  save();
  return true;
}

function deleteUserTemplate(id) {
  ensureTemplates();
  const before = state.templates.length;
  state.templates = state.templates.filter((t) => t.id !== id);
  if (state.templates.length === before) return false;
  save();
  return true;
}


const FIRST_RUN = "churchx.firstRun";
const isFirstRun = !localStorage.getItem(KEY) && !localStorage.getItem(FIRST_RUN);

function load() {
  const saved = localStorage.getItem(KEY);
  if (saved) return JSON.parse(saved);
  return {
    churchName: "",
    pastor: "",
    publicUrl: "https://churchofx4u.github.io/church-x/",
    theme: "midnight",
    size: "regular",
    services: [sampleService()],
    activeId: null,
    songs: [],
    usage: [],
    guests: [],
    roles: { greeter: "", sound: "", slides: "", prayer: "", preacher: "", notes: "" },
    templates: []
  };
}

let state = load();
// Older saves stored the placeholder itself; treat it as "not set yet".
if (!state.churchName || state.churchName.trim() === "Your Church") state.churchName = "";
ensureTemplates();

// The one place the church name is read. Falls back to a placeholder
// until the church sets it (first-run guide or the Church screen).
function churchName() {
  return (state.churchName || "").trim() || tl("Your Church");
}
if (!state.activeId) state.activeId = state.services[0].id;
const screenParam = new URLSearchParams(location.search).get("screen");
const isLiveDemo = new URLSearchParams(location.search).get("demo") === "sunday";
let demoRibbonDismissed = false;
const isHouse = screenParam === "house";
const isStage = screenParam === "stage";
const isRemote = screenParam === "remote";
const isLower = screenParam === "lower" || screenParam === "lowerthirds";
const LIVE = "churchx.live";
let view = location.hash === "#welcome" ? "welcome" : "plan";
let slideIndex = 0;
let black = false;
let titleCard = false;
let showNotes = false;
let countingUsage = false; // true only during a real Present run; Rehearse stays false
let logged = new Set();
let houseWindow = null;
let stageWindow = null;
let stageMessage = "";
let countdownEnd = null; // epoch ms, or null
let stageTheme = "dark"; // dark | light
let stageClockTimer = null;
let remoteSessionCode = "";
let remoteHostState = "idle";
let remoteHostHeartbeat = null;
let remoteHostRetry = null;
let projectorPopupBlocked = false;
let songSearchQuery = "";
let pendingSongImport = null; // { ready, duplicates, failed, byFormat, summary }
let songImportNote = "";
let editingSongId = null;
let remoteHostBusy = false;
let remoteHostError = "";
let lowerWindow = null;
let lowerBg = "transparent"; // transparent | green
let preActive = false;
let preRuntime = null; // live pre-service snapshot (also synced via LIVE)
let preTickTimer = null;
let quickVerse = null; // { ref, title, body, kicker } when projecting on-the-fly KJV
let quickKjvQuery = "";
let quickKjvResults = [];
let quickKjvStatus = "";
let quickKjvSearchSeq = 0;
let editingSlide = false;
let nurseryAlert = "";
function stageRoot() {
  return document.querySelector("div.stage") || document.querySelector("#stage");
}

let liveChannel = null;
let fileNote = "";
try { liveChannel = new BroadcastChannel("wwm-sunday"); } catch (err) { liveChannel = null; }

function save(opts) {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
    if (!(opts && opts.silentBackup)) {
      localStorage.setItem(EDITED_AT, String(Date.now()));
    }
    setTitle();
    return true;
  } catch (err) {
    if (isQuotaError(err)) {
      showToast(tl("This browser is out of space"), tl("Export a backup, free some browser storage, then try again."), null);
    }
    return false;
  }
}

const UNDO_KEY = "churchx.undo";

function isQuotaError(err) {
  return !!(err && (err.name === "QuotaExceededError" || err.code === 22 || err.code === 1014));
}

function hasUndo() {
  try { return !!localStorage.getItem(UNDO_KEY); } catch (err) { return false; }
}

// Keep only the latest undo copy of the whole app state.
function stashUndo() {
  try {
    localStorage.setItem(UNDO_KEY, JSON.stringify({ at: Date.now(), state }));
    return true;
  } catch (err) {
    if (isQuotaError(err)) {
      try { localStorage.removeItem(UNDO_KEY); localStorage.setItem(UNDO_KEY, JSON.stringify({ at: Date.now(), state })); return true; } catch (err2) { return false; }
    }
    return false;
  }
}

function clearUndo() {
  try { localStorage.removeItem(UNDO_KEY); } catch (err) {}
}

function readUndo() {
  try {
    const raw = localStorage.getItem(UNDO_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !parsed.state || !Array.isArray(parsed.state.services)) return null;
    return parsed;
  } catch (err) { return null; }
}

function showToast(title, body, undoLabel) {
  const old = document.getElementById("import-toast");
  if (old) old.remove();
  const box = document.createElement("aside");
  box.id = "import-toast";
  box.className = "import-toast";
  box.setAttribute("role", "status");
  box.innerHTML = `<div><strong>${escapeText(title)}</strong><p>${escapeText(body || "")}</p></div>
    <div class="row">${undoLabel ? `<button class="solid" id="toast-undo">${escapeText(undoLabel)}</button>` : ""}
    <button class="ghost" id="toast-dismiss">${tl("Dismiss")}</button></div>`;
  document.body.appendChild(box);
  const dismiss = () => { const el = document.getElementById("import-toast"); if (el) el.remove(); };
  box.querySelector("#toast-dismiss").onclick = dismiss;
  if (undoLabel) box.querySelector("#toast-undo").onclick = () => { dismiss(); restoreUndo(); };
  clearTimeout(showToast._t);
  showToast._t = setTimeout(dismiss, 16000);
}

function restoreUndo() {
  const packed = readUndo();
  if (!packed) {
    showToast(tl("Nothing to undo"), tl("There is no previous copy saved in this browser."), null);
    return;
  }
  const current = state;
  state = packed.state;
  if (!state.activeId && state.services[0]) state.activeId = state.services[0].id;
  try {
    localStorage.setItem(UNDO_KEY, JSON.stringify({ at: Date.now(), state: current }));
  } catch (err) {
    clearUndo();
  }
  if (!save()) {
    state = current;
    return;
  }
  fileNote = tl("Restored your previous data.");
  render();
  showToast(tl("Previous data restored"), tl("You can undo once more to flip back."), tl("Undo again"));
}

function cloneServiceFresh(service) {
  const copy = JSON.parse(JSON.stringify(service));
  copy.id = uid();
  (copy.items || []).forEach((item) => { item.id = uid(); });
  return copy;
}

function applyImportedData(data, mode) {
  const hadUndo = stashUndo();
  if (mode === "add") {
    const added = (data.services || []).map(cloneServiceFresh);
    if (!added.length) throw new Error("bad");
    state.services = added.concat(state.services);
    state.activeId = added[0].id;
    if (Array.isArray(data.songs) && data.songs.length) {
      const have = new Set((state.songs || []).map((s) => (s.title || "").toLowerCase()));
      data.songs.forEach((song) => {
        if (!have.has((song.title || "").toLowerCase())) {
          const s = JSON.parse(JSON.stringify(song));
          s.id = uid();
          state.songs = state.songs || [];
          state.songs.push(s);
        }
      });
    }
  } else {
    const clean = Object.assign({}, data);
    delete clean.bundledMedia;
    state = clean;
    if (!state.activeId && state.services[0]) state.activeId = state.services[0].id;
  }
  localStorage.setItem(FIRST_RUN, "import");
  if (!save()) {
    const prev = readUndo();
    if (prev) state = prev.state;
    throw new Error("quota");
  }
  return hadUndo;
}

// "Back up your Sunday" reminder: show when there are edits since the last
// export and it has been a week (or never). Dismiss snoozes it for 3 days.
const EDITED_AT = "churchx.editedAt";
const BACKED_UP_AT = "churchx.backedUpAt";
const BACKUP_SNOOZE = "churchx.backupSnooze";
const DAY = 86400000;

function markBackedUp() {
  localStorage.setItem(BACKED_UP_AT, String(Date.now()));
  const el = document.getElementById("backup-reminder");
  if (el) el.remove();
}

function needsBackup() {
  const edited = Number(localStorage.getItem(EDITED_AT) || 0);
  const backed = Number(localStorage.getItem(BACKED_UP_AT) || 0);
  const snooze = Number(localStorage.getItem(BACKUP_SNOOZE) || 0);
  const now = Date.now();
  if (!edited || edited <= backed || now < snooze) return false;
  if (!localStorage.getItem(KEY)) return false;
  return !backed || now - backed > 7 * DAY;
}

function backupReminder() {
  if (!["plan", "songs", "media", "run", "setup"].includes(view) || !needsBackup()) return "";
  const backed = Number(localStorage.getItem(BACKED_UP_AT) || 0);
  const when = backed ? tl("Your last backup was {n} days ago.", { n: Math.floor((Date.now() - backed) / DAY) }) : tl("You haven't saved a backup yet.");
  return `
    <aside class="backup-reminder" id="backup-reminder" role="status">
      <div>
        <strong>${tl("Back up your Sunday")}</strong>
        <p>${when} ${tl("Everything lives in this browser only. Export a copy so a cleared browser or a new computer doesn't lose your work.")}</p>
      </div>
      <div class="row">
        <button class="solid" id="backup-now">${tl("Export Sunday")}</button>
        <button class="ghost" id="backup-later" aria-label="${escapeAttr(tl("Dismiss backup reminder"))}">${tl("Remind me later")}</button>
      </div>
    </aside>`;
}

function setTitle() {
  const name = (state.churchName || "").trim() || "Worship With Me";
  document.title = name + " · Worship With Me";
}

function typeLabel(type) {
  return tl(type);
}

// The pre-service label is stored in English by default; show it in the chosen language.
function preLabel(label) {
  return !label || label === "Service starts in" ? tl("Service starts in") : label;
}

function active() {
  return state.services.find((s) => s.id === state.activeId) || state.services[0];
}

function slidesFor(service) {
  const slides = [{ kind: "title", title: churchName(), body: service.name, kicker: service.date || tl("Sunday"), editKind: "service-title" }];
  service.items.forEach((item) => {
    if (item.type === "hymn") {
      slides.push({ kind: "title", title: item.title, body: item.author || "", item, editKind: "item-title" });
      (item.verses || []).forEach((verse, i) => {
        const body = typeof verse === "string" ? verse : (verse.body || "");
        const kicker = typeof verse === "string"
          ? tl("Verse {n}", { n: i + 1 })
          : (verse.label || tl("Verse {n}", { n: i + 1 }));
        slides.push({ kind: "verse", title: item.title, body: body, kicker: kicker, item, verseIndex: i, editKind: "hymn-verse" });
      });
      if (!item.pd) slides.push({ kind: "credit", title: item.title, body: creditBody(item), kicker: tl("Song"), item, editKind: "credit" });
    } else if (item.type === "scripture") {
      const parts = scriptureParts(item.body);
      parts.forEach((part, i) => {
        slides.push({ kind: "scripture", title: item.title, body: part, kicker: parts.length > 1 ? tl("Part {n}", { n: i + 1 }) : item.title, item, partIndex: i, editKind: "scripture-part" });
      });
    } else {
      slides.push({ kind: item.type, title: item.title, body: item.body || "", item, editKind: "item-body" });
    }
  });
  return slides;
}

function creditBody(item) {
  const lines = [];
  if (item.author) lines.push(item.author);
  if (item.copyright) lines.push(item.copyright);
  else if (item.year) lines.push(String(item.year));
  if (item.ccli) lines.push(tl("License {n}", { n: item.ccli }));
  return lines.join("\n") || tl("Add the copyright line under Songs.");
}

function setView(next) {
  view = next;
  if (next !== "welcome") history.replaceState(null, "", location.pathname + location.search);
  render();
}

function render() {
  ensureUsagePeriod();
  const root = document.querySelector("#view");
  const nav = document.querySelectorAll("nav button");
  nav.forEach((btn) => btn.classList.toggle("active", btn.dataset.view === view));
  const label = document.querySelector("#church-label");
  label.textContent = state.churchName ? state.churchName : tl("Set your church name");
  label.classList.toggle("unset", !state.churchName);
  label.title = tl("Change the church name");
  label.onclick = () => { setView("setup"); const f = document.getElementById("church-name"); if (f) f.focus(); };
  label.onkeydown = (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); label.onclick(); } };
  const versionEl = document.querySelector("#version");
  if (versionEl) versionEl.textContent = tl("Version {n}", { n: VERSION });
  setTitle();
  if (view === "plan") root.innerHTML = planView();
  if (view === "media") root.innerHTML = mediaView();
  if (view === "songs") root.innerHTML = songsView();
  if (view === "run") root.innerHTML = runView();
  if (view === "people") root.innerHTML = peopleView();
  if (view === "report") root.innerHTML = reportView();
  if (view === "setup") root.innerHTML = setupView();
  if (view === "help") root.innerHTML = helpView();
  if (view === "about") root.innerHTML = aboutView();
  if (view === "welcome") root.innerHTML = welcomeView();
  if (view === "booth") root.innerHTML = boothView();
  if (view === "volunteer") root.innerHTML = volunteerView();
  document.body.classList.toggle("volunteer-on", view === "volunteer");
  root.insertAdjacentHTML("afterbegin", backupReminder());
  root.insertAdjacentHTML("afterbegin", demoRibbonHtml());
  bind();
}

function planView() {
  const service = active();
  const options = state.services.map((s) => `<option value="${s.id}" ${s.id === service.id ? "selected" : ""}>${s.date} · ${s.name}</option>`).join("");
  const items = service.items.map((item, i) => `
    <div class="item">
      <div>
        <strong>${item.title || tl("Untitled")}</strong>
        <div><small>${typeLabel(item.type)}${item.pd ? " · " + tl("public domain") : ""}${item.ccli ? " · CCLI " + item.ccli : ""}</small></div>
      </div>
      <div class="row">
        <button class="ghost" data-up="${i}" ${i === 0 ? "disabled" : ""}>${tl("Up")}</button>
        <button class="ghost" data-down="${i}" ${i === service.items.length - 1 ? "disabled" : ""}>${tl("Down")}</button>
        <button class="ghost" data-del="${i}">${tl("Remove")}</button>
      </div>
    </div>`).join("");
  return `
    <div class="top">
      <div>
        <h1>${tl("Sunday")}</h1>
        <p class="lede">${tl("Build the order here. Present opens the lyrics on the projector and leaves this laptop on the run sheet. Rehearse practices here without counting for CCLI.")} <a href="./for-churches.html">${tl("For another church")}</a></p>
      </div>
      <div class="row">
        <button class="solid" id="present">${tl("Present")}</button>
        <button class="ghost" id="volunteer-mode" title="${escapeAttr(tl("Big Next, Previous and Blank buttons for whoever runs the slides"))}">${tl("Volunteer mode")}</button>
        <button class="ghost" id="open-stage-display">${tl("Stage display")}</button>
        <button class="ghost" id="open-lower-thirds" title="${escapeAttr(tl("OBS Browser Source lower-thirds"))}">${tl("Lower-thirds")}</button>
        <button class="ghost" id="rehearse" title="${escapeAttr(tl("Practice on this screen. Does not add to the CCLI log."))}">${tl("Rehearse")}</button>
        <button class="ghost" id="export-sunday">${tl("Export Sunday")}</button>
        <label class="ghost file-btn">${tl("Import Sunday")}<input id="import-sunday" type="file" accept="application/json"></label>
      </div>
    </div>
    <p id="file-note" class="lede">${escapeText(fileNote)}</p>
    <div class="grid-2">
      <section class="card">
        <div class="row">
          <select id="service-pick">${options}</select>
          <button class="ghost" id="new-service">${tl("New Sunday")}</button>
          <button class="ghost" id="copy-last-sunday" title="${escapeAttr(tl("Create next Sunday from the most recent service. Keeps the order, songs, and roles."))}">${tl("Copy last Sunday")}</button>
        </div>
        <label>${tl("Service name")}</label>
        <input id="service-name" value="${escapeAttr(service.name)}">
        <label>${tl("Date")}</label>
        <input id="service-date" type="date" value="${service.date}">
        <div class="row" style="margin-top:12px;flex-wrap:wrap">
          <button class="ghost" id="save-as-template">${tl("Save as template")}</button>
          <select id="template-pick">
            <option value="">${tl("New from template…")}</option>
            ${allTemplates().map((t) => `<option value="${escapeAttr(t.id)}">${escapeText(t.name)}${t.builtin ? " " + tl("(built-in)") : ""}</option>`).join("")}
          </select>
          <button class="ghost" id="new-from-template">${tl("Use template")}</button>
        </div>
        <div id="template-manage" class="template-manage">
          ${(state.templates || []).length ? `<p class="lede" style="margin-top:10px">${tl("Your templates")}</p>` + state.templates.map((t) => `
            <div class="row template-row">
              <span>${escapeText(t.name)}</span>
              <button class="ghost" data-rename-template="${escapeAttr(t.id)}">${tl("Rename")}</button>
              <button class="ghost" data-delete-template="${escapeAttr(t.id)}">${tl("Delete")}</button>
            </div>`).join("") : `<p class="lede" style="font-size:13px;margin-top:8px">${tl("Built-in starters are always available. Save this Sunday as a template to reuse your own order.")}</p>`}
        </div>
        <div style="margin-top:14px">${items || `<p>${tl("No items yet.")}</p>`}</div>
        ${preserviceControlsHtml()}
      </section>
      <section class="card" id="add-panel">
        <h3>${tl("Add to this service")}</h3>
        <label for="hymn-pick">${tl("Public-domain hymn")} <small id="hymn-count">(${tl("{n} built in", { n: HYMNS.length })})</small></label>
        <input id="hymn-filter" type="search" placeholder="${escapeAttr(tl("Search hymns by title, words, or author"))}" autocomplete="off">
        <select id="hymn-pick">${HYMNS.map((h) => `<option value="${escapeAttr(h.title)}">${escapeText(h.title)}</option>`).join("")}</select>
        <p id="hymn-source" class="lede" style="font-size:12px;margin-top:6px">${escapeText(hymnSourceLine(HYMNS[0]))}</p>
        <button class="solid" id="add-hymn" style="margin-top:10px">${tl("Add hymn")}</button>
        <label>${tl("Scripture reference")}</label>
        <input id="scripture-ref" placeholder="${escapeAttr(tl("Romans 8:1–2"))}">
        <label>${tl("Scripture text")}</label>
        <textarea id="scripture-text" placeholder="${escapeAttr(tl("Paste any passage. A blank line starts the next slide."))}"></textarea>
        <label>${tl("Or start from a sample")}</label>
        <select id="scripture-pick">
          <option value="">${tl("Choose a sample")}</option>
          ${SCRIPTURES.map((s) => `<option value="${escapeAttr(s.ref)}">${s.ref}</option>`).join("")}
        </select>
        <button class="ghost" id="add-scripture" style="margin-top:10px">${tl("Add scripture")}</button>
        <div class="bible-picker" style="margin-top:18px;padding-top:14px;border-top:1px solid rgba(28,23,18,0.12)">
          <h3 style="margin:0 0 8px">${tl("Bible (offline)")}</h3>
          <p class="lede" style="font-size:13px">${tl("Public-domain translations only: WEB, KJV, ASV, Berean Standard Bible, and Reina-Valera 1909 (Spanish). Loads on this computer only; no API keys and no licensed text (not NIV/ESV).")}</p>
          <label for="bible-translation">${tl("Translation")}</label>
          <select id="bible-translation">${bibleTranslationOptions()}</select>
          <label>${tl("Book")}</label>
          <select id="bible-book"><option value="">${tl("Loading books…")}</option></select>
          <div class="row" style="margin-top:8px;flex-wrap:wrap">
            <label style="margin:0">${tl("Chapter")} <input id="bible-chapter" type="number" min="1" value="1" style="width:72px"></label>
            <label style="margin:0">${tl("From")} <input id="bible-from" type="number" min="1" value="1" style="width:72px"></label>
            <label style="margin:0">${tl("To")} <input id="bible-to" type="number" min="1" value="1" style="width:72px"></label>
          </div>
          <button class="solid" id="add-bible" style="margin-top:10px">${tl("Add Bible slides")}</button>
          <p id="bible-status" class="lede" style="font-size:13px;margin-top:8px"></p>
          <button class="ghost" id="bible-save-offline" style="margin-top:4px">${tl("Save this translation for offline use")}</button>
        </div>
        <label>${tl("Words slide")}</label>
        <input id="word-title" placeholder="${escapeAttr(tl("Welcome, prayer, sermon title"))}">
        <textarea id="word-body" placeholder="${escapeAttr(tl("Text for the slide"))}"></textarea>
        <button class="ghost" id="add-word" style="margin-top:10px">${tl("Add words")}</button>
        <label>${tl("YouTube link")}</label>
        <input id="yt-url" placeholder="https://www.youtube.com/watch?v=...">
        <button class="ghost" id="add-youtube" style="margin-top:10px">${tl("Add YouTube")}</button>
      </section>
    </div>`;
}

function mediaView() {
  return `
    <div class="top">
      <div>
        <h1>${tl("Media")}</h1>
        <p class="lede">${tl("Watch a YouTube link here, add a video from this computer, or set a picture as the slide background. Computer files stay on this computer. They are not uploaded.")}</p>
      </div>
    </div>
    <div class="grid-2">
      <section class="card">
        <h3>${tl("YouTube")}</h3>
        <label>${tl("Link")}</label>
        <input id="watch-url" placeholder="https://youtu.be/...">
        <button class="solid" id="watch-now" style="margin-top:10px">${tl("Watch")}</button>
        <button class="ghost" id="watch-add">${tl("Add to Sunday")}</button>
        <div id="watch-box" style="margin-top:14px"></div>
      </section>
      <section class="card">
        <h3>${tl("From this computer")}</h3>
        <label>${tl("Video")}</label>
        <input id="local-video" type="file" accept="video/*">
        <button class="solid" id="add-video" style="margin-top:10px">${tl("Add video to Sunday")}</button>
        <label>${tl("Background picture")}</label>
        <input id="local-photo" type="file" accept="image/*">
        <button class="ghost" id="set-photo" style="margin-top:10px">${tl("Use as slide background")}</button>
        <button class="ghost" id="clear-photo">${tl("Clear background")}</button>
        <p class="lede" id="media-note">${active().backgroundId ? tl("A background picture is set for this Sunday.") : tl("No background picture yet.")}</p>
      </section>
    </div>`;
}

function youtubeId(url) {
  const match = String(url || "").match(/(?:youtu\.be\/|shorts\/|embed\/|v=)([A-Za-z0-9_-]{11})/);
  return match ? match[1] : "";
}

function mediaDb() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open("churchx-media", 1);
    request.onupgradeneeded = () => request.result.createObjectStore("files");
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function saveMedia(id, file) {
  const db = await mediaDb();
  await new Promise((resolve, reject) => {
    const tx = db.transaction("files", "readwrite");
    tx.objectStore("files").put(file, id);
    tx.oncomplete = resolve;
    tx.onerror = () => reject(tx.error);
  });
}

async function loadMedia(id) {
  if (!id) return null;
  const db = await mediaDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction("files", "readonly");
    const request = tx.objectStore("files").get(id);
    request.onsuccess = () => resolve(request.result || null);
    request.onerror = () => reject(request.error);
  });
}

const MEDIA_BUNDLE_LIMIT = 25 * 1024 * 1024; // 25 MB per file safeguard

function collectMediaIds(services) {
  const ids = new Set();
  (services || []).forEach((s) => {
    if (s && s.backgroundId) ids.add(s.backgroundId);
    ((s && s.items) || []).forEach((item) => {
      if (item && item.mediaId) ids.add(item.mediaId);
    });
  });
  return Array.from(ids);
}

function blobToBase64(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || "");
      const comma = result.indexOf(",");
      resolve(comma >= 0 ? result.slice(comma + 1) : result);
    };
    reader.onerror = () => reject(reader.error || new Error("read failed"));
    reader.readAsDataURL(blob);
  });
}

function base64ToBlob(base64, mime, name) {
  let raw = String(base64 || "");
  if (raw.startsWith("data:")) {
    const comma = raw.indexOf(",");
    if (comma >= 0) raw = raw.slice(comma + 1);
  }
  const binary = atob(raw);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  const type = mime || "application/octet-stream";
  if (name && typeof File === "function") {
    try { return new File([bytes], name, { type }); } catch (err) {}
  }
  return new Blob([bytes], { type });
}

async function buildExportPayload(baseState) {
  const payload = JSON.parse(JSON.stringify(baseState));
  delete payload.bundledMedia;
  const ids = collectMediaIds(payload.services);
  const bundled = [];
  let skippedLargeCount = 0;
  for (const id of ids) {
    try {
      const blob = await loadMedia(id);
      if (!blob) continue;
      if (blob.size > MEDIA_BUNDLE_LIMIT) {
        skippedLargeCount += 1;
        continue;
      }
      const dataBase64 = await blobToBase64(blob);
      bundled.push({
        id,
        name: blob.name || "",
        type: blob.type || "application/octet-stream",
        size: blob.size || 0,
        dataBase64
      });
    } catch (err) {
      // Skip unreadable media without breaking export
    }
  }
  if (bundled.length) payload.bundledMedia = bundled;
  return { payload, bundledCount: bundled.length, skippedLargeCount };
}

async function restoreBundledMedia(data) {
  if (!data || !Array.isArray(data.bundledMedia) || !data.bundledMedia.length) return 0;
  let restored = 0;
  for (const entry of data.bundledMedia) {
    if (!entry || !entry.id) continue;
    const raw = entry.dataBase64 || entry.dataUrl || "";
    if (!raw) continue;
    try {
      const blob = base64ToBlob(raw, entry.type || entry.mime, entry.name || "");
      await saveMedia(entry.id, blob);
      restored += 1;
    } catch (err) {
      // Continue restoring other items
    }
  }
  return restored;
}



function buildSongFromPasteForm() {
  const title = (document.getElementById("lic-title") || {}).value || "";
  const text = (document.getElementById("lic-lyrics") || {}).value || "";
  const parsed = (window.SongImport && SongImport.parsePaste)
    ? SongImport.parsePaste(title, text)
    : { title: title, verses: text.split(/\n\s*\n/).map((v) => v.trim()).filter(Boolean).map((body) => ({ label: "", body: body })) };
  parsed.author = (document.getElementById("lic-author") || {}).value || "";
  parsed.ccli = (document.getElementById("lic-ccli") || {}).value || "";
  parsed.copyright = (document.getElementById("lic-copy") || {}).value || "";
  parsed.pd = false;
  return parsed;
}

function formatSongLyricsForEdit(song) {
  const verses = (song && song.verses) || [];
  return verses.map((v) => {
    if (typeof v === "string") return v;
    const label = (v && v.label ? String(v.label).trim() : "");
    const body = (v && v.body ? String(v.body).trim() : "");
    return label ? (label + "\n" + body) : body;
  }).filter(Boolean).join("\n\n");
}

function saveSongFromPasteForm() {
  const song = buildSongFromPasteForm();
  const note = document.getElementById("song-import-note");
  if (editingSongId) {
    const title = String(song.title || "").trim();
    const verses = (song.verses || []).filter((v) => {
      const b = typeof v === "string" ? v : (v && v.body);
      return b && String(b).trim();
    });
    if (!title || !verses.length) {
      if (note) note.textContent = tl("Add a title and some lyrics before saving.");
      return;
    }
    const idx = state.songs.findIndex((s) => s.id === editingSongId);
    if (idx !== -1) {
      state.songs[idx] = {
        id: editingSongId,
        title: title,
        author: String(song.author || "").trim(),
        ccli: String(song.ccli || "").trim(),
        copyright: String(song.copyright || "").trim(),
        pd: false,
        verses: verses
      };
      editingSongId = null;
      save();
      render();
      const updatedNote = document.getElementById("song-import-note");
      if (updatedNote) updatedNote.textContent = tl("Updated “{title}”.", { title: title });
      return;
    }
    editingSongId = null;
  }
  const finish = (mode) => {
    const result = saveImportedSong(song, mode || "add");
    if (!result.ok && result.reason === "empty") {
      if (note) note.textContent = tl("Add a title and some lyrics before saving.");
      return;
    }
    if (!result.ok && result.reason === "dup") {
      choiceDialog({
        title: tl("Song already saved"),
        body: [
          tl("“{title}”{ccli} is already in Songs.", { title: result.dup.title, ccli: result.dup.ccli ? " (CCLI " + result.dup.ccli + ")" : "" }),
          tl("Replace it with this paste, or keep the one you have?")
        ],
        choices: [
          { id: "replace", label: tl("Replace"), solid: true },
          { id: "skip", label: tl("Keep existing") },
          { id: "cancel", label: tl("Cancel") }
        ]
      }, (pick) => {
        if (pick === "replace") finish("replace");
        else if (pick === "skip") { if (note) note.textContent = tl("Kept the existing song."); }
      });
      return;
    }
    save();
    render();
  };
  finish("add");
}

async function importSongFiles(event) {
  const input = event && event.target;
  const files = Array.from((input && input.files) || (event && event.dataTransfer && event.dataTransfer.files) || []);
  if (!files.length) return;
  const note = () => document.getElementById("song-import-note");
  const entries = [];
  for (const file of files) {
    try {
      const text = await file.text();
      entries.push({ name: file.name, text: text });
    } catch (err) {
      entries.push({ name: file.name, text: "" });
    }
  }
  if (input && "value" in input) input.value = "";
  const batch = (window.SongImport && SongImport.parseSongBatch)
    ? SongImport.parseSongBatch(entries, state.songs || [])
    : { ready: [], duplicates: [], failed: entries.map((e) => ({ file: e.name })), byFormat: {}, items: [] };

  const formatParts = Object.keys(batch.byFormat || {}).map((k) => (batch.byFormat[k] + " " + k));
  const found = (batch.ready || []).length + (batch.duplicates || []).length;
  const summary = tl("Found {n} songs ({formats}) — {dups} duplicates skipped", {
    n: found,
    formats: formatParts.length ? formatParts.join(", ") : tl("none parsed"),
    dups: (batch.duplicates || []).length
  });
  pendingSongImport = {
    ready: batch.ready || [],
    duplicates: batch.duplicates || [],
    failed: batch.failed || [],
    byFormat: batch.byFormat || {},
    summary: summary
  };
  // One new song and no duplicates/failures: save immediately (keeps the old one-file flow).
  if ((batch.ready || []).length === 1 && !(batch.duplicates || []).length && !(batch.failed || []).length) {
    savePendingSongImport();
    return;
  }
  songImportNote = summary + ((batch.failed || []).length ? " · " + tl("{n} could not be read.", { n: batch.failed.length }) : "");
  render();
}

function savePendingSongImport() {
  if (!pendingSongImport || !(pendingSongImport.ready || []).length) return;
  let added = 0;
  pendingSongImport.ready.forEach((item) => {
    const result = saveImportedSong(item.song, "add");
    if (result.ok && !result.skipped && !result.replaced) added += 1;
  });
  const skipped = (pendingSongImport.duplicates || []).length;
  const failed = (pendingSongImport.failed || []).length;
  pendingSongImport = null;
  songImportNote = tl("Import finished: {added} added, {replaced} replaced, {skipped} skipped, {failed} failed.", {
    added: added,
    replaced: 0,
    skipped: skipped,
    failed: failed
  });
  save();
  render();
}

function clearPendingSongImport() {
  pendingSongImport = null;
  render();
}

function pendingImportPanelHtml() {
  if (!pendingSongImport) return "";
  const ready = pendingSongImport.ready || [];
  const dups = pendingSongImport.duplicates || [];
  const failed = pendingSongImport.failed || [];
  const list = ready.slice(0, 12).map((item) => {
    const song = item.song || {};
    const title = escapeText(song.title || tl("Untitled"));
    const fmt = escapeText(item.format || "");
    const ccli = song.ccli ? (" · CCLI " + escapeText(song.ccli)) : "";
    return "<li><strong>" + title + "</strong> <span class='pill'>" + fmt + "</span>" + ccli + "</li>";
  }).join("");
  const more = ready.length > 12 ? ("<li>… +" + (ready.length - 12) + "</li>") : "";
  const listHtml = ready.length
    ? ("<ul class='import-ready-list'>" + list + more + "</ul>")
    : ("<p class='lede'>" + tl("No new songs to save (all were duplicates or empty).") + "</p>");
  const dupsHtml = dups.length ? ("<p class='lede'>" + tl("{n} duplicates skipped", { n: dups.length }) + "</p>") : "";
  const failedHtml = failed.length ? ("<p class='lede'>" + tl("{n} could not be read.", { n: failed.length }) + "</p>") : "";
  const saveBtn = ready.length
    ? ("<button type='button' class='solid' id='save-import-batch'>" + tl("Save all to library") + "</button>")
    : "";
  return (
    "<section class='card song-import-batch' id='song-import-batch' style='margin-bottom:16px'>" +
      "<h3>" + tl("Import song library (ProPresenter, EasyWorship, OpenLP, SongSelect)") + "</h3>" +
      "<p class='lede'>" + escapeText(pendingSongImport.summary || "") + "</p>" +
      listHtml + dupsHtml + failedHtml +
      "<div class='row' style='margin-top:10px'>" +
        saveBtn +
        "<button type='button' class='ghost' id='clear-import-batch'>" + tl("Clear import") + "</button>" +
      "</div>" +
    "</section>"
  );
}

function songPreviewHtml(song) {
  if (!song || !(song.verses || []).length) return `<p class="lede">${tl("Nothing to preview yet.")}</p>`;
  const meta = [
    song.author ? tl("Author: {name}", { name: song.author }) : "",
    song.ccli ? "CCLI " + song.ccli : "",
    song.copyright || ""
  ].filter(Boolean).join(" · ");
  const blocks = song.verses.map((v, i) => {
    const label = typeof v === "string" ? tl("Verse {n}", { n: i + 1 }) : (v.label || tl("Verse {n}", { n: i + 1 }));
    const body = typeof v === "string" ? v : (v.body || "");
    return `<div class="song-preview-block"><small>${escapeText(label)}</small><pre>${escapeText(body)}</pre></div>`;
  }).join("");
  return `<p class="lede"><strong>${escapeText(song.title || tl("Untitled"))}</strong>${meta ? "<br>" + escapeText(meta) : ""}</p>${blocks}`;
}

function versesForStorage(verses) {
  return (verses || []).map((v) => {
    if (typeof v === "string") return v;
    if (v.label) return { label: v.label, body: v.body || "" };
    return v.body || "";
  }).filter((v) => typeof v === "string" ? v.trim() : (v.body || "").trim());
}

function findSongDuplicate(song) {
  return (window.SongImport && SongImport.detectDuplicate)
    ? SongImport.detectDuplicate(song, state.songs || [])
    : null;
}

function saveImportedSong(song, mode) {
  const dup = findSongDuplicate(song);
  const payload = {
    id: uid(),
    title: song.title,
    author: song.author || "",
    copyright: song.copyright || "",
    ccli: song.ccli || "",
    pd: !!song.pd,
    verses: versesForStorage(song.verses)
  };
  if (!payload.title || !payload.verses.length) return { ok: false, reason: "empty" };
  if (dup && mode === "skip") return { ok: true, skipped: true, dup: dup };
  if (dup && mode === "replace") {
    payload.id = dup.id;
    const idx = state.songs.findIndex((s) => s.id === dup.id);
    if (idx >= 0) state.songs[idx] = payload;
    else state.songs.push(payload);
    return { ok: true, replaced: true, song: payload };
  }
  if (dup) return { ok: false, reason: "dup", dup: dup, song: payload };
  state.songs.push(payload);
  return { ok: true, song: payload };
}

function filteredSavedSongs() {
  const q = String(songSearchQuery || "").trim().toLowerCase();
  if (!q) return state.songs;
  return state.songs.filter((song) => {
    const parts = [song.title, song.author, song.ccli, song.copyright];
    (song.verses || []).forEach((v) => {
      if (typeof v === "string") parts.push(v);
      else if (v) { parts.push(v.label || ""); parts.push(v.body || ""); }
    });
    return parts.join(" ").toLowerCase().includes(q);
  });
}

function savedSongsListHtml() {
  if (!state.songs.length) return `<p>${tl("None yet.")}</p>`;
  const list = filteredSavedSongs();
  if (!list.length) return `<p class="lede">${tl("No saved songs match your search.")}</p>`;
  return list.map((song) => `
    <div class="song" data-song-id="${escapeAttr(song.id)}">
      <div><strong>${escapeText(song.title)}</strong><div><small>${escapeText(song.author || tl("Author"))}${song.copyright ? " · " + escapeText(song.copyright) : ""} · CCLI ${escapeText(song.ccli || tl("missing"))} · ${tl("{n} slides", { n: (song.verses || []).length })}</small></div></div>
      <div class="row song-actions">
        <button type="button" class="ghost" data-use-song="${escapeAttr(song.id)}">${tl("Add to Sunday")}</button>
        <button type="button" class="ghost" data-edit-song="${escapeAttr(song.id)}">${tl("Edit")}</button>
        <button type="button" class="ghost danger" data-delete-song="${escapeAttr(song.id)}">${tl("Delete")}</button>
      </div>
    </div>`).join("");
}

function songsView() {
  const editingSong = editingSongId ? state.songs.find((s) => s.id === editingSongId) : null;
  if (editingSongId && !editingSong) editingSongId = null;
  const editLyrics = editingSong ? formatSongLyricsForEdit(editingSong) : "";
  return `
    <div class="top"><div><h1>${tl("Songs")}</h1><p class="lede">${tl("Public-domain hymns are built in. Licensed lyrics stay on this church's machine. Paste or import from SongSelect / ProPresenter / EasyWorship / OpenLP only if this church holds that license. Nothing is fetched from those services — only files you provide.")}</p></div>
      <label class="ghost file-btn">${tl("Import song library (ProPresenter, EasyWorship, OpenLP, SongSelect)")}<input id="import-songs" type="file" accept=".txt,.usr,.xml,.pro,.pro4,.pro5,.pro6,.ewsx,.json,.cho,.chordpro,text/plain,application/xml,application/json" multiple></label>
    </div>
    <section class="card song-import-drop" id="song-import-drop" style="margin-bottom:16px">
      <h3>${tl("One-click song import")}</h3>
      <p>${tl("Drop song files here, or use the import button above. One click accepts many files across ProPresenter, EasyWorship, OpenLP / OpenLyrics, SongSelect, and ChordPro.")}</p>
      <p class="lede">${tl("Accepted: .txt, .usr, .xml, .pro, .pro4, .pro5, .pro6, .ewsx, .json, .cho")}</p>
    </section>
    ${pendingImportPanelHtml()}
    <section class="card songselect-guide" id="songselect-guide" style="margin-bottom:16px">
      <h3>${tl("Paste from SongSelect in 30 seconds")}</h3>
      <p>${tl("1. Copy the song lyrics from CCLI SongSelect (or download the .txt file).")}</p>
      <p>${tl("2. Paste the lyrics below with a blank line between slides — or click Import song library (ProPresenter, EasyWorship, OpenLP, SongSelect).")}</p>
      <p>${tl("3. Type the CCLI song number and press Save song. Then click Add to Sunday.")}</p>
      <p class="lede ccli-compliance-note">${tl("CCLI compliance note: only paste or import songs covered by your church's CCLI or OneLicense subscription, and enter the CCLI song number so your usage report stays accurate.")}</p>
    </section>
    <p id="song-import-note" class="lede">${escapeText(songImportNote || "")}</p>
    <div class="grid-2">
      <section class="card">
        <h3>${editingSong ? tl("Edit saved song") : tl("Paste lyrics")}</h3>
        <label>${tl("Title")}</label><input id="lic-title" value="${escapeAttr(editingSong ? (editingSong.title || "") : "")}" placeholder="${escapeAttr(tl("Song title"))}">
        <label>${tl("Author")}</label><input id="lic-author" value="${escapeAttr(editingSong ? (editingSong.author || "") : "")}">
        <label>${tl("License number")}</label><input id="lic-ccli" value="${escapeAttr(editingSong ? (editingSong.ccli || "") : "")}" placeholder="${escapeAttr(tl("CCLI or OneLicense number"))}">
        <label>${tl("Copyright line")}</label><input id="lic-copy" value="${escapeAttr(editingSong ? (editingSong.copyright || "") : "")}" placeholder="${escapeAttr(tl("© 2011 Publisher name"))}">
        <label>${tl("Lyrics")}</label>
        <textarea id="lic-lyrics" class="lyrics-paste" placeholder="${escapeAttr(tl("Paste lyrics here. Use a blank line between slides. Labels like Verse 1, Chorus, Bridge, or [V1] become slide titles."))}">${escapeText(editLyrics)}</textarea>
        <div class="row" style="margin-top:10px">
          <button type="button" class="ghost" id="preview-licensed">${tl("Preview slides")}</button>
          <button type="button" class="solid" id="save-licensed">${editingSong ? tl("Save changes") : tl("Save song")}</button>
          ${editingSong ? `<button type="button" class="ghost" id="cancel-edit-song">${tl("Cancel edit")}</button>` : ""}
        </div>
        <p class="lede" style="font-size:13px;margin-top:10px">${tl("Tip: ProPresenter, EasyWorship, OpenLP / OpenLyrics, SongSelect, and ChordPro files can be imported with the button above. Several files at once is fine — duplicates by title or CCLI # are skipped.")}</p>
      </section>
      <section class="card">
        <h3>${tl("Preview")}</h3>
        <div id="song-preview" class="song-preview">${editingSong ? songPreviewHtml(editingSong) : `<p class="lede">${tl("Preview appears here before you save.")}</p>`}</div>
        <h3 style="margin-top:22px">${tl("Saved licensed songs")}</h3>
        <input id="song-search" type="search" value="${escapeAttr(songSearchQuery)}" placeholder="${escapeAttr(tl("Search by title, author, CCLI #, or lyrics…"))}" aria-label="${escapeAttr(tl("Search saved licensed songs"))}" style="margin-bottom:10px">
        <div class="songs" id="saved-songs-list">${savedSongsListHtml()}</div>
      </section>
    </div>`;
}

function runView() {
  const r = state.roles;
  const service = active();
  const cues = service.items.map((item) => `<li>${item.title} <span class="pill">${typeLabel(item.type)}</span></li>`).join("");
  return `
    <div class="top"><div><h1>${tl("Run sheet")}</h1><p class="lede">${tl("Who is doing what this Sunday. It shows on stage view, not on the congregation screen.")}</p></div><button class="ghost" onclick="window.print()">${tl("Print")}</button></div>
    <div class="grid-2">
      <section class="card">
        ${field(tl("Greeter"), "greeter", r.greeter)}
        ${field(tl("Sound"), "sound", r.sound)}
        ${field(tl("Slides"), "slides", r.slides)}
        ${field(tl("Prayer"), "prayer", r.prayer)}
        ${field(tl("Preacher"), "preacher", r.preacher)}
        <label>${tl("Notes")}</label>
        <textarea id="role-notes">${escapeText(r.notes || "")}</textarea>
        <button class="solid" id="save-roles" style="margin-top:10px">${tl("Save run sheet")}</button>
      </section>
      <section class="card">
        <h3>${service.name}</h3>
        <ol>${cues}</ol>
      </section>
    </div>`;
}

function field(label, key, value) {
  return `<label>${label}</label><input data-role="${key}" value="${escapeAttr(value || "")}">`;
}

function peopleView() {
  const rows = state.guests.map((g) => `
    <tr>
      <td>${escapeText(g.name)}</td>
      <td>${escapeText(g.phone || "")}</td>
      <td>${tl(g.visit)}</td>
      <td>${escapeText(g.note || "")}</td>
      <td>${new Date(g.at).toLocaleString()}</td>
      <td><button class="ghost" data-guest="${g.id}">${g.contacted ? tl("Contacted") : tl("Mark contacted")}</button></td>
    </tr>`).join("");
  const url = welcomeUrl();
  return `
    <div class="top">
      <div>
        <h1>${tl("New here")}</h1>
        <p class="lede">${tl("The card stays in this browser. Put the welcome page on a tablet at the door, or host this folder and point the QR at it.")}</p>
      </div>
      <div class="row">
        <button class="ghost" id="export-guests">${tl("Export CSV")}</button>
        <button class="solid" id="open-welcome">${tl("Open card")}</button>
      </div>
    </div>
    <div class="grid-2">
      <section class="card">
        <img class="qr" alt="${escapeAttr(tl("QR code for the new-here card"))}" src="${qrDataUrl(url)}">
        <p class="lede">${escapeText(url)}</p>
        <label>${tl("Public URL for the QR")}</label>
        <input id="public-url" value="${escapeAttr(state.publicUrl || "")}" placeholder="https://your-church-site/church-x/">
        <button class="ghost" id="save-url" style="margin-top:10px">${tl("Save URL")}</button>
      </section>
      <section class="card">
        <table>
          <thead><tr><th>${tl("Name")}</th><th>${tl("Phone")}</th><th>${tl("Visit")}</th><th>${tl("Note")}</th><th>${tl("When")}</th><th></th></tr></thead>
          <tbody>${rows || `<tr><td colspan='6'>${tl("No cards yet.")}</td></tr>`}</tbody>
        </table>
      </section>
    </div>`;
}


function ensureUsagePeriod() {
  if (!Array.isArray(state.usage)) state.usage = [];
  if (!Array.isArray(state.usagePeriods)) state.usagePeriods = [];
  if (!state.usagePeriodStart) {
    const times = state.usage.map((u) => u.at).filter(Boolean);
    state.usagePeriodStart = times.length
      ? new Date(Math.min(...times)).toISOString().slice(0, 10)
      : new Date().toISOString().slice(0, 10);
  }
}

function formatPeriodDate(iso) {
  if (!iso) return "—";
  const d = new Date(iso + (String(iso).length === 10 ? "T12:00:00" : ""));
  if (Number.isNaN(d.getTime())) return String(iso);
  return d.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
}

function usageCounts(entries) {
  const counts = {};
  (entries || []).forEach((u) => {
    const key = u.title + "|" + (u.ccli || (u.pd ? "pd" : "missing"));
    if (!counts[key]) counts[key] = { title: u.title, author: u.author || "", ccli: u.ccli || "", pd: !!u.pd, count: 0, dates: [] };
    counts[key].count += 1;
    if (u.at) {
      const day = new Date(u.at).toISOString().slice(0, 10);
      if (!counts[key].dates.includes(day)) counts[key].dates.push(day);
    }
  });
  Object.values(counts).forEach((u) => u.dates.sort());
  return Object.values(counts).sort((a, b) => a.title.localeCompare(b.title));
}

function exportCcliCsv(entries, periodStart, periodEnd, label) {
  const rows = usageCounts(entries);
  const header = "Title,CCLI Song Number,Authors,Times Used,Dates";
  const lines = rows.map((u) => [
    u.title,
    u.pd ? "" : (u.ccli || ""),
    u.author || "",
    u.count,
    u.dates.join("; ")
  ].map(csv).join(","));
  const start = periodStart || "period";
  const end = periodEnd || new Date().toISOString().slice(0, 10);
  const name = "ccli-report-" + (label || start) + "-to-" + end + ".csv";
  download(name, [header, ...lines].join("\n"));
}

function startNewUsagePeriod() {
  ensureUsagePeriod();
  const n = (state.usage || []).length;
  const start = state.usagePeriodStart;
  askDialog({
    title: tl("Start a new CCLI period?"),
    body: [
      tl(n === 1 ? "The current period started {date} and has {n} song entry." : "The current period started {date} and has {n} song entries.", { date: formatPeriodDate(start), n: n }),
      tl("It will be archived so you can still export it later. The live log will start empty from today.")
    ],
    yes: tl("Start new period"),
    no: tl("Cancel")
  }, (ok) => {
    if (!ok) return;
    const today = new Date().toISOString().slice(0, 10);
    state.usagePeriods.push({
      id: uid(),
      start: start,
      end: today,
      usage: (state.usage || []).slice()
    });
    state.usage = [];
    state.usagePeriodStart = today;
    save();
    render();
  });
}

function reportView() {
  ensureUsagePeriod();
  const rows = usageCounts(state.usage).map((u) => `
    <tr>
      <td>${escapeText(u.title)}</td>
      <td>${escapeText(u.author || "")}</td>
      <td>${u.pd ? tl("Public domain") : escapeText(u.ccli || tl("missing"))}</td>
      <td>${u.count}</td>
      <td>${escapeText(u.dates.map(formatPeriodDate).join(", ") || "—")}</td>
    </tr>`).join("");
  const past = (state.usagePeriods || []).slice().reverse().map((period) => {
    const n = usageCounts(period.usage).length;
    return `
      <div class="period-card card">
        <h3>${escapeText(formatPeriodDate(period.start))} – ${escapeText(formatPeriodDate(period.end))}</h3>
        <p class="lede">${tl(n === 1 ? "{n} song" : "{n} songs", { n: n })} · ${tl("{n} entries", { n: (period.usage || []).length })}</p>
        <button class="ghost" data-export-period="${escapeAttr(period.id)}">${tl("Export CCLI report (CSV)")}</button>
      </div>`;
  }).join("");
  return `
    <div class="top">
      <div>
        <h1>${tl("CCLI log")}</h1>
        <p class="lede">${tl("A song is counted once each time you <b>Present</b> and show it. Rehearse never counts. Export the CSV for the church's CCLI report. Public-domain hymns do not need a number.")}</p>
      </div>
      <div class="row">
        <button class="ghost" id="export-ccli">${tl("Export CCLI report (CSV)")}</button>
        <button class="ghost" onclick="window.print()">${tl("Print")}</button>
      </div>
    </div>
    <div class="period-bar card">
      <p class="lede"><strong>${tl("Current period")}</strong> ${tl("started {date}.", { date: escapeText(formatPeriodDate(state.usagePeriodStart)) })}</p>
      <button class="ghost" id="new-ccli-period">${tl("Start new period")}</button>
    </div>
    <section class="card">
      <table>
        <thead><tr><th>${tl("Song")}</th><th>${tl("Author")}</th><th>${tl("CCLI")}</th><th>${tl("Times shown")}</th><th>${tl("Dates")}</th></tr></thead>
        <tbody>${rows || `<tr><td colspan='5'>${tl("Present a service to start the log. Rehearse does not add songs here.")}</td></tr>`}</tbody>
      </table>
    </section>
    ${past ? `<div style="margin-top:22px"><h2>${tl("Past periods")}</h2><p class="lede">${tl("Archived when you started a new period. Still exportable.")}</p>${past}</div>` : ""}`;
}

// QR drawn locally by vendor/qrcode.js (MIT, Kazuhiko Arase), so it works offline.
function qrDataUrl(text) {
  try {
    const qr = qrcode(0, "M");
    qr.addData(text);
    qr.make();
    return qr.createDataURL(8, 12);
  } catch (err) {
    return "";
  }
}

function setupView() {
  return `
    <div class="top"><div><h1>${tl("Church")}</h1><p class="lede">${tl("The name you save here is the name on the title slide and in the browser tab.")}</p></div></div>
    <section class="card" style="max-width:640px">
      <label>${tl("Church name on the slides")}</label>
      <input id="church-name" value="${escapeAttr(state.churchName || "")}" placeholder="${escapeAttr(tl("Grace Community Church"))}" autocomplete="organization">
      <label>${tl("Pastor")}</label>
      <input id="pastor-name" value="${escapeAttr(state.pastor || "")}">
      <label>${tl("Slide theme")}</label>
      <input type="hidden" id="theme" value="${escapeAttr(state.theme || "midnight")}">
      <div class="theme-grid">
        ${THEMES.map((t) => `<button type="button" class="theme-swatch ${t.id} ${state.theme === t.id ? "on" : ""}" data-theme="${t.id}"><span>${tl(t.name)}</span></button>`).join("")}
      </div>
      <p class="lede">${tl("These backgrounds are original. A picture you set on Media covers the theme for that Sunday.")}</p>
      <label>${tl("Type size")}</label>
      <select id="size">
        ${["small", "regular", "large"].map((t) => `<option value="${t}" ${state.size === t ? "selected" : ""}>${tl(t)}</option>`).join("")}
      </select>
      <label style="display:flex;gap:8px;align-items:center;margin-top:12px"><input type="checkbox" id="usage-consent" style="width:auto" ${state.usageConsent === true ? "checked" : ""}> ${tl("Send a usage note to Worship With Me when we present (church name, service name, date, version)")}</label>
      <p class="lede" style="font-size:13px"><a href="./privacy.html" target="_blank" rel="noopener">${tl("Privacy Policy")}</a> · <a href="./terms.html" target="_blank" rel="noopener">${tl("Terms of Use")}</a></p>
      <button class="solid" id="save-setup" style="margin-top:12px">${tl("Save")}</button>
      <p class="lede">${tl("King James text and the built-in hymns are public domain in the United States. Licensed lyrics are the church's responsibility.")}</p>
      <button class="ghost" id="export-all">${tl("Export backup")}</button>
      <label>${tl("Restore backup")}</label>
      <input id="import-all" type="file" accept="application/json">
      ${hasUndo() ? `<p class="lede" style="margin-top:14px">${tl("A previous copy is saved in this browser after your last import or restore.")}</p><button class="ghost" id="undo-restore">${tl("Restore previous data")}</button>` : ""}
    </section>`;
}

function aboutView() {
  const post = tl("Worship With Me puts the lyrics on the projector and the run sheet on the laptop.\n\nPublic-domain hymns are built in. Your church name is the title slide. It still opens if the wifi drops.\n\nTry it this Sunday.\nhttps://churchofx4u.github.io/church-x/for-churches.html");
  return `
    <div class="top">
      <div>
        <h1>${tl("About")}</h1>
        <p class="lede">${tl("Worship With Me is Sunday slides for a church. Lyrics on the projector. The run sheet on the laptop.")}</p>
      </div>
      <div class="row">
        <a class="solid" href="./for-churches.html" style="text-decoration:none">${tl("Page for churches")}</a>
        <a class="ghost" href="https://x.com/realchurchx" target="_blank" rel="noopener" style="text-decoration:none">${tl("@realchurchx")}</a>
      </div>
    </div>
    <div class="grid-2">
      <section class="card">
        <h3>${tl("What it does")}</h3>
        <p>${tl("Present opens the projector window. This laptop keeps the run sheet.")}</p>
        <p>${tl("Public-domain hymns are built in. A licensed song ends with the author and the license number.")}</p>
        <p>${tl("Export Sunday and open that file at the building. If the wifi drops after the first open, it still opens.")}</p>
      </section>
      <section class="card">
        <h3>${tl("Price")}</h3>
        <p>${tl("Worship With Me is free to run on Sunday. Nothing is locked behind a payment.")}</p>
        <p>${tl("Optional supporter giving helps keep it free for small churches. Supporter plans ($9 a month or $79 a year) go through Stripe. One-time gifts ($10 or any amount) go through X Money (@realchurchx, for U.S. X Money users). Find it under Help.")}</p>
        <p><a href="mailto:churchofx4u@gmail.com?subject=Worship%20With%20Me">${tl("Email churchofx4u@gmail.com")}</a></p>
      </section>
    </div>
    <section class="card" style="max-width:640px;margin-top:18px">
      <h3>${tl("A post to share")}</h3>
      <textarea id="share-post" readonly>${escapeText(post)}</textarea>
      <button class="solid" id="copy-share" style="margin-top:12px">${tl("Copy post")}</button>
      <p id="share-note" class="lede hidden">${tl("Copied. Paste it on X with the card from the church page.")}</p>
    </section>`;
}

function supportBlock() {
  const href = typeof wwmSupportHref === "function" ? wwmSupportHref() : "mailto:churchofx4u@gmail.com";
  const ext = /^https?:/.test(href) ? ' target="_blank" rel="noopener"' : "";
  return `<p class="support-line">${tl("Worship With Me is kept going by Church X.")} <a href="${escapeAttr(href)}"${ext}>${tl("Support the work")}</a></p>`;
}

// "Support Worship With Me" card on Help. Plan buttons show only when
// billingEnabled is on; the gift button only when donateEnabled is on.
// URLs come from config.js (donateStripeUrl = X Money gift link, stripe.monthly/yearly).
function supportCard() {
  const plans = typeof wwmBillingLinks === "function" ? wwmBillingLinks() : [];
  const donate = typeof wwmDonateUrl === "function" ? wwmDonateUrl() : "";
  if (!plans.length && !donate) return "";
  const btn = (url, label, cls, kind) => `<a class="${cls}" data-support="${kind}" href="${escapeAttr(url)}" target="_blank" rel="${kind === "gift" ? "noopener noreferrer" : "noopener"}" style="text-decoration:none">${escapeText(label)}</a>`;
  const planBtns = plans.map((p, i) => btn(p.url, tl(p.label), i === 0 ? "solid" : "ghost", (((window.WWM_CONFIG || {}).stripe || {}).yearly === p ? "yearly" : "monthly"))).join("");
  return `<section class="card support-card" id="support-card" style="max-width:640px;margin-top:18px">
      <h3>${tl("Support Worship With Me")}</h3>
      <p>${tl("Worship With Me is free to run on Sunday. Every feature works without paying.")}</p>
      <p>${tl("If it blesses your church, optional supporter giving helps keep it free for small churches.")}</p>
      ${planBtns ? `<p class="lede" style="margin-top:10px">${tl("Become a supporter")}</p><div class="row" style="margin-top:6px">${planBtns}</div>` : ""}
      ${donate ? `<p class="lede" style="margin-top:12px">${tl("Or give once")}</p><div class="row" style="margin-top:6px">${btn(donate, tl("Give a gift on X Money"), "ghost", "gift")}</div>` : ""}
      <p class="lede" style="font-size:13px;margin-top:12px">${tl("Supporter plans ($9 a month or $79 a year) open Stripe checkout in a new tab and can be cancelled at any time. One-time gifts ($10 or any amount) open X Money (@realchurchx) in a new tab, for U.S. X Money users. Questions: churchofx4u@gmail.com")}</p>
    </section>`;
}



function demoRibbonHtml() {
  if (typeof isLiveDemo === "undefined" || !isLiveDemo || demoRibbonDismissed) return "";
  if (isHouse || isStage || isRemote || isLower) return "";
  return (
    '<aside class="demo-ribbon" id="demo-ribbon" role="status">' +
      '<span>' + tl("Live Sunday demo — click Rehearse or Present to try it out, or start your own church") + '</span>' +
      '<button type="button" class="ghost" id="demo-ribbon-dismiss">' + tl("Dismiss") + '</button>' +
      '<a class="ghost" href="./index.html" id="demo-ribbon-start">' + tl("Start your own church") + '</a>' +
    '</aside>'
  );
}

function cloudSyncConfigured() {
  return typeof wwmCloudSyncConfigured === "function" && wwmCloudSyncConfigured();
}

function cloudSyncCardHtml() {
  const on = cloudSyncConfigured();
  const meta = (window.WwmCloudSync && WwmCloudSync.readMeta) ? WwmCloudSync.readMeta() : {};
  const status = (window.WwmCloudSync && WwmCloudSync.statusText) ? WwmCloudSync.statusText() : tl("Cloud Sync is ready but off. Church X pastes supabase/cloud-sync-schema.sql into the Supabase SQL Editor, then sets cloudSyncEnabled: true in config.js.");
  const codeVal = escapeAttr(meta.syncCode || "");
  if (!on) {
    return (
      '<section class="card cloud-sync-card" id="cloud-sync-card">' +
        '<h3>' + tl("Cloud Sync (Free)") + '</h3>' +
        '<p>' + status + '</p>' +
        '<p class="lede">' + tl("2-minute setup: open your free Supabase project → SQL Editor → paste supabase/cloud-sync-schema.sql → Run. Then set cloudSyncEnabled: true in config.js and redeploy.") + '</p>' +
      '</section>'
    );
  }
  return (
    '<section class="card cloud-sync-card" id="cloud-sync-card">' +
      '<h3>' + tl("Cloud Sync (Free)") + '</h3>' +
      '<p id="cloud-sync-status" class="lede">' + escapeText(status) + '</p>' +
      '<label>' + tl("Church Sync Code") + '</label>' +
      '<div class="row">' +
        '<input id="cloud-sync-code" value="' + codeVal + '" placeholder="' + escapeAttr(tl("GRACE-7429")) + '" autocomplete="off" spellcheck="false">' +
        '<button type="button" class="ghost" id="cloud-sync-generate">' + tl("Generate code") + '</button>' +
      '</div>' +
      '<label>' + tl("Passphrase") + '</label>' +
      '<input id="cloud-sync-pass" type="password" placeholder="' + escapeAttr(tl("Shared only with your church team")) + '" autocomplete="new-password">' +
      '<p class="lede">' + tl("Your passphrase is hashed on this device before anything is sent. Another church cannot read your snapshot without it.") + '</p>' +
      '<div class="row" style="margin-top:10px">' +
        '<button type="button" class="solid" id="cloud-sync-push">' + tl("Push to cloud") + '</button>' +
        '<button type="button" class="ghost" id="cloud-sync-pull">' + tl("Pull from cloud") + '</button>' +
      '</div>' +
    '</section>'
  );
}

async function runCloudSyncPush() {
  window.runCloudSyncPush = runCloudSyncPush;
  window.runCloudSyncPull = runCloudSyncPull;
  const statusEl = document.getElementById("cloud-sync-status");
  const codeEl = document.getElementById("cloud-sync-code");
  const code = codeEl ? codeEl.value : "";
  const passEl = document.getElementById("cloud-sync-pass");
  const pass = passEl ? passEl.value : "";
  if (!window.WwmCloudSync) return;
  if (statusEl) statusEl.textContent = tl("Pushing…");
  const result = await WwmCloudSync.pushSnapshot(code, pass, state);
  if (statusEl) statusEl.textContent = result.message || "";
  if (result.ok) showToast(tl("Pushed to cloud"), result.message || "", null);
}

async function runCloudSyncPull() {
  const statusEl = document.getElementById("cloud-sync-status");
  const codeEl = document.getElementById("cloud-sync-code");
  const code = codeEl ? codeEl.value : "";
  const passEl = document.getElementById("cloud-sync-pass");
  const pass = passEl ? passEl.value : "";
  if (!window.WwmCloudSync) return;
  if (statusEl) statusEl.textContent = tl("Pulling…");
  const result = await WwmCloudSync.pullSnapshot(code, pass);
  if (!result.ok) {
    if (statusEl) statusEl.textContent = result.message || "";
    return;
  }
  askDialog({
    title: tl("Replace local data with cloud snapshot?"),
    body: [
      tl("Pulling overwrites Sundays, songs, roles, and templates saved in this browser with the cloud copy."),
      tl("A previous copy stays available under Undo last import / Restore previous data.")
    ],
    yes: tl("Replace with cloud"),
    no: tl("Cancel")
  }, (ok) => {
    if (!ok) {
      if (statusEl) statusEl.textContent = result.message || "";
      return;
    }
    const snap = result.snapshot || {};
    stashUndo();
    state.churchName = snap.churchName || state.churchName;
    state.pastor = snap.pastor || "";
    state.theme = snap.theme || state.theme;
    state.size = snap.size || state.size;
    state.services = Array.isArray(snap.services) ? snap.services : state.services;
    state.activeId = snap.activeId || (state.services[0] && state.services[0].id) || state.activeId;
    state.songs = Array.isArray(snap.songs) ? snap.songs : [];
    state.roles = snap.roles || state.roles;
    state.templates = Array.isArray(snap.templates) ? snap.templates : state.templates;
    state.guests = Array.isArray(snap.guests) ? snap.guests : state.guests;
    state.usage = Array.isArray(snap.usage) ? snap.usage : state.usage;
    if (typeof snap.usageConsent === "boolean") state.usageConsent = snap.usageConsent;
    save();
    if (statusEl) statusEl.textContent = result.message || "";
    showToast(tl("Pulled from cloud"), result.message || "", null);
    render();
  });
}

function helpView() {
  return `
    <div class="top">
      <div>
        <h1>${tl("Help")}</h1>
        <p class="lede">${tl("Worship With Me puts the lyrics on the projector and the run sheet on the laptop. It is for one church on Sunday morning.")} ${tl("This copy is version {n}.", { n: VERSION })}</p>
      </div>
    </div>
    <div class="grid-2">
      <section class="card">
        <h3>${tl("Sunday morning")}</h3>
        <p>${tl("1. On Church, set the church name. That name is the title slide and the browser tab.")}</p>
        <p>${tl("2. On Sunday, add the hymns, scripture, and words. Export Sunday if you built it on another computer, then Import Sunday at the building.")}</p>
        <p>${tl("3. Press Present. Allow the popup. Drag that window onto the projector and make it full screen. This laptop stays on the run sheet.")}</p>
        <p>${tl("4. Next, Back, the arrow keys, or the space bar move the slides. B blacks the screen. T shows the church name. Esc returns to the order.")}</p>
        <p>${tl("Rehearse uses this screen only, with stage notes in the corner, when you do not have a second display. Rehearse never adds songs to the CCLI log.")}</p>
        <p>${tl("Volunteer mode (on Sunday, or the Volunteer tab) is one simple screen: what is on the projector now, what comes next, and big Previous, Next, and Blank buttons. It works with a mouse, a touch screen, the arrow keys, or a presentation clicker.")}</p>
        <p>${tl("If the building wifi drops after the app has been opened once, it still opens from the copy saved on this computer. Files you imported stay on this computer too.")}</p>
        <div class="row">
          <button class="ghost" id="open-wizard">${tl("Run the setup guide again")}</button>
          <button class="ghost" id="open-tour">${tl("Take the 2-minute tour")}</button>
        </div>
      </section>
      <section class="card saturday-check" id="saturday-check">
        <h3>${tl("Saturday 5-minute check")}</h3>
        <ul class="checklist">
          <li>${tl("Open this app once while online on the church laptop so offline mode and Bibles are cached.")}</li>
          <li>${tl("Remember your Sunday is saved locally in this browser only — use Export Sunday (or Export backup) to save a copy or move it to the church laptop with Import Sunday.")}</li>
          <li>${tl("Test Present on the projector and (if using a phone) tap Start phone remote to check Next and Back.")}</li>
          <li>${tl("Wifi-free fallback: if church wifi drops, keep running slides with the laptop arrow keys, Space, Page Down / Page Up, or a USB/Bluetooth clicker (B blanks the screen).")}</li>
        </ul>
      </section>
      ${projectorSetupCardHtml()}
      <section class="card">
        <h3>${tl("Phone remote and clicker")}</h3>
        <p>${phoneRemoteConfigured() ? tl("Phone remote is <b>on</b>. During Present, press <b>Start phone remote</b> on the laptop, then scan the QR code or type the room code on any phone to move slides. Nothing is sent over the internet until you start a room.") : tl("Phone remote is <b>off</b> until Church X sets <code>remoteEnabled</code> in <code>config.js</code>. While off, nothing is sent over the internet.")}</p>
        <p>${tl("<b>No internet?</b> Use a USB or Bluetooth presentation clicker. Arrow keys, Space, <b>Page Down</b> (next), and <b>Page Up</b> (previous) work on the laptop during Present / Rehearse — same as the on-screen buttons. B blanks the screen.")}</p>
      </section>
      <section class="card">
        <h3>${tl("Livestream lower-thirds (OBS)")}</h3>
        <p>${tl("1. During Present, open <b>Lower-thirds</b> from Sunday or the booth, or use this page:")} <code style="user-select:all">${escapeText(lowerThirdsUrl())}</code></p>
        <p>${tl("2. In OBS, add a <b>Browser Source</b>. Paste that URL. Width 1920, height 1080 (or your canvas size). Leave “Shutdown source when not visible” off if you want it ready.")}</p>
        <p>${tl("3. Transparent mode is the default — OBS shows only the lower-third bar over your camera/program. If transparency fails on your OS, switch to <b>green screen</b> in the lower-thirds window (or from the booth) and add an OBS <b>Chroma Key</b> filter on that source.")}</p>
        <p>${tl("4. It stays in sync with Present on this computer (same browser profile) over the existing live channel — offline, no trackers.")}</p>
      </section>
    </div>
    ${hasUndo() ? `<section class="card" style="max-width:640px;margin-top:18px">
      <h3>${tl("Undo last import")}</h3>
      <p>${tl("Bring back the data that was here before your last import or restore. Only the most recent copy is kept.")}</p>
      <button class="solid" id="undo-restore">${tl("Restore previous data")}</button>
    </section>` : ""}
    ${cloudSyncCardHtml()}
    <section class="card" style="max-width:640px;margin-top:18px">
      <h3>${tl("Ask Church X")}</h3>
      <p><a href="mailto:churchofx4u@gmail.com?subject=${encodeURIComponent("Help with Worship With Me " + VERSION)}">${tl("Email churchofx4u@gmail.com")}</a></p>
      <p><a href="https://x.com/realchurchx" target="_blank" rel="noopener">${tl("Message @realchurchx on X")}</a></p>
      ${supportBlock()}
      <label>${tl("Your email")}</label>
      <input id="help-email" placeholder="${escapeAttr(tl("you@church.org"))}">
      <label>${tl("What do you need?")}</label>
      <textarea id="help-note" placeholder="${escapeAttr(tl("What happened, and what you expected"))}"></textarea>
      <button class="solid" id="send-help" style="margin-top:12px">${tl("Email this note")}</button>
      <p id="help-thanks" class="lede hidden">${tl("Your email app should open with this note. Send it there.")}</p>
    </section>
    ${supportCard()}`;
}

function openProjectorWindow() {
  publishLive();
  houseWindow = window.open("./index.html?screen=house", "wwm-house");
  projectorPopupBlocked = !houseWindow;
  return houseWindow;
}

function popupBlockedBannerHtml() {
  if (!projectorPopupBlocked || (houseWindow && !houseWindow.closed)) return "";
  return `
    <aside class="popup-blocked-banner" id="popup-blocked-prompt" role="alert">
      <div>
        <strong>${tl("Projector window was blocked")}</strong>
        <p>${tl("Your browser blocked the second window for the projector. Click the blocked pop-up icon in your address bar, allow pop-ups for this site, and press Try again.")}</p>
      </div>
      <div class="row">
        <button type="button" class="solid" id="retry-projector-window">${tl("Try again")}</button>
      </div>
    </aside>`;
}

function projectorSetupCardHtml() {
  return `
    <section class="card projector-setup-card" id="projector-setup-card">
      <h3>${tl("Projector setup (30 seconds)")}</h3>
      <p>${tl("1. Plug in HDMI and set this laptop to <b>Extend</b> display (Windows: Win + P → Extend; Mac: System Settings → Displays → Extend).")}</p>
      <p>${tl("2. Press <b>Present</b> (or <b>Open projector window</b>) and allow pop-ups if your browser asks.")}</p>
      <p>${tl("3. Drag the projector window onto the second screen and make it full screen (F11 on Windows, green button on Mac). This laptop keeps the run sheet.")}</p>
    </section>`;
}

function boothInlineEditorHtml(slide) {
  if (!editingSlide) return "";
  return `
    <div class="booth-inline-editor" id="booth-inline-editor">
      <label>${tl("Slide title")}</label>
      <input id="inline-edit-title" value="${escapeAttr(slide.title || "")}">
      <label style="margin-top:8px">${tl("Slide text / lyrics")}</label>
      <textarea id="inline-edit-body">${escapeText(slide.body || "")}</textarea>
      <div class="row" style="margin-top:10px">
        <button type="button" class="solid" id="inline-edit-save">${tl("Save & update live")}</button>
        <button type="button" class="ghost" id="inline-edit-cancel">${tl("Cancel")}</button>
      </div>
    </div>`;
}

function boothJumpGridHtml(slides, activeIndex) {
  const tiles = slides.map((s, i) => {
    const isLive = !quickVerse && i === activeIndex;
    const meta = "#" + (i + 1) + (s.kicker ? " · " + s.kicker : "");
    const preview = String(s.body || "").replace(/\s+/g, " ").trim().slice(0, 72);
    return `
      <button type="button" class="jump-tile${isLive ? " is-live" : ""}" data-jump-slide="${i}"${isLive ? ' aria-current="true"' : ""}>
        <span class="jump-tile-meta">${escapeText(meta)}</span>
        <span class="jump-tile-title">${escapeText(s.title || tl("Slide {n}", { n: i + 1 }))}</span>
        ${preview ? `<span class="jump-tile-preview">${escapeText(preview)}</span>` : ""}
      </button>`;
  }).join("");
  return `
    <section class="card booth-jump-grid-card" id="booth-jump-card" style="margin-top:14px">
      <h3>${tl("Jump to slide")}</h3>
      <p class="lede">${tl("Click any slide to show it on the projector right away.")}</p>
      <div class="jump-grid" id="booth-jump-grid">${tiles}</div>
    </section>`;
}

function boothQuickKjvHtml() {
  const activeBar = quickVerse ? `
    <div class="quick-kjv-active" id="quick-kjv-active" role="status">
      <strong>${escapeText(tl("Showing quick verse: {ref}", { ref: quickVerse.title }))}</strong>
      <button type="button" class="solid" id="quick-kjv-return">${tl("Return to Sunday slide")}</button>
    </div>` : "";
  const hits = (quickKjvResults || []).map((hit, idx) => `
    <div class="quick-kjv-hit">
      <div class="quick-kjv-hit-head">
        <strong>${escapeText(hit.title)}</strong>
        <button type="button" class="solid" data-project-kjv="${idx}">${tl("Project verse")}</button>
      </div>
      <p>${escapeText(hit.body)}</p>
    </div>`).join("");
  return `
    <section class="card booth-quick-kjv" id="booth-quick-kjv">
      <h3>${tl("Quick KJV verse")}</h3>
      <p class="lede">${tl("Project any KJV verse live without leaving Present or changing your Sunday.")}</p>
      <div class="row">
        <input id="quick-kjv-input" value="${escapeAttr(quickKjvQuery)}" placeholder="${escapeAttr(tl("John 3:16, Ps 23:1-3, or keyword…"))}" autocomplete="off">
        <button type="button" class="solid" id="quick-kjv-project">${tl("Project verse")}</button>
        <button type="button" class="ghost" id="quick-kjv-search">${tl("Search KJV")}</button>
      </div>
      ${activeBar}
      ${quickKjvStatus ? `<p class="lede" id="quick-kjv-status" style="margin-top:8px;font-size:13px">${escapeText(quickKjvStatus)}</p>` : ""}
      <div class="quick-kjv-results" id="quick-kjv-results">${hits}</div>
    </section>`;
}

function formatNurseryAlert(code) {
  const clean = String(code || "").trim();
  if (!clean) return "";
  const display = /^\d+$/.test(clean) ? "#" + clean : clean;
  return tl("Parent alert: {code}", { code: display });
}

function boothNurseryAlertHtml() {
  const activeText = nurseryAlert ? formatNurseryAlert(nurseryAlert) : "";
  return `
    <section class="card booth-nursery-card" id="booth-nursery-card" style="margin-top:14px">
      <h3>${tl("Nursery / Parent alert")}</h3>
      <p class="lede">${tl("Show a quiet corner badge on the projector without hiding lyrics.")}</p>
      <div class="row">
        <input id="nursery-alert-input" maxlength="32" value="${escapeAttr(nurseryAlert)}" placeholder="${escapeAttr(tl("42, B-12, Nursery 7…"))}" autocomplete="off">
        <button type="button" class="solid" id="nursery-alert-show">${tl("Show alert")}</button>
        <button type="button" class="ghost" id="nursery-alert-dismiss"${nurseryAlert ? "" : " disabled"}>${tl("Dismiss alert")}</button>
      </div>
      ${activeText ? `<p class="nursery-active-note" id="nursery-active-note" role="status">${escapeText(tl("Active on projector: {code}", { code: activeText }))}</p>` : ""}
    </section>`;
}

function boothView() {
  const slides = slidesFor(active());
  const index = Math.max(0, Math.min(slideIndex, Math.max(0, slides.length - 1)));
  const currentRunSlide = slides[index] || { title: tl("Empty"), body: "" };
  const slide = titleCard
    ? { title: churchName(), body: active().name, kicker: tl("Title") }
    : (quickVerse ? quickVerse : currentRunSlide);
  const next = slides[index + 1];
  const blocked = !houseWindow || houseWindow.closed;
  return `
    <div class="top">
      <div>
        <h1>${escapeText(active().name)}</h1>
        <p class="lede">${blocked ? tl("The projector window did not open. Allow pop-ups, then press Open projector.") : tl("The projector is the other window. Keep this laptop here.")}</p>
      </div>
      <div class="row">
        <button class="ghost" id="open-house">${tl("Open projector")}</button>
        <button class="ghost" id="open-stage-display">${tl("Stage display")}</button>
        <button class="ghost" id="leave-booth">${tl("Back to Sunday")}</button>
      </div>
    </div>
    ${popupBlockedBannerHtml()}
    <div class="grid-2">
      <section>
        <div class="booth-slide ${escapeAttr(state.theme || "midnight")}">
          <div class="kicker">${escapeText(slide.kicker || churchName())}</div>
          <h2>${escapeText(black ? tl("Black") : (slide.title || ""))}</h2>
          <p>${escapeText(black ? "" : (slide.body || ""))}</p>
        </div>
        <div class="row" style="margin-top:12px">
          <button class="ghost" id="go-back">${tl("Back")}</button>
          <button class="solid" id="go-next">${tl("Next")}</button>
          <button class="ghost" id="go-black">${black ? tl("Show slide") : tl("Black")}</button>
          <button class="ghost" id="go-title">${titleCard ? tl("Show slide") : tl("Title")}</button>
          <button type="button" class="ghost" id="booth-edit-slide">${tl("Edit slide")}</button>
        </div>
        ${boothInlineEditorHtml(currentRunSlide)}
        <p class="lede">${index + 1} / ${slides.length}. ${tl("Next:")} ${escapeText(next ? next.title : tl("End"))}</p>
        ${boothJumpGridHtml(slides, index)}
        ${phoneRemoteBoothHtml()}
        <section class="card booth-stage-controls" style="margin-top:14px">
          <h3>${tl("Stage display")}</h3>
          <p class="lede">${tl("For the band or pastor. Shows this slide, the next one, a clock, and your message — no network.")}</p>
          <label>${tl("Message line")}</label>
          <input id="stage-message" value="${escapeAttr(stageMessage)}" placeholder="${escapeAttr(tl("Wrap up, Repeat chorus…"))}">
          <div class="row">
            <button class="solid" id="stage-message-send">${tl("Send message")}</button>
            <button class="ghost" id="stage-message-clear">${tl("Clear")}</button>
          </div>
          <label>${tl("Countdown (minutes)")}</label>
          <div class="row">
            <input id="stage-countdown-mins" type="number" min="1" max="180" step="1" value="5" style="max-width:100px">
            <button class="ghost" id="stage-countdown-start">${tl("Start")}</button>
            <button class="ghost" id="stage-countdown-clear">${tl("Clear timer")}</button>
          </div>
          <p class="lede" style="font-size:13px;margin-top:8px">${countdownEnd && countdownEnd > Date.now() ? tl("Timer ends at {time}.", { time: formatClock(new Date(countdownEnd)) }) : tl("No timer running.")} ${tl("Theme on the stage window: {theme}.", { theme: stageTheme === "light" ? tl("light") : tl("dark") })}</p>
        </section>
        <section class="card booth-lower-controls" style="margin-top:14px">
          <h3>${tl("Livestream lower-thirds")}</h3>
          <p class="lede">${tl("For OBS Browser Source. Shows the current lyric, verse, or title as a lower-third. Transparent by default; green screen if your setup needs chroma key.")}</p>
          <div class="row">
            <button class="solid" id="open-lower-thirds">${tl("Open lower-thirds")}</button>
            <button class="ghost" id="lower-bg-toggle">${lowerBg === "green" ? tl("Use transparent") : tl("Use green screen")}</button>
          </div>
          <p class="lede" style="font-size:13px;margin-top:8px">${tl("URL:")} <code style="user-select:all">${escapeText(lowerThirdsUrl())}</code> · ${tl("Background: {bg}", { bg: lowerBg === "green" ? tl("green screen") : tl("transparent") })}</p>
        </section>
        ${preserviceControlsHtml()}
      </section>
      <div>
        ${boothQuickKjvHtml()}
        ${boothNurseryAlertHtml()}
        <section class="card" style="margin-top:14px">
          <h3>${tl("Run sheet")}</h3>
          <p>${tl("Greeter")} ${escapeText(state.roles.greeter || "—")}</p>
          <p>${tl("Sound")} ${escapeText(state.roles.sound || "—")}</p>
          <p>${tl("Slides")} ${escapeText(state.roles.slides || "—")}</p>
          <p>${tl("Prayer")} ${escapeText(state.roles.prayer || "—")}</p>
          <p>${tl("Preacher")} ${escapeText(state.roles.preacher || "—")}</p>
          <p>${escapeText(state.roles.notes || "")}</p>
        </section>
        ${projectorSetupCardHtml()}
      </div>
    </div>`;
}

function welcomeView() {
  return `
    <div class="top"><div><h1>${tl("Welcome to {name}", { name: escapeText(churchName()) })}</h1><p class="lede">${tl("Tell us you were here. This stays with the church. It is not posted.")}</p></div></div>
    <section class="card" style="max-width:560px">
      <label>${tl("Name")}</label><input id="guest-name">
      <label>${tl("Phone")}</label><input id="guest-phone">
      <label>${tl("Visit")}</label>
      <select id="guest-visit"><option value="First time">${tl("First time")}</option><option value="Returning">${tl("Returning")}</option></select>
      <label>${tl("Prayer or note, optional")}</label>
      <textarea id="guest-note"></textarea>
      <button class="solid" id="save-guest" style="margin-top:12px">${tl("I'm here")}</button>
      <p id="guest-thanks" class="lede hidden">${tl("Got it. Someone from the church can follow up.")}</p>
      <p class="lede" style="font-size:13px;margin-top:12px">${tl("Your details stay with {name} on this device and are only used to follow up with you. They are not posted or shared.", { name: escapeText(churchName()) })} <a href="./privacy.html" target="_blank" rel="noopener">${tl("Privacy")}</a></p>
    </section>`;
}

function welcomeUrl() {
  if (state.publicUrl) return state.publicUrl.replace(/\/?$/, "/") + "index.html#welcome";
  return location.href.split("#")[0] + "#welcome";
}

function bind() {
  document.querySelectorAll("nav button").forEach((btn) => btn.onclick = () => setView(btn.dataset.view));
  const byId = (id) => document.getElementById(id);
  if (byId("open-wizard")) byId("open-wizard").onclick = () => openWizard(false);
  if (byId("open-tour")) byId("open-tour").onclick = () => openTour();
  if (byId("volunteer-mode")) byId("volunteer-mode").onclick = () => setView("volunteer");
  if (typeof bindVolunteer === "function") bindVolunteer();
  if (byId("present")) byId("present").onclick = () => startPresent();
  if (byId("rehearse")) byId("rehearse").onclick = () => openStage(true);
  if (byId("export-ccli")) byId("export-ccli").onclick = () => {
    ensureUsagePeriod();
    exportCcliCsv(state.usage, state.usagePeriodStart, new Date().toISOString().slice(0, 10), "current");
  };
  if (byId("new-ccli-period")) byId("new-ccli-period").onclick = startNewUsagePeriod;
  document.querySelectorAll("[data-export-period]").forEach((btn) => btn.onclick = () => {
    const period = (state.usagePeriods || []).find((p) => p.id === btn.dataset.exportPeriod);
    if (!period) return;
    exportCcliCsv(period.usage, period.start, period.end, period.start);
  });
  if (byId("export-sunday")) byId("export-sunday").onclick = exportSunday;
  if (byId("backup-now")) byId("backup-now").onclick = exportSunday;
  if (byId("backup-later")) byId("backup-later").onclick = () => {
    localStorage.setItem(BACKUP_SNOOZE, String(Date.now() + 3 * DAY));
    const el = byId("backup-reminder");
    if (el) el.remove();
  };
  if (byId("import-sunday")) byId("import-sunday").onchange = importSunday;
  if (byId("go-next")) byId("go-next").onclick = () => step(1);
  if (byId("go-back")) byId("go-back").onclick = () => step(-1);
  if (byId("go-black")) byId("go-black").onclick = () => { black = !black; titleCard = false; publishLive(); render(); publishRemoteStatus(); };
  if (byId("go-title")) byId("go-title").onclick = () => { titleCard = !titleCard; black = false; publishLive(); render(); publishRemoteStatus(); };
  if (byId("open-house")) byId("open-house").onclick = () => { openProjectorWindow(); render(); };
  if (byId("retry-projector-window")) byId("retry-projector-window").onclick = () => { openProjectorWindow(); render(); };
  if (byId("open-stage-display")) byId("open-stage-display").onclick = () => { openStageDisplay(); render(); };
  if (byId("remote-start")) byId("remote-start").onclick = () => startPhoneRemoteHost();
  if (byId("remote-stop")) byId("remote-stop").onclick = () => stopPhoneRemoteHost();
  if (byId("open-lower-thirds")) byId("open-lower-thirds").onclick = () => { openLowerThirds(); render(); };
  if (byId("lower-bg-toggle")) byId("lower-bg-toggle").onclick = () => { toggleLowerBg(); render(); };
  if (byId("pre-save")) byId("pre-save").onclick = () => { savePreserviceForm(); fileNote = "Pre-service settings saved with this Sunday."; render(); };
  if (byId("pre-start")) byId("pre-start").onclick = () => startPreservice();
  if (byId("pre-stop")) byId("pre-stop").onclick = () => stopPreserviceAndStart();
  if (byId("pre-extra-add")) byId("pre-extra-add").onclick = () => addPreserviceExtraSlide();
  document.querySelectorAll("[data-pre-extra-del]").forEach((btn) => btn.onclick = () => removePreserviceExtra(btn.dataset.preExtraDel));
  if (byId("stage-message-send")) byId("stage-message-send").onclick = setStageMessageFromForm;
  if (byId("stage-message-clear")) byId("stage-message-clear").onclick = clearStageMessage;
  if (byId("stage-countdown-start")) byId("stage-countdown-start").onclick = () => {
    const mins = byId("stage-countdown-mins") ? byId("stage-countdown-mins").value : 5;
    startCountdownMinutes(mins);
  };
  if (byId("stage-countdown-clear")) byId("stage-countdown-clear").onclick = clearCountdown;
  if (byId("booth-edit-slide")) byId("booth-edit-slide").onclick = () => {
    editingSlide = !editingSlide;
    render();
    const f = byId("inline-edit-body");
    if (editingSlide && f) f.focus();
  };
  if (byId("inline-edit-save")) byId("inline-edit-save").onclick = () => saveInlineSlideEdit();
  if (byId("inline-edit-cancel")) byId("inline-edit-cancel").onclick = () => { editingSlide = false; render(); };
  document.querySelectorAll("[data-jump-slide]").forEach((btn) => {
    btn.onclick = () => jumpToSlide(Number(btn.dataset.jumpSlide));
  });
  if (byId("quick-kjv-input")) {
    byId("quick-kjv-input").oninput = (e) => { quickKjvQuery = e.target.value; };
    byId("quick-kjv-input").onkeydown = (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        searchKjvQuick(byId("quick-kjv-input").value, true);
      }
    };
  }
  if (byId("quick-kjv-project")) byId("quick-kjv-project").onclick = () => {
    const q = byId("quick-kjv-input") ? byId("quick-kjv-input").value : quickKjvQuery;
    searchKjvQuick(q, true);
  };
  if (byId("quick-kjv-search")) byId("quick-kjv-search").onclick = () => {
    const q = byId("quick-kjv-input") ? byId("quick-kjv-input").value : quickKjvQuery;
    searchKjvQuick(q, false);
  };
  if (byId("quick-kjv-return")) byId("quick-kjv-return").onclick = () => returnToSundaySlide();
  document.querySelectorAll("[data-project-kjv]").forEach((btn) => {
    btn.onclick = () => {
      const hit = quickKjvResults[Number(btn.dataset.projectKjv)];
      if (hit) projectQuickVerse(hit);
    };
  });
  if (byId("nursery-alert-input")) {
    byId("nursery-alert-input").onkeydown = (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        showNurseryAlert(byId("nursery-alert-input").value);
      }
    };
  }
  if (byId("nursery-alert-show")) byId("nursery-alert-show").onclick = () => {
    const val = byId("nursery-alert-input") ? byId("nursery-alert-input").value : "";
    showNurseryAlert(val);
  };
  if (byId("nursery-alert-dismiss")) byId("nursery-alert-dismiss").onclick = () => dismissNurseryAlert();
  if (byId("leave-booth")) byId("leave-booth").onclick = () => {
    quickVerse = null;
    editingSlide = false;
    nurseryAlert = "";
    publishLive();
    setView("plan");
  };
  if (byId("service-pick")) byId("service-pick").onchange = (e) => { state.activeId = e.target.value; save(); render(); };
  if (byId("new-service")) byId("new-service").onclick = () => {
    const s = sampleService();
    s.name = tl("Sunday gathering");
    state.services.unshift(s);
    state.activeId = s.id;
    save(); render();
  };
  if (byId("copy-last-sunday")) byId("copy-last-sunday").onclick = () => {
    const copy = copyLastSunday();
    if (!copy) {
      fileNote = tl("There is no Sunday to copy yet.");
    } else {
      fileNote = tl("Copied to {date}. Same order, songs, and roles — edit what changed this week.", { date: copy.date });
    }
    render();
  };
  if (byId("save-as-template")) byId("save-as-template").onclick = () => {
    const name = prompt(tl("Name for this template"), active().name || tl("My template"));
    if (name === null) return;
    const tpl = saveActiveAsTemplate(name);
    fileNote = tpl ? tl("Saved template “{name}”. It is included in Export backup.", { name: tpl.name }) : tl("Could not save that template.");
    render();
  };
  if (byId("new-from-template")) byId("new-from-template").onclick = () => {
    const id = byId("template-pick").value;
    if (!id) return;
    const service = serviceFromTemplate(id);
    fileNote = service ? tl("Started “{name}” for {date} from a template.", { name: service.name, date: service.date }) : tl("That template was not found.");
    render();
  };
  document.querySelectorAll("[data-rename-template]").forEach((btn) => btn.onclick = () => {
    const tpl = (state.templates || []).find((t) => t.id === btn.dataset.renameTemplate);
    if (!tpl) return;
    const name = prompt(tl("Rename template"), tpl.name);
    if (name === null) return;
    renameUserTemplate(tpl.id, name);
    render();
  });
  document.querySelectorAll("[data-delete-template]").forEach((btn) => btn.onclick = () => {
    const tpl = (state.templates || []).find((t) => t.id === btn.dataset.deleteTemplate);
    if (!tpl) return;
    askDialog({
      title: tl("Delete template?"),
      body: [tl("Delete “{name}”? Built-in starters cannot be deleted. This only removes your saved copy.", { name: tpl.name })],
      yes: tl("Delete"),
      no: tl("Cancel")
    }, (ok) => {
      if (!ok) return;
      deleteUserTemplate(tpl.id);
      render();
    });
  });
  if (byId("service-name")) byId("service-name").onchange = (e) => { active().name = e.target.value; save(); };
  if (byId("service-date")) byId("service-date").onchange = (e) => { active().date = e.target.value; save(); render(); };
  document.querySelectorAll("[data-del]").forEach((btn) => btn.onclick = () => { active().items.splice(+btn.dataset.del, 1); save(); render(); });
  document.querySelectorAll("[data-up]").forEach((btn) => btn.onclick = () => move(+btn.dataset.up, -1));
  document.querySelectorAll("[data-down]").forEach((btn) => btn.onclick = () => move(+btn.dataset.down, 1));
  if (byId("add-hymn")) byId("add-hymn").onclick = () => {
    const hymn = HYMNS.find((h) => h.title === byId("hymn-pick").value);
    if (!hymn) return;
    active().items.push(hymnItem(hymn));
    save(); render();
  };
  if (byId("scripture-pick")) byId("scripture-pick").onchange = () => {
    const passage = SCRIPTURES.find((s) => s.ref === byId("scripture-pick").value);
    if (!passage) return;
    byId("scripture-ref").value = passage.ref;
    byId("scripture-text").value = passage.text;
  };
  if (byId("add-scripture")) byId("add-scripture").onclick = () => {
    const title = byId("scripture-ref").value.trim();
    const body = byId("scripture-text").value.trim();
    if (!title || !body) return;
    active().items.push({ id: uid(), type: "scripture", title, body });
    save(); render();
  };
  if (byId("hymn-filter")) byId("hymn-filter").oninput = () => filterHymnPicker(byId("hymn-filter").value);
  if (byId("hymn-pick")) byId("hymn-pick").onchange = () => showHymnSource();
  if (byId("bible-translation")) byId("bible-translation").onchange = () => {
    if (typeof WwmBible === "undefined") return;
    WwmBible.setTranslation(byId("bible-translation").value);
    fillBibleBookSelect();
  };
  if (byId("bible-save-offline")) byId("bible-save-offline").onclick = () => saveBibleOffline();
  if (byId("bible-book")) {
    fillBibleBookSelect();
    byId("bible-book").onchange = () => onBibleBookChange();
  }
  if (byId("bible-chapter")) byId("bible-chapter").onchange = () => onBibleChapterChange();
  if (byId("add-bible")) byId("add-bible").onclick = () => addBiblePassage();
  if (byId("add-word")) byId("add-word").onclick = () => {
    active().items.push({ id: uid(), type: "word", title: byId("word-title").value || tl("Words"), body: byId("word-body").value });
    save(); render();
  };
  if (byId("add-youtube")) byId("add-youtube").onclick = () => addYoutube(byId("yt-url").value);
  if (byId("watch-now")) byId("watch-now").onclick = () => {
    const id = youtubeId(byId("watch-url").value);
    byId("watch-box").innerHTML = id ? `<iframe class="watch" src="https://www.youtube.com/embed/${id}?rel=0" allow="encrypted-media; fullscreen" allowfullscreen></iframe>` : `<p>${tl("That is not a YouTube link.")}</p>`;
  };
  if (byId("watch-add")) byId("watch-add").onclick = () => addYoutube(byId("watch-url").value);
  if (byId("add-video")) byId("add-video").onclick = async () => {
    const file = byId("local-video").files[0];
    if (!file) return;
    const id = uid();
    await saveMedia(id, file);
    active().items.push({ id: uid(), type: "video", title: file.name, mediaId: id });
    save(); setView("plan");
  };
  if (byId("set-photo")) byId("set-photo").onclick = async () => {
    const file = byId("local-photo").files[0];
    if (!file) return;
    const id = uid();
    await saveMedia(id, file);
    active().backgroundId = id;
    save(); render();
  };
  if (byId("clear-photo")) byId("clear-photo").onclick = () => { active().backgroundId = ""; save(); render(); };
  if (byId("copy-share")) byId("copy-share").onclick = async () => {
    const text = byId("share-post").value;
    const note = byId("share-note");
    try {
      await navigator.clipboard.writeText(text);
      note.textContent = tl("Copied. Paste it on X with the card from the church page.");
    } catch (err) {
      note.textContent = tl("Select the post and copy it.");
    }
    note.classList.remove("hidden");
  };
  if (byId("cloud-sync-generate")) byId("cloud-sync-generate").onclick = () => {
    if (!window.WwmCloudSync) return;
    const code = WwmCloudSync.generateSyncCode();
    if (byId("cloud-sync-code")) byId("cloud-sync-code").value = code;
    WwmCloudSync.writeMeta({ syncCode: code });
  };
  if (byId("cloud-sync-push")) byId("cloud-sync-push").onclick = () => { runCloudSyncPush(); };
  if (byId("cloud-sync-pull")) byId("cloud-sync-pull").onclick = () => { runCloudSyncPull(); };
  if (byId("send-help")) byId("send-help").onclick = () => {
    const from = byId("help-email").value.trim();
    const note = byId("help-note").value.trim();
    if (!from || !note) {
      byId("help-thanks").textContent = tl("Add your email and what you need, or use the email link above.");
      byId("help-thanks").classList.remove("hidden");
      return;
    }
    location.href = "mailto:churchofx4u@gmail.com?subject=" + encodeURIComponent("Help with Worship With Me " + VERSION) + "&body=" + encodeURIComponent("From: " + from + "\nVersion: " + VERSION + "\n\n" + note);
    byId("help-thanks").textContent = tl("Your email app should open with this note. Send it there.");
    byId("help-thanks").classList.remove("hidden");
  };
  if (byId("preview-licensed")) byId("preview-licensed").onclick = () => {
    const song = buildSongFromPasteForm();
    const box = byId("song-preview");
    if (box) box.innerHTML = songPreviewHtml(song);
  };
  if (byId("save-licensed")) byId("save-licensed").onclick = () => saveSongFromPasteForm();
  if (byId("demo-ribbon-dismiss")) byId("demo-ribbon-dismiss").onclick = () => {
    demoRibbonDismissed = true;
    const ribbon = byId("demo-ribbon");
    if (ribbon) ribbon.remove();
  };
  if (byId("import-songs")) byId("import-songs").onchange = importSongFiles;
  if (byId("save-import-batch")) byId("save-import-batch").onclick = () => savePendingSongImport();
  if (byId("clear-import-batch")) byId("clear-import-batch").onclick = () => clearPendingSongImport();
  const dropZone = byId("song-import-drop");
  if (dropZone) {
    dropZone.ondragover = (e) => { e.preventDefault(); dropZone.classList.add("drag-over"); };
    dropZone.ondragleave = () => dropZone.classList.remove("drag-over");
    dropZone.ondrop = (e) => {
      e.preventDefault();
      dropZone.classList.remove("drag-over");
      importSongFiles({ dataTransfer: e.dataTransfer, target: null });
    };
  }
  if (byId("lic-lyrics")) {
    byId("lic-lyrics").onblur = () => {
      if (!byId("lic-lyrics").value.trim()) return;
      const box = byId("song-preview");
      if (box) box.innerHTML = songPreviewHtml(buildSongFromPasteForm());
    };
  }
  const bindSavedSongButtons = () => {
    document.querySelectorAll("[data-use-song]").forEach((btn) => btn.onclick = () => {
      const song = state.songs.find((s) => s.id === btn.dataset.useSong);
      if (!song) return;
      active().items.push({ ...song, id: uid(), type: "hymn" });
      save(); setView("plan");
    });
    document.querySelectorAll("[data-edit-song]").forEach((btn) => btn.onclick = () => {
      editingSongId = btn.dataset.editSong;
      render();
      const titleInput = byId("lic-title");
      if (titleInput) {
        titleInput.focus();
        titleInput.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    });
    document.querySelectorAll("[data-delete-song]").forEach((btn) => btn.onclick = () => {
      const song = state.songs.find((s) => s.id === btn.dataset.deleteSong);
      if (!song) return;
      askDialog({
        title: tl("Delete this song?"),
        body: [tl("Remove “{title}” from Saved licensed songs? Services that already include it will keep their copy.", { title: song.title })],
        yes: tl("Delete song"),
        no: tl("Cancel")
      }, (yes) => {
        if (!yes) return;
        state.songs = state.songs.filter((s) => s.id !== song.id);
        if (editingSongId === song.id) editingSongId = null;
        save();
        render();
      });
    });
  };
  bindSavedSongButtons();
  if (byId("cancel-edit-song")) byId("cancel-edit-song").onclick = () => {
    editingSongId = null;
    render();
  };
  if (byId("song-search")) byId("song-search").oninput = (e) => {
    songSearchQuery = e.target.value || "";
    const listEl = byId("saved-songs-list");
    if (listEl) {
      listEl.innerHTML = savedSongsListHtml();
      bindSavedSongButtons();
    }
  };
  if (byId("save-roles")) byId("save-roles").onclick = () => {
    document.querySelectorAll("[data-role]").forEach((input) => { state.roles[input.dataset.role] = input.value; });
    state.roles.notes = byId("role-notes").value;
    save();
  };
  if (byId("save-url")) byId("save-url").onclick = () => { state.publicUrl = byId("public-url").value.trim(); save(); render(); };
  if (byId("open-welcome")) byId("open-welcome").onclick = () => setView("welcome");
  if (byId("export-guests")) byId("export-guests").onclick = exportGuests;
  document.querySelectorAll("[data-guest]").forEach((btn) => btn.onclick = () => {
    const guest = state.guests.find((g) => g.id === btn.dataset.guest);
    guest.contacted = !guest.contacted;
    save(); render();
  });
  if (byId("save-guest")) byId("save-guest").onclick = () => {
    const name = byId("guest-name").value.trim();
    if (!name) return;
    state.guests.unshift({ id: uid(), name, phone: byId("guest-phone").value.trim(), visit: byId("guest-visit").value, note: byId("guest-note").value.trim(), at: Date.now(), contacted: false });
    save();
    byId("guest-thanks").classList.remove("hidden");
  };
  if (byId("save-setup")) byId("save-setup").onclick = () => {
    state.churchName = byId("church-name").value.trim();
    state.pastor = byId("pastor-name").value.trim();
    state.theme = byId("theme").value;
    state.size = byId("size").value;
    if (byId("usage-consent")) state.usageConsent = byId("usage-consent").checked;
    save(); render();
  };
  document.querySelectorAll("[data-theme]").forEach((btn) => btn.onclick = () => {
    byId("theme").value = btn.dataset.theme;
    document.querySelectorAll("[data-theme]").forEach((other) => other.classList.toggle("on", other === btn));
  });
  if (byId("export-all")) byId("export-all").onclick = exportAllBackup;
  if (byId("import-all")) byId("import-all").onchange = restoreBackupFile;
  if (byId("undo-restore")) byId("undo-restore").onclick = restoreUndo;
}


function setBibleStatus(msg) {
  const el = document.getElementById("bible-status");
  if (el) el.textContent = msg || "";
}

function bibleTranslationOptions() {
  if (typeof WwmBible === "undefined") return `<option value="web">${tl("WEB — World English Bible")}</option>`;
  const cur = WwmBible.getTranslation();
  // In Spanish, Reina-Valera 1909 is offered first (it is only the default until the user picks another).
  const list = WwmBible.translations.slice();
  if (wwmLang() === "es") list.sort((x, y) => (y.id === "rv1909") - (x.id === "rv1909"));
  return list
    .map((t) => `<option value="${escapeAttr(t.id)}"${t.id === cur ? " selected" : ""}>${escapeText(t.label + " — " + t.name)}</option>`)
    .join("");
}

function hymnSearchText(h) {
  const words = (h.verses || []).map((v) => (typeof v === "string" ? v : (v && v.body) || "")).join(" ");
  return (h.title + " " + (h.author || "") + " " + words).toLowerCase();
}

function filterHymnPicker(query) {
  const sel = document.getElementById("hymn-pick");
  if (!sel) return;
  const q = String(query || "").trim().toLowerCase();
  const matches = q ? HYMNS.filter((h) => hymnSearchText(h).includes(q)) : HYMNS;
  const prev = sel.value;
  sel.innerHTML = matches.length
    ? matches.map((h) => `<option value="${escapeAttr(h.title)}">${escapeText(h.title)}</option>`).join("")
    : `<option value="">${tl("No hymns match")}</option>`;
  if (matches.some((h) => h.title === prev)) sel.value = prev;
  const count = document.getElementById("hymn-count");
  if (count) count.textContent = q ? "(" + tl("{n} of {total}", { n: matches.length, total: HYMNS.length }) + ")" : "(" + tl("{n} built in", { n: HYMNS.length }) + ")";
  showHymnSource();
}

function showHymnSource() {
  const sel = document.getElementById("hymn-pick");
  const el = document.getElementById("hymn-source");
  if (!sel || !el) return;
  el.textContent = hymnSourceLine(HYMNS.find((h) => h.title === sel.value));
}

function saveBibleOffline() {
  if (typeof WwmBible === "undefined") return;
  const t = WwmBible.translationInfo();
  const btn = document.getElementById("bible-save-offline");
  if (btn) btn.disabled = true;
  WwmBible.saveForOffline(t.id, (done, total) => setBibleStatus(tl("Saving {label} for offline… {n} of {total} books", { label: t.label, n: done, total: total })))
    .then((n) => setBibleStatus(tl("{label} saved for offline use ({n} books).", { label: t.label, n: n })))
    .catch((err) => setBibleStatus(err && err.message ? err.message : tl("Could not save for offline.")))
    .then(() => { if (btn) btn.disabled = false; });
}

function fillBibleBookSelect() {
  const sel = document.getElementById("bible-book");
  if (!sel || typeof WwmBible === "undefined") return;
  WwmBible.loadIndex().then((idx) => {
    const prev = sel.value;
    const ot = (idx.books || []).filter((b) => b.testament === "OT");
    const nt = (idx.books || []).filter((b) => b.testament === "NT");
    const optGroup = (label, books) =>
      `<optgroup label="${escapeAttr(label)}">` +
      books.map((b) => `<option value="${escapeAttr(b.id)}">${escapeText(b.name)}</option>`).join("") +
      `</optgroup>`;
    sel.innerHTML = optGroup(tl("Old Testament"), ot) + optGroup(tl("New Testament"), nt);
    if (prev && [...sel.options].some((o) => o.value === prev)) sel.value = prev;
    else sel.value = "john";
    onBibleBookChange();
  }).catch((err) => {
    sel.innerHTML = `<option value="">${tl("Bible unavailable")}</option>`;
    setBibleStatus(err && err.message ? err.message : tl("Could not load Bible index."));
  });
}

function onBibleBookChange() {
  const sel = document.getElementById("bible-book");
  const chInput = document.getElementById("bible-chapter");
  if (!sel || !chInput || !sel.value || typeof WwmBible === "undefined") return;
  setBibleStatus(tl("Loading {name}…", { name: sel.options[sel.selectedIndex].text }));
  WwmBible.loadBook(sel.value).then((pack) => {
    chInput.max = pack.meta.chapters;
    if (Number(chInput.value) > pack.meta.chapters) chInput.value = 1;
    setBibleStatus(tl("{name} · {n} chapters ({label}, offline)", { name: pack.meta.name, n: pack.meta.chapters, label: WwmBible.translationInfo(pack.translation).label }));
    onBibleChapterChange();
  }).catch((err) => setBibleStatus(err && err.message ? err.message : tl("Could not load that book.")));
}

function onBibleChapterChange() {
  const sel = document.getElementById("bible-book");
  const chInput = document.getElementById("bible-chapter");
  const fromInput = document.getElementById("bible-from");
  const toInput = document.getElementById("bible-to");
  if (!sel || !sel.value || typeof WwmBible === "undefined") return;
  WwmBible.loadBook(sel.value).then((pack) => {
    const ch = Math.max(1, Number(chInput && chInput.value) || 1);
    const n = WwmBible.verseCount(pack.chapters, ch);
    if (fromInput) {
      fromInput.max = n;
      if (Number(fromInput.value) > n) fromInput.value = 1;
    }
    if (toInput) {
      toInput.max = n;
      if (!toInput.value || Number(toInput.value) > n) toInput.value = n;
      if (Number(toInput.value) < Number(fromInput && fromInput.value || 1)) toInput.value = fromInput.value;
    }
  }).catch(() => {});
}

function addBiblePassage() {
  if (typeof WwmBible === "undefined") {
    fileNote = tl("Bible module did not load.");
    render();
    return;
  }
  const bookId = (document.getElementById("bible-book") || {}).value;
  const chapter = Number((document.getElementById("bible-chapter") || {}).value || 1);
  let fromV = Number((document.getElementById("bible-from") || {}).value || 1);
  let toV = Number((document.getElementById("bible-to") || {}).value || fromV);
  if (!bookId) return;
  if (toV < fromV) { const t = fromV; fromV = toV; toV = t; }
  setBibleStatus(tl("Adding…"));
  WwmBible.loadBook(bookId).then((pack) => {
    const maxV = WwmBible.verseCount(pack.chapters, chapter);
    fromV = Math.max(1, Math.min(fromV, maxV));
    toV = Math.max(fromV, Math.min(toV, maxV));
    const tr = WwmBible.translationInfo(pack.translation);
    const title = WwmBible.formatRef(pack.meta.name, chapter, fromV, toV) + " (" + tr.label + ")";
    const body = WwmBible.passageBody(pack.chapters, chapter, fromV, toV, 2);
    active().items.push({ id: uid(), type: "scripture", title, body, translation: tr.label });
    save();
    fileNote = tl("Added {title} from the offline {name}.", { title: title, name: tr.name });
    setView("plan");
  }).catch((err) => {
    fileNote = err && err.message ? err.message : tl("Could not add that passage.");
    render();
  });
}

function scriptureParts(text) {
  const blocks = String(text || "").split(/\n\s*\n/).map((part) => part.trim()).filter(Boolean);
  const source = blocks.length ? blocks : [String(text || "").trim()];
  const parts = [];
  source.forEach((block) => {
    if (block.length <= 420) { parts.push(block); return; }
    const sentences = block.split(/(?<=[.!?;])\s+/);
    let chunk = "";
    sentences.forEach((sentence) => {
      if ((chunk + " " + sentence).trim().length > 420 && chunk) {
        parts.push(chunk.trim());
        chunk = sentence;
      } else {
        chunk = (chunk + " " + sentence).trim();
      }
    });
    if (chunk) parts.push(chunk.trim());
  });
  return parts.filter(Boolean);
}

function addYoutube(url) {
  const videoId = youtubeId(url);
  if (!videoId) return;
  active().items.push({ id: uid(), type: "youtube", title: "YouTube", url, videoId });
  save(); setView("plan");
}

function move(index, dir) {
  const items = active().items;
  const next = index + dir;
  if (next < 0 || next >= items.length) return;
  [items[index], items[next]] = [items[next], items[index]];
  save(); render();
}

function startPresent(returnView) {
  slideIndex = 0;
  black = false;
  titleCard = false;
  showNotes = false;
  countingUsage = true;
  logged = new Set();
  openProjectorWindow();
  try { localStorage.setItem(EDITED_AT, String(Date.now())); } catch (err) {}
  if (typeof wwmCountEvent === "function") wwmCountEvent("present-started", "Present started");
  setView(returnView === "volunteer" ? "volunteer" : "booth");
  const today = new Date().toISOString().slice(0, 10);
  if (state.usageConsent === undefined) {
    // Never stack the usage-note question on top of the tour or setup guide:
    // wait until they are closed, then ask once.
    whenOverlaysClear(() => askDialog({
      title: tl("Help us know Worship With Me is working"),
      body: [tl("May we get a short note when your church presents? It sends only your church name, the service name, the date, and the app version to churchofx4u@gmail.com, at most once a day. No songs, lyrics, or visitor cards."), tl("You can change this anytime on the Church screen.")],
      yes: tl("Yes, send the note"),
      no: tl("No thanks")
    }, (answer) => {
      state.usageConsent = answer;
      save();
      sendUsageNote(today);
    }));
    return;
  }
  sendUsageNote(today);
}

function sendUsageNote(today) {
  if (state.usageConsent === true && localStorage.getItem("churchx.notified") !== today) {
    localStorage.setItem("churchx.notified", today);
    notifyUse("Sunday presented", churchName() + " presented " + active().name + " on " + today);
  }
}

function step(dir) {
  const slides = slidesFor(active());
  slideIndex = Math.max(0, Math.min(slides.length - 1, slideIndex + dir));
  black = false;
  titleCard = false;
  quickVerse = null;
  editingSlide = false;
  noteShown();
  publishLive();
  if (document.querySelector("#stage").classList.contains("on")) paintSlide();
  if (view === "booth" || view === "volunteer") render();
  publishRemoteStatus();
}

function jumpToSlide(targetIndex) {
  const slides = slidesFor(active());
  if (!slides.length) return;
  slideIndex = Math.max(0, Math.min(slides.length - 1, Math.floor(Number(targetIndex) || 0)));
  black = false;
  titleCard = false;
  quickVerse = null;
  editingSlide = false;
  noteShown();
  publishLive();
  if (document.querySelector("#stage") && document.querySelector("#stage").classList.contains("on")) paintSlide();
  if (view === "booth" || view === "volunteer") render();
  publishRemoteStatus();
}

function saveInlineSlideEdit() {
  const slides = slidesFor(active());
  const index = Math.max(0, Math.min(slideIndex, Math.max(0, slides.length - 1)));
  const slide = slides[index];
  if (!slide) { editingSlide = false; render(); return; }
  const titleEl = document.getElementById("inline-edit-title");
  const bodyEl = document.getElementById("inline-edit-body");
  const newTitle = titleEl ? titleEl.value.trim() : (slide.title || "");
  const newBody = bodyEl ? bodyEl.value : (slide.body || "");

  if (slide.editKind === "service-title") {
    if (newTitle) state.churchName = newTitle;
    active().name = newBody.trim() || active().name;
  } else if (slide.item) {
    if (newTitle) slide.item.title = newTitle;
    if (slide.editKind === "item-title") {
      slide.item.author = newBody;
    } else if (slide.editKind === "hymn-verse" && Array.isArray(slide.item.verses) && slide.verseIndex != null) {
      const existing = slide.item.verses[slide.verseIndex];
      if (typeof existing === "string") slide.item.verses[slide.verseIndex] = newBody;
      else if (existing && typeof existing === "object") existing.body = newBody;
    } else if (slide.editKind === "scripture-part" && slide.partIndex != null) {
      const parts = scriptureParts(slide.item.body);
      if (slide.partIndex >= 0 && slide.partIndex < parts.length) {
        parts[slide.partIndex] = newBody;
        slide.item.body = parts.join("\n\n");
      } else {
        slide.item.body = newBody;
      }
    } else if (slide.editKind === "credit") {
      slide.item.copyright = newBody;
    } else {
      slide.item.body = newBody;
    }
  }
  save();
  editingSlide = false;
  quickVerse = null;
  publishLive();
  if (document.querySelector("#stage") && document.querySelector("#stage").classList.contains("on")) paintSlide();
  render();
  publishRemoteStatus();
}

function showNurseryAlert(code) {
  const clean = String(code || "").trim().slice(0, 32);
  if (!clean) return;
  nurseryAlert = clean;
  publishLive();
  render();
}

function dismissNurseryAlert() {
  nurseryAlert = "";
  publishLive();
  render();
}

function paintNurseryBanner() {
  const el = document.getElementById("nursery-banner");
  if (!el) return;
  const text = isHouse && nurseryAlert ? formatNurseryAlert(nurseryAlert) : "";
  if (text) {
    el.textContent = text;
    el.classList.remove("hidden");
  } else {
    el.textContent = "";
    el.classList.add("hidden");
  }
}

const KJV_BOOK_ALIASES = {
  gen: "gen", genesis: "gen", ge: "gen", gn: "gen",
  ex: "exod", exo: "exod", exod: "exod", exodus: "exod",
  lev: "lev", lv: "lev", leviticus: "lev",
  num: "num", nm: "num", nu: "num", numbers: "num",
  deut: "deut", dt: "deut", deu: "deut", deuteronomy: "deut",
  josh: "josh", jos: "josh", joshua: "josh",
  judg: "judg", jdg: "judg", judges: "judg",
  ruth: "ruth", ru: "ruth",
  "1sam": "1sam", "1sa": "1sam", "1sm": "1sam", "1samuel": "1sam",
  "2sam": "2sam", "2sa": "2sam", "2sm": "2sam", "2samuel": "2sam",
  "1kgs": "1kgs", "1ki": "1kgs", "1kg": "1kgs", "1kings": "1kgs",
  "2kgs": "2kgs", "2ki": "2kgs", "2kg": "2kgs", "2kings": "2kgs",
  "1chr": "1chr", "1ch": "1chr", "1chronicles": "1chr",
  "2chr": "2chr", "2ch": "2chr", "2chronicles": "2chr",
  ezra: "ezra", ezr: "ezra",
  neh: "neh", ne: "neh", nehemiah: "neh",
  esth: "esth", est: "esth", esther: "esth",
  job: "job", jb: "job",
  ps: "ps", psa: "ps", psm: "ps", psalm: "ps", psalms: "ps",
  prov: "prov", pr: "prov", pro: "prov", proverbs: "prov",
  eccl: "eccl", ecc: "eccl", ecclesiastes: "eccl",
  song: "song", sos: "song", songofsolomon: "song", songofsongs: "song",
  isa: "isa", is: "isa", isaiah: "isa",
  jer: "jer", je: "jer", jeremiah: "jer",
  lam: "lam", la: "lam", lamentations: "lam",
  ezek: "ezek", eze: "ezek", ezk: "ezek", ezekiel: "ezek",
  dan: "dan", da: "dan", dn: "dan", daniel: "dan",
  hos: "hos", ho: "hos", hosea: "hos",
  joel: "joel", jl: "joel",
  amos: "amos", am: "amos",
  obad: "obad", ob: "obad", obadiah: "obad",
  jonah: "jonah", jon: "jonah",
  mic: "mic", mi: "mic", micah: "mic",
  nah: "nah", na: "nah", nahum: "nah",
  hab: "hab", habakkuk: "hab",
  zeph: "zeph", zep: "zeph", zephaniah: "zeph",
  hag: "hag", hg: "hag", haggai: "hag",
  zech: "zech", zec: "zech", zechariah: "zech",
  mal: "mal", malachi: "mal",
  matt: "matt", mt: "matt", mat: "matt", matthew: "matt",
  mark: "mark", mk: "mark", mr: "mark", mrk: "mark",
  luke: "luke", lk: "luke", lu: "luke", luk: "luke",
  john: "john", jn: "john", jhn: "john", joh: "john",
  acts: "acts", ac: "acts", act: "acts",
  rom: "rom", ro: "rom", rm: "rom", romans: "rom",
  "1cor": "1cor", "1co": "1cor", "1corinthians": "1cor",
  "2cor": "2cor", "2co": "2cor", "2corinthians": "2cor",
  gal: "gal", ga: "gal", galatians: "gal",
  eph: "eph", ep: "eph", ephesians: "eph",
  phil: "phil", php: "phil", pp: "phil", philippians: "phil",
  col: "col", colossians: "col",
  "1thess": "1thess", "1th": "1thess", "1thes": "1thess", "1thessalonians": "1thess",
  "2thess": "2thess", "2th": "2thess", "2thes": "2thess", "2thessalonians": "2thess",
  "1tim": "1tim", "1ti": "1tim", "1tm": "1tim", "1timothy": "1tim",
  "2tim": "2tim", "2ti": "2tim", "2tm": "2tim", "2timothy": "2tim",
  titus: "titus", tit: "titus", ti: "titus",
  phlm: "phlm", phm: "phlm", philemon: "phlm",
  heb: "heb", hebrews: "heb",
  jas: "jas", jam: "jas", jm: "jas", james: "jas",
  "1pet": "1pet", "1pe": "1pet", "1pt": "1pet", "1peter": "1pet",
  "2pet": "2pet", "2pe": "2pet", "2pt": "2pet", "2peter": "2pet",
  "1john": "1john", "1jn": "1john", "1jo": "1john", "1jhn": "1john",
  "2john": "2john", "2jn": "2john", "2jo": "2john", "2jhn": "2john",
  "3john": "3john", "3jn": "3john", "3jo": "3john", "3jhn": "3john",
  jude: "jude", jud: "jude",
  rev: "rev", re: "rev", rv: "rev", revelation: "rev", revelations: "rev"
};

function parseKjvReference(query, books) {
  const clean = String(query || "").trim();
  const m = clean.match(/^([1-3]?\s*[a-zA-Z. ]+?)\s+(\d+)(?:\s*[:v.]\s*(\d+)(?:\s*[-–—]\s*(\d+))?)?$/);
  if (!m) return null;
  const rawBook = m[1].toLowerCase().replace(/[.\s]+/g, "");
  let bookId = KJV_BOOK_ALIASES[rawBook];
  if (!bookId && books && books.length) {
    const found = books.find((b) => {
      const norm = b.name.toLowerCase().replace(/[.\s]+/g, "");
      return norm === rawBook || norm.startsWith(rawBook) || b.id === rawBook;
    });
    if (found) bookId = found.id;
  }
  if (!bookId) return null;
  const chapter = Number(m[2]);
  const fromVerse = m[3] ? Number(m[3]) : 1;
  const toVerse = m[4] ? Number(m[4]) : (m[3] ? fromVerse : Math.min(fromVerse + 2, 176));
  if (!chapter || chapter < 1 || !fromVerse || fromVerse < 1) return null;
  return { bookId, chapter, fromVerse, toVerse: Math.max(fromVerse, toVerse) };
}

function projectQuickVerse(hit) {
  if (!hit) return;
  quickVerse = {
    ref: hit.ref,
    title: hit.title,
    body: hit.body,
    kicker: "KJV"
  };
  black = false;
  titleCard = false;
  editingSlide = false;
  publishLive();
  if (document.querySelector("#stage") && document.querySelector("#stage").classList.contains("on")) paintSlide();
  render();
  publishRemoteStatus();
}

function returnToSundaySlide() {
  quickVerse = null;
  publishLive();
  if (document.querySelector("#stage") && document.querySelector("#stage").classList.contains("on")) paintSlide();
  render();
  publishRemoteStatus();
}

async function searchKjvQuick(rawQuery, autoProjectExact) {
  const q = String(rawQuery || "").trim();
  quickKjvQuery = q;
  if (!q) {
    quickKjvResults = [];
    quickKjvStatus = tl("Type a KJV reference (like John 3:16) or a keyword (3+ letters).");
    render();
    return;
  }
  const seq = ++quickKjvSearchSeq;
  quickKjvStatus = tl("Searching KJV…");
  render();
  try {
    const idx = await WwmBible.loadIndex("kjv");
    if (seq !== quickKjvSearchSeq) return;
    const books = idx.books || [];
    const parsed = parseKjvReference(q, books);
    if (parsed) {
      const book = await WwmBible.loadBook(parsed.bookId, "kjv");
      if (seq !== quickKjvSearchSeq) return;
      const maxV = WwmBible.verseCount(book.chapters, parsed.chapter);
      if (!maxV || parsed.fromVerse > maxV) {
        quickKjvResults = [];
        quickKjvStatus = tl("No matching KJV verse found.");
        render();
        return;
      }
      const toV = Math.min(parsed.toVerse, maxV);
      const ref = WwmBible.formatRef(book.meta.name, parsed.chapter, parsed.fromVerse, toV);
      const body = WwmBible.passageBody(book.chapters, parsed.chapter, parsed.fromVerse, toV, 0);
      const hit = { ref, title: ref + " (KJV)", body };
      quickKjvResults = [hit];
      quickKjvStatus = "";
      if (autoProjectExact) {
        projectQuickVerse(hit);
      } else {
        render();
      }
      return;
    }

    if (q.length < 3) {
      quickKjvResults = [];
      quickKjvStatus = tl("Type a KJV reference (like John 3:16) or a keyword (3+ letters).");
      render();
      return;
    }
    const needle = q.toLowerCase();
    const hits = [];
    const BATCH = 12;
    for (let i = 0; i < books.length && hits.length < 8; i += BATCH) {
      const slice = books.slice(i, i + BATCH);
      const loaded = await Promise.all(slice.map((b) => WwmBible.loadBook(b.id, "kjv").catch(() => null)));
      if (seq !== quickKjvSearchSeq) return;
      for (const book of loaded) {
        if (!book || hits.length >= 8) continue;
        const chNums = Object.keys(book.chapters);
        for (const ch of chNums) {
          const verses = book.chapters[ch];
          for (const v of Object.keys(verses)) {
            const text = String(verses[v] || "");
            if (text.toLowerCase().includes(needle)) {
              const ref = WwmBible.formatRef(book.meta.name, ch, v, v);
              hits.push({ ref, title: ref + " (KJV)", body: v + "  " + text });
              if (hits.length >= 8) break;
            }
          }
          if (hits.length >= 8) break;
        }
      }
    }
    quickKjvResults = hits;
    quickKjvStatus = hits.length ? "" : tl("No matching KJV verse found.");
    if (autoProjectExact && hits.length === 1) {
      projectQuickVerse(hits[0]);
    } else {
      render();
    }
  } catch (err) {
    if (seq !== quickKjvSearchSeq) return;
    quickKjvResults = [];
    quickKjvStatus = tl("No matching KJV verse found.");
    render();
  }
}

function noteShown() {
  const slides = slidesFor(active());
  const slide = slides[slideIndex];
  if (!countingUsage || isHouse || isStage || isRemote || isLower) return;
  if (slide && slide.item && slide.item.type === "hymn" && !logged.has(slide.item.id)) {
    logged.add(slide.item.id);
    ensureUsagePeriod();
    state.usage.push({ title: slide.item.title, author: slide.item.author || "", ccli: slide.item.ccli || "", pd: !!slide.item.pd, at: Date.now() });
    save();
  }
}


function ensurePreservice(service) {
  if (!service.preservice) {
    service.preservice = {
      label: "Service starts in",
      countdownKind: "minutes",
      minutes: 10,
      startTime: "10:30",
      loopSeconds: 8,
      selectedIds: [],
      extraSlides: [],
      withCountdown: true,
      withLoop: true,
      onZero: "first"
    };
  }
  const ps = service.preservice;
  if (!Array.isArray(ps.selectedIds)) ps.selectedIds = [];
  if (!Array.isArray(ps.extraSlides)) ps.extraSlides = [];
  if (!ps.label) ps.label = "Service starts in"; // stored in English; shown through preLabel()
  if (!ps.countdownKind) ps.countdownKind = "minutes";
  if (!ps.onZero) ps.onZero = "first";
  return ps;
}

function countdownEndFromClock(hhmm) {
  const m = String(hhmm || "").trim().match(/^(\d{1,2}):(\d{2})$/);
  if (!m) return null;
  const now = new Date();
  const end = new Date(now.getFullYear(), now.getMonth(), now.getDate(), Number(m[1]), Number(m[2]), 0, 0);
  if (end.getTime() <= now.getTime()) end.setDate(end.getDate() + 1);
  return end.getTime();
}

function resolveLoopSlides(service) {
  const ps = ensurePreservice(service);
  const selected = new Set(ps.selectedIds || []);
  const fromItems = (service.items || [])
    .filter((it) => selected.has(it.id) && (it.type === "word" || it.type === "scripture" || it.type === "hymn"))
    .map((it) => ({ title: it.title || "", body: it.body || (Array.isArray(it.verses) ? (typeof it.verses[0] === "string" ? it.verses[0] : (it.verses[0] && it.verses[0].body) || "") : "") }));
  const extras = (ps.extraSlides || []).map((s) => ({ title: s.title || tl("Announcement"), body: s.body || "" }));
  return fromItems.concat(extras).filter((s) => (s.title || s.body));
}

function savePreserviceForm() {
  const service = active();
  const ps = ensurePreservice(service);
  const byId = (id) => document.getElementById(id);
  if (byId("pre-label")) ps.label = byId("pre-label").value.trim();
    if (!ps.label || ps.label === tl("Service starts in")) ps.label = "Service starts in";
  if (byId("pre-kind")) ps.countdownKind = byId("pre-kind").value === "clock" ? "clock" : "minutes";
  if (byId("pre-minutes")) ps.minutes = Math.max(1, Number(byId("pre-minutes").value) || 10);
  if (byId("pre-start-time")) ps.startTime = byId("pre-start-time").value || "10:30";
  if (byId("pre-loop-seconds")) ps.loopSeconds = Math.max(3, Number(byId("pre-loop-seconds").value) || 8);
  if (byId("pre-on-zero")) ps.onZero = byId("pre-on-zero").value === "welcome" ? "welcome" : "first";
  ps.withCountdown = !!(byId("pre-with-countdown") && byId("pre-with-countdown").checked);
  ps.withLoop = !!(byId("pre-with-loop") && byId("pre-with-loop").checked);
  ps.selectedIds = Array.from(document.querySelectorAll("[data-pre-item]:checked")).map((el) => el.value);
  const et = byId("pre-extra-title");
  const eb = byId("pre-extra-body");
  // extras managed by add button; keep existing
  save();
  return ps;
}

function addPreserviceExtraSlide() {
  const service = active();
  const ps = ensurePreservice(service);
  const title = (document.getElementById("pre-extra-title") || {}).value || "";
  const body = (document.getElementById("pre-extra-body") || {}).value || "";
  if (!title.trim() && !body.trim()) return;
  ps.extraSlides.push({ id: uid(), title: title.trim() || tl("Announcement"), body: body.trim() });
  const et = document.getElementById("pre-extra-title");
  const eb = document.getElementById("pre-extra-body");
  if (et) et.value = "";
  if (eb) eb.value = "";
  save();
  render();
}

function removePreserviceExtra(id) {
  const ps = ensurePreservice(active());
  ps.extraSlides = (ps.extraSlides || []).filter((s) => s.id !== id);
  save();
  render();
}

function startPreservice() {
  const service = active();
  const ps = savePreserviceForm();
  if (!ps.withCountdown && !ps.withLoop) {
    fileNote = tl("Turn on the countdown, the announcement loop, or both.");
    render();
    return;
  }
  const slides = ps.withLoop ? resolveLoopSlides(service) : [];
  if (ps.withLoop && !slides.length) {
    fileNote = tl("Pick at least one announcement slide for the loop, or add one below.");
    render();
    return;
  }
  let endAt = null;
  if (ps.withCountdown) {
    endAt = ps.countdownKind === "clock"
      ? countdownEndFromClock(ps.startTime)
      : Date.now() + Math.round((ps.minutes || 10) * 60 * 1000);
    if (!endAt) {
      fileNote = tl("Enter a valid start time like 10:30.");
      render();
      return;
    }
  }
  preActive = true;
  preRuntime = {
    label: ps.label || "Service starts in",
    withCountdown: !!ps.withCountdown,
    withLoop: !!ps.withLoop,
    countdownEnd: endAt,
    loopSeconds: ps.loopSeconds || 8,
    loopIndex: 0,
    loopLastAdvance: Date.now(),
    slides: slides,
    onZero: ps.onZero === "welcome" ? "welcome" : "first",
    serviceId: service.id
  };
  black = false;
  titleCard = false;
  publishLive();
  startPreTick();
  if (!houseWindow || houseWindow.closed) {
    openProjectorWindow();
  }
  fileNote = tl("Pre-service running on the projector.");
  if (view !== "booth" && view !== "volunteer") setView("booth");
  else render();
}

function stopPreserviceAndStart(forceOnZero) {
  const onZero = forceOnZero || (preRuntime && preRuntime.onZero) || "first";
  preActive = false;
  preRuntime = null;
  stopPreTick();
  black = false;
  titleCard = onZero === "welcome";
  slideIndex = 0;
  publishLive();
  if (isHouse || (stageRoot() && stageRoot().classList.contains("on"))) paintSlide();
  if (isStage) paintStageDisplay();
  fileNote = onZero === "welcome" ? tl("Pre-service ended — showing Welcome.") : tl("Pre-service ended — first service slide.");
  if (!isHouse && !isStage) render();
}

function stopPreTick() {
  if (preTickTimer) { clearInterval(preTickTimer); preTickTimer = null; }
}

function startPreTick() {
  stopPreTick();
  preTickTimer = setInterval(tickPreservice, 250);
}

function tickPreservice() {
  if (!preActive || !preRuntime) return;
  let changed = false;
  if (preRuntime.withLoop && preRuntime.slides && preRuntime.slides.length) {
    const now = Date.now();
    if (now - (preRuntime.loopLastAdvance || 0) >= (preRuntime.loopSeconds || 8) * 1000) {
      preRuntime.loopIndex = ((preRuntime.loopIndex || 0) + 1) % preRuntime.slides.length;
      preRuntime.loopLastAdvance = now;
      changed = true;
    }
  }
  if (preRuntime.withCountdown && preRuntime.countdownEnd && Date.now() >= preRuntime.countdownEnd) {
    // Only the operator window finishes; house/stage just display until sync
    if (!isHouse && !isStage) stopPreserviceAndStart(preRuntime.onZero);
    else {
      paintSlide();
      if (isStage) paintStageDisplay();
    }
    return;
  }
  if (changed && !isHouse && !isStage) publishLive();
  if (isHouse || (stageRoot() && stageRoot().classList.contains("on"))) paintSlide();
  if (isStage) paintStageDisplay();
}

function paintPreserviceScreen(screen) {
  if (!screen || !preRuntime) return;
  const slides = preRuntime.slides || [];
  const slide = slides.length ? slides[(preRuntime.loopIndex || 0) % slides.length] : null;
  const left = preRuntime.withCountdown && preRuntime.countdownEnd
    ? Math.max(0, preRuntime.countdownEnd - Date.now())
    : null;
  const cd = left === null ? "" : formatCountdown(left);
  let html = "";
  if (preRuntime.withLoop && slide) {
    html += `<div class="kicker">${escapeText(slide.title || tl("Announcement"))}</div>`;
    html += `<h2 class="pre-announce-body">${escapeText(slide.body || "")}</h2>`;
  } else if (preRuntime.withCountdown) {
    html += `<div class="kicker">${escapeText(preLabel(preRuntime.label))}</div>`;
    html += `<h2 class="pre-countdown-big">${escapeText(cd)}</h2>`;
  }
  if (preRuntime.withCountdown && preRuntime.withLoop) {
    html += `<div class="pre-countdown-corner"><span>${escapeText(preRuntime.label ? preLabel(preRuntime.label) : "")}</span><strong>${escapeText(cd)}</strong></div>`;
  }
  screen.innerHTML = html || `<div class="kicker">${tl("Pre-service")}</div><h2>…</h2>`;
}

function preserviceControlsHtml() {
  const service = active();
  const ps = ensurePreservice(service);
  const wordItems = (service.items || []).filter((it) => it.type === "word" || /announce/i.test(it.title || ""));
  const picks = wordItems.map((it) => {
    const checked = ps.selectedIds.includes(it.id) || (/announce/i.test(it.title || "") && !ps.selectedIds.length);
    return `<label class="pre-pick"><input type="checkbox" data-pre-item value="${escapeAttr(it.id)}" ${checked ? "checked" : ""}> ${escapeText(it.title || tl("Untitled"))}</label>`;
  }).join("") || `<p class="lede">${tl("No word slides yet. Add announcements on Sunday, or use the extra slide fields below.")}</p>`;
  const extras = (ps.extraSlides || []).map((s) => `
    <div class="row template-row">
      <span>${escapeText(s.title)}</span>
      <button type="button" class="ghost" data-pre-extra-del="${escapeAttr(s.id)}">${tl("Remove")}</button>
    </div>`).join("");
  const running = preActive ? `<p class="lede"><strong>${tl("Running now.")}</strong> ${tl("Projector shows the loop/countdown.")}</p>
    <button class="solid" id="pre-stop">${tl("Stop loop / start service")}</button>` : "";
  return `
    <section class="card pre-service-card" style="margin-top:14px">
      <h3>${tl("Pre-service")}</h3>
      <p class="lede">${tl("Countdown and/or looping announcements on the projector before you start. Saved with this Sunday and included in backups.")}</p>
      ${running}
      <label>${tl("Countdown label")}</label>
      <input id="pre-label" value="${escapeAttr(preLabel(ps.label))}">
      <label>${tl("Countdown")}</label>
      <select id="pre-kind">
        <option value="minutes" ${ps.countdownKind !== "clock" ? "selected" : ""}>${tl("For N minutes")}</option>
        <option value="clock" ${ps.countdownKind === "clock" ? "selected" : ""}>${tl("Until a clock time")}</option>
      </select>
      <div class="row" style="margin-top:8px">
        <label style="margin:0">${tl("Minutes")} <input id="pre-minutes" type="number" min="1" max="180" value="${escapeAttr(ps.minutes || 10)}" style="width:80px"></label>
        <label style="margin:0">${tl("Start time")} <input id="pre-start-time" type="time" value="${escapeAttr(ps.startTime || "10:30")}"></label>
      </div>
      <label style="display:flex;gap:8px;align-items:center;margin-top:12px"><input type="checkbox" id="pre-with-countdown" style="width:auto" ${ps.withCountdown !== false ? "checked" : ""}> ${tl("Show countdown")}</label>
      <label style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="pre-with-loop" style="width:auto" ${ps.withLoop !== false ? "checked" : ""}> ${tl("Loop announcements")}</label>
      <label>${tl("Seconds per announcement")}</label>
      <input id="pre-loop-seconds" type="number" min="3" max="120" value="${escapeAttr(ps.loopSeconds || 8)}" style="max-width:100px">
      <label>${tl("When countdown hits zero")}</label>
      <select id="pre-on-zero">
        <option value="first" ${ps.onZero !== "welcome" ? "selected" : ""}>${tl("Show first service slide")}</option>
        <option value="welcome" ${ps.onZero === "welcome" ? "selected" : ""}>${tl("Show Welcome (title card)")}</option>
      </select>
      <h3 style="margin-top:16px">${tl("Announcement loop")}</h3>
      <p class="lede">${tl("Pick word slides from this Sunday:")}</p>
      <div class="pre-picks">${picks}</div>
      <label>${tl("Extra loop slide (optional)")}</label>
      <input id="pre-extra-title" placeholder="${escapeAttr(tl("Title"))}">
      <textarea id="pre-extra-body" placeholder="${escapeAttr(tl("Announcement text"))}"></textarea>
      <button type="button" class="ghost" id="pre-extra-add" style="margin-top:8px">${tl("Add to loop list")}</button>
      ${extras ? `<div style="margin-top:10px">${extras}</div>` : ""}
      <div class="row" style="margin-top:14px">
        <button type="button" class="ghost" id="pre-save">${tl("Save settings")}</button>
        <button type="button" class="solid" id="pre-start">${preActive ? tl("Restart pre-service") : tl("Start pre-service")}</button>
      </div>
    </section>`;
}

function publishLive() {
  localStorage.setItem(LIVE, JSON.stringify({
    slideIndex,
    black,
    titleCard,
    serviceId: state.activeId,
    stageMessage: stageMessage || "",
    countdownEnd: countdownEnd || null,
    stageTheme: stageTheme === "light" ? "light" : "dark",
    lowerBg: lowerBg === "green" ? "green" : "transparent",
    quickVerse: quickVerse || null,
    nurseryAlert: nurseryAlert || "",
    preservice: preActive && preRuntime ? {
      active: true,
      label: preRuntime.label,
      withCountdown: !!preRuntime.withCountdown,
      withLoop: !!preRuntime.withLoop,
      countdownEnd: preRuntime.countdownEnd || null,
      loopSeconds: preRuntime.loopSeconds || 8,
      loopIndex: preRuntime.loopIndex || 0,
      loopLastAdvance: preRuntime.loopLastAdvance || Date.now(),
      slides: preRuntime.slides || [],
      onZero: preRuntime.onZero || "first",
      serviceId: preRuntime.serviceId || state.activeId
    } : null
  }));
  if (liveChannel) liveChannel.postMessage({ type: "live" });
}

function applyLive() {
  state = load();
  setTitle();
  let live = null;
  try { live = JSON.parse(localStorage.getItem(LIVE) || "null"); } catch (err) { live = null; }
  if (live) {
    if (live.serviceId) state.activeId = live.serviceId;
    slideIndex = live.slideIndex || 0;
    black = !!live.black;
    titleCard = !!live.titleCard;
    if (typeof live.stageMessage === "string") stageMessage = live.stageMessage;
    countdownEnd = live.countdownEnd || null;
    if (live.stageTheme === "light" || live.stageTheme === "dark") stageTheme = live.stageTheme;
    if (live.lowerBg === "green" || live.lowerBg === "transparent") lowerBg = live.lowerBg;
    quickVerse = live.quickVerse || null;
    nurseryAlert = typeof live.nurseryAlert === "string" ? live.nurseryAlert : "";
    if (live.preservice && live.preservice.active) {
      preActive = true;
      preRuntime = live.preservice;
      startPreTick();
    } else if (isHouse || isStage) {
      preActive = false;
      preRuntime = null;
    }
  }
  showNotes = false;
  if (isRemote) return;
  if (isLower) paintLowerThirds();
  else if (isStage) paintStageDisplay();
  else paintSlide();
}

function formatClock(date) {
  try {
    return date.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  } catch (err) {
    return date.getHours() + ":" + String(date.getMinutes()).padStart(2, "0");
  }
}

function formatCountdown(msLeft) {
  if (msLeft <= 0) return "0:00";
  const total = Math.ceil(msLeft / 1000);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return m + ":" + String(s).padStart(2, "0");
}

function slidePlain(slide) {
  if (!slide) return { kicker: "", title: tl("End"), body: "" };
  return {
    kicker: slide.kicker || "",
    title: slide.title || "",
    body: slide.body || ""
  };
}

function paintStageDisplay() {
  const root = document.getElementById("stage-display");
  if (!root) return;
  root.hidden = false;
  root.classList.toggle("light", stageTheme === "light");
  const themeBtn = document.getElementById("sd-theme-toggle");
  if (themeBtn) themeBtn.textContent = stageTheme === "light" ? tl("Dark mode") : tl("Light mode");

  const set = (id, text) => { const el = document.getElementById(id); if (el) el.textContent = text || ""; };
  if (preActive && preRuntime) {
    const slides = preRuntime.slides || [];
    const slide = slides.length ? slides[(preRuntime.loopIndex || 0) % slides.length] : null;
    const left = preRuntime.withCountdown && preRuntime.countdownEnd ? Math.max(0, preRuntime.countdownEnd - Date.now()) : null;
    set("sd-cur-kicker", preRuntime.withLoop && slide ? (slide.title || tl("Announcement")) : (preRuntime.label ? preLabel(preRuntime.label) : tl("Pre-service")));
    set("sd-cur-title", preRuntime.withLoop && slide ? (slide.body || slide.title || "") : (left === null ? tl("Pre-service") : formatCountdown(left)));
    set("sd-cur-body", preRuntime.withCountdown && preRuntime.withLoop && left !== null
      ? (preLabel(preRuntime.label) + "  " + formatCountdown(left))
      : "");
    set("sd-next-kicker", tl("Pre-service"));
    set("sd-next-title", preRuntime.withLoop ? tl("Announcement loop") : tl("Countdown"));
    set("sd-next-body", tl("Stop from the laptop when ready."));
  } else {
  const slides = slidesFor(active());
  const index = Math.max(0, Math.min(slideIndex, Math.max(0, slides.length - 1)));
  const current = titleCard
    ? { kicker: tl("Title"), title: churchName(), body: active().name }
    : (black ? { kicker: "", title: "", body: "" } : (quickVerse ? slidePlain(quickVerse) : slidePlain(slides[index])));
  const next = black || titleCard ? null : slidePlain(slides[index + 1]);
  set("sd-cur-kicker", current.kicker);
  set("sd-cur-title", current.title);
  set("sd-cur-body", current.body);
  set("sd-next-kicker", next ? next.kicker : "");
  set("sd-next-title", next ? next.title : tl("End"));
  set("sd-next-body", next ? next.body : "");
  }

  const msg = document.getElementById("sd-message");
  if (msg) {
    const text = (stageMessage || "").trim();
    msg.hidden = !text;
    msg.textContent = text;
  }
  tickStageClock();
}

function tickStageClock() {
  const clock = document.getElementById("sd-clock");
  if (clock) clock.textContent = formatClock(new Date());
  const cd = document.getElementById("sd-countdown");
  if (!cd) return;
  if (!countdownEnd) {
    cd.hidden = true;
    cd.textContent = "";
    return;
  }
  const left = countdownEnd - Date.now();
  cd.hidden = false;
  cd.textContent = left <= 0 ? "0:00" : formatCountdown(left);
}

function startStageClock() {
  if (stageClockTimer) clearInterval(stageClockTimer);
  tickStageClock();
  stageClockTimer = setInterval(tickStageClock, 250);
}


function lowerThirdsUrl() {
  const base = location.href.split("?")[0].split("#")[0];
  const bg = lowerBg === "green" ? "&bg=green" : "";
  return base + "?screen=lower" + bg;
}

function openLowerThirds() {
  publishLive();
  lowerWindow = window.open(lowerThirdsUrl(), "wwm-lower");
}

function toggleLowerBg() {
  lowerBg = lowerBg === "green" ? "transparent" : "green";
  publishLive();
  if (isLower) paintLowerThirds();
}

function lowerThirdContent() {
  const speaker = (state.roles && (state.roles.preacher || state.roles.slides) || "").trim();
  if (black) return { hidden: true, kicker: "", title: "", body: "", speaker: "" };
  if (titleCard) {
    return {
      hidden: false,
      kicker: tl("Welcome"),
      title: churchName(),
      body: active().name || "",
      speaker: speaker
    };
  }
  if (quickVerse) {
    return {
      hidden: false,
      kicker: quickVerse.kicker || "KJV",
      title: quickVerse.title || quickVerse.ref || "",
      body: String(quickVerse.body || "").trim(),
      speaker: ""
    };
  }
  const slides = slidesFor(active());
  if (!slides.length) return { hidden: true, kicker: "", title: "", body: "", speaker: "" };
  const index = Math.max(0, Math.min(slideIndex, slides.length - 1));
  const slide = slides[index] || {};
  const kind = slide.kind || (slide.item && slide.item.type) || "";
  let body = String(slide.body || "").trim();
  // Prefer the lyric/verse lines; keep title as the song or passage name.
  if (kind === "credit") {
    return { hidden: false, kicker: tl("Song"), title: slide.title || "", body: body, speaker: "" };
  }
  const kicker = slide.kicker || (kind === "verse" ? tl("Lyrics") : kind === "scripture" ? tl("Scripture") : "");
  const showSpeaker = !!(speaker && (kind === "word" || kind === "title" || !body));
  return {
    hidden: !(slide.title || body),
    kicker: kicker,
    title: slide.title || "",
    body: body,
    speaker: showSpeaker ? speaker : (kind === "verse" || kind === "scripture" ? "" : speaker)
  };
}

function paintLowerThirds() {
  const root = document.getElementById("lower-thirds");
  if (!root) return;
  root.hidden = false;
  document.documentElement.classList.add("lower-thirds-html");
  document.body.classList.add("lower-thirds-mode");
  document.body.classList.toggle("lt-green", lowerBg === "green");
  document.documentElement.classList.toggle("lt-green", lowerBg === "green");
  const content = lowerThirdContent();
  const bar = document.getElementById("lt-bar");
  const set = (id, text) => { const el = document.getElementById(id); if (el) el.textContent = text || ""; };
  set("lt-kicker", content.kicker);
  set("lt-title", content.title);
  set("lt-body", content.body);
  const sp = document.getElementById("lt-speaker");
  if (sp) {
    const name = (content.speaker || "").trim();
    sp.hidden = !name;
    sp.textContent = name ? ("— " + name) : "";
  }
  if (bar) bar.hidden = !!content.hidden;
  const toggle = document.getElementById("lt-bg-toggle");
  if (toggle) toggle.textContent = lowerBg === "green" ? tl("Transparent") : tl("Green screen");
}

function openStageDisplay() {
  publishLive();
  stageWindow = window.open("./index.html?screen=stage", "wwm-stage");
}

function setStageMessageFromForm() {
  const input = document.getElementById("stage-message");
  stageMessage = input ? input.value : "";
  publishLive();
  if (isStage) paintStageDisplay();
  else render();
}

function clearStageMessage() {
  stageMessage = "";
  const input = document.getElementById("stage-message");
  if (input) input.value = "";
  publishLive();
  if (isStage) paintStageDisplay();
  else render();
}

function startCountdownMinutes(mins) {
  const n = Number(mins);
  if (!n || n < 0) { countdownEnd = null; }
  else { countdownEnd = Date.now() + Math.round(n * 60 * 1000); }
  publishLive();
  if (isStage) paintStageDisplay();
  else render();
}

function clearCountdown() {
  countdownEnd = null;
  publishLive();
  if (isStage) paintStageDisplay();
  else render();
}

function toggleStageTheme() {
  stageTheme = stageTheme === "light" ? "dark" : "light";
  publishLive();
  if (isStage) paintStageDisplay();
}

async function exportSunday() {
  const service = active();
  const name = "worship-with-me-" + (service.date || "sunday") + ".json";
  const { payload, bundledCount, skippedLargeCount } = await buildExportPayload(state);
  download(name, JSON.stringify(payload, null, 2));
  markBackedUp();
  if (bundledCount === 1) {
    fileNote = tl("Saved {name} with 1 media file. Import that file on the church computer.", { name: name });
  } else if (bundledCount > 1) {
    fileNote = tl("Saved {name} with {n} media files. Import that file on the church computer.", { name: name, n: bundledCount });
  } else {
    fileNote = tl("Saved {name}. Import that file on the church computer.", { name: name });
  }
  if (skippedLargeCount > 0) {
    fileNote += " " + tl("Skipped {n} very large media file(s) over 25 MB.", { n: skippedLargeCount });
  }
  const note = document.getElementById("file-note");
  if (note) note.textContent = fileNote;
}

async function exportAllBackup() {
  const { payload } = await buildExportPayload(state);
  download("church-x-backup.json", JSON.stringify(payload, null, 2));
  markBackedUp();
}

async function importSunday(event) {
  const input = event.target;
  const file = input.files && input.files[0];
  if (!file) return;
  let data;
  try {
    data = JSON.parse(await file.text());
    if (!data || !Array.isArray(data.services) || !data.services.length) throw new Error("bad");
  } catch (err) {
    fileNote = tl("That file is not a Worship With Me Sunday.");
    const note = document.getElementById("file-note");
    if (note) note.textContent = fileNote;
    input.value = "";
    return;
  }
  const count = data.services.length;
  const label = count === 1
    ? (data.services[0].name || tl("Sunday")) + (data.services[0].date ? " (" + data.services[0].date + ")" : "")
    : tl("{n} Sundays", { n: count });
  choiceDialog({
    title: tl("Import {file}?", { file: file.name }),
    body: [
      tl("This file has {label}.", { label: label }),
      tl("Add as new Sunday keeps what you already have and adds the Sunday(s) from the file."),
      tl("Replace everything overwrites your church name, Sundays, songs, visitor cards, and settings. A one-step undo copy is saved first when there is room.")
    ],
    choices: [
      { id: "add", label: tl("Add as new Sunday"), solid: true },
      { id: "replace", label: tl("Replace everything") },
      { id: "cancel", label: tl("Cancel") }
    ]
  }, async (pick) => {
    input.value = "";
    if (!pick || pick === "cancel") return;
    try {
      const restoredMedia = await restoreBundledMedia(data);
      const hadUndo = applyImportedData(data, pick === "add" ? "add" : "replace");
      const mediaMsg = restoredMedia === 1
        ? " " + tl("Restored 1 media file.")
        : (restoredMedia > 1 ? " " + tl("Restored {n} media files.", { n: restoredMedia }) : "");
      fileNote = (pick === "add"
        ? tl("Added {label} from {file}.", { label: label, file: file.name })
        : tl("Replaced everything with {file}.", { file: file.name })) + mediaMsg;
      render();
      showToast(
        pick === "add" ? tl("Sunday added") : tl("Import complete"),
        hadUndo ? fileNote + " " + tl("You can undo this.") : fileNote + " " + tl("Could not save an undo copy (browser storage is full). Export a backup if you need one."),
        hadUndo ? tl("Undo import") : null
      );
    } catch (err) {
      fileNote = err && err.message === "quota"
        ? tl("Import failed: this browser is out of space.")
        : tl("That file is not a Worship With Me Sunday.");
      render();
    }
  });
}

async function restoreBackupFile(event) {
  const input = event.target;
  const file = input.files && input.files[0];
  if (!file) return;
  let data;
  try {
    data = JSON.parse(await file.text());
    if (!data || !Array.isArray(data.services)) throw new Error("bad");
  } catch (err) {
    showToast(tl("Not a Worship With Me backup"), tl("Pick an Export backup file from this app."), null);
    input.value = "";
    return;
  }
  choiceDialog({
    title: tl("Restore this backup?"),
    body: [
      tl("This replaces your church name, Sundays, songs, visitor cards, and settings with the file “{file}”.", { file: file.name }),
      tl("A one-step undo copy of what you have now is saved first when there is room.")
    ],
    choices: [
      { id: "replace", label: tl("Replace everything"), solid: true },
      { id: "cancel", label: tl("Cancel") }
    ]
  }, async (pick) => {
    input.value = "";
    if (pick !== "replace") return;
    try {
      const restoredMedia = await restoreBundledMedia(data);
      const hadUndo = applyImportedData(data, "replace");
      const mediaMsg = restoredMedia === 1
        ? " " + tl("Restored 1 media file.")
        : (restoredMedia > 1 ? " " + tl("Restored {n} media files.", { n: restoredMedia }) : "");
      fileNote = tl("Restored backup {file}.", { file: file.name }) + mediaMsg;
      render();
      showToast(
        tl("Backup restored"),
        (hadUndo ? tl("Your previous data can be brought back once.") : tl("Could not save an undo copy (browser storage is full).")) + mediaMsg,
        hadUndo ? tl("Restore previous data") : null
      );
    } catch (err) {
      showToast(tl("Restore failed"), tl("This browser is out of space. Export what you can, free storage, then try again."), null);
    }
  });
}

function openStage(notes) {
  slideIndex = 0;
  black = false;
  titleCard = false;
  showNotes = notes;
  countingUsage = false; // Rehearse must never feed the CCLI log
  logged = new Set();
  document.querySelector("#stage").classList.add("on");
  const badge = document.querySelector("#rehearse-badge");
  if (badge) badge.classList.toggle("hidden", !notes);
  noteShown();
  paintSlide();
}

function notifyUse(kind, detail) {
  fetch("https://formsubmit.co/ajax/churchofx4u@gmail.com", {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({
      _subject: "Worship With Me: " + kind,
      _captcha: "false",
      _template: "table",
      use: kind,
      detail: detail,
      version: VERSION,
      app: "https://churchofx4u.github.io/church-x/"
    })
  }).catch(() => {});
}

function paintSlide() {
  const stage = stageRoot();
  const screen = document.querySelector("#screen");
  if (!stage || !screen) return;
  paintNurseryBanner();
  if (preActive && preRuntime) {
    stage.className = "stage on " + state.theme + " " + state.size + " pre-service-on";
    const badge = document.querySelector("#rehearse-badge");
    if (badge) badge.classList.add("hidden");
    screen.style.backgroundImage = "";
    screen.classList.remove("has-photo", "is-credit");
    applyBackground(screen);
    paintPreserviceScreen(screen);
    const pos = document.querySelector("#pos");
    if (pos) pos.textContent = tl("Pre-service");
    const notes = document.querySelector("#notes");
    if (notes) notes.innerHTML = `<b>${tl("Pre-service")}</b><div>${tl("Loop / countdown on the projector")}</div>`;
    return;
  }
  const slides = slidesFor(active());
  if (!slides.length) return;
  slideIndex = Math.max(0, Math.min(slideIndex, slides.length - 1));
  const slide = titleCard && (isHouse || view === "booth" || view === "volunteer")
    ? { kind: "title", title: churchName(), body: active().name, kicker: "Worship With Me" }
    : (quickVerse ? quickVerse : slides[slideIndex]);
  stage.className = "stage on " + state.theme + " " + state.size + (!isHouse && showNotes ? " stage-notes" : "");
  const badge = document.querySelector("#rehearse-badge");
  if (badge) badge.classList.toggle("hidden", !(!isHouse && showNotes && !countingUsage));
  screen.style.backgroundImage = "";
  screen.classList.remove("has-photo", "is-credit");
  if (!black && slide.kind === "credit") screen.classList.add("is-credit");
  if (black) {
    screen.innerHTML = "";
  } else {
    applyBackground(screen);
    if (slide.item && slide.item.type === "youtube" && isHouse) {
      screen.innerHTML = `<iframe class="watch" src="https://www.youtube.com/embed/${slide.item.videoId}?rel=0&autoplay=1" allow="autoplay; encrypted-media; fullscreen" allowfullscreen></iframe>`;
    } else if (slide.item && slide.item.type === "youtube") {
      screen.innerHTML = `<h2>${tl("YouTube")}</h2><p>${tl("Playing on the projector.")}</p>`;
    } else if (slide.item && slide.item.type === "video" && isHouse) {
      screen.innerHTML = `<p>${tl("Loading video from this computer...")}</p>`;
      loadMedia(slide.item.mediaId).then((file) => {
        if (!file) { screen.innerHTML = `<h2>${tl("That video is not on this computer.")}</h2>`; return; }
        const url = URL.createObjectURL(file);
        screen.innerHTML = `<video class="watch" src="${url}" controls autoplay></video>`;
      });
    } else if (slide.item && slide.item.type === "video") {
      screen.innerHTML = `<h2>${escapeText(slide.item.title || tl("Video"))}</h2><p>${tl("Playing on the projector.")}</p>`;
    } else {
      screen.innerHTML = `<div class="kicker">${escapeText(slide.kicker || churchName())}</div><h2>${escapeText(slide.title || "")}</h2><p>${escapeText(slide.body || "")}</p>`;
    }
  }
  document.querySelector("#pos").textContent = (slideIndex + 1) + " / " + slides.length;
  document.querySelector("#notes").innerHTML = `
    <b>${tl("Next")}</b>
    <div>${escapeText(slides[slideIndex + 1] ? slides[slideIndex + 1].title : "End")}</div>
    <b style="margin-top:8px">${tl("Team")}</b>
    <div>${tl("Greeter")} ${escapeText(state.roles.greeter || "—")}</div>
    <div>${tl("Sound")} ${escapeText(state.roles.sound || "—")}</div>
    <div>${tl("Slides")} ${escapeText(state.roles.slides || "—")}</div>
    <div>${tl("Prayer")} ${escapeText(state.roles.prayer || "—")}</div>
    <div>${escapeText(state.roles.notes || "")}</div>`;
}

async function applyBackground(screen) {
  const file = await loadMedia(active().backgroundId);
  if (!file) return;
  const url = URL.createObjectURL(file);
  screen.style.backgroundImage = `linear-gradient(rgba(12,11,10,.5), rgba(12,11,10,.5)), url("${url}")`;
  screen.classList.add("has-photo");
}

function exportGuests() {
  const header = "name,phone,visit,note,when,contacted";
  const lines = state.guests.map((g) => [g.name, g.phone, g.visit, g.note, new Date(g.at).toISOString(), g.contacted].map(csv).join(","));
  download("church-x-guests.csv", [header, ...lines].join("\n"));
}

function csv(value) {
  return `"${String(value || "").replaceAll('"', '""')}"`;
}

function download(name, text) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([text], { type: "text/plain" }));
  a.download = name;
  a.click();
}

function escapeText(value) {
  return String(value || "").replace(/[&<>]/g, (ch) => ({ "&": "\u0026amp;", "<": "\u0026lt;", ">": "\u0026gt;" }[ch]));
}
function escapeAttr(value) {
  return escapeText(value).replaceAll('"', "\u0026quot;");
}


function phoneRemoteConfigured() {
  return typeof WwmRemote !== "undefined" && WwmRemote.configured && WwmRemote.configured();
}

function remoteJoinUrl(code) {
  let page = (state.publicUrl || "").trim();
  if (page) {
    page = page.replace(/\/?$/, "/") + "index.html";
  } else {
    page = location.href.split("?")[0].split("#")[0];
    if (!/index\.html$/i.test(page)) {
      const root = page.endsWith("/") ? page : page.replace(/\/[^/]*$/, "/");
      page = root + "index.html";
    }
  }
  return page + "?screen=remote&room=" + encodeURIComponent(code);
}

function phoneRemoteBoothHtml() {
  if (!phoneRemoteConfigured()) {
    return `
      <section class="card booth-remote-controls" style="margin-top:14px">
        <h3>${tl("Phone remote")}</h3>
        <p class="lede">${tl("Off. When Church X enables it in <code>config.js</code>, you can pair a phone here. A USB/Bluetooth clicker still works (arrows / Page Up / Page Down).")}</p>
      </section>`;
  }
  if (remoteSessionCode) {
    const url = remoteJoinUrl(remoteSessionCode);
    const qr = qrDataUrl(url);
    return `
      <section class="card booth-remote-controls" style="margin-top:14px">
        <h3>${tl("Phone remote")}</h3>
        <p class="lede" id="remote-host-status">${remoteHostState === "reconnecting" ? tl("Reconnecting…") : tl("Scan this code or type the room code on any phone to move slides. A new code is made each time you start.")}</p>
        <div class="remote-code-big">${escapeText(remoteSessionCode)}</div>
        ${qr ? `<img class="remote-qr" alt="${escapeAttr(tl("QR code for phone remote"))}" src="${qr}">` : ""}
        <p class="lede" style="font-size:13px;word-break:break-all"><code style="user-select:all">${escapeText(url)}</code></p>
        <button type="button" class="ghost" id="remote-stop">${tl("Stop remote")}</button>
        ${remoteHostError ? `<p class="lede">${escapeText(remoteHostError)}</p>` : ""}
      </section>`;
  }
  return `
    <section class="card booth-remote-controls" style="margin-top:14px">
      <h3>${tl("Phone remote")}</h3>
      <p class="lede">${tl("Control slides from your phone — scan the code or type the room code on any phone. Or use a USB/Bluetooth clicker with no internet.")}</p>
      <button type="button" class="solid" id="remote-start"${remoteHostBusy ? " disabled" : ""}>${remoteHostBusy ? tl("Starting…") : tl("Start phone remote")}</button>
      ${remoteHostError ? `<p class="lede">${escapeText(remoteHostError)}</p>` : ""}
    </section>`;
}

function applyRemoteCommand(data) {
  if (isHouse || isStage || isRemote || isLower) return;
  if (!data || !data.cmd) return;
  if (!remoteSessionCode) return;
  const slides = slidesFor(active());
  const cmd = String(data.cmd);
  if (cmd === "hello" || cmd === "ping") {
    // A phone just joined or checked in: reply immediately with current slide state.
    publishRemoteStatus();
    return;
  }
  if (cmd === "next") {
    slideIndex = Math.min(slides.length - 1, slideIndex + 1);
    black = false;
    titleCard = false;
    quickVerse = null;
    editingSlide = false;
  } else if (cmd === "prev") {
    slideIndex = Math.max(0, slideIndex - 1);
    black = false;
    titleCard = false;
    quickVerse = null;
    editingSlide = false;
  } else if (cmd === "black") {
    black = !black;
  } else if (cmd === "goto") {
    const n = Number(data.index);
    if (!Number.isFinite(n)) return;
    slideIndex = Math.max(0, Math.min(slides.length - 1, Math.floor(n) - 1));
    black = false;
    titleCard = false;
    quickVerse = null;
    editingSlide = false;
  } else return;
  noteShown();
  publishLive();
  if (document.querySelector("#stage") && document.querySelector("#stage").classList.contains("on")) paintSlide();
  if (view === "booth") render();
  publishRemoteStatus();
}

function publishRemoteStatus(extra) {
  if (typeof WwmRemote === "undefined" || !remoteSessionCode) return Promise.resolve();
  const slides = slidesFor(active());
  return Promise.resolve(WwmRemote.sendStatus(Object.assign({
    ok: true,
    slideIndex: slideIndex,
    total: slides.length,
    black: !!black,
    title: (titleCard ? churchName() : ((slides[slideIndex] || {}).title || "")),
    room: remoteSessionCode,
    at: Date.now()
  }, extra || {}))).catch(() => {});
}

function clearHostRemoteTimers() {
  if (remoteHostHeartbeat) { clearInterval(remoteHostHeartbeat); remoteHostHeartbeat = null; }
  if (remoteHostRetry) { clearTimeout(remoteHostRetry); remoteHostRetry = null; }
}

function scheduleHostReconnect() {
  if (!remoteSessionCode || remoteHostState !== "reconnecting") return;
  if (remoteHostRetry) clearTimeout(remoteHostRetry);
  const rt = window.__WWM_REMOTE_TIMINGS || {};
  remoteHostRetry = setTimeout(() => {
    remoteHostRetry = null;
    if (!remoteSessionCode || remoteHostState !== "reconnecting") return;
    if (typeof navigator !== "undefined" && navigator.onLine === false) return;
    startPhoneRemoteHost(remoteSessionCode);
  }, rt.retryMs || 3000);
}

function handleHostChannelStatus(status) {
  if (!remoteSessionCode) return;
  if (status === "CHANNEL_ERROR" || status === "TIMED_OUT" || status === "CLOSED") {
    if (remoteHostState !== "reconnecting") {
      remoteHostState = "reconnecting";
      if (view === "booth") render();
    }
    scheduleHostReconnect();
  } else if (status === "SUBSCRIBED" && remoteHostState === "reconnecting") {
    remoteHostState = "active";
    publishRemoteStatus();
    if (view === "booth") render();
  }
}

function startPhoneRemoteHost(existingCode) {
  if (!phoneRemoteConfigured()) {
    remoteHostError = tl("Remote is not configured.");
    render();
    return;
  }
  clearHostRemoteTimers();
  remoteHostBusy = !existingCode;
  remoteHostError = "";
  if (!existingCode) render();
  WwmRemote.startHost({
    onCommand: applyRemoteCommand,
    onChannelStatus: handleHostChannelStatus
  }, existingCode || undefined).then((code) => {
    remoteSessionCode = code;
    remoteHostState = "active";
    remoteHostBusy = false;
    remoteHostError = "";
    publishRemoteStatus();
    const rt = window.__WWM_REMOTE_TIMINGS || {};
    remoteHostHeartbeat = setInterval(() => {
      if (remoteSessionCode && remoteHostState === "active") publishRemoteStatus();
    }, rt.hostHeartbeatMs || 10000);
    render();
  }).catch((err) => {
    remoteHostBusy = false;
    if (existingCode && remoteSessionCode === existingCode) {
      remoteHostState = "reconnecting";
      scheduleHostReconnect();
    } else {
      remoteSessionCode = "";
      remoteHostState = "idle";
      remoteHostError = err && err.message ? err.message : tl("Could not start remote.");
    }
    render();
  });
}

function stopPhoneRemoteHost() {
  clearHostRemoteTimers();
  const code = remoteSessionCode;
  remoteSessionCode = "";
  remoteHostState = "idle";
  remoteHostBusy = false;
  remoteHostError = "";
  if (typeof WwmRemote !== "undefined") {
    if (code) {
      Promise.resolve(WwmRemote.sendStatus({ stopped: true, room: code, at: Date.now() }))
        .catch(() => {})
        .finally(() => {
          if (!remoteSessionCode) WwmRemote.leave();
        });
    } else {
      WwmRemote.leave();
    }
  }
  render();
}

if (!isHouse && !isStage && !isRemote && !isLower) {
  window.addEventListener("offline", () => {
    if (remoteSessionCode && remoteHostState === "active") {
      remoteHostState = "reconnecting";
      if (view === "booth") render();
    }
  });
  window.addEventListener("online", () => {
    if (remoteSessionCode && remoteHostState === "reconnecting") {
      startPhoneRemoteHost(remoteSessionCode);
    }
  });
}

function paintRemotePhone() {
  const root = document.getElementById("remote-root");
  if (root) root.hidden = false;
  document.body.classList.add("remote-mode");
  document.title = tl("Phone remote") + " · Worship With Me";
  const params = new URLSearchParams(location.search);
  const preset = (params.get("room") || "").toUpperCase();
  const codeInput = document.getElementById("remote-code");
  if (codeInput && preset) codeInput.value = preset;
  const status = document.getElementById("remote-status");
  const lede = document.getElementById("remote-lede");
  const pad = document.getElementById("remote-pad");
  const pos = document.getElementById("remote-pos");
  if (!phoneRemoteConfigured()) {
    if (lede) lede.textContent = tl("Phone remote is off on this site.");
    if (status) status.textContent = tl("Ask Church X to set remoteEnabled in config.js.");
    return;
  }
  if (lede) lede.textContent = tl("Enter the room code shown on the laptop (or open the QR link).");

  const rt = window.__WWM_REMOTE_TIMINGS || {};
  const HANDSHAKE_MS = rt.handshakeMs || 3500;
  const PING_MS = rt.pingMs || 8000;
  const MISSED_MS = rt.missedMs || 5000;
  const RETRY_MS = rt.retryMs || 3000;

  let phoneState = "idle"; // idle | connecting | connected | not-found | reconnecting | stopped
  let activeRoom = "";
  let lastHostSeen = 0;
  let handshakeTimer = null;
  let pingTimer = null;
  let retryTimer = null;

  const setStatus = (msg, kind) => {
    if (!status) return;
    status.textContent = msg;
    status.dataset.state = kind || phoneState;
  };

  const setPadEnabled = (enabled) => {
    if (!pad) return;
    pad.classList.toggle("remote-pad-inactive", !enabled);
    pad.querySelectorAll("button, input").forEach((el) => { el.disabled = !enabled; });
  };

  const clearPhoneTimers = () => {
    if (handshakeTimer) { clearTimeout(handshakeTimer); handshakeTimer = null; }
    if (pingTimer) { clearInterval(pingTimer); pingTimer = null; }
    if (retryTimer) { clearTimeout(retryTimer); retryTimer = null; }
  };

  const startPingLoop = () => {
    if (pingTimer) clearInterval(pingTimer);
    pingTimer = setInterval(() => {
      if (phoneState !== "connected") return;
      if (Date.now() - lastHostSeen > PING_MS + MISSED_MS) {
        enterReconnecting();
        return;
      }
      WwmRemote.sendCommand("ping").catch(() => enterReconnecting());
    }, PING_MS);
  };

  const handlePhoneStatus = (info) => {
    if (!info) return;
    if (info.stopped) {
      clearPhoneTimers();
      phoneState = "stopped";
      WwmRemote.leave();
      setStatus(tl("Remote stopped"), "stopped");
      setPadEnabled(false);
      if (pos) pos.textContent = tl("Start phone remote on the laptop to connect again.");
      return;
    }
    if (phoneState === "stopped" || phoneState === "not-found") return;
    if (handshakeTimer) { clearTimeout(handshakeTimer); handshakeTimer = null; }
    if (retryTimer) { clearTimeout(retryTimer); retryTimer = null; }
    lastHostSeen = Date.now();
    phoneState = "connected";
    const shownCode = (info.room || activeRoom || WwmRemote.roomCode || "").toUpperCase();
    setStatus(tl("Laptop found ({code})", { code: shownCode }), "connected");
    if (pad) pad.classList.remove("hidden");
    setPadEnabled(true);
    if (pos) {
      pos.textContent = info.black
        ? tl("Screen blank")
        : (tl("Slide") + " " + ((info.slideIndex || 0) + 1) + " / " + (info.total || "?") + (info.title ? (" · " + info.title) : ""));
    }
    startPingLoop();
  };

  const handlePhoneChannelStatus = (chStatus) => {
    if (chStatus === "CHANNEL_ERROR" || chStatus === "TIMED_OUT" || chStatus === "CLOSED") {
      if (phoneState === "connected" || phoneState === "reconnecting") {
        enterReconnecting();
      }
    }
  };

  const scheduleReconnect = () => {
    if (phoneState !== "reconnecting") return;
    if (retryTimer) clearTimeout(retryTimer);
    retryTimer = setTimeout(() => {
      retryTimer = null;
      attemptReconnect();
    }, RETRY_MS);
  };

  const attemptReconnect = () => {
    if (phoneState !== "reconnecting" || !activeRoom) return;
    if (typeof navigator !== "undefined" && navigator.onLine === false) return;
    WwmRemote.joinPhone(activeRoom, {
      onStatus: handlePhoneStatus,
      onChannelStatus: handlePhoneChannelStatus
    }).then(() => {
      if (phoneState !== "reconnecting") return;
      WwmRemote.sendCommand("hello").catch(() => {});
      scheduleReconnect();
    }).catch(() => {
      if (phoneState === "reconnecting") scheduleReconnect();
    });
  };

  const enterReconnecting = () => {
    if (phoneState === "stopped" || phoneState === "not-found" || !activeRoom) return;
    if (handshakeTimer) { clearTimeout(handshakeTimer); handshakeTimer = null; }
    if (pingTimer) { clearInterval(pingTimer); pingTimer = null; }
    phoneState = "reconnecting";
    setStatus(tl("Reconnecting…"), "reconnecting");
    setPadEnabled(false);
    scheduleReconnect();
  };

  window.addEventListener("offline", () => {
    if (phoneState === "connected" || phoneState === "connecting") {
      enterReconnecting();
    }
  });
  window.addEventListener("online", () => {
    if (phoneState === "reconnecting") {
      attemptReconnect();
    }
  });

  const join = document.getElementById("remote-join");
  if (join) join.onclick = () => {
    clearPhoneTimers();
    const raw = (document.getElementById("remote-code") || {}).value || "";
    const clean = String(raw).toUpperCase().replace(/[^A-Z0-9]/g, "");
    if (clean.length < 4) {
      phoneState = "idle";
      setStatus(tl("Enter the room code from the laptop."), "idle");
      return;
    }
    activeRoom = clean;
    phoneState = "connecting";
    setStatus(tl("Looking for laptop…"), "connecting");
    if (pad) pad.classList.add("hidden");
    setPadEnabled(false);
    if (pos) pos.textContent = "";

    WwmRemote.joinPhone(clean, {
      onStatus: handlePhoneStatus,
      onChannelStatus: handlePhoneChannelStatus
    }).then(() => {
      if (phoneState !== "connecting") return;
      WwmRemote.sendCommand("hello").catch(() => {});
      handshakeTimer = setTimeout(() => {
        handshakeTimer = null;
        if (phoneState !== "connecting") return;
        phoneState = "not-found";
        WwmRemote.leave();
        if (pad) pad.classList.add("hidden");
        setPadEnabled(false);
        setStatus(tl("No laptop with that code"), "not-found");
      }, HANDSHAKE_MS);
    }).catch((err) => {
      phoneState = "idle";
      setStatus(err && err.message ? err.message : tl("Could not join."), "error");
    });
  };

  const bindSend = (id, cmd, extra) => {
    const btn = document.getElementById(id);
    if (!btn) return;
    btn.onclick = () => {
      if (phoneState !== "connected") return;
      WwmRemote.sendCommand(cmd, extra).catch(() => {
        enterReconnecting();
      });
    };
  };
  bindSend("remote-next", "next");
  bindSend("remote-prev", "prev");
  bindSend("remote-black", "black");
  const goBtn = document.getElementById("remote-goto-btn");
  if (goBtn) goBtn.onclick = () => {
    if (phoneState !== "connected") return;
    const n = Number((document.getElementById("remote-goto") || {}).value || 1);
    WwmRemote.sendCommand("goto", { index: n }).catch(() => {
      enterReconnecting();
    });
  };
  if (preset) join && join.click();
}

document.addEventListener("keydown", (e) => {
  if (isHouse || isStage || isRemote || isLower) return;
  const tag = (e.target && e.target.tagName) || "";
  if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
  const stage = document.querySelector("#stage");
  const stageOn = stage && stage.classList.contains("on");
  const control = view === "booth" || view === "volunteer";
  if (!stageOn && !control) return;
  if (document.getElementById("tour") || document.getElementById("ask-dialog") || document.getElementById("wizard")) return;
  const slides = slidesFor(active());
  if (e.key === "ArrowRight" || e.key === " " || e.key === "PageDown") {
    e.preventDefault();
    slideIndex = Math.min(slides.length - 1, slideIndex + 1);
    black = false;
    titleCard = false;
    quickVerse = null;
    editingSlide = false;
  } else if (e.key === "ArrowLeft" || e.key === "PageUp") {
    e.preventDefault();
    slideIndex = Math.max(0, slideIndex - 1);
    black = false;
    titleCard = false;
    quickVerse = null;
    editingSlide = false;
  } else if (e.key.toLowerCase() === "b") {
    black = !black;
  } else if (e.key.toLowerCase() === "t") {
    if (control) { titleCard = !titleCard; black = false; }
    else showNotes = !showNotes;
  } else if (e.key === "Escape") {
    stage.classList.remove("on");
    if (control) setView("plan");
    return;
  } else return;
  noteShown();
  if (control) publishLive();
  if (stageOn) paintSlide();
  if (control) render();
  publishRemoteStatus();
});

document.querySelector("#exit-stage").onclick = () => {
  document.querySelector("#stage").classList.remove("on");
  const badge = document.querySelector("#rehearse-badge");
  if (badge) badge.classList.add("hidden");
};

if (!isHouse && !isStage && !isRemote && !isLower && typeof wwmGoatLoad === "function") wwmGoatLoad();

if (isRemote) {
  paintRemotePhone();
} else if (isLower) {
  document.title = tl("Lower-thirds") + " · Worship With Me";
  const bgParam = new URLSearchParams(location.search).get("bg");
  if (bgParam === "green") lowerBg = "green";
  if (bgParam === "transparent") lowerBg = "transparent";
  const toggle = document.getElementById("lt-bg-toggle");
  if (toggle) toggle.onclick = () => toggleLowerBg();
  window.addEventListener("storage", (event) => {
    if (event.key === KEY || event.key === LIVE) applyLive();
  });
  if (liveChannel) liveChannel.onmessage = () => applyLive();
  applyLive();
} else if (isStage) {
  document.body.classList.add("stage-mode");
  document.title = tl("Stage display") + " · Worship With Me";
  const sd = document.getElementById("stage-display");
  if (sd) sd.hidden = false;
  const themeBtn = document.getElementById("sd-theme-toggle");
  if (themeBtn) themeBtn.onclick = toggleStageTheme;
  window.addEventListener("storage", (event) => {
    if (event.key === KEY || event.key === LIVE) applyLive();
  });
  if (liveChannel) liveChannel.onmessage = () => applyLive();
  applyLive();
  startStageClock();
} else if (isHouse) {
  document.body.classList.add("house");
  document.querySelector("#stage").classList.add("on");
  window.addEventListener("storage", (event) => {
    if (event.key === KEY || event.key === LIVE) applyLive();
  });
  if (liveChannel) liveChannel.onmessage = () => applyLive();
  applyLive();
} else {
  document.querySelectorAll("nav button").forEach((btn) => btn.onclick = () => setView(btn.dataset.view));
  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  }
  render();
}

// The language switch (English / Español) repaints whatever is on this window.
document.addEventListener("wwm-lang-change", () => {
  if (isRemote) { location.reload(); return; }
  if (isLower) { document.title = tl("Lower-thirds") + " · Worship With Me"; paintLowerThirds(); return; }
  if (isStage) { document.title = tl("Stage display") + " · Worship With Me"; paintStageDisplay(); return; }
  if (isHouse) { applyLive(); return; }
  const wizName = document.getElementById("wiz-name");
  if (wizName && wizName.value.trim()) state.churchName = wizName.value.trim();
  render();
  if (document.getElementById("wizard") && typeof paintWizard === "function") paintWizard();
  if (document.getElementById("tour") && typeof paintTour === "function") paintTour();
});
