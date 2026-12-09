/*
 * app.js — all the behavior of the site.
 *
 * How it works (read this first!):
 *  1. All your data lives in one object called `state`.
 *  2. `state` is saved to the browser's localStorage after every change (save()).
 *  3. render() redraws the screen from `state`. We never edit the page
 *     piece by piece. We change `state`, then call render(). This is the
 *     same idea that React is built on (you will learn it in week 11).
 */

// ---------- 1. State & storage ----------

const STORAGE_KEY = "codeJourney.v1";
const TOTAL_DAYS = 90;

// What a brand-new user starts with.
function defaultState() {
  return {
    startDate: todayISO(),
    dailyGoal: 3,      // hours per day. A tough plan needs real hours.
    topics: {},        // { topicId: { status: "done" | "skipped", notes: "..." } }
    log: [],           // [{ id, date, hours, topic, learned, struggles, link }]
  };
}

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    // Merge with defaults so new fields added later still exist.
    return Object.assign(defaultState(), saved || {});
  } catch (err) {
    console.error("Could not read saved data, starting fresh.", err);
    return defaultState();
  }
}

function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (err) {
    notify("Could not save in this browser. Use Settings → Backup to keep a copy.");
  }
}

// Show a short message at the bottom of the screen.
// (We don't use pop-up alerts because some embedded viewers block them.)
function notify(msg) {
  const el = $("#toast");
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(notify.timer);
  notify.timer = setTimeout(() => el.classList.remove("show"), 3000);
}

// Ask "are you sure?" without a pop-up: the first click arms the button,
// and a second click within 4 seconds returns true.
function confirmClick(btn, question) {
  if (btn.dataset.armed) return true;
  btn.dataset.armed = "1";
  const original = btn.textContent;
  btn.textContent = question;
  setTimeout(() => { delete btn.dataset.armed; btn.textContent = original; }, 4000);
  return false;
}

let state = load();

// ---------- 2. Small helpers ----------

// The date in "YYYY-MM-DD" format, using LOCAL time (not UTC).
function todayISO(d = new Date()) {
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

// Whole days between two "YYYY-MM-DD" strings.
function daysBetween(a, b) {
  const ms = new Date(b + "T00:00") - new Date(a + "T00:00");
  return Math.round(ms / 86400000);
}

// Escape user text before putting it in HTML. Without this, typing
// <script> in your log would run as code (an XSS bug, see week 11!).
function esc(str) {
  return String(str ?? "").replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

const $ = (sel) => document.querySelector(sel);

// Every topic as a flat list, with its week number attached.
const ALL_TOPICS = SYLLABUS.flatMap((w) => w.topics.map((t) => ({ ...t, week: w.week })));

function topicStatus(id) {
  return state.topics[id]?.status || "todo";
}

function setTopic(id, changes) {
  state.topics[id] = { ...(state.topics[id] || {}), ...changes };
  save();
  render();
}

// ---------- 3. Calculations ----------

function stats() {
  const finished = ALL_TOPICS.filter((t) => topicStatus(t.id) !== "todo").length;
  const totalHours = state.log.reduce((sum, e) => sum + Number(e.hours || 0), 0);
  const dayNumber = Math.min(TOTAL_DAYS, Math.max(1, daysBetween(state.startDate, todayISO()) + 1));

  // Streak: count back from today (or yesterday, if you haven't logged yet today).
  const logged = new Set(state.log.map((e) => e.date));
  let streak = 0;
  const d = new Date();
  if (!logged.has(todayISO(d))) d.setDate(d.getDate() - 1);
  while (logged.has(todayISO(d))) {
    streak++;
    d.setDate(d.getDate() - 1);
  }

  // Which week the calendar says you should be on (1–12).
  const scheduledWeek = Math.min(12, Math.ceil(dayNumber / 7.5));
  return { finished, total: ALL_TOPICS.length, totalHours, dayNumber, streak, scheduledWeek };
}

// ---------- 4. Rendering ----------

function render() {
  renderDashboard();
  renderSyllabus();
  renderLog();
  renderSettings();
}

function renderDashboard() {
  const s = stats();
  const pct = Math.round((s.finished / s.total) * 100);
  const expectedPct = Math.round((s.dayNumber / TOTAL_DAYS) * 100);
  const pace = pct >= expectedPct ? "On track" : `Behind (${expectedPct}% expected)`;

  $("#stats").innerHTML = [
    [`Day ${s.dayNumber}`, `of ${TOTAL_DAYS}`],
    [`${pct}%`, `${s.finished}/${s.total} topics · ${pace}`],
    [`${s.streak}`, "day streak"],
    [`${s.totalHours.toFixed(1)}h`, `studied (goal ${state.dailyGoal * TOTAL_DAYS}h)`],
  ].map(([num, label]) => `<div class="stat"><div class="num">${num}</div><div class="label">${esc(label)}</div></div>`).join("");

  // Today's focus = the first topic you haven't finished or skipped.
  const next = ALL_TOPICS.find((t) => topicStatus(t.id) === "todo");
  $("#today").innerHTML = next
    ? `<div class="muted">Week ${next.week} · on the calendar you should be in week ${s.scheduledWeek}</div>
       <h3>${esc(next.title)}</h3>
       <p>${esc(next.what)}</p>
       <div class="exercise"><b>Exercise:</b> ${esc(next.exercise)}</div>`
    : "<h3>You finished the whole syllabus. Ship your capstone!</h3>";

  // Heatmap: one cell per day of the 90-day plan.
  const hoursByDate = {};
  state.log.forEach((e) => (hoursByDate[e.date] = (hoursByDate[e.date] || 0) + Number(e.hours)));
  const cells = [];
  for (let i = 0; i < TOTAL_DAYS; i++) {
    const d = new Date(state.startDate + "T00:00");
    d.setDate(d.getDate() + i);
    const iso = todayISO(d);
    const h = hoursByDate[iso] || 0;
    const goal = state.dailyGoal;
    const level = h === 0 ? "" : h < goal / 2 ? "l1" : h < goal ? "l2" : "l3";
    const future = iso > todayISO() ? "future" : "";
    cells.push(`<div class="${level} ${future}" title="Day ${i + 1} · ${iso} · ${h}h"></div>`);
  }
  $("#heatmap").innerHTML = cells.join("");

  $("#weekBars").innerHTML = SYLLABUS.map((w) => {
    const done = w.topics.filter((t) => topicStatus(t.id) !== "todo").length;
    const p = Math.round((done / w.topics.length) * 100);
    return `<div class="bar-row"><span>Week ${w.week}</span><div class="bar"><div style="width:${p}%"></div></div><span>${p}%</span></div>`;
  }).join("");
}

// Remember which weeks are open so re-rendering doesn't collapse them.
const openWeeks = new Set();

function renderSyllabus() {
  $("#weeks").innerHTML = SYLLABUS.map((w) => {
    const statuses = w.topics.map((t) => topicStatus(t.id));
    const done = statuses.filter((x) => x !== "todo").length;
    const allSkipped = statuses.every((x) => x === "skipped");
    const badge = allSkipped ? `<span class="badge skipped">skipped</span>`
      : done === w.topics.length ? `<span class="badge done">complete</span>`
      : `<span class="badge">${done}/${w.topics.length}</span>`;

    const topics = w.topics.map((t) => {
      const st = topicStatus(t.id);
      const links = t.resources.map(([label, url]) =>
        `<a href="${esc(url)}" target="_blank" rel="noopener">${esc(label)}</a>`).join(" · ");
      return `
        <div class="topic ${st}">
          <h4>${esc(t.title)}</h4>
          <div>${esc(t.what)}</div>
          <div class="exercise"><b>Exercise:</b> ${esc(t.exercise)}</div>
          ${links ? `<div class="muted">Resources: ${links}</div>` : ""}
          <div class="actions">
            ${st === "todo"
              ? `<button class="small" data-action="done" data-id="${t.id}">Mark done</button>
                 <button class="small ghost" data-action="skip" data-id="${t.id}">I know this, skip</button>`
              : `<button class="small ghost" data-action="undo" data-id="${t.id}">Undo (${st})</button>`}
          </div>
          <textarea rows="2" placeholder="My notes on this topic..." data-notes="${t.id}">${esc(state.topics[t.id]?.notes)}</textarea>
        </div>`;
    }).join("");

    return `
      <details class="week card" data-week="${w.week}" ${openWeeks.has(w.week) ? "open" : ""}>
        <summary><h3>Week ${w.week}: ${esc(w.title)}</h3>${badge}</summary>
        <p class="muted">Based on: ${esc(w.basedOn)}</p>
        <p><b>Goal:</b> ${esc(w.goal)}</p>
        <button class="small ghost" data-action="${allSkipped ? "unskipWeek" : "skipWeek"}" data-week="${w.week}">
          ${allSkipped ? "Un-skip week" : "Skip whole week (I know it)"}</button>
        ${topics}
        <div class="exercise"><b>Week project:</b> ${esc(w.project)}</div>
      </details>`;
  }).join("");

  $("#weeks").classList.toggle("hide-finished", $("#hideFinished").checked);
}

function renderLog() {
  // Topic dropdown (only rebuilt once, it doesn't change).
  const sel = $("#topicSelect");
  if (!sel.options.length) {
    sel.innerHTML = `<option value="">(general / other)</option>` +
      ALL_TOPICS.map((t) => `<option value="${t.id}">W${t.week} · ${esc(t.title)}</option>`).join("");
  }

  const sorted = [...state.log].sort((a, b) => b.date.localeCompare(a.date));
  $("#entries").innerHTML = sorted.length ? sorted.map((e) => {
    const topic = ALL_TOPICS.find((t) => t.id === e.topic);
    const day = daysBetween(state.startDate, e.date) + 1;
    return `
      <div class="card entry">
        <h4><span>${esc(e.date)} · Day ${day} · ${esc(e.hours)}h</span>
          <button class="small ghost" data-action="deleteEntry" data-id="${e.id}">Delete</button></h4>
        ${topic ? `<div class="muted">Week ${topic.week}: ${esc(topic.title)}</div>` : ""}
        <p><b>Learned:</b> ${esc(e.learned)}</p>
        ${e.struggles ? `<p><b>Struggles:</b> ${esc(e.struggles)}</p>` : ""}
        ${e.link ? `<p><a href="${esc(e.link)}" target="_blank" rel="noopener">View code</a></p>` : ""}
      </div>`;
  }).join("") : `<p class="muted">No entries yet. Your first one starts the streak.</p>`;
}

function renderSettings() {
  $("#startDate").value = state.startDate;
  $("#dailyGoal").value = state.dailyGoal;
}

// ---------- 5. Event handlers ----------

// Tabs
document.querySelectorAll(".tab").forEach((btn) =>
  btn.addEventListener("click", () => {
    document.querySelectorAll(".tab, .panel").forEach((el) => el.classList.remove("active"));
    btn.classList.add("active");
    $("#" + btn.dataset.tab).classList.add("active");
  }));

// One listener for ALL buttons with data-action ("event delegation", week 9).
document.addEventListener("click", (ev) => {
  const btn = ev.target.closest("[data-action]");
  if (!btn) return;
  const { action, id } = btn.dataset;
  const week = SYLLABUS.find((w) => w.week === Number(btn.dataset.week));

  if (action === "done") setTopic(id, { status: "done", date: todayISO() });
  if (action === "skip") setTopic(id, { status: "skipped" });
  if (action === "undo") setTopic(id, { status: "todo" });
  if (action === "skipWeek" || action === "unskipWeek") {
    const status = action === "skipWeek" ? "skipped" : "todo";
    week.topics.forEach((t) => (state.topics[t.id] = { ...(state.topics[t.id] || {}), status }));
    save(); render();
  }
  if (action === "deleteEntry" && confirmClick(btn, "Click again to delete")) {
    state.log = state.log.filter((e) => e.id !== id);
    save(); render();
  }
});

// Keep track of which weeks are expanded.
document.addEventListener("toggle", (ev) => {
  const wk = Number(ev.target.dataset?.week);
  if (!wk) return;
  ev.target.open ? openWeeks.add(wk) : openWeeks.delete(wk);
}, true);

// Topic notes: save as you type, without re-rendering (so typing isn't interrupted).
document.addEventListener("input", (ev) => {
  const id = ev.target.dataset?.notes;
  if (!id) return;
  state.topics[id] = { ...(state.topics[id] || {}), notes: ev.target.value };
  save();
});

$("#hideFinished").addEventListener("change", renderSyllabus);
$("#expandAll").addEventListener("click", () => { SYLLABUS.forEach((w) => openWeeks.add(w.week)); renderSyllabus(); });
$("#collapseAll").addEventListener("click", () => { openWeeks.clear(); renderSyllabus(); });

// Daily log form
$("#logForm").date.value = todayISO();
$("#logForm").addEventListener("submit", (ev) => {
  ev.preventDefault(); // stop the browser from reloading the page
  const data = Object.fromEntries(new FormData(ev.target));
  state.log.push({ id: crypto.randomUUID(), ...data, hours: Number(data.hours) });
  save();
  ev.target.reset();
  ev.target.date.value = todayISO();
  render();
});

// Settings
$("#saveSettings").addEventListener("click", () => {
  state.startDate = $("#startDate").value || todayISO();
  state.dailyGoal = Number($("#dailyGoal").value) || 3;
  save(); render();
  notify("Settings saved.");
});

// Export: turn state into JSON text, show it, copy it, and try to download it.
$("#exportBtn").addEventListener("click", async () => {
  const json = JSON.stringify(state, null, 2);
  $("#backupText").value = json;
  try { await navigator.clipboard.writeText(json); notify("Backup copied to clipboard and shown in the box below."); }
  catch { notify("Backup shown in the box below. Copy it somewhere safe."); }
  const blob = new Blob([json], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `code-journey-backup-${todayISO()}.json`;
  a.click();
  URL.revokeObjectURL(a.href);
});

// Import: replace state with a backup (from a file or pasted text).
function importJSON(text) {
  try {
    const data = JSON.parse(text);
    if (!Array.isArray(data.log) || typeof data.topics !== "object") throw new Error("Not a valid backup");
    state = Object.assign(defaultState(), data);
    save(); render();
    notify("Progress imported.");
  } catch (err) {
    notify("Import failed: " + err.message);
  }
}
$("#importFile").addEventListener("change", async (ev) => {
  const file = ev.target.files[0];
  if (file) importJSON(await file.text());
  ev.target.value = "";
});
$("#importText").addEventListener("click", () => importJSON($("#backupText").value));

$("#resetBtn").addEventListener("click", (ev) => {
  if (confirmClick(ev.target, "Click again: this deletes ALL progress")) {
    state = defaultState();
    save(); render();
    notify("Everything was reset.");
  }
});

// ---------- 6. Start ----------
render();
