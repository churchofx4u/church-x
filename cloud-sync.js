/* Cloud Sync over free-tier Supabase (RPC + JSONB snapshot). Offline-first.
 * Loads vendor/supabase.js only when cloudSyncEnabled is true in config.js.
 * Schema: supabase/cloud-sync-schema.sql (paste into Supabase SQL Editor once).
 */
(function (global) {
  "use strict";

  const SCRIPT_SRC = "./vendor/supabase.js";
  const META_KEY = "churchx.cloudSync.meta";
  let loadPromise = null;
  let client = null;

  function tl(en, vars) {
    return typeof global.tl === "function" ? global.tl(en, vars) : String(en).replace(/\{(\w+)\}/g, (m, k) => (vars && k in vars ? vars[k] : m));
  }

  function configured() {
    return typeof global.wwmCloudSyncConfigured === "function" && global.wwmCloudSyncConfigured();
  }

  function online() {
    return typeof navigator === "undefined" || navigator.onLine !== false;
  }

  function loadSupabase() {
    if (!configured()) return Promise.reject(new Error("Cloud Sync is off."));
    if (global.supabase && global.supabase.createClient) return Promise.resolve(global.supabase);
    if (loadPromise) return loadPromise;
    loadPromise = new Promise((resolve, reject) => {
      const existing = document.querySelector("script[data-wwm-supabase]");
      if (existing) {
        existing.addEventListener("load", () => resolve(global.supabase));
        existing.addEventListener("error", () => reject(new Error("Could not load supabase.js")));
        return;
      }
      const s = document.createElement("script");
      s.src = SCRIPT_SRC;
      s.async = true;
      s.dataset.wwmSupabase = "1";
      s.onload = () => {
        if (!global.supabase || !global.supabase.createClient) {
          reject(new Error("supabase.js loaded without createClient"));
          return;
        }
        resolve(global.supabase);
      };
      s.onerror = () => {
        loadPromise = null;
        reject(new Error("Could not load vendor/supabase.js"));
      };
      document.head.appendChild(s);
    });
    return loadPromise;
  }

  function getClient() {
    return loadSupabase().then((sb) => {
      if (client) return client;
      const c = global.WWM_CONFIG || {};
      const url = String(c.supabaseUrl || "").trim().replace(/\/$/, "");
      const key = String(c.supabaseAnonKey || "").trim();
      client = sb.createClient(url, key, {
        auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false }
      });
      return client;
    });
  }

  function normalizeSyncCode(code) {
    return String(code || "").trim().toUpperCase().replace(/[^A-Z0-9-]/g, "").slice(0, 24);
  }

  function generateSyncCode() {
    const words = ["GRACE", "HOPE", "FAITH", "PEACE", "LIGHT", "ANCHOR", "RIVER", "STONE"];
    const w = words[Math.floor(Math.random() * words.length)];
    const n = String(1000 + Math.floor(Math.random() * 9000));
    return w + "-" + n;
  }

  function toHex(buffer) {
    return Array.from(new Uint8Array(buffer)).map((b) => b.toString(16).padStart(2, "0")).join("");
  }

  async function hashPassphrase(syncCode, passphrase) {
    const material = "wwm-cloud-sync-v1|" + normalizeSyncCode(syncCode) + "|" + String(passphrase || "");
    const data = new TextEncoder().encode(material);
    const digest = await crypto.subtle.digest("SHA-256", data);
    return toHex(digest);
  }

  function readMeta() {
    try {
      return JSON.parse(localStorage.getItem(META_KEY) || "null") || {};
    } catch (e) {
      return {};
    }
  }

  function writeMeta(patch) {
    const next = Object.assign({}, readMeta(), patch || {});
    localStorage.setItem(META_KEY, JSON.stringify(next));
    return next;
  }

  function snapshotFromState(state) {
    const s = state || {};
    return {
      version: 1,
      churchName: s.churchName || "",
      pastor: s.pastor || "",
      theme: s.theme || "midnight",
      size: s.size || "regular",
      services: s.services || [],
      activeId: s.activeId || null,
      songs: s.songs || [],
      roles: s.roles || {},
      templates: s.templates || [],
      guests: s.guests || [],
      usage: s.usage || [],
      usageConsent: !!s.usageConsent
    };
  }

  async function pushSnapshot(syncCode, passphrase, state) {
    if (!online()) {
      return { ok: false, offline: true, message: tl("You're offline — local changes stay safe until you reconnect.") };
    }
    const code = normalizeSyncCode(syncCode);
    if (!code || code.length < 4) return { ok: false, message: tl("Enter a Church Sync Code (for example GRACE-7429).") };
    if (!String(passphrase || "").trim()) return { ok: false, message: tl("Enter a passphrase (kept only on this device until you push).") };
    const passHash = await hashPassphrase(code, passphrase);
    const snapshot = snapshotFromState(state);
    const sb = await getClient();
    const { data, error } = await sb.rpc("upsert_church_snapshot", {
      p_sync_id: code,
      p_passcode_hash: passHash,
      p_snapshot: snapshot
    });
    if (error) {
      return { ok: false, message: tl("Cloud Sync could not push. Check the sync code, passphrase, and that the free-tier schema is installed.") };
    }
    const updatedAt = (data && data.updated_at) || new Date().toISOString();
    writeMeta({ syncCode: code, lastPushAt: updatedAt, lastSyncAt: updatedAt, lastAction: "push" });
    return { ok: true, updatedAt: updatedAt, message: tl("Pushed to cloud. Last synced {when}.", { when: formatWhen(updatedAt) }) };
  }

  async function pullSnapshot(syncCode, passphrase) {
    if (!online()) {
      return { ok: false, offline: true, message: tl("You're offline — local changes stay safe until you reconnect.") };
    }
    const code = normalizeSyncCode(syncCode);
    if (!code || code.length < 4) return { ok: false, message: tl("Enter a Church Sync Code (for example GRACE-7429).") };
    if (!String(passphrase || "").trim()) return { ok: false, message: tl("Enter a passphrase (kept only on this device until you push).") };
    const passHash = await hashPassphrase(code, passphrase);
    const sb = await getClient();
    const { data, error } = await sb.rpc("fetch_church_snapshot", {
      p_sync_id: code,
      p_passcode_hash: passHash
    });
    if (error) {
      return { ok: false, message: tl("Cloud Sync could not pull. Check the sync code, passphrase, and that the free-tier schema is installed.") };
    }
    if (!data || !data.snapshot) {
      return { ok: false, notFound: true, message: tl("No cloud snapshot found for that Church Sync Code.") };
    }
    const updatedAt = data.updated_at || new Date().toISOString();
    writeMeta({ syncCode: code, lastPullAt: updatedAt, lastSyncAt: updatedAt, lastAction: "pull" });
    return { ok: true, snapshot: data.snapshot, updatedAt: updatedAt, message: tl("Pulled from cloud. Last synced {when}.", { when: formatWhen(updatedAt) }) };
  }

  function formatWhen(iso) {
    try {
      const d = new Date(iso);
      if (Number.isNaN(d.getTime())) return String(iso || "");
      return d.toLocaleString();
    } catch (e) {
      return String(iso || "");
    }
  }

  function statusText() {
    if (!configured()) {
      return tl("Cloud Sync is ready but off. Church X pastes supabase/cloud-sync-schema.sql into the Supabase SQL Editor, then sets cloudSyncEnabled: true in config.js.");
    }
    const meta = readMeta();
    if (meta.lastSyncAt) {
      return tl("Last synced {when}.", { when: formatWhen(meta.lastSyncAt) });
    }
    return tl("Cloud Sync is on. Choose a Church Sync Code and passphrase, then Push or Pull.");
  }

  global.WwmCloudSync = {
    configured: configured,
    online: online,
    generateSyncCode: generateSyncCode,
    normalizeSyncCode: normalizeSyncCode,
    hashPassphrase: hashPassphrase,
    pushSnapshot: pushSnapshot,
    pullSnapshot: pullSnapshot,
    snapshotFromState: snapshotFromState,
    readMeta: readMeta,
    writeMeta: writeMeta,
    statusText: statusText,
    formatWhen: formatWhen
  };
})(typeof window !== "undefined" ? window : globalThis);
