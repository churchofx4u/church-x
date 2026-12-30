// Worship With Me site config. Plain values only; loaded before app.js.
//
// WHAT CHURCH X SETS UP (no API keys needed, nothing secret here):
//   One-time gifts: X Money transfer link for @realchurchx. Paste into
//      donateStripeUrl (the key keeps its old name so nothing else breaks).
//   Stripe Dashboard -> Payment Links -> + New, twice:
//   1. Subscription: $9.00 USD, recurring monthly. Paste into stripe.monthly.url.
//   2. Subscription: $79.00 USD, recurring yearly. Paste into stripe.yearly.url.
//   Each Stripe URL looks like https://buy.stripe.com/... and is safe to publish.
//
// SUPPORT / DONATE
//   "Support the work" always shows and emails churchofx4u@gmail.com.
//   A one-time gift button shows only when donateEnabled is true AND
//   donateStripeUrl is the X Money transfer link (https://x.com/i/money/transfer/...)
//   or a https://buy.stripe.com/ link.
//
// BILLING (Pro) - ON (Church X approved).
//   billingEnabled is true now that Church X approved charging.
//   The Stripe Payment Links ($9/month and $79/year) are pasted below.
//   To turn billing off again, set billingEnabled: false.
//   Nothing billing-related renders while billingEnabled is false.
// VISITOR COUNTS (GoatCounter) - OFF while the code is empty.
// Church X: at https://www.goatcounter.com create a site, pick a site code
// (e.g. churchx → https://churchx.goatcounter.com), then paste that code into
// goatcounterCode below. Empty means the count.js script is never loaded and
// nothing is counted. No API key. Optional: in GoatCounter settings, tick
// "Ignore visits from …" / "Don't track me" so your own visits are skipped.
window.WWM_CONFIG = {
  goatcounterCode: "churchx", // GoatCounter site: https://churchx.goatcounter.com
  donateEnabled: true,
  donateStripeUrl: "https://x.com/i/money/transfer/realchurchx", // one-time gift on X Money (@realchurchx)
  billingEnabled: true,
  stripe: {
    monthly: { label: "$9 a month", url: "https://buy.stripe.com/3cI3cvc251UJ1fId7udby04" }, // $9/month
    yearly: { label: "$79 a year", url: "https://buy.stripe.com/28EaEX1nr56V4rU7Nadby05" }  // $79/year
  },
  // Phone remote (Supabase Realtime broadcast). ON: uses the free Supabase project below.
  // Church X: create a free Supabase project, enable Realtime, paste the project
  // URL and anon/publishable key below, then set remoteEnabled: true.
  // Leave empty / false → vendor/supabase.js is never loaded and no Supabase
  // network calls are made. Never put a service_role / secret key here.
  remoteEnabled: true,
  // Cloud Sync (free-tier Supabase). OFF until Church pastes supabase/cloud-sync-schema.sql
  // into the Supabase SQL Editor, then flips cloudSyncEnabled to true.
  cloudSyncEnabled: false,
  supabaseUrl: "https://ndmclmqfipdhhiickyhp.supabase.co",
  supabaseAnonKey: "sb_publishable_Zn3jvnbpt8l4I_LXoqh_Vw_LispOPz-"
};

window.wwmSupportHref = function () {
  const c = window.WWM_CONFIG || {};
  return "mailto:churchofx4u@gmail.com?subject=" + encodeURIComponent("Supporting Worship With Me");
};

window.wwmDonateUrl = function () {
  const c = window.WWM_CONFIG || {};
  const url = String(c.donateStripeUrl || "").trim();
  const ok = /^https:\/\/x\.com\/i\/money\/transfer\/[A-Za-z0-9_]+$/.test(url) || /^https:\/\/buy\.stripe\.com\//.test(url);
  return c.donateEnabled && ok ? url : "";
};

window.wwmBillingLinks = function () {
  const c = window.WWM_CONFIG || {};
  if (!c.billingEnabled || !c.stripe) return [];
  return [c.stripe.monthly, c.stripe.yearly].filter((p) => p && /^https:\/\/buy\.stripe\.com\//.test(p.url));
};

// True only when phone remote is opted in AND credentials are present.
window.wwmRemoteConfigured = function () {
  const c = window.WWM_CONFIG || {};
  if (!c.remoteEnabled) return false;
  const url = String(c.supabaseUrl || "").trim().replace(/\/$/, "");
  const key = String(c.supabaseAnonKey || "").trim();
  if (!/^https:\/\/[a-z0-9.-]+\.supabase\.co$/i.test(url)) return false;
  if (!key || key.length < 20) return false;
  if (/service_role|sb_secret_/i.test(key)) return false;
  return true;
};

// True only when Cloud Sync is opted in AND the same free Supabase credentials are present.
window.wwmCloudSyncConfigured = function () {
  const c = window.WWM_CONFIG || {};
  if (!c.cloudSyncEnabled) return false;
  const url = String(c.supabaseUrl || "").trim().replace(/\/$/, "");
  const key = String(c.supabaseAnonKey || "").trim();
  if (!/^https:\/\/[a-z0-9.-]+\.supabase\.co$/i.test(url)) return false;
  if (!key || key.length < 20) return false;
  if (/service_role|sb_secret_/i.test(key)) return false;
  return true;
};

// Load GoatCounter only when a site code is set. Safe to call more than once.
// The projector window (?screen=house) must NOT call this.
window.wwmGoatLoad = function () {
  const code = ((window.WWM_CONFIG || {}).goatcounterCode || "").trim();
  if (!code || !/^[a-z0-9-]+$/i.test(code)) return;
  if (document.querySelector("script[data-goatcounter]")) return;
  window.goatcounter = window.goatcounter || {};
  const s = document.createElement("script");
  s.async = true;
  s.src = "https://gc.zgo.at/count.js";
  s.dataset.goatcounter = "https://" + code + ".goatcounter.com/count";
  document.head.appendChild(s);
};

// Custom event. No-op if the script is blocked, offline, or counting is off.
window.wwmCountEvent = function (path, title) {
  try {
    if (window.goatcounter && typeof window.goatcounter.count === "function") {
      window.goatcounter.count({ path: path, title: title || path, event: true });
    }
  } catch (err) {}
};
