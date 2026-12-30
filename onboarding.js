// First-run setup guide and styled dialogs. Loaded after app.js.

function closeOverlay(id) {
  const el = document.getElementById(id);
  if (el) el.remove();
}

function askDialog(opts, done) {
  closeOverlay("ask-dialog");
  const box = document.createElement("div");
  box.id = "ask-dialog";
  box.className = "overlay";
  box.setAttribute("role", "dialog");
  box.setAttribute("aria-modal", "true");
  box.setAttribute("aria-labelledby", "ask-title");
  box.innerHTML = `
    <section class="card overlay-card">
      <h2 id="ask-title">${escapeText(opts.title)}</h2>
      ${opts.body.map((p) => `<p class="lede">${escapeText(p)}</p>`).join("")}
      <div class="row overlay-actions">
        <button class="solid" id="ask-yes">${escapeText(opts.yes)}</button>
        <button class="ghost" id="ask-no">${escapeText(opts.no)}</button>
      </div>
    </section>`;
  document.body.appendChild(box);
  const answer = (value) => { closeOverlay("ask-dialog"); done(value); };
  box.querySelector("#ask-yes").onclick = () => answer(true);
  box.querySelector("#ask-no").onclick = () => answer(false);
  box.querySelector("#ask-yes").focus();
}

// Multi-choice confirm, same look as askDialog. choices: [{ id, label, solid? }]
// Calls done(choiceId). Cancel / Escape calls done(null).
function choiceDialog(opts, done) {
  closeOverlay("ask-dialog");
  const box = document.createElement("div");
  box.id = "ask-dialog";
  box.className = "overlay";
  box.setAttribute("role", "dialog");
  box.setAttribute("aria-modal", "true");
  box.setAttribute("aria-labelledby", "ask-title");
  const buttons = (opts.choices || []).map((c, i) =>
    `<button class="${c.solid ? "solid" : "ghost"}" data-choice="${escapeAttr(c.id)}" ${i === 0 ? 'id="ask-first"' : ""}>${escapeText(c.label)}</button>`
  ).join("");
  box.innerHTML = `
    <section class="card overlay-card">
      <h2 id="ask-title">${escapeText(opts.title)}</h2>
      ${(opts.body || []).map((p) => `<p class="lede">${escapeText(p)}</p>`).join("")}
      <div class="row overlay-actions" style="flex-wrap:wrap">${buttons}</div>
    </section>`;
  document.body.appendChild(box);
  const finish = (value) => {
    document.removeEventListener("keydown", onKey);
    closeOverlay("ask-dialog");
    done(value);
  };
  const onKey = (e) => { if (e.key === "Escape") finish(null); };
  document.addEventListener("keydown", onKey);
  box.querySelectorAll("[data-choice]").forEach((btn) => {
    btn.onclick = () => finish(btn.dataset.choice);
  });
  const first = box.querySelector("#ask-first");
  if (first) first.focus();
}

let wizardStep = 0;
let wizardFirst = false;
const WIZARD_STEPS = 4;

function openWizard(first) {
  wizardFirst = !!first;
  wizardStep = 0;
  paintWizard();
}

function endWizard(how) {
  if (!localStorage.getItem(FIRST_RUN)) localStorage.setItem(FIRST_RUN, how);
  save({ silentBackup: true });
  closeOverlay("wizard");
  view = "plan";
  render();
}

function loadSample() {
  const svc = sampleSunday();
  const roles = svc.roles;
  delete svc.roles;
  Object.keys(roles).forEach((k) => { if (!state.roles[k]) state.roles[k] = roles[k]; });
  if (wizardFirst) state.services = [svc];
  else state.services.unshift(svc);
  state.activeId = svc.id;
  save({ silentBackup: true });
}

function startBlank() {
  const svc = blankService();
  if (wizardFirst) state.services = [svc];
  else state.services.unshift(svc);
  state.activeId = svc.id;
  save({ silentBackup: true });
}

function wizardBody() {
  if (wizardStep === 0) return `
    ${langSwitchHtml()}
    <h2 id="wizard-title">${tl("Welcome. What is your church called?")}</h2>
    <p class="lede">${tl("The name is the title slide and the browser tab. You can change it on the Church screen.")}</p>
    <label for="wiz-name">${tl("Church name")}</label>
    <input id="wiz-name" value="${escapeAttr(state.churchName || "")}" placeholder="${escapeAttr(tl("Grace Community Church"))}">`;
  if (wizardStep === 1) return `
    <h2 id="wizard-title">${tl("Pick a look for the projector")}</h2>
    <p class="lede">${tl("This is the background behind the lyrics.")}</p>
    <div class="theme-grid">
      ${THEMES.map((t) => `<button type="button" class="theme-swatch ${t.id} ${state.theme === t.id ? "on" : ""}" data-wiz-theme="${t.id}"><span>${tl(t.name)}</span></button>`).join("")}
    </div>`;
  if (wizardStep === 2) return `
    <h2 id="wizard-title">${tl("Start with a sample Sunday?")}</h2>
    <p class="lede">${tl("Choose how you want your first Sunday order to start:")}</p>
    <p class="lede"><strong>${tl("Load sample Sunday")}</strong> — ${tl("A complete practice service with welcome, public-domain hymns, Psalm 23, sermon, offering, benediction, and run sheet roles. Edit or remove anything.")}</p>
    <p class="lede"><strong>${tl("Start blank")}</strong> — ${tl("An empty Sunday order ready for your own songs, scripture, and slides.")}</p>
    <div class="row overlay-actions">
      <button class="solid" id="wiz-sample">${tl("Load sample Sunday")}</button>
      <button class="ghost" id="wiz-blank">${tl("Start blank")}</button>
    </div>`;
  return `
    <h2 id="wizard-title">${tl("Try Present")}</h2>
    <p class="lede">${tl("Present opens the lyrics in a second window for the projector. This laptop keeps the run sheet. Rehearse shows it here on one screen.")}</p>
    <div class="keys">
      <p>${tl("<kbd>→</kbd> or <kbd>Space</kbd> next slide · <kbd>←</kbd> back")}</p>
      <p>${tl("<kbd>B</kbd> blacks the screen")}</p>
      <p>${tl("<kbd>T</kbd> shows the title")}</p>
      <p>${tl("<kbd>Esc</kbd> leaves")}</p>
    </div>
    <div class="row overlay-actions" style="flex-wrap:wrap">
      <button class="solid" id="wiz-rehearse">${tl("Rehearse now")}</button>
      <button class="ghost" id="wiz-tour">${tl("Take the 2-minute tour")}</button>
    </div>`;
}

function paintWizard() {
  let box = document.getElementById("wizard");
  if (!box) {
    box = document.createElement("div");
    box.id = "wizard";
    box.className = "overlay";
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-modal", "true");
    box.setAttribute("aria-labelledby", "wizard-title");
    document.body.appendChild(box);
  }
  const last = wizardStep === WIZARD_STEPS - 1;
  box.innerHTML = `
    <section class="card overlay-card">
      <div class="wizard-dots">${Array.from({ length: WIZARD_STEPS }, (_, i) => `<span class="${i === wizardStep ? "on" : ""}"></span>`).join("")}<small>${tl("Step {n} of {total}", { n: wizardStep + 1, total: WIZARD_STEPS })}</small></div>
      ${wizardBody()}
      <div class="row overlay-actions wizard-nav">
        <button class="ghost" id="wiz-back" ${wizardStep === 0 ? "disabled" : ""}>${tl("Back")}</button>
        <button class="ghost" id="wiz-skip">${tl("Skip")}</button>
        <button class="solid" id="wiz-next">${last ? tl("Start building Sunday") : tl("Next")}</button>
      </div>
    </section>`;
  const q = (id) => box.querySelector("#" + id);
  const keepName = () => {
    const input = q("wiz-name");
    if (input && input.value.trim()) state.churchName = input.value.trim();
  };
  const next = () => {
    keepName();
    save({ silentBackup: true });
    render();
    if (last) return endWizard("done");
    wizardStep += 1;
    paintWizard();
  };
  q("wiz-back").onclick = () => { keepName(); wizardStep -= 1; paintWizard(); };
  q("wiz-next").onclick = next;
  q("wiz-skip").onclick = () => {
    keepName();
    if (last) return endWizard("done");
    wizardStep += 1;
    paintWizard();
  };
  box.querySelectorAll("[data-wiz-theme]").forEach((btn) => btn.onclick = () => {
    state.theme = btn.dataset.wizTheme;
    save({ silentBackup: true });
    paintWizard();
  });
  if (q("wiz-name")) {
    q("wiz-name").onkeydown = (e) => { if (e.key === "Enter") next(); };
    q("wiz-name").focus();
  }
  if (q("wiz-sample")) q("wiz-sample").onclick = () => { loadSample(); next(); };
  if (q("wiz-blank")) q("wiz-blank").onclick = () => { startBlank(); next(); };
  if (q("wiz-rehearse")) q("wiz-rehearse").onclick = () => { endWizard("done"); openStage(true); };
  if (q("wiz-tour")) q("wiz-tour").onclick = () => {
    endWizard("done");
    if (typeof openTour === "function") openTour();
  };
}

function startLiveSundayDemo() {
  try { localStorage.setItem(FIRST_RUN, "1"); } catch (err) {}
  if (typeof sampleSunday === "function") {
    const s = sampleSunday();
    state.services = [s];
    state.activeId = s.id;
    if (!state.churchName) state.churchName = tl("Demo Church");
    save({ silentBackup: true });
  }
  view = "plan";
  if (typeof render === "function") render();
}

if (typeof isLiveDemo !== "undefined" && isLiveDemo && !isHouse && !isStage && !isRemote && !isLower) {
  startLiveSundayDemo();
} else if (!isHouse && !isStage && !isRemote && !isLower && isFirstRun) {
  openWizard(true);
}
