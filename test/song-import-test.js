// Run with: node test/song-import-test.js
const fs = require("fs");
const path = require("path");
const SI = require("../song-import.js");

let failed = 0;
function assert(cond, msg) {
  if (!cond) { console.error("FAIL:", msg); failed++; }
  else console.log("ok:", msg);
}
function eq(a, b, msg) {
  assert(a === b, msg + " (got " + JSON.stringify(a) + ", want " + JSON.stringify(b) + ")");
}

const fix = (name) => fs.readFileSync(path.join(__dirname, "fixtures", name), "utf8");

// Paste
const pasted = SI.parsePaste("Test Song", fix("paste-sample.txt"));
eq(pasted.title, "Test Song", "paste title");
assert(pasted.verses.length === 3, "paste 3 sections");
eq(pasted.verses[0].label, "Verse 1", "paste V1 label");
eq(pasted.verses[1].label, "Chorus", "paste Chorus label");
assert(pasted.verses[0].body.includes("Line one"), "paste body");

// SongSelect (.txt)
const ss = SI.parseSongSelect(fix("songselect-sample.txt"), "songselect-sample.txt");
eq(ss.title, "River of Mercy", "ss title");
eq(ss.ccli, "900001", "ss ccli");
eq(ss.format, "SongSelect", "ss format");
assert(ss.author.includes("Ada Example"), "ss author");
assert(/Example Music/.test(ss.copyright), "ss copyright");
assert(ss.verses.some(v => v.label === "Chorus"), "ss chorus");
assert(ss.verses[0].body.includes("Come to the water"), "ss verse body");

// ChordPro (.cho)
const cp = SI.parseChordPro(fix("chordpro-sample.cho"), "chordpro-sample.cho");
eq(cp.title, "Morning Light", "cp title");
eq(cp.ccli, "900002", "cp ccli");
eq(cp.format, "ChordPro", "cp format");
assert(cp.author.includes("Sam Example"), "cp author");
assert(/2019/.test(cp.copyright), "cp copyright");
assert(cp.verses.some(v => v.label === "Chorus"), "cp chorus section");
assert(!/\[[A-G]/.test(cp.verses.map(v => v.body).join("")), "cp chords stripped");
assert(cp.verses[0].body.includes("Wake to the morning"), "cp lyric text");

// OpenLP / OpenLyrics (.xml)
const ol = SI.parseOpenLyrics(fix("openlyrics-sample.xml"), "openlyrics-sample.xml");
eq(ol.title, "Anchor of Hope", "ol title");
eq(ol.ccli, "900003", "ol ccli");
eq(ol.format, "OpenLyrics", "ol format");
assert(ol.author.includes("Grace Example") && ol.author.includes("Noah Example"), "ol authors");
assert(/Example Fellowship/.test(ol.copyright), "ol copyright");
eq(ol.verses.length, 2, "ol 2 verses");
eq(ol.verses[0].label, "Verse 1", "ol v1 label");
eq(ol.verses[1].label, "Chorus", "ol chorus label");
assert(ol.verses[0].body.includes("steady light"), "ol v1 body");

// ProPresenter (.pro6 XML with Base64 RTF)
const pp = SI.parseProPresenter(fix("propresenter-sample.pro6"), "propresenter-sample.pro6");
eq(pp.title, "Steadfast Love", "pp title");
eq(pp.ccli, "900004", "pp ccli");
eq(pp.format, "ProPresenter", "pp format");
assert(pp.author.includes("Hannah Example"), "pp author");
assert(/2022/.test(pp.copyright) && /Example Worship/.test(pp.copyright), "pp copyright");
eq(pp.verses.length, 2, "pp 2 slides");
eq(pp.verses[0].label, "Verse 1", "pp v1 label");
eq(pp.verses[1].label, "Chorus", "pp chorus label");
assert(pp.verses[0].body.includes("Steadfast love that never ends"), "pp rtf v1 decoded");
assert(pp.verses[0].body.includes("Mercies new each morning rise"), "pp rtf par newline");
assert(!pp.verses[0].body.includes("Helvetica"), "pp fonttbl stripped");
assert(pp.verses[1].body.includes("Great is Your faithfulness"), "pp rtf chorus decoded");

// EasyWorship (.txt and .ewsx XML)
const ewTxt = SI.parseEasyWorship(fix("easyworship-sample.txt"), "easyworship-sample.txt");
eq(ewTxt.title, "Cornerstone of Peace", "ew txt title");
eq(ewTxt.ccli, "900005", "ew txt ccli");
eq(ewTxt.format, "EasyWorship", "ew txt format");
assert(ewTxt.author.includes("Caleb Example"), "ew txt author");
assert(/Example Hymns/.test(ewTxt.copyright), "ew txt copyright");
eq(ewTxt.verses.length, 2, "ew txt 2 verses");
eq(ewTxt.verses[1].label, "Chorus", "ew txt chorus label");

const ewXml = SI.parseEasyWorship(fix("easyworship-sample.ewsx"), "easyworship-sample.ewsx");
eq(ewXml.title, "Shepherd of My Soul", "ew xml title");
eq(ewXml.ccli, "900006", "ew xml ccli");
eq(ewXml.format, "EasyWorship", "ew xml format");
eq(ewXml.verses.length, 2, "ew xml 2 verses");
assert(ewXml.verses[0].body.includes("quiet stream"), "ew xml v1 body");

// File router across all formats
eq(SI.parseSongFile(fix("chordpro-sample.cho"), "x.cho").format, "ChordPro", "router cho");
eq(SI.parseSongFile(fix("songselect-sample.txt"), "x.txt").format, "SongSelect", "router songselect txt");
eq(SI.parseSongFile(fix("openlyrics-sample.xml"), "x.xml").format, "OpenLyrics", "router openlyrics xml");
eq(SI.parseSongFile(fix("propresenter-sample.pro6"), "x.pro6").format, "ProPresenter", "router pro6");
eq(SI.parseSongFile(fix("easyworship-sample.txt"), "ew.txt").format, "EasyWorship", "router easyworship txt");
eq(SI.parseSongFile(fix("easyworship-sample.ewsx"), "ew.ewsx").format, "EasyWorship", "router easyworship ewsx");

// Duplicates
const existing = [{ id: "1", title: "River of Mercy", ccli: "900001" }, { id: "2", title: "Other", ccli: "" }];
assert(SI.detectDuplicate({ title: "Nope", ccli: "900001" }, existing).id === "1", "dup by ccli");
assert(SI.detectDuplicate({ title: "river of mercy", ccli: "" }, existing).id === "1", "dup by title");
assert(SI.detectDuplicate({ title: "Fresh Song", ccli: "1" }, existing) === null, "no dup");

// Batch parsing + deduplication (against existing library AND within batch)
const batch = SI.parseSongBatch([
  { name: "songselect-sample.txt", text: fix("songselect-sample.txt") },
  { name: "openlyrics-sample.xml", text: fix("openlyrics-sample.xml") },
  { name: "propresenter-sample.pro6", text: fix("propresenter-sample.pro6") },
  { name: "easyworship-sample.txt", text: fix("easyworship-sample.txt") },
  { name: "dup-in-batch.xml", text: fix("openlyrics-sample.xml") }
], [{ id: "existing-1", title: "River of Mercy", ccli: "900001" }]);
eq(batch.ready.length, 3, "batch ready count (3 new)");
eq(batch.duplicates.length, 2, "batch duplicate count (1 existing + 1 in-batch)");
eq(batch.failed.length, 0, "batch failed count");
eq(batch.byFormat.OpenLyrics, 1, "batch OpenLyrics count");
eq(batch.byFormat.ProPresenter, 1, "batch ProPresenter count");
eq(batch.byFormat.EasyWorship, 1, "batch EasyWorship count");

if (failed) { console.error("\n" + failed + " failed"); process.exit(1); }
console.log("\nAll song-import tests passed.");
