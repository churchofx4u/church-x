// Song paste + multi-format file parsers for Worship With Me.
// Supports SongSelect (.txt / .usr), OpenLP / OpenLyrics (.xml),
// ProPresenter (.pro4 / .pro5 / .pro6 / .pro / .json), EasyWorship (.ewsx / .xml / .txt),
// and ChordPro (.cho / .chordpro / .pro).
// Browser: window.SongImport. Node tests: module.exports.
(function (root) {
  "use strict";

  // Labels go through the app translator when it is loaded (browser); in Node tests they stay English.
  const L = (en, vars) => (typeof root.tl === "function" ? root.tl(en, vars) : String(en).replace(/\{(\w+)\}/g, (m, k) => (vars && k in vars ? vars[k] : m)));

  const SECTION_RE = /^(?:\[)?\s*(verse\s*\d*|estrofa\s*\d*|v(?:erse)?\s*\d+|chorus\s*\d*|coro\s*\d*|cho\s*\d*|bridge\s*\d*|puente\s*\d*|pre-?chorus\s*\d*|tag\s*\d*|ending|outro|intro|instrumental|interlude|refrain|coda|hook|misc\s*\d*)\s*(?:\])?\s*:?\s*$/i;
  const BRACKET_SECTION_RE = /^\[([^\]]+)\]\s*$/;

  function normalizeLabel(raw) {
    const s = String(raw || "").replace(/^\[|\]$/g, "").replace(/:$/, "").trim();
    if (!s) return "";
    const m = s.match(/^(?:v(?:erse)?|estrofa)\s*(\d+)$/i);
    if (m) return L("Verse {n}", { n: m[1] });
    if (/^(?:cho(?:rus)?|coro|c)(?:\s*1)?$/i.test(s)) return L("Chorus");
    const cm = s.match(/^(?:cho(?:rus)?|coro|c)\s*(\d+)$/i);
    if (cm) return L("Chorus") + " " + cm[1];
    if (/^(?:bridge|puente|b)(?:\s*1)?$/i.test(s)) return L("Bridge");
    const bm = s.match(/^(?:bridge|puente|b)\s*(\d+)$/i);
    if (bm) return L("Bridge") + " " + bm[1];
    if (/^(?:pre-?chorus|p)(?:\s*\d*)?$/i.test(s)) return "Pre-Chorus";
    if (/^(?:e\d*|ending|outro)$/i.test(s)) return "Ending";
    if (/^(?:t\d*|tag)$/i.test(s)) return "Tag";
    return s.replace(/\b\w/g, (c) => c.toUpperCase());
  }

  function isSectionLabel(line) {
    const t = String(line || "").trim();
    if (!t) return false;
    if (SECTION_RE.test(t)) return true;
    const b = t.match(BRACKET_SECTION_RE);
    if (b && SECTION_RE.test(b[1].trim())) return true;
    if (b && /^(verse|chorus|bridge|tag|intro|outro|ending|pre)/i.test(b[1].trim())) return true;
    return false;
  }

  function labelFromLine(line) {
    const t = String(line || "").trim();
    const b = t.match(BRACKET_SECTION_RE);
    return normalizeLabel(b ? b[1] : t);
  }

  function stripChords(line) {
    // ChordPro chord markers like [C], [G/B], [F#m7], [*]
    return String(line || "").replace(/\[[^\]]*]/g, "").replace(/[ \t]+\n/g, "\n").replace(/[ \t]{2,}/g, " ").trimEnd();
  }

  function titleFromFilename(filename) {
    return String(filename || L("Untitled")).replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ").trim() || L("Untitled");
  }

  function decodeXmlEntities(str) {
    return String(str || "")
      .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
      .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(parseInt(dec, 10)))
      .replace(/&apos;/g, "'")
      .replace(/&quot;/g, '"')
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&amp;/g, "&");
  }

  function decodeBase64Utf8(b64) {
    const clean = String(b64 || "").replace(/\s+/g, "");
    if (!clean) return "";
    if (typeof Buffer !== "undefined" && typeof Buffer.from === "function") {
      return Buffer.from(clean, "base64").toString("utf8");
    }
    if (typeof atob === "function") {
      const bin = atob(clean);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      if (typeof TextDecoder !== "undefined") {
        try { return new TextDecoder("utf-8", { fatal: false }).decode(bytes); } catch (e) {}
      }
      return bin;
    }
    return "";
  }

  // Pure-JS RTF stripper for ProPresenter / EasyWorship slide text.
  function stripRtf(input) {
    let s = String(input || "");
    if (!s.trim()) return "";
    if (!s.trim().startsWith("{\\rtf")) return s.replace(/\r\n/g, "\n").trim();

    // Remove destination groups like {\fonttbl ...}, {\colortbl ...}, {\stylesheet ...}, {\*\...}
    const skipGroupNames = /^(?:\\\*|\\fonttbl|\\colortbl|\\stylesheet|\\info|\\pict|\\object|\\header|\\footer|\\expandedcolortbl|\\listtable|\\listoverridetable)/i;
    let out = "";
    let i = 0;
    const len = s.length;
    const stack = [];
    let skipDepth = 0;

    while (i < len) {
      const ch = s[i];
      if (ch === "{") {
        const rest = s.slice(i + 1, i + 40);
        const shouldSkip = skipDepth > 0 || skipGroupNames.test(rest);
        stack.push(skipDepth);
        if (shouldSkip) skipDepth += 1;
        i += 1;
        continue;
      }
      if (ch === "}") {
        const prev = stack.length ? stack.pop() : 0;
        skipDepth = prev;
        i += 1;
        continue;
      }
      if (skipDepth > 0) {
        i += 1;
        continue;
      }
      if (ch === "\\") {
        const next = s[i + 1];
        if (!next) { i += 1; continue; }
        if (next === "\\" || next === "{" || next === "}") {
          out += next;
          i += 2;
          continue;
        }
        if (next === "\n" || next === "\r") {
          out += "\n";
          i += (next === "\r" && s[i + 2] === "\n") ? 3 : 2;
          continue;
        }
        if (next === "~") { out += " "; i += 2; continue; }
        if (next === "-" || next === "_") { out += "-"; i += 2; continue; }
        if (next === "'") {
          const hex = s.slice(i + 2, i + 4);
          if (/^[0-9a-fA-F]{2}$/.test(hex)) {
            const code = parseInt(hex, 16);
            const cp1252 = { 0x85: "…", 0x91: "‘", 0x92: "’", 0x93: "“", 0x94: "”", 0x96: "–", 0x97: "—" };
            out += cp1252[code] || String.fromCharCode(code);
            i += 4;
            continue;
          }
          i += 2;
          continue;
        }
        const m = s.slice(i + 1).match(/^([a-zA-Z]+)(-?\d+)? ?/);
        if (m) {
          const word = m[1].toLowerCase();
          const num = m[2] !== undefined ? parseInt(m[2], 10) : null;
          i += 1 + m[0].length;
          if (word === "par" || word === "line") {
            out += "\n";
          } else if (word === "tab") {
            out += " ";
          } else if (word === "u" && num !== null) {
            const cp = num < 0 ? num + 65536 : num;
            out += String.fromCharCode(cp);
            if (s[i] === "?") i += 1;
          }
          continue;
        }
        i += 2;
        continue;
      }
      if (ch === "\r" || ch === "\n") {
        i += 1;
        continue;
      }
      out += ch;
      i += 1;
    }

    return out
      .replace(/[ \t]+\n/g, "\n")
      .replace(/\n[ \t]+/g, "\n")
      .replace(/\n{3,}/g, "\n\n")
      .trim();
  }

  function blocksFromText(text) {
    return String(text || "").replace(/\r\n/g, "\n").split(/\n\s*\n/).map((b) => b.trim()).filter(Boolean);
  }

  function versesFromBlocks(blocks) {
    const verses = [];
    blocks.forEach((block) => {
      const lines = block.split("\n").map((l) => l.trimEnd());
      if (!lines.length) return;
      const first = lines[0].trim();
      if (isSectionLabel(first)) {
        const label = labelFromLine(first);
        const body = lines.slice(1).join("\n").trim();
        if (body) verses.push({ label: label, body: body });
        else if (label) verses.push({ label: label, body: "" });
      } else {
        verses.push({ label: "", body: block });
      }
    });
    return verses.filter((v) => v.body);
  }

  function parsePaste(title, text) {
    const verses = versesFromBlocks(blocksFromText(text));
    return {
      title: String(title || "").trim() || L("Untitled"),
      author: "",
      ccli: "",
      copyright: "",
      pd: false,
      verses: verses
    };
  }

  function parseSongSelectUsr(text, filename) {
    const raw = String(text || "").replace(/\r\n/g, "\n");
    const kv = {};
    raw.split("\n").forEach((line) => {
      const m = line.match(/^([A-Za-z0-9_]+)=(.*)$/);
      if (m) kv[m[1].toLowerCase()] = m[2].trim();
    });
    const title = kv.title || titleFromFilename(filename);
    const author = (kv.author || "").replace(/\s*\|\s*/g, ", ");
    const ccli = (kv.ccli || kv.cclinumber || "").replace(/[^\d]/g, "");
    const copyright = kv.copyright || "";
    const fields = (kv.fields || "").split("/t").map((f) => f.trim()).filter(Boolean);
    const words = (kv.words || "").split("/t").map((w) => w.replace(/\/n/g, "\n").trim());
    const verses = [];
    const count = Math.max(fields.length, words.length);
    for (let i = 0; i < count; i++) {
      const body = (words[i] || "").trim();
      if (!body) continue;
      verses.push({ label: fields[i] ? normalizeLabel(fields[i]) : "", body: body });
    }
    return { title: title, author: author, ccli: ccli, copyright: copyright, pd: false, verses: verses, format: "SongSelect" };
  }

  function parseSongSelect(text, filename) {
    const raw = String(text || "").replace(/\r\n/g, "\n").trim();
    if (/^\[File\]/i.test(raw) && /^Words=/im.test(raw)) {
      return parseSongSelectUsr(raw, filename);
    }
    const lines = raw.split("\n");
    let title = "";
    let author = "";
    let ccli = "";
    let copyright = "";
    const bodyLines = [];

    // Trailing meta often: CCLI Song #, authors, © lines
    let end = lines.length;
    for (let i = lines.length - 1; i >= 0; i--) {
      const t = lines[i].trim();
      if (!t) { if (bodyLines.length || ccli || copyright || author) { end = i; break; } continue; }
      const ccliMatch = t.match(/^CCLI\s+Song\s*#?\s*[:#]?\s*(\d+)\s*$/i) || t.match(/^CCLI\s*#?\s*[:#]?\s*(\d+)\s*$/i);
      if (ccliMatch) { ccli = ccliMatch[1]; end = i; continue; }
      if (/^(©|\(c\)|copyright)/i.test(t) || /©/.test(t)) { copyright = (copyright ? t + "\n" + copyright : t).trim(); end = i; continue; }
      if (ccli || copyright) {
        if (!author) author = t;
        else author = t + ", " + author;
        end = i;
        continue;
      }
      break;
    }

    const main = lines.slice(0, end).join("\n").trim();
    const mainLines = main.split("\n");
    let startIdx = 0;
    for (let i = 0; i < mainLines.length; i++) {
      if (mainLines[i].trim()) { startIdx = i; break; }
    }
    if (mainLines[startIdx] && !isSectionLabel(mainLines[startIdx])) {
      title = mainLines[startIdx].trim();
      startIdx += 1;
      while (startIdx < mainLines.length && !mainLines[startIdx].trim()) startIdx += 1;
    }
    if (!title) {
      title = titleFromFilename(filename);
    }
    const body = mainLines.slice(startIdx).join("\n");
    const verses = versesFromBlocks(blocksFromText(body));
    const finalVerses = verses.length ? verses : (body.trim() ? [{ label: "", body: body.trim() }] : []);
    return { title: title, author: author, ccli: ccli, copyright: copyright, pd: false, verses: finalVerses, format: "SongSelect" };
  }

  function parseChordPro(text, filename) {
    const raw = String(text || "").replace(/\r\n/g, "\n");
    let title = "";
    let author = "";
    let ccli = "";
    let copyright = "";
    const verses = [];
    let curLabel = "";
    let cur = [];

    function flush() {
      const body = cur.map(stripChords).join("\n").replace(/\n{3,}/g, "\n\n").trim();
      cur = [];
      if (body) verses.push({ label: curLabel || "", body: body });
    }

    raw.split("\n").forEach((line) => {
      const dir = line.match(/^\{([^}:]+)(?::\s*(.*))?\}\s*$/);
      if (dir) {
        const key = dir[1].trim().toLowerCase();
        const val = (dir[2] || "").trim();
        if (key === "title" || key === "t") { title = val; return; }
        if (key === "artist" || key === "subtitle" || key === "st" || key === "composer" || key === "author") {
          author = author ? author + ", " + val : val;
          return;
        }
        if (key === "ccli" || key === "ccli_song_number") { ccli = val.replace(/[^\d]/g, "") || val; return; }
        if (key === "copyright" || key === "footer") { copyright = copyright ? copyright + "\n" + val : val; return; }
        if (key === "comment" || key === "c" || key === "comment_italic") {
          if (/©|\(c\)|copyright/i.test(val)) copyright = copyright ? copyright + "\n" + val : val;
          return;
        }
        if (key === "start_of_chorus" || key === "soc") { flush(); curLabel = L("Chorus"); return; }
        if (key === "end_of_chorus" || key === "eoc") { flush(); curLabel = ""; return; }
        if (key === "start_of_verse" || key === "sov") { flush(); curLabel = val ? normalizeLabel(val) : L("Verse"); return; }
        if (key === "end_of_verse" || key === "eov") { flush(); curLabel = ""; return; }
        if (key === "start_of_bridge" || key === "sob") { flush(); curLabel = L("Bridge"); return; }
        if (key === "end_of_bridge" || key === "eob") { flush(); curLabel = ""; return; }
        if (key === "new_song" || key === "ns") { flush(); return; }
        return;
      }
      if (!line.trim()) {
        if (cur.length) cur.push("");
        return;
      }
      if (isSectionLabel(line.trim()) && !/\[[A-G]/.test(line)) {
        flush();
        curLabel = labelFromLine(line.trim());
        return;
      }
      cur.push(line);
    });
    flush();
    if (!title) title = titleFromFilename(filename);
    return { title: title, author: author, ccli: ccli, copyright: copyright, pd: false, verses: verses, format: "ChordPro" };
  }

  function xmlAttr(tag, name) {
    const re = new RegExp("\\b" + name + '\\s*=\\s*(?:"([^"]*)"|\'([^\']*)\')', "i");
    const m = String(tag || "").match(re);
    return m ? decodeXmlEntities(m[1] !== undefined ? m[1] : m[2]).trim() : "";
  }

  function xmlTagText(xml, tag) {
    const re = new RegExp("<" + tag + "(?:\\s[^>]*)?>([\\s\\S]*?)</" + tag + ">", "i");
    const m = String(xml || "").match(re);
    if (!m) return "";
    return decodeXmlEntities(m[1].replace(/<[^>]+>/g, " ").replace(/\s+/g, " ")).trim();
  }

  function xmlAllTags(xml, tag) {
    const re = new RegExp("<" + tag + "(\\s[^>]*)?>([\\s\\S]*?)</" + tag + ">", "gi");
    const out = [];
    let m;
    while ((m = re.exec(String(xml || "")))) {
      out.push({ attrs: m[1] || "", inner: m[2] || "" });
    }
    return out;
  }

  // OpenLP / OpenLyrics XML (.xml)
  function parseOpenLyrics(text, filename) {
    const raw = String(text || "");
    const titleTags = xmlAllTags(raw, "title");
    const title = (titleTags[0] ? decodeXmlEntities(titleTags[0].inner.replace(/<[^>]+>/g, "")).trim() : "") || titleFromFilename(filename);
    const authors = xmlAllTags(raw, "author")
      .map((a) => decodeXmlEntities(a.inner.replace(/<[^>]+>/g, "")).trim())
      .filter(Boolean);
    const author = authors.join(", ");
    const ccli = xmlTagText(raw, "ccliNo").replace(/[^\d]/g, "");
    const copyright = xmlTagText(raw, "copyright");
    const verses = [];

    xmlAllTags(raw, "verse").forEach((v) => {
      const name = xmlAttr(v.attrs, "name");
      const label = normalizeLabel(name);
      const lineBlocks = xmlAllTags(v.inner, "lines");
      const parts = (lineBlocks.length ? lineBlocks.map((b) => b.inner) : [v.inner]).map((chunk) => {
        const cleaned = chunk
          .replace(/<br\s*\/?>/gi, "\n")
          .replace(/<chord[^>]*\/?>/gi, "")
          .replace(/<comment[^>]*>[\s\S]*?<\/comment>/gi, "")
          .replace(/<[^>]+>/g, "");
        return decodeXmlEntities(cleaned)
          .split("\n")
          .map((l) => l.trim())
          .filter(Boolean)
          .join("\n");
      }).filter(Boolean);
      parts.forEach((body) => {
        verses.push({ label: label, body: body });
      });
    });

    return {
      title: title,
      author: author,
      ccli: ccli,
      copyright: copyright,
      pd: false,
      verses: verses,
      format: "OpenLyrics"
    };
  }

  // ProPresenter (.pro4 / .pro5 / .pro6 XML with RTFData, or .json / .pro exports)
  function parseProPresenter(text, filename) {
    const raw = String(text || "").trim();

    // JSON export
    if (raw.startsWith("{") && !/^\{\s*(?:title|t|artist|subtitle|ccli|soc|sov)\s*:/i.test(raw)) {
      try {
        const obj = JSON.parse(raw);
        const title = String(obj.title || obj.name || "").trim() || titleFromFilename(filename);
        const author = String(obj.author || obj.artist || "").trim();
        const ccli = String(obj.ccli || obj.ccliNumber || obj.ccliSongNumber || "").replace(/[^\d]/g, "");
        const copyright = String(obj.copyright || "").trim();
        const verses = [];
        const groups = Array.isArray(obj.groups) ? obj.groups : (Array.isArray(obj.slides) ? [{ name: "", slides: obj.slides }] : (Array.isArray(obj.verses) ? obj.verses : []));
        groups.forEach((g) => {
          if (typeof g === "string") {
            const b = stripRtf(g);
            if (b) verses.push({ label: "", body: b });
          } else if (g && Array.isArray(g.slides)) {
            const gLabel = normalizeLabel(g.name || g.label || "");
            g.slides.forEach((sl) => {
              const txt = typeof sl === "string" ? sl : (sl.text || sl.body || (sl.rtf ? stripRtf(sl.rtf) : ""));
              const b = stripRtf(txt);
              if (b) verses.push({ label: normalizeLabel((sl && sl.label) || gLabel), body: b });
            });
          } else if (g && (g.body || g.text)) {
            const b = stripRtf(g.body || g.text);
            if (b) verses.push({ label: normalizeLabel(g.label || g.name || ""), body: b });
          }
        });
        return { title: title, author: author, ccli: ccli, copyright: copyright, pd: false, verses: verses, format: "ProPresenter" };
      } catch (e) {
        // fall through to XML/text
      }
    }

    // XML (.pro4, .pro5, .pro6)
    const docMatch = raw.match(/<RVPresentationDocument([^>]*)>/i);
    const docAttrs = docMatch ? docMatch[1] : "";
    const title = xmlAttr(docAttrs, "CCLISongTitle") || xmlAttr(docAttrs, "label") || xmlTagText(raw, "title") || titleFromFilename(filename);
    const author = xmlAttr(docAttrs, "CCLIAuthor") || xmlAttr(docAttrs, "CCLIArtistCredits") || xmlTagText(raw, "author");
    const ccli = (xmlAttr(docAttrs, "CCLISongNumber") || xmlTagText(raw, "ccli")).replace(/[^\d]/g, "");
    const year = xmlAttr(docAttrs, "CCLICopyrightYear");
    const pub = xmlAttr(docAttrs, "CCLIPublisher");
    const copyright = [year ? "© " + year : "", pub].filter(Boolean).join(" ").trim();

    const verses = [];
    const extractSlidesFromChunk = (chunk, groupLabel) => {
      const slides = xmlAllTags(chunk, "RVDisplaySlide");
      slides.forEach((sl) => {
        const slLabel = normalizeLabel(xmlAttr(sl.attrs, "label") || groupLabel);
        const texts = [];
        // ProPresenter 6: <NSString rvXMLIvarName="RTFData">base64</NSString>
        const nsStrings = xmlAllTags(sl.inner, "NSString");
        nsStrings.forEach((ns) => {
          const ivar = xmlAttr(ns.attrs, "rvXMLIvarName");
          if (/^RTFData$/i.test(ivar)) {
            const decoded = decodeBase64Utf8(ns.inner.trim());
            const plain = stripRtf(decoded);
            if (plain) texts.push(plain);
          } else if (/^PlainText$/i.test(ivar) && !texts.length) {
            const decoded = decodeBase64Utf8(ns.inner.trim()) || decodeXmlEntities(ns.inner.trim());
            const plain = stripRtf(decoded);
            if (plain) texts.push(plain);
          }
        });
        // ProPresenter 4/5: <RVTextElement ... RTFData="base64..." />
        if (!texts.length) {
          const elRe = /<RVTextElement([^>]*)(?:\/>|>([\s\S]*?)<\/RVTextElement>)/gi;
          let m;
          while ((m = elRe.exec(sl.inner))) {
            const rtfAttr = xmlAttr(m[1], "RTFData");
            const plainAttr = xmlAttr(m[1], "PlainText");
            if (rtfAttr) {
              const plain = stripRtf(decodeBase64Utf8(rtfAttr));
              if (plain) texts.push(plain);
            } else if (plainAttr) {
              const plain = stripRtf(decodeBase64Utf8(plainAttr) || plainAttr);
              if (plain) texts.push(plain);
            }
          }
        }
        const body = texts.join("\n").trim();
        if (body) verses.push({ label: slLabel, body: body });
      });
    };

    const groups = xmlAllTags(raw, "RVSlideGrouping");
    if (groups.length) {
      groups.forEach((g) => {
        const gLabel = normalizeLabel(xmlAttr(g.attrs, "name"));
        extractSlidesFromChunk(g.inner, gLabel);
      });
    } else {
      extractSlidesFromChunk(raw, "");
    }

    return {
      title: title,
      author: author,
      ccli: ccli,
      copyright: copyright,
      pd: false,
      verses: verses,
      format: "ProPresenter"
    };
  }

  // EasyWorship (.ewsx / .xml / .txt exports)
  function parseEasyWorship(text, filename) {
    const raw = String(text || "").replace(/\r\n/g, "\n").trim();

    // XML (.ewsx / .xml)
    if (raw.startsWith("<")) {
      const title = xmlTagText(raw, "Title") || xmlAttr(raw, "title") || titleFromFilename(filename);
      const author = xmlTagText(raw, "Author") || xmlTagText(raw, "Writer");
      const ccli = (xmlTagText(raw, "CCLI") || xmlTagText(raw, "CCLINumber") || xmlTagText(raw, "SongNumber")).replace(/[^\d]/g, "");
      const copyright = xmlTagText(raw, "Copyright");
      const lyricsTag = xmlTagText(raw, "Lyrics") || xmlTagText(raw, "Words") || xmlTagText(raw, "Text");
      const lyricsMatch = raw.match(/<(?:Lyrics|Words|Text)(?:\s[^>]*)?>([\s\S]*?)<\/(?:Lyrics|Words|Text)>/i);
      const lyricsRaw = lyricsMatch
        ? decodeXmlEntities(lyricsMatch[1].replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1").replace(/<br\s*\/?>/gi, "\n").replace(/<[^>]+>/g, ""))
        : lyricsTag;
      const plain = stripRtf(lyricsRaw);
      const verses = versesFromBlocks(blocksFromText(plain));
      return {
        title: title,
        author: author,
        ccli: ccli,
        copyright: copyright,
        pd: false,
        verses: verses,
        format: "EasyWorship"
      };
    }

    // Text export with Title:/Author:/Copyright:/CCLI: header block
    const lines = raw.split("\n");
    let title = "";
    let author = "";
    let ccli = "";
    let copyright = "";
    let idx = 0;

    while (idx < lines.length) {
      const t = lines[idx].trim();
      if (!t) { idx += 1; if (title || author || ccli || copyright) break; continue; }
      const hm = t.match(/^(Title|Song\s*Title|Author|Authors|Writer|Copyright|CCLI(?:\s*Song)?\s*#?|Song\s*Number)\s*:\s*(.*)$/i);
      if (hm) {
        const k = hm[1].toLowerCase().replace(/\s+/g, "");
        const v = hm[2].trim();
        if (k === "title" || k === "songtitle") title = v;
        else if (k === "author" || k === "authors" || k === "writer") author = author ? author + ", " + v : v;
        else if (k === "copyright") copyright = copyright ? copyright + "\n" + v : v;
        else if (k.startsWith("ccli") || k === "songnumber") ccli = v.replace(/[^\d]/g, "");
        idx += 1;
        continue;
      }
      break;
    }

    const body = lines.slice(idx).join("\n").trim();
    const verses = versesFromBlocks(blocksFromText(body));
    const finalVerses = verses.length ? verses : (body ? [{ label: "", body: body }] : []);
    return {
      title: title || titleFromFilename(filename),
      author: author,
      ccli: ccli,
      copyright: copyright,
      pd: false,
      verses: finalVerses,
      format: "EasyWorship"
    };
  }

  function detectFormat(text, filename) {
    const name = String(filename || "").toLowerCase();
    const raw = String(text || "").trim();

    if (/\.(pro4|pro5|pro6)$/i.test(name)) return "ProPresenter";
    if (/\.ewsx$/i.test(name)) return "EasyWorship";
    if (/\.usr$/i.test(name)) return "SongSelect";
    if (/\.(cho|chordpro)$/i.test(name)) return "ChordPro";
    if (/\.pro$/i.test(name)) {
      if (raw.startsWith("<") || (raw.startsWith("{") && !/^\{\s*(?:title|t|artist|subtitle|ccli|soc|sov)\s*:/i.test(raw))) {
        return "ProPresenter";
      }
      return "ChordPro";
    }
    if (/\.json$/i.test(name)) return "ProPresenter";
    if (/\.xml$/i.test(name) || raw.startsWith("<")) {
      if (/<RVPresentationDocument\b/i.test(raw)) return "ProPresenter";
      if (/<song\b[^>]*openlyrics/i.test(raw) || (/<properties\b/i.test(raw) && /<lyrics\b/i.test(raw))) return "OpenLyrics";
      if (/<(?:EasyWorship|Songs|Song)\b/i.test(raw)) return "EasyWorship";
      return "OpenLyrics";
    }
    if (/^(?:Title|Song\s*Title)\s*:/im.test(raw.slice(0, 400))) {
      return "EasyWorship";
    }
    return "SongSelect";
  }

  function parseSongFile(text, filename) {
    const name = String(filename || "");
    const fmt = detectFormat(text, name);
    if (fmt === "OpenLyrics") return parseOpenLyrics(text, name);
    if (fmt === "ProPresenter") return parseProPresenter(text, name);
    if (fmt === "EasyWorship") return parseEasyWorship(text, name);
    if (fmt === "ChordPro") return parseChordPro(text, name);
    return parseSongSelect(text, name);
  }

  function verseBodies(verses) {
    return (verses || []).map((v) => typeof v === "string" ? v : (v.body || "")).filter(Boolean);
  }

  function detectDuplicate(song, existing) {
    const list = existing || [];
    const ccli = String(song.ccli || "").trim();
    if (ccli) {
      const byCcli = list.find((s) => String(s.ccli || "").trim() === ccli);
      if (byCcli) return byCcli;
    }
    const title = String(song.title || "").trim().toLowerCase();
    if (!title) return null;
    return list.find((s) => String(s.title || "").trim().toLowerCase() === title) || null;
  }

  // Parse a batch of { name, text } files with deduplication against existing library AND within the batch.
  function parseSongBatch(entries, existing) {
    const seen = (existing || []).slice();
    const items = [];
    const ready = [];
    const duplicates = [];
    const failed = [];
    const byFormat = {};

    (entries || []).forEach((entry) => {
      const file = entry && entry.name ? entry.name : "";
      try {
        const song = parseSongFile(entry ? entry.text : "", file);
        if (!song || !song.verses || !song.verses.length) {
          failed.push({ file: file, reason: "empty" });
          items.push({ file: file, status: "failed", song: song });
          return;
        }
        const fmt = song.format || "SongSelect";
        const dup = detectDuplicate(song, seen);
        if (dup) {
          duplicates.push({ file: file, song: song, dup: dup, format: fmt });
          items.push({ file: file, status: "duplicate", song: song, dup: dup, format: fmt });
          return;
        }
        seen.push(song);
        byFormat[fmt] = (byFormat[fmt] || 0) + 1;
        ready.push({ file: file, song: song, format: fmt });
        items.push({ file: file, status: "ready", song: song, format: fmt });
      } catch (err) {
        failed.push({ file: file, reason: "error" });
        items.push({ file: file, status: "failed" });
      }
    });

    return {
      items: items,
      ready: ready,
      duplicates: duplicates,
      failed: failed,
      byFormat: byFormat
    };
  }

  const api = {
    SECTION_RE: SECTION_RE,
    isSectionLabel: isSectionLabel,
    stripChords: stripChords,
    stripRtf: stripRtf,
    parsePaste: parsePaste,
    parseSongSelect: parseSongSelect,
    parseChordPro: parseChordPro,
    parseOpenLyrics: parseOpenLyrics,
    parseProPresenter: parseProPresenter,
    parseEasyWorship: parseEasyWorship,
    detectFormat: detectFormat,
    parseSongFile: parseSongFile,
    parseSongBatch: parseSongBatch,
    verseBodies: verseBodies,
    detectDuplicate: detectDuplicate,
    normalizeLabel: normalizeLabel
  };

  root.SongImport = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
