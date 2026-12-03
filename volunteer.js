// Volunteer mode (big-button Sunday screen) and the 2-minute guided tour.
// Loaded after app.js and onboarding.js. Plain JS, no network, no trackers.

const TOUR_KEY = "churchx.tour"; // "done" or "skipped" once seen; never auto-shows again

// Run fn once nothing modal is on screen: no setup guide, tour, or question
// dialog. Used so the tour and the first-Present usage note never stack.
// opts.forTour also waits until we are back on an editing screen (not
// Present, Volunteer mode, Rehearse, or the guest welcome page).
function whenOverlaysClear(fn, opts) {
  const forTour = !!(opts && opts.forTour);
  const clear = () => {
    if (document.getElementById("wizard") || document.getElementById("tour") || document.getElementById("ask-dialog")) return false;
    if (forTour) {
      const stage = document.getElementById("stage");
      if (stage && stage.classList.contains("on")) return false;
      if (view === "booth" || view === "volunteer" || view === "welcome") return false;
    }
    return true;
  };
  if (clear()) { fn(); return; }
  const timer = setInterval(() => {
    if (!clear()) return;
    clearInterval(timer);
    fn();
  }, 300);
}

/* ---------- Volunteer mode ---------- */

function volunteerView() {
  const service = active();
  const slides = slidesFor(service);
  const index = Math.max(0, Math.min(slideIndex, Math.max(0, slides.length - 1)));
  const current = titleCard
    ? { title: churchName(), body: service.name, kicker: tl("Title") }
    : (slides[index] || { title: tl("No slides yet"), body: tl("Add songs or words on Sunday.") });
  const next = slides[index + 1];
  const presenting = countingUsage;
  const blocked = presenting && (!houseWindow || houseWindow.closed);
  let projector;
  if (!presenting) projector = `<button type="button" class="solid vol-small" id="vol-present">${tl("Start projector")}</button>`;
  else if (blocked) projector = `<button type="button" class="solid vol-small" id="open-house">${tl("Open projector")}</button>`;
  else projector = `<span class="vol-status">${tl("Projector is on")}</span>`;
  return `
    <div class="vol" id="volunteer">
      <header class="vol-bar">
        <div class="vol-title">
          <b>${tl("Volunteer mode")}</b>
          <span>${escapeText(service.name)}${service.date ? " · " + escapeText(service.date) : ""}</span>
        </div>
        <div class="row vol-bar-actions">
          ${projector}
          <button type="button" class="ghost vol-small" id="vol-exit">${tl("Exit")}</button>
        </div>
      </header>
      ${presenting ? "" : `<p class="vol-hint">${tl("Press <b>Start projector</b> to put the slides on the big screen. You can practice the buttons here first.")}</p>`}
      <div class="vol-screens">
        <section class="vol-panel">
          <div class="vol-label">${tl("On screen now")}</div>
          <div id="vol-current" class="booth-slide vol-current ${escapeAttr(state.theme || "midnight")} ${black ? "is-blank" : ""}" aria-live="polite">
            ${black
              ? `<div class="kicker">${tl("Blank")}</div><h2>${tl("The screen is blank")}</h2><p>${tl("Press Show slide to bring it back.")}</p>`
              : `<div class="kicker">${escapeText(current.kicker || churchName())}</div><h2>${escapeText(current.title || "")}</h2><p>${escapeText(current.body || "")}</p>`}
          </div>
        </section>
        <section class="vol-panel vol-panel-next">
          <div class="vol-label">${tl("Up next")}</div>
          <div id="vol-next" class="vol-next">
            ${next
              ? `<div class="kicker">${escapeText(next.kicker || "")}</div><h3>${escapeText(next.title || "")}</h3><p>${escapeText(next.body || "")}</p>`
              : `<h3>${tl("End of service")}</h3><p>${tl("This is the last slide.")}</p>`}
          </div>
        </section>
      </div>
      <div class="vol-buttons">
        <button type="button" class="vol-btn vol-prev" id="vol-prev" ${index === 0 && !titleCard ? "disabled" : ""}><span aria-hidden="true">◀</span> ${tl("Previous")}</button>
        <button type="button" class="vol-btn vol-blank ${black ? "on" : ""}" id="vol-blank" aria-pressed="${black ? "true" : "false"}">${black ? tl("Show slide") : tl("Blank")}</button>
        <button type="button" class="vol-btn vol-go" id="vol-next-btn" ${index >= slides.length - 1 && !titleCard ? "disabled" : ""}>${tl("Next")} <span aria-hidden="true">▶</span></button>
      </div>
      <p class="vol-pos" id="vol-pos">${tl("Slide {n} of {total}", { n: slides.length ? index + 1 : 0, total: slides.length })} · ${tl("Keys:")} <kbd>→</kbd> ${tl("or")} <kbd>${tl("Space")}</kbd> ${tl("next,")} <kbd>←</kbd> ${tl("back,")} <kbd>${tl("B")}</kbd> ${tl("blank,")} <kbd>${tl("Esc")}</kbd> ${tl("exit.")} ${tl("On a touch screen you can also swipe the slide.")}</p>
    </div>`;
}

function volunteerBlank() {
  black = !black;
  titleCard = false;
  publishLive();
  if (document.querySelector("#stage").classList.contains("on")) paintSlide();
  render();
}

function bindVolunteer() {
  const byId = (id) => document.getElementById(id);
  if (!byId("volunteer")) return;
  byId("vol-prev").onclick = () => step(-1);
  byId("vol-next-btn").onclick = () => step(1);
  byId("vol-blank").onclick = volunteerBlank;
  byId("vol-exit").onclick = () => setView("plan");
  if (byId("vol-present")) byId("vol-present").onclick = () => startPresent("volunteer");
  // Swipe the current slide left/right on touch screens.
  const panel = byId("vol-current");
  let startX = null;
  let startY = null;
  panel.addEventListener("pointerdown", (e) => { startX = e.clientX; startY = e.clientY; });
  panel.addEventListener("pointerup", (e) => {
    if (startX === null) return;
    const dx = e.clientX - startX;
    const dy = e.clientY - startY;
    startX = null;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy)) step(dx < 0 ? 1 : -1);
  });
  panel.addEventListener("pointercancel", () => { startX = null; });
}

/* ---------- Guided tour (about 2 minutes) ---------- */

// tk() marks a step text for translation; it is shown through tl() when the tour is painted.
const tk = (text) => text;
const TOUR_STEPS = [
  {
    title: tk("A 2-minute tour"),
    body: [tk("Here is how a Sunday works in Worship With Me, one step at a time. It takes about two minutes."), tk("You can skip it now and replay it any time from Help.")],
    first: true
  },
  {
    target: "nav button[data-view='plan']",
    title: tk("1. Sunday is your order of service"),
    body: [tk("Pick or create a Sunday here. Each song, Bible passage, and words slide becomes slides on the projector, in order. Use Up and Down to move things.")]
  },
  {
    target: "#add-panel",
    title: tk("2. Add songs and scripture"),
    body: [tk("Choose a public-domain hymn, pick a Bible passage (it works offline), or type a words slide for the welcome or sermon title. Your own songs live on the Songs tab.")]
  },
  {
    target: "#present",
    title: tk("3. Present puts it on the projector"),
    body: [tk("Present opens a second window. Drag it onto the projector and make it full screen. This laptop keeps the controls."), tk("The very first time, it asks one quick yes-or-no question about a usage note. Answer once and it will not ask again.")]
  },
  {
    target: "#volunteer-mode",
    title: tk("4. Volunteer mode: just the big buttons"),
    body: [tk("Hand the laptop or a tablet to a volunteer and open Volunteer mode. They see what is on screen now, what comes next, and big Previous, Next, and Blank buttons. Nothing else to get wrong.")]
  },
  {
    title: tk("5. Keys and clickers"),
    body: [tk("The right arrow, the space bar, or a presentation clicker moves to the next slide. The left arrow goes back. B blanks the screen. Esc goes back to the order of service."), tk("Rehearse lets you practice on this one screen, and it never counts for the CCLI log.")]
  },
  {
    target: "nav button[data-view='help']",
    title: tk("6. Help is always here"),
    body: [tk("Step-by-step Sunday instructions, the setup guide, and this tour are on Help. That's it. You're ready for Sunday.")],
    last: true
  }
];

let tourStep = 0;

function markTour(how) {
  localStorage.setItem(TOUR_KEY, how);
}

function openTour() {
  closeOverlay("tour");
  tourStep = 0;
  if (view !== "plan") setView("plan");
  paintTour();
}

function endTour(how) {
  markTour(how);
  document.removeEventListener("keydown", tourKeys, true);
  window.removeEventListener("resize", placeTourSpot);
  window.removeEventListener("scroll", placeTourSpot, true);
  closeOverlay("tour");
}

function tourKeys(e) {
  if (!document.getElementById("tour")) return;
  if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); endTour("skipped"); }
}

function placeTourSpot() {
  const box = document.getElementById("tour");
  if (!box) return;
  const spot = box.querySelector(".tour-spot");
  const card = box.querySelector(".tour-card");
  const stepDef = TOUR_STEPS[tourStep];
  const el = stepDef && stepDef.target ? document.querySelector(stepDef.target) : null;
  if (!el || !el.getClientRects().length) {
    spot.hidden = true;
    box.classList.remove("tour-has-spot");
    card.classList.remove("tour-card-top");
    return;
  }
  const r = el.getBoundingClientRect();
  const pad = 6;
  spot.hidden = false;
  box.classList.add("tour-has-spot");
  spot.style.left = (r.left - pad) + "px";
  spot.style.top = (r.top - pad) + "px";
  spot.style.width = (r.width + pad * 2) + "px";
  spot.style.height = (r.height + pad * 2) + "px";
  // Keep the card away from the highlighted spot.
  card.classList.toggle("tour-card-top", r.top + r.height / 2 > window.innerHeight / 2);
}

// Scroll the highlighted thing into view without sliding the page sideways.
// Nav buttons scroll inside the nav strip; anything else lands just below the
// sticky top bar that phones and tablets show.
function bringIntoView(el) {
  if (!el) return;
  const nav = el.closest("nav");
  if (nav) {
    if (nav.scrollWidth > nav.clientWidth) {
      const r = el.getBoundingClientRect();
      const n = nav.getBoundingClientRect();
      if (r.left < n.left || r.right > n.right) nav.scrollLeft += r.left - n.left - 16;
    }
    return;
  }
  const rail = document.querySelector(".rail");
  let topBar = 0;
  if (rail && getComputedStyle(rail).position === "sticky" && rail.getBoundingClientRect().width >= window.innerWidth - 2) {
    topBar = rail.getBoundingClientRect().bottom;
  }
  const r = el.getBoundingClientRect();
  const want = topBar + 24;
  if (r.top < want || r.bottom > window.innerHeight * 0.55) {
    window.scrollBy({ top: r.top - want, left: 0 });
  }
}

function paintTour() {
  let box = document.getElementById("tour");
  const fresh = !box;
  if (!box) {
    box = document.createElement("div");
    box.id = "tour";
    box.className = "tour";
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-modal", "true");
    box.setAttribute("aria-labelledby", "tour-title");
    document.body.appendChild(box);
    document.addEventListener("keydown", tourKeys, true);
    window.addEventListener("resize", placeTourSpot);
    window.addEventListener("scroll", placeTourSpot, true);
  }
  const s = TOUR_STEPS[tourStep];
  const counted = TOUR_STEPS.length - 1; // the welcome card is not a numbered step
  box.innerHTML = `
    <div class="tour-spot" hidden></div>
    <section class="card overlay-card tour-card">
      ${s.first ? "" : `<div class="wizard-dots">${Array.from({ length: counted }, (_, i) => `<span class="${i === tourStep - 1 ? "on" : ""}"></span>`).join("")}<small>${tl("Step {n} of {total}", { n: tourStep, total: counted })}</small></div>`}
      ${s.first ? langSwitchHtml() : ""}
      <h2 id="tour-title">${escapeText(tl(s.title))}</h2>
      ${s.body.map((p) => `<p class="lede">${escapeText(tl(p))}</p>`).join("")}
      <div class="row overlay-actions wizard-nav">
        ${s.first
          ? `<button type="button" class="ghost" id="tour-skip">${tl("Skip tour")}</button><button type="button" class="solid" id="tour-next">${tl("Start tour")}</button>`
          : `<button type="button" class="ghost" id="tour-back">${tl("Back")}</button><button type="button" class="ghost" id="tour-skip">${tl("Skip tour")}</button><button type="button" class="solid" id="tour-next">${s.last ? tl("Done") : tl("Next")}</button>`}
      </div>
    </section>`;
  const q = (id) => box.querySelector("#" + id);
  q("tour-skip").onclick = () => endTour("skipped");
  q("tour-next").onclick = () => {
    if (s.last) return endTour("done");
    tourStep += 1;
    paintTour();
  };
  if (q("tour-back")) q("tour-back").onclick = () => { tourStep = Math.max(0, tourStep - 1); paintTour(); };
  bringIntoView(s.target ? document.querySelector(s.target) : null);
  placeTourSpot();
  q("tour-next").focus();
  if (fresh) box.querySelector(".tour-card").classList.add("tour-in");
}

// First run: show the tour once, after the setup guide (if any) is closed and
// never on top of Present, Rehearse, the usage-note question, or the guest page.
if (!isHouse && !isStage && !isRemote && !isLower && !localStorage.getItem(TOUR_KEY)) {
  whenOverlaysClear(() => {
    if (!localStorage.getItem(TOUR_KEY)) openTour(false);
  }, { forTour: true });
}
