/*
 * app.js: all the behavior of the site.
 *
 * How it works (read this first!):
 *  1. All your data lives in one object called `state`.
 *  2. `state` is saved to localStorage after every change (save()).
 *  3. render functions redraw the screen FROM state. We change state, then re-render.
 *     (React, which you'll learn in week 11, is built on this same idea.)
 *  4. The part of the URL after "#" decides which page is shown (route()).
 *     #home, #learn, #log, #setup, or a topic id such as #w1-binary to read a lesson.
 */

// ===================================================================
// 1. State and storage
// ===================================================================

const STORAGE_KEY = "codeJourney.v1";   // keep this key so old progress still loads
const DATA_VERSION = 11;                 // bump when the saved format changes, and add a step to migrate()
const APP_VERSION = 12;                  // shown in the footer; bump to show the "What's new" card again
const TOTAL_DAYS = 90;

function defaultState() {
  return {
    startDate: todayISO(),
    dailyGoal: 3,      // hours per day
    topics: {},        // { topicId: { status: "done" | "skipped" | "todo", notes, date } }
    log: [],           // [{ id, date, hours, topic, learned, struggles, link }]
    prefs: { fontSize: 18, hideFinished: false, zhHints: true },
    lastLesson: null,  // the lesson you opened most recently (for "Continue reading")
    tests: {},         // week placement tests: { weekNumber: { questionIndex: true/false } }
    review: {},        // spaced repetition: { "topicId#n": { box: 0-5, due: "YYYY-MM-DD" } }
    bookmarks: [],     // topic ids
    projects: {},      // { weekNumber: true } when the week project is finished
    reviewsDone: 0,    // how many flashcards you've graded (for achievements)
    playCode: null,    // your Playground draft (JavaScript)
    playPy: null,      // your Playground draft (Python)
    playLang: "py",
    welcomed: false,   // hide the welcome card once dismissed
    timer: { start: null, elapsed: 0 },   // study stopwatch (ms); start is a timestamp while running
    lastBackup: null,  // date of the last Export (for the backup reminder)
    nudgeSnooze: null, // date the backup reminder was dismissed
    readPos: {},       // { topicId: 0..1 } how far down each lesson you scrolled
    practice: {},      // { "topicId#n": { code, passed, helped, attempts, hints, date } }
    quiz: {},          // lesson quizzes: { topicId: { best, last, tries, date } }
    exams: { history: [], current: null, fixed: 0 },   // finished exams, the one in progress, mistakes cleared
    seenVersion: APP_VERSION,   // the last version whose "What's new" card you closed
    mistakes: {},      // the mistakes notebook: { "q:topicId#n" or "p:topicId#n": { n: times wrong, date } }
    session: null,     // the practice session in progress: { title, sub, keys: ["topicId#n"], idx, start, solvedAtStart }
    recent: [],        // lessons you opened most recently (for Jump to…), newest first
    name: "",          // the name printed on your certificate
    daily: null,       // today's daily challenge: { date, items, picks, streak, best, lastDone }
    version: DATA_VERSION,
  };
}

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
    return migrate(saved);
  } catch (err) {
    return defaultState();   // storage blocked or corrupted: start fresh
  }
}

// Bring saved data from any older version up to the current format.
function migrate(saved) {
  const fresh = defaultState();
  const isNew = Object.keys(saved).length === 0;
  const out = { ...fresh, ...saved, prefs: { ...fresh.prefs, ...(saved.prefs || {}) }, timer: { ...fresh.timer, ...(saved.timer || {}) },
    exams: { ...fresh.exams, ...(saved.exams || {}) } };
  if (!saved.version || saved.version < 5) {
    out.welcomed = !isNew;           // people upgrading from v1-v4 have already seen the site
    out.log = (out.log || []).map((e) => ({ ...e, hours: Number(e.hours) || 0 }));
  }
  if (!isNew && !saved.seenVersion) out.seenVersion = 5;   // you used an older version: show what's new
  out.version = DATA_VERSION;
  return out;
}

function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (err) {
    notify("Could not save in this browser. Use Setup → Backup to keep a copy.");
  }
}

let state = load();

// ===================================================================
// 2. Helpers
// ===================================================================

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => [...document.querySelectorAll(sel)];

// "YYYY-MM-DD" in LOCAL time. (toISOString() would use UTC and could give yesterday's date.)
function todayISO(d = new Date()) {
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function daysBetween(a, b) {
  return Math.round((new Date(b + "T00:00") - new Date(a + "T00:00")) / 86400000);
}

// Escape user text before inserting it into HTML. Prevents XSS (week 11!).
function esc(str) {
  return String(str ?? "").replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

// A short message at the bottom of the screen (embedded viewers may block alert()).
function notify(msg, action) {
  const el = $("#toast");
  el.textContent = msg;
  if (action) {                       // optional button, e.g. { label: "Undo", run: fn }
    const b = document.createElement("button");
    b.textContent = action.label;
    b.className = "toast-btn";
    b.onclick = () => { action.run(); el.classList.remove("show"); };
    el.append(" ", b);
  }
  el.classList.toggle("interactive", !!action);
  el.classList.add("show");
  clearTimeout(notify.timer);
  notify.timer = setTimeout(() => el.classList.remove("show"), action ? 6000 : 3000);
}

// "Are you sure?" without a pop-up: the first click arms the button, and a second click confirms.
function confirmClick(btn, question) {
  if (btn.dataset.armed) return true;
  btn.dataset.armed = "1";
  const original = btn.textContent;
  btn.textContent = question;
  setTimeout(() => { delete btn.dataset.armed; btn.textContent = original; }, 4000);
  return false;
}

// Flat list of every topic, with its week attached, plus a lookup table by id.
const ALL_TOPICS = SYLLABUS.flatMap((w) => w.topics.map((t) => ({ ...t, week: w.week })));
const TOPIC_BY_ID = Object.fromEntries(ALL_TOPICS.map((t) => [t.id, t]));
const WEEK_BY_NUM = Object.fromEntries(SYLLABUS.map((w) => [w.week, w]));

const topicStatus = (id) => state.topics[id]?.status || "todo";
const hasLesson = (id) => typeof LESSONS !== "undefined" && !!LESSONS[id];

// Reading time: lessons mix prose with code you must study, so assume about 110 words per minute.
function readingMinutes(id) {
  if (!hasLesson(id)) return 0;
  return Math.max(3, Math.round(LESSONS[id].split(/\s+/).length / 110));
}

// All "??? question" blocks of a lesson, as [{ q, a }] (used by week tests).
function lessonQuestions(id) {
  if (!hasLesson(id)) return [];
  const out = [];
  const lines = LESSONS[id].split("\n");
  lines.forEach((line, i) => {
    if (!line.startsWith("??? ")) return;
    const answer = [];
    for (let j = i + 1; j < lines.length && lines[j].trim() !== ""; j++) answer.push(lines[j]);
    out.push({ q: line.slice(4), a: answer.join("\n") });
  });
  return out;
}

function weekQuestions(week) {
  return WEEK_BY_NUM[week].topics.flatMap((t) => lessonQuestions(t.id).map((x) => ({ ...x, topic: t.id })));
}

// Inline-only Markdown (for short text such as questions): reuse the lesson renderer and strip the <p>.
const md1 = (text) => renderMarkdown(text).replace(/^<p>|<\/p>$/g, "");
// A question that may hold a code block (the "AI-written code" ones): full Markdown, with an optional prefix such as "3.".
function mdQ(text, prefix = "") {
  if (!String(text).includes("```")) return prefix + md1(text);
  return renderMarkdown(text).replace(/^<p>/, "<p>" + prefix);
}
// Just the first line of a question, for lists ("🤖 AI-written code. What's wrong?").
const qTitle = (text) => String(text).split("```")[0].trim();

function addDays(iso, n) {
  const d = new Date(iso + "T00:00");
  d.setDate(d.getDate() + n);
  return todayISO(d);
}

// ---- Spaced repetition (a simple Leitner system) ----
const INTERVALS = [1, 3, 7, 14, 30, 60];   // days until the next review, by box

// Cards come from lessons you've read, finished or skipped.
function reviewCards() {
  return ALL_TOPICS.filter((t) => state.topics[t.id]?.read || topicStatus(t.id) !== "todo")
    .flatMap((t) => lessonQuestions(t.id).map((x, n) => ({ ...x, key: `${t.id}#${n}`, topic: t })));
}
function dueCards() {
  const today = todayISO();
  return reviewCards().filter((c) => (state.review[c.key]?.due || today) <= today);
}

function setTopic(id, changes) {
  state.topics[id] = { ...(state.topics[id] || {}), ...changes };
  save();
  renderAll();
}

function statusChip(st) {
  if (st === "done") return `<span class="chip done">Done</span>`;
  if (st === "skipped") return `<span class="chip skipped">Skipped: I know it</span>`;
  return "";
}

// ===================================================================
// 3. Calculations
// ===================================================================

function stats() {
  const finished = ALL_TOPICS.filter((t) => topicStatus(t.id) !== "todo").length;
  const totalHours = state.log.reduce((sum, e) => sum + Number(e.hours || 0), 0);
  const dayNumber = Math.min(TOTAL_DAYS, Math.max(1, daysBetween(state.startDate, todayISO()) + 1));

  // Streak: consecutive days with a log entry, ending today (or yesterday if today isn't logged yet).
  const logged = new Set(state.log.map((e) => e.date));
  let streak = 0;
  const d = new Date();
  if (!logged.has(todayISO(d))) d.setDate(d.getDate() - 1);
  while (logged.has(todayISO(d))) { streak++; d.setDate(d.getDate() - 1); }

  const scheduledWeek = Math.min(12, Math.ceil(dayNumber / 7.5));
  return { finished, total: ALL_TOPICS.length, totalHours, dayNumber, streak, scheduledWeek };
}

// The longest run of consecutive days with a log entry (for achievements).
function longestStreak() {
  const days = [...new Set(state.log.map((e) => e.date))].sort();
  let best = 0, run = 0, prev = null;
  for (const d of days) {
    run = prev && daysBetween(prev, d) === 1 ? run + 1 : 1;
    best = Math.max(best, run);
    prev = d;
  }
  return best;
}

// ===================================================================
// 4. Rendering
// ===================================================================

// Render only the page you're looking at (faster), plus the Review badge in the header.
// Other pages render when you open them (see route()).
const RENDERERS = {
  home: () => renderHome(),
  learn: () => renderLearn(),
  review: () => renderReview(),
  log: () => { renderLog(); renderNotes(); },
  setup: () => renderSetup(),
  lesson: () => renderLesson(currentTopic),
  guide: () => renderGuide(),
  practice: () => renderPracticePage(),
  exams: () => renderExams(),
  exam: () => renderExam(),
  transcript: () => renderTranscript(),
  session: () => renderSession(),
  glossary: () => renderGlossary(),
  play: () => {},
};
function renderAll() {
  RENDERERS[currentView]?.();
  const due = dueCards().length || "";
  $$(".due-count").forEach((el) => (el.textContent = due));
}

function renderHome() {
  const s = stats();
  const pct = Math.round((s.finished / s.total) * 100);
  const expected = Math.round((s.dayNumber / TOTAL_DAYS) * 100);
  const last = TOPIC_BY_ID[state.lastLesson];
  // Prefer the lesson you were reading (if unfinished); otherwise the first unfinished topic.
  const next = (last && topicStatus(last.id) === "todo") ? last : ALL_TOPICS.find((t) => topicStatus(t.id) === "todo");
  const resuming = next && next === last;

  $("#welcome").innerHTML = state.welcomed ? "" : `<div class="card welcome">
    <h2 style="margin-top:0">Welcome to your 90-day journey</h2>
    <p>This is a demanding course: about <b>${state.dailyGoal} hours a day</b> for 12 weeks, from how computers work to shipping your own full-stack website.
      Every topic has a written lesson, lecture videos, check-yourself questions and an exercise.</p>
    <div class="form row-inline">
      <label>My start date <input type="date" id="wStart" value="${esc(state.startDate)}"></label>
      <label>Hours per day <input type="number" id="wGoal" min="0.5" max="16" step="0.5" value="${state.dailyGoal}"></label>
    </div>
    <p class="small muted">Already know some topics? Open <a href="#learn">Learn</a> and use <b>I know this</b>, or pass a <b>week exam</b> to skip the week.
      Read <a href="#guide">how to use this site</a> for the daily routine.</p>
    <div class="btn-row" style="margin:0"><button class="btn" data-action="welcomeDone">Start learning</button></div>
  </div>`;

  const news = Object.keys(NEWS).map(Number).filter((v) => v > (state.seenVersion || 0)).sort((a, b) => b - a).flatMap((v) => NEWS[v]).slice(0, 8);
  $("#news").innerHTML = state.welcomed && news.length ? `<div class="card news">
    <div class="news-head"><span class="chip accent">New in version ${APP_VERSION}</span><b>What's new since you last visited</b></div>
    <ul>${news.map((x) => `<li>${x}</li>`).join("")}</ul>
    <div class="btn-row" style="margin:0"><a class="btn small" href="#guide">Read the guide</a>
      <button type="button" class="btn small ghost" data-action="newsDone">Got it</button></div>
  </div>` : "";

  // Remind to back up once there's something worth keeping and the last backup is a week old.
  const hasData = state.log.length > 0 || Object.keys(state.topics).length > 0;
  const since = state.lastBackup ? daysBetween(state.lastBackup, todayISO()) : daysBetween(state.startDate, todayISO());
  const showNudge = hasData && since >= 7 && state.nudgeSnooze !== todayISO();
  $("#backupNudge").innerHTML = showNudge ? `<div class="card nudge">
    <div><b>Back up your progress</b><div class="small muted">${state.lastBackup ? `Your last backup was ${since} days ago.` : "You haven't made a backup yet."}
      Your progress lives only in this browser.</div></div>
    <div class="btn-row" style="margin:0"><button class="btn small" data-action="backupNow">Back up now</button>
      <button class="btn small ghost" data-action="snoozeNudge">Later</button></div></div>` : "";

  $("#hero").innerHTML = next ? `
    <div>
      <div class="eyebrow">Day ${s.dayNumber} of ${TOTAL_DAYS} · ${resuming ? "Continue reading" : "Up next"} · Week ${next.week}: ${esc(WEEK_BY_NUM[next.week].title)}</div>
      <h1>${esc(next.title)}</h1>
      <p class="what">${esc(next.what)}</p>
      <div class="btn-row">
        <a class="btn" href="#${next.id}">${hasLesson(next.id) ? `Read the lesson · ${readingMinutes(next.id)} min` : "Open topic"}</a>
        <button class="btn ghost" data-action="skip" data-id="${next.id}">I already know this</button>
      </div>
    </div>
    <div class="side">
      <b>Today's plan</b>
      <ol>
        <li>Read the lesson and answer its check-yourself questions.</li>
        <li>Take the quick quiz, then solve the practice exercises.</li>
        <li>Watch the week's lecture video if anything is unclear.</li>
        <li>Do the exercise, typing the code yourself.</li>
        <li>Commit your code to GitHub.</li>
        <li>Write today's entry in the <a href="#log">daily log</a>.</li>
      </ol>
    </div>`
    : `<div><div class="eyebrow">All topics finished</div><h1>Ship your capstone.</h1>
       <p class="what">You've completed or skipped every topic. Finish your own website and write a retrospective in the log.</p></div>`;

  // One-tap shortcuts to the things you do every day.
  const dueN = dueCards().length;
  const loggedToday = state.log.some((e) => e.date === todayISO());
  renderDaily();
  $("#quick").innerHTML = `
    <button class="qa-btn" data-action="timerToggle">${state.timer.start ? "⏸ Pause timer" : "⏱ Start study timer"}</button>
    <a class="qa-btn" href="#review">🗂 Review${dueN ? ` · <b>${dueN} due</b>` : " · all caught up"}</a>
    <a class="qa-btn" href="#log">${loggedToday ? "✓ Today is logged" : "✎ Write today's log"}</a>
    <a class="qa-btn" href="#practice">🧩 Practice · ${practiceTotals().solved}/${practiceTotals().total} solved</a>
    ${examQuick()}
    <a class="qa-btn" href="#play">▶ Playground</a>`;

  const readCount = ALL_TOPICS.filter((t) => state.topics[t.id]?.read).length;
  const pace = pct >= expected ? "on track" : `${expected}% expected by today`;
  $("#stats").innerHTML = [
    [`${pct}%`, `${s.finished} of ${s.total} topics · ${pace}`],
    [`${s.streak}`, s.streak === 1 ? "day streak" : "day streak"],
    [`${s.totalHours.toFixed(1)}h`, `studied · goal ${state.dailyGoal * TOTAL_DAYS}h`],
    [`${readCount}`, `${readCount === 1 ? "lesson" : "lessons"} read · ${state.log.length} log ${state.log.length === 1 ? "entry" : "entries"}`],
  ].map(([n, l]) => `<div class="stat"><div class="num">${n}</div><div class="label">${esc(l)}</div></div>`).join("");

  const hoursByDate = {};
  state.log.forEach((e) => (hoursByDate[e.date] = (hoursByDate[e.date] || 0) + Number(e.hours)));
  const today = todayISO();
  let cells = "";
  for (let i = 0; i < TOTAL_DAYS; i++) {
    const d = new Date(state.startDate + "T00:00");
    d.setDate(d.getDate() + i);
    const iso = todayISO(d);
    const h = hoursByDate[iso] || 0;
    const g = state.dailyGoal;
    const level = h === 0 ? "" : h < g / 2 ? "l1" : h < g ? "l2" : "l3";
    const extra = iso === today ? "today" : iso > today ? "future" : "";
    cells += `<div class="${level} ${extra}" title="Day ${i + 1} · ${iso} · ${h}h"></div>`;
  }
  $("#heatmap").innerHTML = cells;

  // This calendar week (Monday to Sunday).
  const now = new Date();
  const monday = addDays(today, -((now.getDay() + 6) % 7));
  const weekHours = state.log.filter((e) => e.date >= monday).reduce((a, e) => a + Number(e.hours), 0);
  const goal = state.dailyGoal * 7;
  const weekDone = Object.values(state.topics).filter((x) => x.status === "done" && x.date >= monday).length;
  const daysLogged = new Set(state.log.filter((e) => e.date >= monday).map((e) => e.date)).size;
  // Projected finish: at your average pace (topics finished per elapsed day), when is everything done?
  const elapsed = s.dayNumber;
  const rate = s.finished / elapsed;
  const left = s.total - s.finished;
  const finishText = left === 0 ? "Everything is finished!"
    : rate > 0 ? `At your pace you'll finish around <b>${esc(addDays(today, Math.ceil(left / rate)))}</b> (plan ends ${esc(addDays(state.startDate, TOTAL_DAYS - 1))}).`
    : "Finish a topic to see your projected end date.";
  $("#thisWeek").innerHTML = `
    <div class="bar-row"><span>Hours</span><div class="bar"><div style="width:${Math.min(100, (weekHours / goal) * 100)}%"></div></div><span>${weekHours.toFixed(1)}/${goal}</span></div>
    <p class="small" style="margin:.6rem 0 0">${daysLogged} of 7 days logged · ${weekDone} topic${weekDone === 1 ? "" : "s"} finished · ${dueCards().length} review cards due</p>
    <p class="small muted" style="margin:.4rem 0 0">${finishText}</p>
    ${nextExamHTML()}`;

  // Hours per plan week (12 bars).
  const perWeek = Array(12).fill(0);
  state.log.forEach((e) => {
    const wk = Math.floor(daysBetween(state.startDate, e.date) / 7.5);
    if (wk >= 0 && wk < 12) perWeek[wk] += Number(e.hours);
  });
  const maxH = Math.max(goal, ...perWeek) * 1.1;   // leave headroom above the tallest bar
  const AREA = 150;                                  // px of bar area (the chart is 180px incl. labels)
  $("#weekHours").innerHTML = perWeek.map((h, i) => `<div class="hcol" title="Week ${i + 1}: ${h.toFixed(1)}h">
      <div class="hbar ${i + 1 === s.scheduledWeek ? "now" : ""}" style="height:${Math.max(2, (h / maxH) * AREA)}px"></div>
      <span>${i + 1}</span></div>`).join("") +
    `<div class="goal-line" style="bottom:${22 + (goal / maxH) * AREA}px"><span>goal ${goal}h / week</span></div>`;

  renderTimer();

  // Achievements
  const read = ALL_TOPICS.filter((t) => state.topics[t.id]?.read).length;
  const exercises = ALL_TOPICS.filter((t) => state.topics[t.id]?.exercise).length;
  const projects = Object.values(state.projects).filter(Boolean).length;
  const weekDoneAny = SYLLABUS.some((w) => w.topics.every((t) => topicStatus(t.id) !== "todo"));
  const best = longestStreak();
  const badges = [
    ["First step", "Write your first log entry", state.log.length >= 1],
    ["Warming up", "3-day streak", best >= 3],
    ["Habit formed", "7-day streak", best >= 7],
    ["Unstoppable", "30-day streak", best >= 30],
    ["Bookworm", "Read 10 lessons", read >= 10],
    ["Scholar", "Read 40 lessons", read >= 40],
    ["Hands-on", "Finish 10 exercises", exercises >= 10],
    ["Builder", "Finish a week project", projects >= 1],
    ["Week one down", "Complete any whole week", weekDoneAny],
    ["Halfway", "Finish 50% of topics", s.finished >= s.total / 2],
    ["Memory palace", "Grade 50 review cards", state.reviewsDone >= 50],
    ["Century", "Study 100 hours", s.totalHours >= 100],
    ["Problem solver", "Solve 10 practice exercises", practiceTotals().solved >= 10],
    ["Practice makes perfect", "Solve 60 practice exercises", practiceTotals().solved >= 60],
    ["Completionist", "Solve every practice exercise", practiceTotals().solved === practiceTotals().total],
    ["Quiz whiz", "Score 4/4 on 20 lesson quizzes", Object.entries(state.quiz).filter(([id, q]) => q.best === quizFor(id).length).length >= 20],
    ["Exam ready", "Pass any week exam", SYLLABUS.some((w) => examPassed("week-" + w.week))],
    ["Six weeks strong", "Pass the mid-term exam", examPassed("mid")],
    ["Graduate", "Pass the final exam", examPassed("final")],
    ["Learn from mistakes", "Clear 20 questions from the mistakes notebook", (state.exams.fixed || 0) >= 20],
  ];
  $("#badges").innerHTML = badges.map(([name, how, got]) =>
    `<div class="badge ${got ? "got" : ""}" title="${esc(how)}"><span class="medal" aria-hidden="true">${got ? "★" : "☆"}</span>
      <div><b>${esc(name)}</b><div class="small muted">${esc(how)}</div></div></div>`).join("");

  // Today's hours ring, added to the plan card.
  const todayH = hoursByDate[today] || 0;
  const frac = Math.min(1, todayH / state.dailyGoal);
  const side = $("#hero .side");
  if (side) side.insertAdjacentHTML("afterbegin", `<div class="ring-row">
      <svg viewBox="0 0 44 44" width="64" height="64" aria-hidden="true">
        <circle cx="22" cy="22" r="18" fill="none" stroke="var(--line)" stroke-width="5"/>
        <circle cx="22" cy="22" r="18" fill="none" stroke="var(--accent)" stroke-width="5" stroke-linecap="round"
          stroke-dasharray="${(frac * 113.1).toFixed(1)} 113.1" transform="rotate(-90 22 22)"/>
      </svg>
      <div><b>${todayH.toFixed(1)} of ${state.dailyGoal} hours today</b><div class="small muted">${frac >= 1 ? "Goal reached!" : "Log your hours in the daily log."}</div></div>
    </div>`);

  $("#weekBars").innerHTML = SYLLABUS.map((w) => {
    const done = w.topics.filter((t) => topicStatus(t.id) !== "todo").length;
    const p = Math.round((done / w.topics.length) * 100);
    return `<div class="bar-row"><a href="#learn" data-open-week="${w.week}">Week ${w.week}</a>
      <div class="bar"><div style="width:${p}%"></div></div><span>${p}%</span></div>`;
  }).join("");
}

const openWeeks = new Set();

let learnVisited = false;
function renderLearn() {
  // The first time you open Learn, open the week you're working on.
  const nextTodo = ALL_TOPICS.find((t) => topicStatus(t.id) === "todo");
  if (!learnVisited && openWeeks.size === 0 && nextTodo) openWeeks.add(nextTodo.week);
  learnVisited = true;
  $("#weekIndex").innerHTML = SYLLABUS.map((w) => {
    const done = w.topics.every((t) => topicStatus(t.id) !== "todo");
    const cur = nextTodo && nextTodo.week === w.week;
    return `<button type="button" class="wk ${done ? "done" : ""} ${cur ? "cur" : ""}" data-jump-week="${w.week}"
      title="Week ${w.week}: ${esc(w.title)}${cur ? " (you are here)" : ""}">${done ? "✓" : ""}W${w.week}</button>`;
  }).join("");
  $("#weeks").innerHTML = SYLLABUS.map((w) => {
    const statuses = w.topics.map((t) => topicStatus(t.id));
    const done = statuses.filter((x) => x !== "todo").length;
    const allSkipped = statuses.every((x) => x === "skipped");
    const chip = allSkipped ? `<span class="chip skipped">Skipped</span>`
      : done === w.topics.length ? `<span class="chip done">Complete</span>`
      : `<span class="chip">${done} / ${w.topics.length}</span>`;

    const topics = w.topics.map((t) => {
      const st = topicStatus(t.id);
      const mins = readingMinutes(t.id);
      return `<div class="topic ${st}" data-topic="${t.id}">
        <div>
          <h4><a href="#${t.id}">${esc(t.title)}</a></h4>
          <p>${esc(t.what)}</p>
          <div class="small muted" style="margin-top:.3rem">${mins ? `${mins} min read` : "Lesson coming soon"}
            ${state.topics[t.id]?.read ? `<span class="chip accent">Read</span>` : ""}
            ${state.topics[t.id]?.exercise ? `<span class="chip done">Exercise done</span>` : ""}
            ${state.bookmarks.includes(t.id) ? `<span class="chip">★ Bookmarked</span>` : ""} ${statusChip(st)} ${practiceChip(t.id)} ${quizChip(t.id)}</div>
        </div>
        <div class="actions">
          <a class="btn small ghost" href="#${t.id}">${mins ? "Read" : "Open"}</a>
          ${st === "todo"
            ? `<button class="btn small ghost" data-action="done" data-id="${t.id}">Done</button>
               <button class="btn small ghost" data-action="skip" data-id="${t.id}">I know this</button>`
            : `<button class="btn small ghost" data-action="undo" data-id="${t.id}">Undo</button>`}
        </div>
      </div>`;
    }).join("");

    const videos = w.videos.map(([l, u]) => `<li><a href="${esc(u)}" target="_blank" rel="noopener">${esc(l)}</a></li>`).join("");
    return `<details class="week card" data-week="${w.week}" ${openWeeks.has(w.week) ? "open" : ""}>
      <summary>
        <span class="num">W${w.week}</span>
        <span><h3>${esc(w.title)}</h3><span class="sub"><span class="chip level">${LEVELS[w.week]}</span> ${esc(w.basedOn)}
          ${examPassed("week-" + w.week) ? ` <span class="chip done">✓ Exam ${examBest("week-" + w.week)}%</span>` : ""}</span></span>
        ${chip}
      </summary>
      <div class="week-body">
        ${weekDash(w)}
        <div class="week-meta">
          <div><b>Goal.</b> ${esc(w.goal)}</div>
          <div><b>Watch</b><ul>${videos}</ul></div>
        </div>
        <div class="btn-row">
          <button class="btn small ${done === w.topics.length && !examPassed("week-" + w.week) ? "" : "ghost"}" data-action="examIntro" data-exam="week-${w.week}">📝 Week ${w.week} exam${examBest("week-" + w.week) !== null ? ` · best ${examBest("week-" + w.week)}%` : ""}</button>
          <button class="btn small ghost" data-action="${allSkipped ? "unskipWeek" : "skipWeek"}" data-week="${w.week}">
            ${allSkipped ? "Un-skip this week" : "I know this whole week, skip it"}</button>
          ${weekQuestions(w.week).length ? `<button class="btn small ghost" data-action="testWeek" data-week="${w.week}">Self-graded test</button>` : ""}
          ${ALL_PRACTICE.some((x) => x.week === w.week) ? `<button class="btn small ghost" data-action="sessionStart" data-week="${w.week}">🧩 Practise the week, one by one</button>` : ""}
        </div>
        <div class="test-area" id="test-${w.week}">${testOpen.has(w.week) ? renderTest(w.week) : ""}</div>
        ${topics}
        <div class="project"><label class="check"><input type="checkbox" data-project="${w.week}" ${state.projects[w.week] ? "checked" : ""}>
          <span><b>Week project:</b> ${esc(w.project)}</span></label></div>
      </div>
    </details>`;
  }).join("");
  const marks = state.bookmarks.filter((id) => TOPIC_BY_ID[id]);
  $("#bookmarks").innerHTML = marks.length ? `<div class="card"><div class="panel-title">★ Bookmarked lessons</div>
    <div class="btn-row" style="margin:0">${marks.map((id) => `<a class="btn small ghost" href="#${id}">${esc(TOPIC_BY_ID[id].title)}</a>`).join("")}</div></div>` : "";
  $("#hideFinished").checked = state.prefs.hideFinished;
  $("#weeks").classList.toggle("hide-finished", state.prefs.hideFinished);
}

// ---- Week placement test: answer the week's check-yourself questions honestly. ----
const testOpen = new Set();

function renderTest(week) {
  const qs = weekQuestions(week);
  const marks = state.tests[week] || {};
  const answered = Object.keys(marks).length;
  const right = Object.values(marks).filter(Boolean).length;
  const pct = answered ? Math.round((right / qs.length) * 100) : 0;
  const finished = answered === qs.length;
  return `<div class="card test">
    <div class="panel-title">Placement test: week ${week}</div>
    <p class="small muted">Answer each question in your head (or on paper), reveal the answer, and be honest.
      Score 80% or more and you can skip the whole week.</p>
    ${qs.map((x, i) => `<div class="tq ${marks[i] === true ? "right" : marks[i] === false ? "wrong" : ""}">
      <details><summary>${i + 1}. ${md1(x.q)}</summary><div class="ans">${renderMarkdown(x.a)}</div></details>
      <div class="btn-row">
        <button class="btn small ghost" data-action="mark" data-week="${week}" data-q="${i}" data-ok="1">I got it right</button>
        <button class="btn small ghost" data-action="mark" data-week="${week}" data-q="${i}" data-ok="0">I missed it</button>
      </div></div>`).join("")}
    <div class="test-result">
      <b>${right} / ${qs.length} correct${finished ? ` · ${pct}%` : ` · ${qs.length - answered} left`}</b>
      ${finished && pct >= 80 ? `<button class="btn small" data-action="skipWeek" data-week="${week}">Passed. Skip this week</button>` : ""}
      ${finished && pct < 80 ? `<span class="muted small">Below 80%. Study this week; the lessons will be quick for you.</span>` : ""}
      <button class="btn small ghost" data-action="resetTest" data-week="${week}">Start over</button>
    </div>
  </div>`;
}

function renderLesson(id) {
  const t = TOPIC_BY_ID[id];
  const w = WEEK_BY_NUM[t.week];
  const st = topicStatus(id);
  const idx = ALL_TOPICS.findIndex((x) => x.id === id);
  const prev = ALL_TOPICS[idx - 1];
  const next = ALL_TOPICS[idx + 1];
  const mins = readingMinutes(id);
  resumeTarget = resumeAt(id);

  const body = hasLesson(id)
    ? `<div class="lesson-body" style="font-size:${state.prefs.fontSize}px">${renderMarkdown(LESSONS[id])}</div>`
    : `<div class="pending"><p class="lead">${esc(t.what)}</p>
       <p class="muted">The full written lesson for this topic is coming in a later version.
       Until then, use the videos and reading links below.</p></div>`;

  const link = ([l, u]) => `<li><a href="${esc(u)}" target="_blank" rel="noopener">${esc(l)}</a></li>`;

  $("#lesson").innerHTML = `
    <div class="crumbs"><a href="#learn" data-open-week="${w.week}" data-back-topic="${id}">Week ${w.week}: ${esc(w.title)}</a> · Topic ${w.topics.findIndex((x) => x.id === id) + 1} of ${w.topics.length}</div>
    ${weekStripHTML(id)}
    <h1>${esc(t.title)}</h1>
    <div class="lesson-meta">
      ${mins ? `<span class="chip accent">${mins} min read</span>` : ""}
      ${statusChip(st)}
      ${state.topics[id]?.read ? `<span class="chip accent">Read</span>` : ""}
      <span class="chip">Based on ${esc(w.basedOn)}</span>
      <span class="sizer" role="group" aria-label="Text size">
        <button class="btn small ghost" data-action="bookmark" data-id="${id}" aria-pressed="${state.bookmarks.includes(id)}">${state.bookmarks.includes(id) ? "★ Bookmarked" : "☆ Bookmark"}</button>
        <button class="btn small ghost" data-action="focus" title="Hide everything but the lesson (F)">Focus</button>
        <button class="btn small ghost" data-action="print">Print</button>
        <button class="btn small ghost" data-action="font" data-d="-1" aria-label="Smaller text">A−</button>
        <button class="btn small ghost" data-action="font" data-d="1" aria-label="Larger text">A+</button>
      </span>
    </div>
    ${resumeAt(id) ? `<button class="resume" data-action="resume">↓ Continue where you stopped (${Math.round(resumeAt(id) * 100)}%)</button>` : ""}
    <div id="toc"></div>
    ${body}
    ${quizSection(id)}
    <div class="card exercise">
      <div class="panel-title">Exercise: do it yourself</div>
      <div>${esc(t.exercise)}</div>
      <label class="check" style="margin-top:.8rem"><input type="checkbox" data-exercise="${id}" ${state.topics[id]?.exercise ? "checked" : ""}> I finished this exercise</label>
    </div>
    ${practiceSection(id)}
    <div class="res-grid">
      <div class="card"><div class="panel-title">Watch</div><ul>${w.videos.map(link).join("")}</ul></div>
      <div class="card"><div class="panel-title">Read more</div><ul>${t.resources.map(link).join("") || "<li class='muted'>Nothing extra needed.</li>"}</ul></div>
    </div>
    <div class="card checklist-card" id="checklist">${checklistHTML(id)}</div>
    <div class="card form">
      <label>My notes on this topic
        <textarea rows="3" data-notes="${id}" placeholder="Key ideas, questions, links to my code…">${esc(state.topics[id]?.notes)}</textarea></label>
      <div class="btn-row" style="margin:0">
        ${st === "todo"
          ? `${next ? `<button class="btn" data-action="doneNext" data-id="${id}">Mark as done &amp; go to next →</button>` : ""}
             <button class="btn ${next ? "ghost" : ""}" data-action="done" data-id="${id}">Mark as done</button>
             <button class="btn ghost" data-action="skip" data-id="${id}">I already know this</button>`
          : `<button class="btn ghost" data-action="undo" data-id="${id}">Mark as not done</button>`}
      </div>
    </div>
    <nav class="pager">
      ${prev ? `<a href="#${prev.id}"><div class="dir">← Previous</div>${esc(prev.title)}</a>` : "<span></span>"}
      ${next ? `<a class="next" href="#${next.id}"><div class="dir">Next →</div>${esc(next.title)}</a>` : ""}
    </nav>`;

  // The slim bar at the bottom: previous, how far you've read, next.
  $("#lessonBar").innerHTML = `
    ${prev ? `<a href="#${prev.id}" title="${esc(prev.title)}">← <span>Previous</span></a>` : `<span class="off">←</span>`}
    <a href="#learn" data-open-week="${w.week}" data-back-topic="${id}" class="mid">W${w.week} · ${w.topics.findIndex((x) => x.id === id) + 1}/${w.topics.length} · <span id="lessonPct">0%</span></a>
    ${next ? `<a href="#${next.id}" title="${esc(next.title)}"><span>Next</span> →</a>` : `<span class="off">→</span>`}`;

  // "On this page": buttons that scroll to each section (not #links, which would change the page).
  const heads = $$("#lesson .lesson-body h2");
  const pr = (quizFor(id).length ? `<li><button type="button" data-goto="quiz">Quick quiz (${quizFor(id).length})</button></li>` : "") +
    (practiceFor(id).length ? `<li><button type="button" data-goto="practice">Practice (${practiceFor(id).length})</button></li>` : "");
  $("#toc").innerHTML = heads.length > 2 ? `<details class="toc card" open><summary>On this page</summary><ol>${
    heads.map((h) => `<li><button type="button" data-goto="${h.id}">${esc(h.textContent)}</button></li>`).join("")}${pr}</ol></details>` : "";

  // A "Copy" button on every code block.
  $$("#lesson pre").forEach((pre) => {
    if (pre.closest("#quiz")) return;   // quiz code is to read, not to run (Run would give the answer away)
    const b = document.createElement("button");
    b.className = "copy";
    b.type = "button";
    b.textContent = "Copy";
    pre.appendChild(b);
    // Runnable examples get Run buttons: ```js (JavaScript) and ```py (Python, checked to run cleanly).
    // Other Python blocks (```python) are fragments, so they only get "Try in Playground".
    const lang = pre.dataset.lang;
    const runnable = lang === "js" || lang === "py";
    if (runnable || lang === "python") {
      const bar = document.createElement("div");
      bar.className = "run-bar";
      bar.dataset.lang = lang === "js" ? "js" : "py";
      bar.innerHTML = `${runnable ? `<button type="button" class="btn small" data-run>▶ Run</button>` : ""}
        ${lang === "py" ? `<button type="button" class="btn small ghost" data-trace title="Watch it run one line at a time, with the variables">👣 Step through</button>` : ""}
        <button type="button" class="btn small ghost" data-edit>${runnable ? "Edit in Playground" : "Try in Playground"}</button>`;
      const out = document.createElement("pre");
      out.className = "run-out";
      out.hidden = true;
      pre.after(bar, out);
    }
  });
  addTermHints($("#lesson .lesson-body"), id);
}

// Where to offer "Continue where you stopped": only if you're partway through.
let resumeTarget = 0;
function resumeAt(id) {
  const p = state.readPos[id] || 0;
  return p > 0.08 && p < 0.92 ? p : 0;
}

let revealed = false;

function renderReview() {
  const due = dueCards();
  const all = reviewCards();
  const nm = mistakeRefs().length;
  $("#reviewMistakes").innerHTML = nm ? `<div class="card nudge"><div><b>${nm} question${nm === 1 ? "" : "s"} in your mistakes notebook</b>
      <div class="small muted">Questions you got wrong in quizzes and exams. Get each one right to clear it.</div></div>
      <button type="button" class="btn small" data-action="examIntro" data-exam="mistakes">Practise them</button></div>` : "";
  $$(".due-count").forEach((el) => (el.textContent = due.length || ""));
  if (!all.length) {
    $("#reviewBox").innerHTML = `<div class="card"><p>No cards yet. Read a lesson to the end and its questions will be added here.</p>
      <a class="btn" href="#learn">Go to lessons</a></div>`;
    return;
  }
  if (!due.length) {
    const next = all.map((c) => state.review[c.key]?.due).filter(Boolean).sort()[0];
    $("#reviewBox").innerHTML = `<div class="card"><h3>All caught up</h3>
      <p>${all.length} cards in your deck.${next ? ` The next review is due ${esc(next)}.` : ""}</p></div>`;
    return;
  }
  const c = due[0];
  const box = state.review[c.key]?.box ?? 0;
  $("#reviewBox").innerHTML = `<div class="card flash">
    <div class="small muted">${due.length} due · Week ${c.topic.week}: <a href="#${c.topic.id}">${esc(c.topic.title)}</a> · box ${box + 1} of ${INTERVALS.length}</div>
    <div class="flash-q">${md1(c.q)}</div>
    ${revealed
      ? `<div class="flash-a">${renderMarkdown(c.a)}</div>
         <div class="btn-row">
           <button class="btn" data-action="grade" data-key="${esc(c.key)}" data-ok="1">I knew it</button>
           <button class="btn ghost" data-action="grade" data-key="${esc(c.key)}" data-ok="0">I didn't know it</button>
         </div>`
      : `<p class="muted small">Answer out loud or on paper first.</p><button class="btn" data-action="reveal">Show answer</button>`}
  </div>`;
}

function renderLog() {
  const sel = $("#topicSelect");
  if (!sel.options.length) {
    sel.innerHTML = `<option value="">General / other</option>` +
      ALL_TOPICS.map((t) => `<option value="${t.id}">W${t.week} · ${esc(t.title)}</option>`).join("");
  }
  const wsel = $("#logWeek");
  if (!wsel.options.length) {
    wsel.innerHTML = `<option value="">All weeks</option>` + SYLLABUS.map((w) => `<option value="${w.week}">Week ${w.week}</option>`).join("");
  }
  const q = $("#logSearch").value.trim().toLowerCase();
  const wk = wsel.value;
  const sorted = [...state.log]
    .filter((e) => !q || [e.learned, e.struggles, e.link, TOPIC_BY_ID[e.topic]?.title].join(" ").toLowerCase().includes(q))
    .filter((e) => !wk || String(TOPIC_BY_ID[e.topic]?.week) === wk)
    .sort((a, b) => b.date.localeCompare(a.date));
  $("#entries").innerHTML = sorted.length ? sorted.map((e) => {
    const t = TOPIC_BY_ID[e.topic];
    return `<div class="card entry">
      <header>
        <span class="when">${esc(e.date)} · Day ${daysBetween(state.startDate, e.date) + 1}</span>
        <span><span class="chip accent">${esc(e.hours)}h</span>
        <button class="btn small ghost" data-action="editEntry" data-id="${esc(e.id)}">Edit</button>
        <button class="btn small ghost" data-action="deleteEntry" data-id="${esc(e.id)}">Delete</button></span>
      </header>
      ${t ? `<div class="small"><a href="#${t.id}">Week ${t.week}: ${esc(t.title)}</a></div>` : ""}
      <div class="entry-md"><b>Learned</b>${renderMarkdown(String(e.learned || ""))}</div>
      ${e.struggles ? `<div class="entry-md"><b>Hard</b>${renderMarkdown(String(e.struggles))}</div>` : ""}
      ${e.link ? `<p><a href="${esc(e.link)}" target="_blank" rel="noopener">View code</a></p>` : ""}
    </div>`;
  }).join("") : `<p class="muted">${state.log.length ? "No entries match your search." : "No entries yet. Your first one starts the streak."}</p>`;
}

function renderNotes() {
  const noted = ALL_TOPICS.filter((t) => state.topics[t.id]?.notes?.trim());
  $("#notesList").innerHTML = noted.length ? noted.map((t) => `<div class="note-item">
      <a href="#${t.id}"><b>W${t.week} · ${esc(t.title)}</b></a>
      <div class="entry-md">${renderMarkdown(state.topics[t.id].notes)}</div></div>`).join("")
    : `<p class="muted small">No notes yet. Every lesson has a notes box at the bottom.</p>`;
}

// ---- Study timer (a stopwatch that survives page reloads) ----
function timerMs() {
  const t = state.timer;
  return t.elapsed + (t.start ? Date.now() - t.start : 0);
}
function fmtTime(ms) {
  const sec = Math.floor(ms / 1000);
  return [Math.floor(sec / 3600), Math.floor(sec / 60) % 60, sec % 60].map((n) => String(n).padStart(2, "0")).join(":");
}
function renderTimer() {
  const running = !!state.timer.start;
  $("#timer").innerHTML = `
    <div><div class="panel-title" style="margin:0">Study timer</div><div class="small muted">Keeps running if you close the page.</div></div>
    <div class="clock" id="clock" aria-live="off">${fmtTime(timerMs())}</div>
    <div class="btn-row" style="margin:0">
      <button class="btn small${running ? " ghost" : ""}" data-action="timerToggle">${running ? "Pause" : timerMs() ? "Resume" : "Start"}</button>
      <button class="btn small ghost" data-action="timerLog" ${timerMs() < 60000 ? "disabled" : ""}>Log this time</button>
      <button class="btn small ghost" data-action="timerReset" ${timerMs() ? "" : "disabled"}>Reset</button>
    </div>`;
}
setInterval(() => { if (state.timer.start && currentView === "home") $("#clock").textContent = fmtTime(timerMs()); }, 1000);

function renderSetup() {
  $("#startDate").value = state.startDate;
  $("#zhHints").checked = hintsOn();
  $("#dailyGoal").value = state.dailyGoal;
  const kb = (JSON.stringify(state).length / 1024).toFixed(1);
  const info = $("#storageInfo");
  const draw = (persisted) => {
    info.innerHTML = `<p style="margin-top:0">Saved data: <b>${kb} KB</b> · ${state.log.length} log ${state.log.length === 1 ? "entry" : "entries"} ·
      last backup: <b>${state.lastBackup ? esc(state.lastBackup) : "never"}</b></p>
      <p class="small" style="margin-bottom:0">${persisted
        ? "✓ This browser has promised to keep your data, even when space runs low."
        : `Some browsers (especially Safari) may delete site data you haven't used for a while.
           <button class="btn small ghost" data-action="persist">Ask the browser to keep my data</button>`}</p>`;
  };
  draw(false);
  navigator.storage?.persisted?.().then(draw, () => {});
  const standalone = matchMedia("(display-mode: standalone)").matches || navigator.standalone;
  $("#installState").textContent = standalone ? "✓ You're using the installed app." : "";
}

// ===================================================================
// 5. Routing: show the page named in the URL's #hash
// ===================================================================

let currentView = "home";
let currentTopic = null;

// Remember how far down each page you were, so Back returns you to the same place.
const scrollMem = {};
if ("scrollRestoration" in history) history.scrollRestoration = "manual";   // we restore it ourselves
let backToTopic = null;        // set by "Back to week": scroll Learn to that topic
let pendingPractice = null;    // set by practice links: scroll the lesson to that exercise
const viewKey = () => (currentView === "lesson" ? "lesson:" + currentTopic : currentView);

function route() {
  if (routed) scrollMem[viewKey()] = scrollY;
  closeMore();
  // Smooth cross-fade between pages where the browser supports it (and you haven't asked for less motion).
  const smooth = routed && document.startViewTransition && !matchMedia("(prefers-reduced-motion: reduce)").matches;
  smooth ? document.startViewTransition(showPage) : showPage();
}

function showPage() {
  const hash = decodeURIComponent(location.hash.slice(1)) || "home";
  const prevView = currentView;
  if (TOPIC_BY_ID[hash]) {
    currentView = "lesson";
    currentTopic = hash;
    if (state.lastLesson !== hash || state.recent[0] !== hash) {
      state.lastLesson = hash;
      state.recent = [hash, ...(state.recent || []).filter((x) => x !== hash)].slice(0, 6);
      save();
    }
    renderLesson(hash);
  } else {
    currentView = ["home", "learn", "practice", "exams", "exam", "transcript", "session", "glossary", "review", "play", "log", "setup", "guide"].includes(hash) ? hash : "home";
  }
  if (currentView !== "exam") { examShow = null; examIntro = null; }
  if (currentView !== "lesson") RENDERERS[currentView]();
  if (routed && prevView === "exam" && currentView !== "exam" && state.exams.current?.limit) notify("Your exam is still running: the clock doesn't stop. Use the button at the bottom to go back.");
  updateExamClock();
  $$(".view").forEach((v) => v.classList.toggle("active", v.id === "view-" + currentView));
  $$("[data-nav]").forEach((a) => {
    const on = a.dataset.nav === currentView || (currentView === "lesson" && a.dataset.nav === "learn") || (["exam", "transcript"].includes(currentView) && a.dataset.nav === "exams") || (currentView === "session" && a.dataset.nav === "practice");
    a.classList.toggle("active", on);
    on ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current");
  });
  $("#moreBtn").classList.toggle("active", ["exams", "exam", "transcript", "glossary", "play", "setup", "guide"].includes(currentView));
  $("#lessonBar").hidden = currentView !== "lesson";
  document.body.classList.toggle("in-lesson", currentView === "lesson");
  if (currentView !== "lesson") setFocusMode(false);
  const target = backToTopic && currentView === "learn" && $(`.topic[data-topic="${backToTopic}"]`);
  const prTarget = pendingPractice !== null && currentView === "lesson" && document.getElementById("pr-" + pendingPractice);
  pendingPractice = null;
  if (prTarget) {
    prTarget.scrollIntoView({ block: "start" });
  } else if (target) {
    target.scrollIntoView({ block: "center" });
    target.classList.add("flash");
    setTimeout(() => target.classList.remove("flash"), 1600);
  } else {
    window.scrollTo(0, ["lesson", "exam", "session"].includes(currentView) ? 0 : scrollMem[viewKey()] || 0);
  }
  backToTopic = null;
  // Move keyboard and screen-reader focus to the new page's heading.
  if (routed) $(`#view-${currentView} h1`)?.setAttribute("tabindex", "-1");
  if (routed) $(`#view-${currentView} h1`)?.focus({ preventScroll: true });
  routed = true;
}
let routed = false;
window.addEventListener("hashchange", route);

// ===================================================================
// 6. Events
// ===================================================================

// One click listener for every button with data-action ("event delegation", week 9).
document.addEventListener("click", async (ev) => {
  const weekLink = ev.target.closest("[data-open-week]");
  if (weekLink) {
    openWeeks.add(Number(weekLink.dataset.openWeek));
    backToTopic = weekLink.dataset.backTopic || null;
    renderLearn();
  }
  const jw = ev.target.closest("[data-jump-week]");
  if (jw) {
    const wk = Number(jw.dataset.jumpWeek);
    openWeeks.add(wk);
    renderLearn();
    $(`details[data-week="${wk}"]`)?.scrollIntoView({ behavior: "smooth", block: "start" });
    return;
  }
  if (ev.target.closest("#moreBtn")) { $("#moreSheet").hidden ? openMore() : closeMore(); return; }
  if (!ev.target.closest("#moreSheet")) closeMore();

  const copyBtn = ev.target.closest(".copy");
  if (copyBtn) {
    const code = copyBtn.parentElement.querySelector("code").textContent;
    try { await navigator.clipboard.writeText(code); copyBtn.textContent = "Copied"; }
    catch { copyBtn.textContent = "Select and copy"; }
    setTimeout(() => (copyBtn.textContent = "Copy"), 1500);
    return;
  }

  if (ev.target.closest("[data-skip]")) { $("#main").focus(); return; }

  const runBtn = ev.target.closest("[data-run]");
  if (runBtn) {
    const bar = runBtn.closest(".run-bar");
    const out = bar.nextElementSibling;
    out.hidden = false;
    const code = bar.previousElementSibling.querySelector("code").textContent;
    bar.dataset.lang === "js" ? runJS(code, out) : runPy(code, out);
    return;
  }
  const trBtn = ev.target.closest("[data-trace]");
  if (trBtn) {
    const bar = trBtn.closest(".run-bar");
    openTrace(bar.previousElementSibling.querySelector("code").textContent, bar.nextElementSibling);
    return;
  }
  const trRef = ev.target.closest("[data-trace-ref]");
  if (trRef) {
    const [t, n] = trRef.dataset.traceRef.split("#");
    const x = practiceFor(t)[Number(n)];
    if (x) openTrace(x.code, trRef.closest(".btn-row") || trRef);
    return;
  }
  const editBtn = ev.target.closest("[data-edit]");
  if (editBtn) {
    const bar = editBtn.closest(".run-bar");
    const code = bar.previousElementSibling.querySelector("code").textContent;
    state.playLang = bar.dataset.lang;
    if (state.playLang === "js") state.playCode = code; else state.playPy = code;
    save();
    location.hash = "play";
    return;
  }
  const pick = ev.target.closest("[data-lang-pick]");
  if (pick) { state.playLang = pick.dataset.langPick; save(); loadPlay(); return; }

  const prLink = ev.target.closest("[data-practice-link]");
  if (prLink) {
    pendingPractice = Number(prLink.dataset.practiceLink);
    if (location.hash === "#" + prLink.dataset.topic) { ev.preventDefault(); document.getElementById("pr-" + pendingPractice)?.scrollIntoView({ behavior: "smooth" }); pendingPractice = null; }
  }
  const pBtn = ev.target.closest("[data-p]");
  if (pBtn) { practiceAction(pBtn); return; }
  const qBtn = ev.target.closest("[data-quiz]");
  if (qBtn) { quizPick(qBtn); return; }

  const goto = ev.target.closest("[data-goto]");
  if (goto) { document.getElementById(goto.dataset.goto)?.scrollIntoView({ behavior: "smooth" }); return; }

  const btn = ev.target.closest("[data-action]");
  if (!btn) return;
  const { action, id } = btn.dataset;
  if (EXAM_ACTIONS.has(action)) { examAction(btn); return; }
  if (SESSION_ACTIONS.has(action)) { sessionAction(btn); return; }

  if (action === "done") {
    setTopic(id, { status: "done", date: todayISO() });
    const t = TOPIC_BY_ID[id];
    const nextT = ALL_TOPICS[ALL_TOPICS.findIndex((x) => x.id === id) + 1];
    const weekDone = WEEK_BY_NUM[t.week].topics.every((x) => topicStatus(x.id) !== "todo");
    const msg = weekDone ? `Week ${t.week} complete! Don't forget the week project.` : "Marked as done.";
    const left = practiceFor(id).filter((_, n) => !state.practice[`${id}#${n}`]?.passed).length;
    if (left && currentView === "lesson") notify(`${msg} ${left} practice exercise${left === 1 ? " is" : "s are"} waiting.`, { label: "Practice ↓", run: () => document.getElementById("practice")?.scrollIntoView({ behavior: "smooth" }) });
    else if (weekDone && !examPassed("week-" + t.week)) notify(`Week ${t.week} complete! Test yourself with the week exam.`, { label: "Week exam", run: () => openExamIntro("week-" + t.week) });
    else notify(msg, nextT ? { label: "Next lesson →", run: () => (location.hash = nextT.id) } : undefined);
  }
  if (action === "doneNext") {
    setTopic(id, { status: "done", date: todayISO() });
    const nextT = ALL_TOPICS[ALL_TOPICS.findIndex((x) => x.id === id) + 1];
    const wk = TOPIC_BY_ID[id].week;
    location.hash = nextT.id;
    if (weekFinished(wk) && !examPassed("week-" + wk)) notify(`Week ${wk} complete! Take the week exam before you go on?`, { label: "Week exam", run: () => openExamIntro("week-" + wk) });
    else notify("Marked as done. Here's the next lesson.");
  }
  if (action === "resume") {
    const max = document.documentElement.scrollHeight - innerHeight;
    window.scrollTo({ top: resumeTarget * max, behavior: "smooth" });
  }
  if (action === "nextPractice" || action === "randomPractice") {
    const todo = ALL_PRACTICE.filter((x) => !state.practice[x.key]?.passed);
    if (!todo.length) { notify("You've solved every exercise. Amazing!"); return; }
    // Prefer topics you've already studied; otherwise go in course order.
    const studied = todo.filter((x) => state.topics[x.topic]?.read || topicStatus(x.topic) !== "todo");
    const pool = studied.length ? studied : todo;
    const pick = action === "nextPractice" ? pool[0] : pool[Math.floor(Math.random() * pool.length)];
    pendingPractice = pick.n;
    location.hash = pick.topic;
  }
  if (action === "focus") setFocusMode(!document.body.classList.contains("focus"));
  if (action === "keys") { closeMore(); $("#keysDlg").showModal(); }
  if (action === "welcomeDone") {
    state.startDate = $("#wStart").value || todayISO();
    state.dailyGoal = Number($("#wGoal").value) || 3;
    state.welcomed = true;
    save(); renderAll();
    notify("All set. Your first lesson is below.");
  }
  if (action === "timerToggle") {
    const t = state.timer;
    if (t.start) { t.elapsed += Date.now() - t.start; t.start = null; } else { t.start = Date.now(); }
    save(); renderAll();
  }
  if (action === "backupNow") { location.hash = "setup"; setTimeout(() => $("#exportBtn").click(), 50); }
  if (action === "newsDone") { state.seenVersion = APP_VERSION; save(); renderHome(); }
  if (action === "snoozeNudge") { state.nudgeSnooze = todayISO(); save(); renderAll(); }
  if (action === "clearExams") {
    if (!confirmClick(btn, "Click again to delete all exam results")) return;
    state.exams = { history: [], current: null, fixed: 0 };
    state.mistakes = {};
    state.quiz = {};
    save(); renderAll(); updateExamClock();
    notify("Exam results, quiz scores and the mistakes notebook were cleared.");
  }
  if (action === "persist") {
    const ok = await navigator.storage?.persist?.();
    notify(ok ? "This browser will now keep your data." : "The browser said no. Install the app (Add to Home Screen) and keep making backups.");
    renderSetup();
  }
  if (action === "timerReset") { state.timer = { start: null, elapsed: 0 }; save(); renderTimer(); }
  if (action === "timerLog") {
    const hours = Math.round((timerMs() / 3600000) * 4) / 4 || 0.25;   // round to the nearest 15 minutes
    state.timer = { start: null, elapsed: 0 };
    save();
    location.hash = "log";
    form.hours.value = hours;
    form.topic.value = state.lastLesson || "";
    form.learned.focus();
    notify(`${hours}h added to the form. Write what you learned and save.`);
  }
  if (action === "skip") { setTopic(id, { status: "skipped" }); notify("Skipped. You can undo it from Learn."); }
  if (action === "undo") setTopic(id, { status: "todo" });
  if (action === "skipWeek" || action === "unskipWeek") {
    const status = action === "skipWeek" ? "skipped" : "todo";
    WEEK_BY_NUM[btn.dataset.week].topics.forEach((t) => (state.topics[t.id] = { ...(state.topics[t.id] || {}), status }));
    save(); renderAll();
  }
  if (action === "font") {
    state.prefs.fontSize = Math.min(24, Math.max(15, state.prefs.fontSize + Number(btn.dataset.d)));
    save();
    $("#lesson .lesson-body") && ($("#lesson .lesson-body").style.fontSize = state.prefs.fontSize + "px");
  }
  if (action === "testWeek") {
    const wk = Number(btn.dataset.week);
    testOpen.has(wk) ? testOpen.delete(wk) : testOpen.add(wk);
    renderLearn();
  }
  if (action === "mark") {
    const wk = btn.dataset.week;
    state.tests[wk] = { ...(state.tests[wk] || {}), [btn.dataset.q]: btn.dataset.ok === "1" };
    save(); renderLearn();
  }
  if (action === "resetTest") { delete state.tests[btn.dataset.week]; save(); renderLearn(); }
  if (action === "editEntry") startEdit(id);
  if (action === "bookmark") {
    state.bookmarks = state.bookmarks.includes(id) ? state.bookmarks.filter((x) => x !== id) : [...state.bookmarks, id];
    save(); renderAll();
  }
  if (action === "print") window.print();
  if (action === "reveal") { revealed = true; renderReview(); }
  if (action === "grade") {
    const key = btn.dataset.key;
    const old = state.review[key]?.box ?? 0;
    const box = btn.dataset.ok === "1" ? Math.min(INTERVALS.length - 1, old + 1) : 0;
    state.review[key] = { box, due: addDays(todayISO(), btn.dataset.ok === "1" ? INTERVALS[old] : 1) };
    revealed = false;
    state.reviewsDone = (state.reviewsDone || 0) + 1;
    save(); renderAll();
  }
  if (action === "deleteEntry") {
    const i = state.log.findIndex((e) => e.id === id);
    const [removed] = state.log.splice(i, 1);
    save(); renderAll();
    notify("Entry deleted.", { label: "Undo", run: () => { state.log.splice(i, 0, removed); save(); renderAll(); } });
  }
});

// Remember which weeks are expanded so re-rendering keeps them open.
document.addEventListener("toggle", (ev) => {
  const wk = Number(ev.target.dataset?.week);
  if (wk) ev.target.open ? openWeeks.add(wk) : openWeeks.delete(wk);
}, true);

// Checkboxes for exercises and week projects.
document.addEventListener("change", (ev) => {
  const ex = ev.target.dataset?.exercise;
  if (ex) setTopic(ex, { exercise: ev.target.checked });
  const pr = ev.target.dataset?.project;
  if (pr) { state.projects[pr] = ev.target.checked; save(); renderAll(); if (ev.target.checked) notify("Project finished. Great work!"); }
});
$("#logSearch").addEventListener("input", renderLog);
$("#practiceFilter").addEventListener("change", renderPracticePage);
$("#practiceType").addEventListener("change", renderPracticePage);
$("#logWeek").addEventListener("change", renderLog);

// Notes save as you type, without re-rendering (so the cursor doesn't jump).
document.addEventListener("input", (ev) => {
  const id = ev.target.dataset?.notes;
  if (!id) return;
  state.topics[id] = { ...(state.topics[id] || {}), notes: ev.target.value };
  save();
});

$("#hideFinished").addEventListener("change", (ev) => {
  state.prefs.hideFinished = ev.target.checked;
  save(); renderLearn();
});

// ---- Search: topic titles, descriptions and full lesson text ----
function snippet(text, q) {
  const i = text.toLowerCase().indexOf(q);
  if (i < 0) return "";
  const start = Math.max(0, i - 60);
  const raw = text.slice(start, i + q.length + 80).replace(/[#*`|>:?]/g, "").replace(/\s+/g, " ");
  return (start ? "…" : "") + esc(raw).replace(new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "ig"), (m) => `<mark>${m}</mark>`) + "…";
}

$("#search").addEventListener("input", (ev) => {
  const q = ev.target.value.trim().toLowerCase();
  if (q.length < 2) { $("#results").innerHTML = ""; return; }
  const hits = ALL_TOPICS.map((t) => {
    const inTitle = (t.title + " " + t.what).toLowerCase().includes(q);
    const lesson = hasLesson(t.id) ? LESSONS[t.id] : "";
    const inLesson = lesson.toLowerCase().includes(q);
    return (inTitle || inLesson) ? { t, score: inTitle ? 2 : 1, snip: inLesson ? snippet(lesson, q) : esc(t.what) } : null;
  }).filter(Boolean).sort((a, b) => b.score - a.score).slice(0, 12);
  $("#results").innerHTML = hits.length
    ? `<div class="card results">${hits.map((h) => `<a href="#${h.t.id}"><b>${esc(h.t.title)}</b>
        <span class="chip">Week ${h.t.week}</span><div class="small muted">${h.snip}</div></a>`).join("")}</div>`
    : `<p class="muted">Nothing found for "${esc(q)}".</p>`;
});

// ---- Keyboard shortcuts: "/" search, ← → previous/next lesson ----
document.addEventListener("keydown", (ev) => {
  if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === "k") { ev.preventDefault(); openJump(); return; }
  if (ev.key === "Escape" && document.body.classList.contains("focus")) { setFocusMode(false); return; }
  if (/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName) || ev.metaKey || ev.ctrlKey || ev.altKey) return;
  if (document.querySelector("dialog[open]")) return;
  if (currentView === "exam" && examKey(ev)) { ev.preventDefault(); return; }
  const pages = ["home", "learn", "practice", "exams", "review", "play", "log", "setup"];
  if (/^[1-8]$/.test(ev.key)) { location.hash = pages[Number(ev.key) - 1]; return; }
  if (ev.key === "?") { $("#keysDlg").showModal(); return; }
  if ((ev.key === "f" || ev.key === "F") && currentView === "lesson") { setFocusMode(!document.body.classList.contains("focus")); return; }
  if (ev.key === "/") { ev.preventDefault(); location.hash = "learn"; setTimeout(() => $("#search").focus(), 0); }
  if (currentView === "lesson" && (ev.key === "ArrowLeft" || ev.key === "ArrowRight")) {
    const idx = ALL_TOPICS.findIndex((t) => t.id === currentTopic);
    const target = ALL_TOPICS[idx + (ev.key === "ArrowRight" ? 1 : -1)];
    if (target) location.hash = target.id;
  }
});

// ---- Reading progress bar, and marking a lesson as "read" once you reach its end ----
let savePosTimer = null;
window.addEventListener("scroll", () => {
  $("#toTop").hidden = scrollY < innerHeight * 1.5;
}, { passive: true });
window.addEventListener("scroll", () => {
  const bar = $("#readbar");
  if (currentView !== "lesson") { bar.style.width = "0"; return; }
  const max = document.documentElement.scrollHeight - innerHeight;
  const pct = max > 0 ? Math.min(1, scrollY / max) : 1;
  bar.style.width = pct * 100 + "%";
  const pctEl = $("#lessonPct");
  if (pctEl) pctEl.textContent = Math.round(pct * 100) + "%";
  // Remember your place (saved at most once a second).
  if (pct > 0.03 && Math.abs((state.readPos[currentTopic] || 0) - pct) > 0.02) {
    state.readPos[currentTopic] = Math.round(pct * 100) / 100;
    clearTimeout(savePosTimer);
    savePosTimer = setTimeout(save, 1000);
  }
  const qs = $("#lesson #check-yourself");
  const reachedEnd = qs ? qs.getBoundingClientRect().top < innerHeight : pct > 0.9;
  if (reachedEnd && hasLesson(currentTopic) && !state.topics[currentTopic]?.read) {
    state.topics[currentTopic] = { ...(state.topics[currentTopic] || {}), read: true };
    save();
    // Only add the "Read" label: redrawing the lesson would interrupt you mid-exercise.
    $("#lesson .lesson-meta .sizer")?.insertAdjacentHTML("beforebegin", `<span class="chip accent">Read</span>`);
    refreshChecklist();
    notify(practiceFor(currentTopic).length ? "Lesson read. Now try the practice exercises!" : "Lesson read. Now try the exercise!");
  }
}, { passive: true });
$("#expandAll").addEventListener("click", () => { SYLLABUS.forEach((w) => openWeeks.add(w.week)); renderLearn(); });
$("#collapseAll").addEventListener("click", () => { openWeeks.clear(); renderLearn(); });

const form = $("#logForm");
form.date.value = todayISO();
let editingId = null;          // set while editing an existing entry

function startEdit(id) {
  const e = state.log.find((x) => x.id === id);
  if (!e) return;
  editingId = id;
  for (const k of ["date", "hours", "topic", "learned", "struggles", "link"]) form[k].value = e[k] ?? "";
  form.querySelector("button[type=submit]").textContent = "Update entry";
  form.scrollIntoView({ behavior: "smooth" });
}

form.addEventListener("submit", (ev) => {
  ev.preventDefault();                       // stop the browser from reloading the page
  const data = Object.fromEntries(new FormData(form));
  data.hours = Number(data.hours);
  if (editingId) {
    state.log = state.log.map((e) => (e.id === editingId ? { ...e, ...data } : e));
    editingId = null;
    form.querySelector("button[type=submit]").textContent = "Save entry";
    notify("Entry updated.");
  } else {
    state.log.push({ id: String(Date.now()) + Math.random().toString(16).slice(2, 6), ...data });
    notify("Entry saved. Keep the streak going!");
  }
  save();
  form.reset();
  form.date.value = todayISO();
  renderAll();
});

$("#saveSettings").addEventListener("click", () => {
  state.startDate = $("#startDate").value || todayISO();
  state.dailyGoal = Number($("#dailyGoal").value) || 3;
  save(); renderAll();
  notify("Settings saved.");
});

$("#exportBtn").addEventListener("click", async () => {
  state.lastBackup = todayISO();
  save();
  const json = JSON.stringify(state, null, 2);
  $("#backupText").value = json;
  renderAll();
  try { await navigator.clipboard.writeText(json); notify("Backup copied to clipboard and shown below."); }
  catch { notify("Backup shown in the box below. Copy it somewhere safe."); }
  try {                                      // downloads may be blocked in embedded viewers
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([json], { type: "application/json" }));
    a.download = `code-journey-backup-${todayISO()}.json`;
    a.click();
  } catch {}
});

// Combine a backup with what's already here, so importing never loses anything.
function mergeState(cur, inc) {
  const out = { ...cur };
  const ids = new Set(cur.log.map((e) => e.id));
  out.log = [...cur.log, ...inc.log.filter((e) => !ids.has(e.id))];
  out.topics = { ...inc.topics };
  for (const [id, mine] of Object.entries(cur.topics)) {
    const theirs = inc.topics[id] || {};
    out.topics[id] = {
      ...theirs, ...mine,
      status: mine.status && mine.status !== "todo" ? mine.status : theirs.status || mine.status,
      read: mine.read || theirs.read,
      exercise: mine.exercise || theirs.exercise,
      notes: [theirs.notes, mine.notes].filter((x) => x?.trim()).filter((x, i, a) => a.indexOf(x) === i).join("\n\n"),
    };
  }
  out.review = { ...inc.review };
  for (const [k, v] of Object.entries(cur.review)) if (!out.review[k] || v.box >= out.review[k].box) out.review[k] = v;
  out.bookmarks = [...new Set([...cur.bookmarks, ...inc.bookmarks])];
  out.projects = { ...inc.projects };
  for (const [k, v] of Object.entries(cur.projects)) out.projects[k] = v || out.projects[k];
  out.tests = { ...inc.tests, ...cur.tests };
  out.practice = { ...(inc.practice || {}) };
  for (const [k, v] of Object.entries(cur.practice || {})) {
    const t = out.practice[k] || {};
    out.practice[k] = { ...t, ...v, passed: !!(v.passed || t.passed), attempts: Math.max(v.attempts || 0, t.attempts || 0),
      helped: (v.passed && !v.helped) || (t.passed && !t.helped) ? false : !!(v.helped || t.helped) };
  }
  out.name = cur.name || inc.name || "";
  out.quiz = { ...(inc.quiz || {}) };
  for (const [k, v] of Object.entries(cur.quiz || {})) if (!out.quiz[k] || v.best >= out.quiz[k].best) out.quiz[k] = v;
  const seen = new Set((cur.exams?.history || []).map((e) => e.at));
  out.exams = { ...cur.exams,
    history: [...(cur.exams?.history || []), ...(inc.exams?.history || []).filter((e) => !seen.has(e.at))].sort((a, b) => a.at - b.at).slice(-150),
    fixed: Math.max(cur.exams?.fixed || 0, inc.exams?.fixed || 0) };
  out.mistakes = { ...(inc.mistakes || {}) };
  for (const [k, v] of Object.entries(cur.mistakes || {})) out.mistakes[k] = !out.mistakes[k] || v.n >= out.mistakes[k].n ? v : out.mistakes[k];
  out.reviewsDone = Math.max(cur.reviewsDone || 0, inc.reviewsDone || 0);
  out.startDate = [cur.startDate, inc.startDate].sort()[0];
  out.welcomed = true;
  return out;
}

function importJSON(text) {
  try {
    const data = JSON.parse(text);
    if (!Array.isArray(data.log) || typeof data.topics !== "object") throw new Error("not a valid backup");
    const incoming = migrate(data);
    const merge = $("#importMerge")?.checked;
    state = merge ? mergeState(state, incoming) : incoming;
    save(); renderAll();
    notify(merge ? `Backup merged: ${incoming.log.length} log entries checked, nothing deleted.` : "Progress imported.");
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
    save(); renderAll();
    notify("Everything was reset.");
  }
});

// ===================================================================
// 7. Running JavaScript safely in a Web Worker
// ===================================================================
// The code runs in a separate thread with no access to the page, and we stop it after 4 seconds
// (so an infinite loop can't freeze the site). console.log is redirected back to us.
const WORKER_PRELUDE = `"use strict";
const __fmt = (v) => typeof v === "string" ? v : (() => { try { return JSON.stringify(v) ?? String(v); } catch { return String(v); } })();
const __send = (type) => (...a) => postMessage({ type, text: a.map(__fmt).join(" ") });
console.log = console.info = console.debug = __send("log");
console.warn = __send("warn"); console.error = __send("error");
(async () => {
`;
const WORKER_END = `
})().then(() => postMessage({ type: "done" }), (e) => { postMessage({ type: "error", text: (e && e.name ? e.name + ": " + e.message : String(e)) }); postMessage({ type: "done" }); });`;

function runJS(code, out, opts = {}) {
  out.textContent = "";
  out._data = [];
  const write = (text, cls) => {
    if (String(text).startsWith("@@")) { out._data.push(text); return; }   // results for the practice checker
    const line = document.createElement("div");
    if (cls) line.className = cls;
    line.textContent = text;
    out.append(line);
  };
  let worker;
  try {
    const url = URL.createObjectURL(new Blob([WORKER_PRELUDE + code + WORKER_END], { type: "text/javascript" }));
    worker = new Worker(url);
    URL.revokeObjectURL(url);
  } catch (err) {
    write("This browser can't run code here: " + err.message, "err");
    return;
  }
  let finished = false;
  const stop = (msg) => { worker.terminate(); if (msg) write(msg, "muted"); if (!opts.quiet && opts.onDone !== null) addErrorHelp(out); opts.onDone?.(); opts.onDone = null; };
  const hardStop = setTimeout(() => { if (!finished) stop("Stopped after 4 seconds (an infinite loop?)"); }, 4000);
  worker.onmessage = (e) => {
    if (e.data.type === "done") {
      finished = true;
      clearTimeout(hardStop);
      setTimeout(() => { if (!out.textContent && !opts.quiet) write("(no output)", "muted"); stop(); }, opts.wait ?? 1500);  // allow pending timers
      return;
    }
    write(e.data.text, e.data.type === "error" ? "err" : e.data.type === "warn" ? "warn" : "");
  };
  worker.onerror = (e) => {               // syntax errors land here
    e.preventDefault();
    finished = true;
    clearTimeout(hardStop);
    write(e.message || "Error", "err");
    stop();
  };
}

const PLAY_EXAMPLE = `// Try editing this and press Run (or Ctrl+Enter).
const scores = [72, 91, 85, 64, 99];
const avg = scores.reduce((a, b) => a + b, 0) / scores.length;
console.log("average:", avg);
console.log("passed:", scores.filter(s => s >= 70));

function fib(n) { return n < 2 ? n : fib(n - 1) + fib(n - 2); }
console.log([...Array(10).keys()].map(fib));
`;
const PLAY_EXAMPLE_PY = `# Try editing this and press Run (or Ctrl+Enter).
scores = [72, 91, 85, 64, 99]
print("average:", sum(scores) / len(scores))
print("passed:", [s for s in scores if s >= 70])

def fib(n):
    return n if n < 2 else fib(n - 1) + fib(n - 2)

print([fib(i) for i in range(10)])
`;
const playCode = $("#playCode");
const isPy = () => state.playLang !== "js";
function loadPlay() {
  playCode.value = isPy() ? (state.playPy ?? PLAY_EXAMPLE_PY) : (state.playCode ?? PLAY_EXAMPLE);
  playCode.setAttribute("aria-label", isPy() ? "Python code" : "JavaScript code");
  $$("[data-lang-pick]").forEach((b) => b.classList.toggle("ghost", b.dataset.langPick !== state.playLang));
  $("#playTrace").hidden = !isPy();
}
const runPlay = () => (isPy() ? runPy : runJS)(playCode.value, $("#playOut"));
loadPlay();
window.addEventListener("hashchange", () => { if (location.hash === "#play") loadPlay(); });
playCode.addEventListener("input", () => { if (isPy()) state.playPy = playCode.value; else state.playCode = playCode.value; save(); });
playCode.dataset.run = "play";   // Ctrl+Enter runs it (see the code editor keys below)
$("#playRun").addEventListener("click", runPlay);
$("#playClear").addEventListener("click", () => {
  $("#playOut").textContent = "";
  $("#playOut").nextElementSibling?.classList.contains("err-help") && $("#playOut").nextElementSibling.remove();
});
$("#playTrace").addEventListener("click", () => openTrace(playCode.value, $("#playTraceAnchor")));
$("#playReset").addEventListener("click", () => {
  if (isPy()) state.playPy = null; else state.playCode = null;
  save(); loadPlay();
});

// Copy the whole log as a Markdown journal (nice to commit to GitHub as JOURNAL.md).
$("#copyLogMd").addEventListener("click", async () => {
  const lines = ["# My 90-Day Code Journey", ""];
  for (const e of [...state.log].sort((a, b) => a.date.localeCompare(b.date))) {
    const t = TOPIC_BY_ID[e.topic];
    lines.push(`## ${e.date} · Day ${daysBetween(state.startDate, e.date) + 1} · ${e.hours}h${t ? ` · Week ${t.week}: ${t.title}` : ""}`, "");
    lines.push(`**Learned:** ${e.learned}`, "");
    if (e.struggles) lines.push(`**Hard:** ${e.struggles}`, "");
    if (e.link) lines.push(`Code: ${e.link}`, "");
  }
  const md = lines.join("\n");
  try { await navigator.clipboard.writeText(md); notify("Log copied as Markdown."); }
  catch { $("#backupText").value = md; location.hash = "setup"; notify("Copy it from the backup box."); }
});

// ===================================================================
// 8. Running Python with Pyodide (CPython compiled to WebAssembly), in a Web Worker
// ===================================================================
// Pyodide is downloaded once from a CDN, then reused for every run. A run that takes longer
// than 10 seconds is stopped by terminating the worker (the next run reloads Python).
const PYODIDE_URL = window.PYODIDE_URL || "https://cdn.jsdelivr.net/pyodide/v0.26.4/full/";
const PY_WORKER_SRC = `
importScripts("${PYODIDE_URL}pyodide.js");
let py = null;
const ready = loadPyodide({ indexURL: "${PYODIDE_URL}" }).then((p) => {
  py = p;
  py.setStdout({ batched: (s) => postMessage({ type: "log", text: s }) });
  py.setStderr({ batched: (s) => postMessage({ type: "error", text: s }) });
  py.setStdin({ stdin: () => null });              // input() gets end-of-file
  postMessage({ type: "ready" });
}, (e) => postMessage({ type: "loadfail", text: String(e) }));
onmessage = async (e) => {
  await ready;
  if (!py) return;
  // Some parts of Python are separate downloads: load them when the code needs them.
  try {
    const extra = [];
    if (/\\bsqlite3\\b/.test(e.data)) extra.push("sqlite3");
    if (/\\b(hashlib|hmac)\\b/.test(e.data)) extra.push("hashlib");
    if (extra.length) await py.loadPackage(extra);
    await py.loadPackagesFromImports(e.data);
  } catch (err) {}
  const ns = py.globals.get("dict")();             // a fresh namespace for every run
  try {
    await py.runPythonAsync(e.data, { globals: ns });
  } catch (err) {
    const msg = String(err.message || err);
    const i = msg.indexOf('File "<exec>"');        // hide Pyodide's own internal frames
    postMessage({ type: "error", text: i >= 0 ? "Traceback (most recent call last):\\n  " + msg.slice(i) : msg });
  } finally {
    ns.destroy();
  }
  postMessage({ type: "done" });
};`;

let pyWorker = null;
let pyReady = false;

function getPyWorker() {
  if (!pyWorker) {
    const url = URL.createObjectURL(new Blob([PY_WORKER_SRC], { type: "text/javascript" }));
    pyWorker = new Worker(url);
    URL.revokeObjectURL(url);
    pyReady = false;
  }
  return pyWorker;
}

function runPy(code, out, opts = {}) {
  out.hidden = false;
  out.textContent = "";
  out._data = [];
  const finish = () => { if (!opts.quiet && opts.onDone !== null) addErrorHelp(out); opts.onDone?.(); opts.onDone = null; };
  const write = (text, cls) => {
    if (String(text).startsWith("@@")) { out._data.push(...String(text).split("\n")); return; }
    const line = document.createElement("div");
    if (cls) line.className = cls;
    line.textContent = text;
    out.append(line);
  };
  let w;
  try { w = getPyWorker(); } catch (err) { write("This browser can't run Python here: " + err.message, "err"); finish(); return; }
  if (!pyReady) write("Loading Python… (the first time takes a few seconds)", "muted loading");
  let timer = pyReady ? setTimeout(kill, 10000) : null;
  // If Python hasn't loaded after 90 seconds, the download failed (Pyodide doesn't always report it).
  const loadTimer = pyReady ? null : setTimeout(() => {
    out.querySelector(".loading")?.remove();
    write("Python didn't load. Check your internet connection and try again.", "err load-fail");
    w.terminate();
    pyWorker = null;
    finish();
  }, 90000);
  function kill() {
    w.terminate();
    pyWorker = null;
    write("Stopped after 10 seconds (an infinite loop, or code that is too slow?). Python will reload on the next run.", "muted");
    finish();
  }
  w.onerror = (e) => {
    e.preventDefault();
    clearTimeout(loadTimer);
    out.querySelector(".loading")?.remove();
    write("Python couldn't be downloaded. Check your internet connection and try again (after the first download it also works offline).", "err load-fail");
    pyWorker = null;
    finish();
  };
  w.onmessage = (e) => {
    const { type, text } = e.data;
    if (type === "ready") {
      pyReady = true;
      clearTimeout(loadTimer);
      out.querySelector(".loading")?.remove();
      timer = setTimeout(kill, 10000);
    } else if (type === "loadfail") {
      clearTimeout(loadTimer);
      out.querySelector(".loading")?.remove();
      write("Couldn't download Python. Check your internet connection and try again.", "err");
      pyWorker = null;
      finish();
    } else if (type === "done") {
      clearTimeout(timer);
      if (!out.textContent && !opts.quiet) write("(no output)", "muted");
      finish();
    } else {
      write(text, type === "error" ? "err" : "");
      if (type === "error" && /EOFError/.test(text)) write("Tip: input() can't be used here. Replace it with a fixed value to experiment.", "muted");
    }
  };
  w.postMessage(code);
}

// ---- What an error message means, in plain words (Python, JavaScript and SQL) ----
const ERR_ZH = {
  NameError: "名称错误", TypeError: "类型错误", ValueError: "值错误", IndexError: "索引错误", KeyError: "键错误",
  AttributeError: "属性错误", ZeroDivisionError: "除以零", SyntaxError: "语法错误", IndentationError: "缩进错误",
  UnboundLocalError: "局部变量还没赋值", RecursionError: "递归太深", ModuleNotFoundError: "找不到模块", ImportError: "导入错误",
  EOFError: "没有输入", AssertionError: "断言失败", FileNotFoundError: "找不到文件", ReferenceError: "引用错误",
  RangeError: "范围错误", OperationalError: "SQL 执行错误", IntegrityError: "违反数据约束", StopIteration: "迭代结束",
  OverflowError: "数值溢出", TabError: "缩进混用了 Tab",
};
// [error type, pattern in the message (or null), explanation]. The first match wins.
const ERR_HELP = [
  ["NameError", /name '(.+?)' is not defined/, (m) => `Python doesn't know the name <code>${esc(m[1])}</code>. Check the spelling (capitals matter), and make sure it's created (assigned, defined or imported) <i>before</i> this line runs. Text needs quotes: <code>"${esc(m[1])}"</code>.`],
  ["UnboundLocalError", null, () => `You assign to this variable somewhere in the function, so Python treats it as a new local variable, but you used it before that assignment. Pass the value in as a parameter (or return a new value) instead.`],
  ["TypeError", /can only concatenate str \(not "(\w+)"\) to str/, (m) => `You used <code>+</code> to join text and ${["int", "float"].includes(m[1]) ? "a number" : `a <code>${esc(m[1])}</code>`}. Convert it first with <code>str(…)</code>, or use an f-string: <code>f"total: {n}"</code>.`],
  ["TypeError", /unsupported operand type\(s\) for (.+?): '(\w+)' and '(\w+)'/, (m) => `<code>${esc(m[1])}</code> doesn't work between <code>${esc(m[2])}</code> and <code>${esc(m[3])}</code> values. Often one of them is text from <code>input()</code> (convert with <code>int()</code>) or <code>None</code> from a function that forgot to <code>return</code>.`],
  ["TypeError", /'NoneType' object is not (subscriptable|iterable)/, () => `You used <code>None</code> as if it were a list. A function probably didn't <code>return</code> anything (it returns <code>None</code>), or you saved the result of <code>.sort()</code>/<code>.append()</code>, which return <code>None</code>.`],
  ["TypeError", /'(\w+)' object is not callable/, (m) => `You put <code>( )</code> after a <code>${esc(m[1])}</code> value, as if it were a function. Did a variable reuse a function's name (e.g. <code>list = [...]</code>, then <code>list(…)</code>)?`],
  ["TypeError", /missing (\d+) required positional argument/, () => `The function needs more arguments than you gave it. Compare the call with its <code>def</code> line. For a method, did you forget <code>self</code>, or call it on the class instead of an object?`],
  ["TypeError", /takes (\d+) positional arguments? but (\d+) (were|was) given/, (m) => `You called the function with ${esc(m[2])} arguments but it accepts ${esc(m[1])}. In a class, every method needs <code>self</code> as its first parameter.`],
  ["TypeError", /'(\w+)' object is not iterable/, (m) => `<code>for</code> (or <code>list()</code>, <code>in</code>…) needs a collection, but this is a single <code>${esc(m[1])}</code> value. To repeat n times use <code>range(n)</code>.`],
  ["TypeError", /'(\w+)' object does not support item assignment/, (m) => `A <code>${esc(m[1])}</code> value can't be changed in place (it's immutable). Build a new one instead, e.g. <code>s = s[:i] + "x" + s[i+1:]</code>.`],
  ["TypeError", /(\S+) is not a function/, (m) => `<code>${esc(m[1])}</code> isn't a function, so you can't call it with <code>( )</code>. Check the spelling of the method name, and what the variable really holds (<code>console.log(typeof …)</code>).`],
  ["TypeError", /Cannot read propert(?:y|ies) of (undefined|null)(?: \(reading '(.+?)'\))?/, (m) => `You used <code>.${esc(m[2] || "something")}</code> on a value that is <code>${m[1]}</code>. The variable was never set, a function returned nothing, or <code>querySelector</code> found no element.`],
  ["TypeError", /Assignment to constant variable/, () => `A <code>const</code> can't be given a new value. Use <code>let</code> if it needs to change.`],
  ["TypeError", null, () => `You used a value of the wrong <b>type</b> for this operation (e.g. text where a number was needed). Print the values and <code>type(…)</code> just before this line to see what they really are.`],
  ["ValueError", /invalid literal for int\(\) with base 10: (.+)/, (m) => `<code>int()</code> got ${esc(m[1])}, which isn't a whole number. Check the text first (<code>s.isdigit()</code>) or use <code>try</code>/<code>except ValueError</code>.`],
  ["ValueError", /too many values to unpack|not enough values to unpack/, () => `The number of variables on the left doesn't match the number of items on the right, as in <code>a, b = [1, 2, 3]</code>.`],
  ["ValueError", null, () => `The type is right but the <b>value</b> isn't allowed here, e.g. <code>int("abc")</code> or <code>list.remove(x)</code> when x isn't in the list.`],
  ["IndexError", null, () => `You asked for a position that doesn't exist. A list of length n has positions <code>0</code> to <code>n-1</code>, so <code>xs[len(xs)]</code> is one too far. Check loop ranges and empty lists.`],
  ["KeyError", /(.+)/, (m) => `The key ${esc(m[1])} isn't in the dictionary. Check its spelling and type (<code>1</code> and <code>"1"</code> are different keys), or use <code>d.get(key)</code> / <code>if key in d</code>.`],
  ["AttributeError", /'NoneType' object has no attribute '(.+?)'/, (m) => `You called <code>.${esc(m[1])}</code> on <code>None</code>. The value before the dot came from a function that returned nothing, or from a method like <code>.sort()</code> that changes a list and returns <code>None</code>.`],
  ["AttributeError", /'(\w+)' object has no attribute '(.+?)'/, (m) => `A <code>${esc(m[1])}</code> value has no <code>.${esc(m[2])}</code>. Check the spelling, and that the value really is the type you think (<code>print(type(x))</code>). <code>dir(x)</code> lists what it does have.`],
  ["ZeroDivisionError", null, () => `You divided by zero (or used <code>%</code> with zero). Check the divisor first, e.g. an average of an empty list: <code>if len(xs) == 0: …</code>.`],
  ["IndentationError", null, () => `The spaces at the start of a line are wrong. After a line ending in <code>:</code>, the block must be indented (4 spaces), and every line in a block must line up.`],
  ["TabError", null, () => `The indentation mixes tabs and spaces. Use spaces only (this site's editors insert 4 spaces for Tab).`],
  ["SyntaxError", /unterminated string|EOL while scanning|Invalid or unexpected token|unterminated/i, () => `A quote is missing: every string needs a closing <code>"</code> or <code>'</code> on the same line.`],
  ["SyntaxError", /expected ':'/, () => `A colon <code>:</code> is missing at the end of an <code>if</code>, <code>for</code>, <code>while</code>, <code>def</code> or <code>class</code> line.`],
  ["SyntaxError", /was never closed|missing \) after argument list|Unexpected end of input|unexpected EOF/i, () => `A bracket <code>( [ {</code> is opened but never closed. Count them on this line and the line above.`],
  ["SyntaxError", /near "(.+?)": syntax error/, (m) => `The SQL can't be read near <code>${esc(m[1])}</code>. Check commas between columns, quotes around text, and the order SELECT … FROM … WHERE … GROUP BY … ORDER BY.`],
  ["SyntaxError", null, () => `Python (or JavaScript) couldn't even read the code, so nothing ran. Look at the line it points to <i>and the line above</i>: a missing <code>:</code>, bracket, quote or comma, or <code>=</code> where <code>==</code> was meant.`],
  ["RecursionError", null, () => `A function called itself too many times. The base case is missing, or the recursive call doesn't move towards it (e.g. <code>f(n)</code> instead of <code>f(n - 1)</code>).`],
  ["RangeError", /Maximum call stack/, () => `A function called itself too many times. The base case is missing, or the recursive call doesn't move towards it.`],
  ["RangeError", null, () => `A number is outside what's allowed here, e.g. a negative array length or <code>toFixed(200)</code>.`],
  ["ReferenceError", /Cannot access '(.+?)' before initialization/, (m) => `<code>${esc(m[1])}</code> is used before its <code>let</code>/<code>const</code> line. Move the declaration up.`],
  ["ReferenceError", /(\S+) is not defined/, (m) => `JavaScript doesn't know <code>${esc(m[1])}</code>. Check the spelling (capitals matter) and that it's declared with <code>let</code>, <code>const</code> or <code>function</code> where this code can see it. Text needs quotes.`],
  ["ModuleNotFoundError", /No module named '(.+?)'/, (m) => `<code>${esc(m[1])}</code> isn't available here. In the browser you have Python's standard library (math, random, json, sqlite3…); other packages need <code>pip install</code> on your own computer.`],
  ["EOFError", null, () => `<code>input()</code> can't ask you anything on this website. Replace it with a fixed value, e.g. <code>name = "Ana"</code>.`],
  ["AssertionError", null, () => `An <code>assert</code> failed: the code checked something it expected to be true, and it wasn't. Print the values in the assert to see why.`],
  ["FileNotFoundError", null, () => `That file doesn't exist here. Check the name and folder; in the browser Python has its own, almost empty, file system.`],
  ["OperationalError", /no such table: (\S+)/, (m) => `There's no table called <code>${esc(m[1])}</code>. Check the spelling, or create it first.`],
  ["OperationalError", /no such column: (\S+)/, (m) => `There's no column <code>${esc(m[1])}</code>. Check the spelling, and which table it's in (use <code>table.column</code> in joins). Text values need quotes: <code>'Ana'</code>.`],
  ["OperationalError", /near "(.+?)": syntax error/, (m) => `The SQL can't be read near <code>${esc(m[1])}</code>. Check commas between columns, quotes around text, and the order SELECT … FROM … WHERE … GROUP BY … ORDER BY.`],
  ["OperationalError", null, () => `The database couldn't run this SQL. Check table and column names, commas and quotes.`],
  ["IntegrityError", null, () => `The data breaks a rule of the table: a duplicate value in a UNIQUE or PRIMARY KEY column, a missing NOT NULL value, or a FOREIGN KEY that points nowhere.`],
];

// Find the error type and message in an error's text (the last line of a Python traceback, or a JavaScript message).
function parseError(text) {
  const lines = String(text || "").trim().split("\n").map((l) => l.trim()).filter(Boolean).reverse();
  for (const l of lines) {
    const m = l.replace(/^Uncaught /, "").match(/^(?:[\w.]+\.)?(\w+(?:Error|Exception)|StopIteration)\b:?\s*(.*)$/);
    if (m) return { type: m[1], msg: m[2] };
  }
  if (/syntax error/i.test(text)) return { type: "SyntaxError", msg: String(text) };   // sqlite's own wording
  return null;
}
function errorHelpHTML(text) {
  const e = parseError(text);
  if (!e) return "";
  for (const [type, re, say] of ERR_HELP) {
    if (type !== e.type) continue;
    const m = re ? e.msg.match(re) : [];
    if (m) return `<div class="err-help"><b>💡 What this means</b> <span class="small muted">${esc(e.type)}${ERR_ZH[e.type] ? ` · ${ERR_ZH[e.type]}` : ""}</span><div>${say(m)}</div></div>`;
  }
  return "";
}
// After a Run: explain the error under the output, if there was one.
function addErrorHelp(out) {
  const err = [...out.querySelectorAll(".err")].map((x) => x.textContent).join("\n");
  out.nextElementSibling?.classList.contains("err-help") && out.nextElementSibling.remove();
  const html = err && !out.querySelector(".load-fail") ? errorHelpHTML(err) : "";
  if (html) out.insertAdjacentHTML("afterend", html);
}

// ---- Step through: watch Python run one line at a time (like a debugger) ----
// The code runs under sys.settrace, which records every line, call and return with the variables at that moment.
const TRACE_PY = String.raw`import sys, json, types, builtins
_SRC = __SRC__
_MAX = 300
_out = []
_steps = []
class _W:
    def write(self, s): _out.append(s); return len(s)
    def flush(self): pass
class _TooLong(Exception): pass
def _rep(v):
    if isinstance(v, types.FunctionType): return "function " + v.__name__ + "()"
    if isinstance(v, type): return "class " + v.__name__
    try: r = repr(v)
    except Exception: r = "<" + type(v).__name__ + ">"
    return r if len(r) <= 70 else r[:67] + "..."
def _vars(fr):
    out = {}
    for k, v in list(fr.f_locals.items()):
        if k.startswith("__") or isinstance(v, types.ModuleType): continue
        out[k] = _rep(v)
    return out
def _stack(fr):
    st = []
    while fr is not None and fr.f_code.co_filename == "<learner>":
        st.append(fr); fr = fr.f_back
    st.reverse()
    return [[("main" if f.f_code.co_name == "<module>" else f.f_code.co_name), _vars(f)] for f in st]
_raising = set()
def _tr(fr, ev, arg):
    if fr.f_code.co_filename != "<learner>": return None
    top = fr.f_code.co_name == "<module>"
    if ev == "call" and top: return _tr
    if ev in ("line", "call", "return", "exception"):
        if len(_steps) >= _MAX: raise _TooLong()
        if ev == "line": _raising.discard(id(fr))
        e = ev
        if ev == "return":
            e = "end" if top else ("raise" if id(fr) in _raising else "return")
            _raising.discard(id(fr))
        s = {"l": fr.f_lineno, "e": e, "f": _stack(fr), "o": sum(len(x) for x in _out)}
        if e == "return": s["r"] = _rep(arg)
        if ev == "exception":
            _raising.add(id(fr))
            s["x"] = arg[0].__name__ + ": " + str(arg[1])
        _steps.append(s)
    return _tr
_res = {"error": None, "cut": False}
try:
    _code = compile(_SRC, "<learner>", "exec")
except SyntaxError as e:
    _res["error"] = "SyntaxError: " + str(e.msg) + " (line " + str(e.lineno) + ")"
    _code = None
if _code is not None:
    _real = sys.stdout
    sys.stdout = _W()
    sys.settrace(_tr)
    try:
        exec(_code, {"__name__": "__main__", "__builtins__": builtins})
    except _TooLong:
        _res["cut"] = True
    except BaseException as e:
        _res["error"] = type(e).__name__ + ": " + str(e)
    finally:
        sys.settrace(None)
        sys.stdout = _real
_res["steps"] = _steps
_res["out"] = "".join(_out)
print("@@TRACE" + json.dumps(_res))
`;
const TRACE_MAX = 300;

function traceRun(code, done) {
  const out = document.createElement("div");
  runPy(TRACE_PY.replace("__SRC__", () => JSON.stringify(code)), out, {
    quiet: true,
    onDone: () => {
      const line = (out._data || []).find((l) => l.startsWith("@@TRACE"));
      if (line) { try { done(JSON.parse(line.slice(7))); return; } catch (e) {} }
      const err = [...out.querySelectorAll(".err, .muted")].map((x) => x.textContent).join("\n");
      done({ fail: err || "Python couldn't run this code." });
    },
  });
}

// Open (or reopen) a step-through panel right after `anchor`.
function openTrace(code, anchor) {
  let box = anchor.nextElementSibling;
  if (!box || !box.classList.contains("trace")) {
    box = document.createElement("div");
    box.className = "trace card";
    box.tabIndex = -1;
    anchor.after(box);
  }
  box._code = code;
  box.innerHTML = `<div class="trace-head"><b>👣 Step through</b><span class="small muted">Loading Python and running your code…</span>
    <button type="button" class="linkish small" data-tr="close">Close</button></div>`;
  box.scrollIntoView({ block: "nearest", behavior: "smooth" });
  traceRun(code, (data) => {
    box._t = { data, i: 0, lines: code.replace(/\n$/, "").split("\n") };
    if (data.fail || !data.steps?.length) {
      box.innerHTML = `<div class="trace-head"><b>👣 Step through</b><button type="button" class="linkish small" data-tr="close">Close</button></div>
        <div class="trace-what bad">${esc(data.fail || data.error || "Nothing to show: the code has no lines to run.")}</div>${data.error ? errorHelpHTML(data.error, "py") : ""}`;
      return;
    }
    // A final step that shows the end result.
    const last = data.steps[data.steps.length - 1];
    if (last.e !== "end") data.steps.push({ ...last, e: "end", o: data.out.length });
    drawTrace(box);
    box.focus({ preventScroll: true });
  });
}

// Which variables changed since the step before (in the same function call).
function traceChanged(steps, i) {
  const cur = steps[i], prev = steps[i - 1];
  if (!prev) return {};
  const depth = cur.f.length - 1;
  const before = prev.f[depth]?.[1] || null;
  const now = cur.f[depth][1];
  const ch = {};
  if (!before || prev.f.length !== cur.f.length || prev.f[depth][0] !== cur.f[depth][0]) return ch;
  for (const [k, v] of Object.entries(now)) if (before[k] !== v) ch[k] = before[k] === undefined ? "new" : before[k];
  return ch;
}

function drawTrace(box) {
  const { data, i, lines } = box._t;
  const steps = data.steps;
  const s = steps[i];
  const prev = steps[i - 1];
  const top = s.f[s.f.length - 1];
  const ch = traceChanged(steps, i);
  const fname = (fr) => (fr[0] === "main" ? "main program" : `${fr[0]}()`);
  const args = (fr) => Object.entries(fr[1]).map(([k, v]) => `${k}=${v}`).join(", ");
  let what;
  if (s.e === "line") what = `Line <b>${s.l}</b> runs next${s.f.length > 1 ? ` (inside <code>${esc(top[0])}()</code>)` : ""}.`;
  else if (s.e === "call") what = `Calling <code>${esc(top[0])}(${esc(args(top))})</code>: Python jumps into the function.`;
  else if (s.e === "return") what = `<code>${esc(top[0])}()</code> returns <code>${esc(s.r)}</code> and goes back to where it was called.`;
  else if (s.e === "exception") what = `Line <b>${s.l}</b> raised <b>${esc(s.x)}</b>.`;
  else if (s.e === "raise") what = `<code>${esc(top[0])}()</code> stops here because of the error, which goes up to the code that called it.`;
  else what = data.error ? `The program <b>stopped with an error</b>: ${esc(data.error)}` : data.cut ? `Stopped after ${TRACE_MAX} steps (a very long loop?).` : `The program <b>finished</b>.`;
  const changed = Object.entries(ch).map(([k, was]) => was === "new" ? `<code>${esc(k)}</code> is now <code>${esc(top[1][k])}</code>` : `<code>${esc(k)}</code> changed from <code>${esc(was)}</code> to <code>${esc(top[1][k])}</code>`);
  const lastRan = prev && prev.e !== "call" && prev.f.length === s.f.length ? prev.l : null;
  box.innerHTML = `<div class="trace-head"><b>👣 Step through</b><span class="small muted">The arrow ➜ is the line that runs next; the green line just ran.</span>
      <button type="button" class="linkish small" data-tr="close">Close</button></div>
    <div class="trace-grid">
      <ol class="trace-code" aria-label="The code">${lines.map((ln, k) => `<li class="${k + 1 === s.l && s.e !== "end" ? "now" : ""} ${k + 1 === lastRan && s.e === "line" ? "ran" : ""}"><span class="ln" aria-hidden="true">${k + 1 === s.l && s.e !== "end" ? "➜" : k + 1}</span><code>${esc(ln) || " "}</code></li>`).join("")}</ol>
      <div class="trace-side">
        <div class="trace-what ${s.e === "exception" || (s.e === "end" && data.error) ? "bad" : ""}" aria-live="polite">${what}${changed.length && s.e === "line" ? `<div class="small">${changed.join(" · ")}</div>` : ""}</div>
        ${s.e === "end" && data.error ? errorHelpHTML(data.error, "py") : ""}
        <div class="trace-frames">${s.f.map((fr, d) => `<div class="tf ${d === s.f.length - 1 ? "cur" : ""}"><div class="tf-name">${d ? `${esc(fname(fr))}` : "Variables"}</div>
          ${Object.keys(fr[1]).length ? `<table>${Object.entries(fr[1]).map(([k, v]) => `<tr class="${d === s.f.length - 1 && ch[k] ? "chg" : ""}"><th>${esc(k)}</th><td><code>${esc(v)}</code></td></tr>`).join("")}</table>` : `<div class="small muted">none yet</div>`}</div>`).join("")}</div>
        <div class="panel-title">Output so far</div>
        <pre class="trace-out">${esc(data.out.slice(0, s.o)) || '<span class="muted">(nothing printed yet)</span>'}</pre>
      </div>
    </div>
    <div class="trace-ctrl">
      <button type="button" class="btn small ghost" data-tr="first" ${i === 0 ? "disabled" : ""} aria-label="First step">⏮</button>
      <button type="button" class="btn small ghost" data-tr="prev" ${i === 0 ? "disabled" : ""}>◀ Back</button>
      <input type="range" min="0" max="${steps.length - 1}" value="${i}" aria-label="Step">
      <span class="small muted">Step ${i + 1} of ${steps.length}</span>
      <button type="button" class="btn small" data-tr="next" ${i === steps.length - 1 ? "disabled" : ""}>Next ▶</button>
      <button type="button" class="btn small ghost" data-tr="last" ${i === steps.length - 1 ? "disabled" : ""} aria-label="Last step">⏭</button>
    </div>`;
}
function traceGo(box, i) {
  if (!box._t) return;
  box._t.i = Math.max(0, Math.min(box._t.data.steps.length - 1, i));
  const focusWas = document.activeElement?.dataset?.tr;
  drawTrace(box);
  const again = focusWas && box.querySelector(`[data-tr="${focusWas}"]:not([disabled])`);
  (again || box).focus({ preventScroll: true });
}
document.addEventListener("click", (ev) => {
  const b = ev.target.closest("[data-tr]");
  if (!b) return;
  const box = b.closest(".trace");
  const t = box._t;
  const act = b.dataset.tr;
  if (act === "close") { box.remove(); return; }
  if (!t) return;
  traceGo(box, act === "first" ? 0 : act === "last" ? t.data.steps.length - 1 : t.i + (act === "next" ? 1 : -1));
});
document.addEventListener("input", (ev) => {
  if (ev.target.type === "range" && ev.target.closest(".trace")) traceGo(ev.target.closest(".trace"), Number(ev.target.value));
});
// ← → step while the panel has focus (instead of changing the lesson).
document.addEventListener("keydown", (ev) => {
  const box = ev.target.closest?.(".trace");
  if (!box || !box._t || (ev.key !== "ArrowLeft" && ev.key !== "ArrowRight") || ev.target.type === "range") return;
  ev.preventDefault();
  ev.stopPropagation();
  traceGo(box, box._t.i + (ev.key === "ArrowRight" ? 1 : -1));
}, true);

// ---- Compare your code with the solution, line by line ----
function diffLines(a, b) {
  const A = a.replace(/\s+$/, "").split("\n").map((l) => l.replace(/\s+$/, ""));
  const B = b.replace(/\s+$/, "").split("\n").map((l) => l.replace(/\s+$/, ""));
  const n = A.length, m = B.length;
  const L = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));   // longest common subsequence table
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) L[i][j] = A[i] === B[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const out = [];
  let i = 0, j = 0;
  while (i < n || j < m) {
    if (i < n && j < m && A[i] === B[j]) { out.push([" ", A[i]]); i++; j++; }
    else if (j < m && (i === n || L[i][j + 1] >= L[i + 1][j])) out.push(["+", B[j++]]);
    else out.push(["-", A[i++]]);
  }
  return out;
}
function diffHTML(mine, solution) {
  const rows = diffLines(mine, solution);
  const same = rows.filter((r) => r[0] === " ").length;
  return `<p class="small muted" style="margin:.4rem 0">${same} line${same === 1 ? "" : "s"} the same ·
      <span class="d-del">− only in yours</span> · <span class="d-add">+ only in the solution</span>. Different code can be right too: what matters is that the tests pass.</p>
    <pre class="diff"><code>${rows.map(([k, l]) => `<span class="${k === "+" ? "d-add" : k === "-" ? "d-del" : ""}">${k} ${esc(l)}</span>`).join("\n")}</code></pre>`;
}

// ---- Guide page ----
const GUIDE = `# How to use this site

This is your 90-day course and study journal. The course is **demanding** on purpose: plan on about 3 hours a day.

## Your daily routine

1. Open **Today**. It shows the next lesson (or the one you were reading). Start the **study timer**.
2. **Read** the lesson. Code examples marked with ▶ **Run** run right in the page, so experiment with them.
3. Answer the **Check yourself** questions *before* revealing the answers, then take the **quick quiz** under the lesson.
4. **Watch** the week's lecture video (in the lesson's *Watch* box) if anything is unclear.
5. Do the **exercise**, typing the code yourself, then tick *I finished this exercise*.
6. **Commit** your code to GitHub.
7. Press **Log this time** on the timer and write what you learned in the **Daily log**.
8. Spend 10 minutes on **Review**: spaced-repetition flashcards from the lessons you've read.

At the end of each week, do the **week project** and tick it off, then take the **week exam**.

At the bottom of every lesson, **Your steps for this topic** shows what's left: read, quiz, practice, exercise, done. On **Learn**, every week shows the same at a glance: topics finished, practice solved, perfect quizzes and your best exam score.

## Practice after every topic

At the bottom of every lesson there are **2–3 practice exercises** that the site **checks automatically**:

| Type | What you do | How it's checked |
|---|---|---|
| **Python / JavaScript** | Write a function | Hidden tests call it and show *expected* vs *got* |
| **SQL** | Write a query | It runs on a real SQLite database and the rows are compared |
| **HTML / CSS** | Write markup or styles | The page is measured (labels, alt text, padding, grid columns…) |
| **JavaScript + page** | Make buttons work | Tests click your buttons and read the page |
| **Predict the output** | Read code, type what it prints | Compared line by line. The best training for checking AI code |
| **Short answer** | Type a command or a value | Spelling and spacing are forgiven |

Stuck? Use **Hint** (one at a time), then **Show solution**, which also explains *why*. Your code is saved as you type.
**Ctrl+Enter** checks. The **Practice** page shows every exercise, what you've solved, and a **Next unsolved** button.

**Practice sessions** give you one exercise at a time, with **Previous / Next** (or the **←/→** keys) and a progress bar.
Start one with **Start a session** on the Practice page (it uses the filters, so you can do *only Predict the output*, say)
or with **Practise the week, one by one** on any week in Learn. At the end you see what you solved and can retry the rest.

## Quizzes and exams

| Test | Where | Questions | Time | Marked |
|---|---|---|---|---|
| **Quick quiz** | End of every lesson | 4 multiple choice | none | instantly, with the explanation |
| **Week exam** | Learn (each week) or Exams | 15: 12 multiple choice + 3 typed | 20 min | when you submit · pass 80% |
| **Mid-term** | Exams | 30 from weeks 1–6 | 45 min | when you submit · pass 80% |
| **Final** | Exams | 45 from all 12 weeks | 75 min | when you submit · pass 80% |
| **AI code review** | Exams | 10 "find the bug" questions | none | instantly, with the explanation |

- Exams draw questions **at random**, spread over every topic, and shuffle the answers, so each retake is a new exam.
- During an exam: one question at a time, **flag** the ones you're unsure of, jump around with the numbered squares. Keys **A–D** answer, **←/→** move, **F** flags.
- Answers save as you go. You can leave and come back, but **the clock keeps running**; at 0:00 the exam is submitted for you.
- The **results** show your score, a bar for every topic (weak ones are listed as *Study these again*), and every question with the right answer and *why*.
- Every wrong answer goes into your **mistakes notebook** (on the Exams page). **Practise my mistakes** asks only those questions; get one right and it leaves the notebook.
- After an exam, **Retry the ones I missed** asks just the questions you got wrong, with the answer shown straight away.
- Every exam has a **planned date** (📅 on its card) so you stay on the 90-day plan; Today shows the next one.

### 🤖 Checking AI-written code

Some quiz questions start with 🤖 **AI-written code**. They show a short program "an AI wrote" with something wrong in it:
a bug, a security hole, a wrong output, a slow algorithm. Finding it is exactly the skill you need to check AI code for real.
They appear in lesson quizzes and exams, and **AI code review** on the Exams page gives you 10 at a time.

### Understanding code: step through, error help, glossary

- **👣 Step through** (on Python examples in lessons, in the Playground, in Python exercises, and after a *predict the output* exercise)
  runs the code one line at a time. The arrow ➜ is the line that runs next, the green line has just run, and you see every variable
  (changed ones highlighted), each function call and return, and the output so far. Use **Next / Back**, the slider, or **←/→**.
- **💡 What this means**: when code fails, a plain explanation of the error appears under the message (with its Chinese name),
  saying what usually causes it and what to check.
- **▶ Run** in Python and JavaScript exercises shows what your code prints, without the tests. Add a line like \`print(my_function(3))\` to try your function.
- **Compare with your code** (in *Show solution*) puts your code and the solution side by side, line by line.
- **📖 Glossary · 术语表**: ${typeof GLOSSARY !== "undefined" ? GLOSSARY.length : 200} programming words in English and Chinese, with a short explanation and the lesson that teaches each.
  In lessons, these words are underlined the first time they appear: tap (or point at) one to see it. Turn this off in Setup.

### ☀️ Daily challenge

Today shows **3 quick questions** a day from topics you've studied: lesson-quiz questions (one from your mistakes notebook, if you have any)
and one glossary word. Finish them every day to grow your 🔥 streak.

### Grades and the transcript

Every exam gets a grade: **A** 90%+, **B** 80%+ (the pass mark), **C** 70%+, **D** 60%+, **F** below.
The **Transcript** (Exams → *Transcript & certificate*) lists every week with your topics, quiz average, practice and best exam,
plus the mid-term and final, your average and your **GPA**. Pass the final and you get a **certificate** with your name to print or save as PDF.

## Skipping what you already know

- On **Learn**, press **I know this** on any topic, or **I know this whole week**.
- Not sure? Take the **week exam**. Pass it (80%) and the results page offers to skip the rest of the week.
- There's also a **self-graded test** for each week, built from the lessons' check-yourself questions.
- Everything can be undone.

## The pages

| Page | What it's for |
|---|---|
| **Today** | Next lesson, timer, today's goal ring, stats, hours per week, achievements |
| **Learn** | The 12-week syllabus, search, bookmarks, week exams |
| **Practice** | Every exercise, what you've solved, next unsolved |
| **Exams** | Week exams, mid-term, final, AI code review, scores over time, mistakes notebook |
| **Transcript** | Your grades (A–F), GPA and certificate |
| **Glossary · 术语表** | Programming words in English and Chinese, with explanations |
| **Review** | Spaced-repetition flashcards (1, 3, 7, 14, 30, 60 days) |
| **Playground** | Run your own Python or JavaScript |
| **Daily log** | Your journal: hours, what you learned, struggles, code links, notes |
| **Setup** | Start date, daily goal, backup and restore, installing the app |

## Getting around quickly

- **Jump to…** (top right, or **Ctrl+K**): type a few letters of any page or lesson and press Enter. Before you type, it lists the lessons you opened recently.
- On a phone, the **tab bar** at the bottom has Today, Learn, Practice, Review and Log. **More** has Exams and everything else.
- In a lesson, the **bar at the bottom** shows how far you've read, with **← Previous** and **Next →**. On a phone or iPad you can also **swipe** left or right.
- Reopen a lesson you didn't finish and press **Continue where you stopped**.
- **Back** returns you to exactly where you were on the previous page. *Week N* at the top of a lesson takes you back to that topic in Learn.
- **Focus** (or the **F** key) hides everything except the lesson.
- Keys: **1–8** switch pages, \`/\` searches, **←/→** change lesson, **?** lists all shortcuts.

## Use it like an app

On an iPad or iPhone, open the site in Safari, tap **Share**, then **Add to Home Screen**. It then opens full screen from its own icon, with no browser bars, and works without internet. See **Setup** for other devices.

## Your data

Progress is saved **in this browser only**. Use **Setup → Export progress** regularly and keep the backup somewhere safe (commit it to GitHub!). Use **Import** to restore it on another device.

## Reading the code

The whole site is plain HTML, CSS and JavaScript, so you can read every line (weeks 9 and 11 ask you to):

| File | What it is |
|---|---|
| \`index.html\` | Page structure |
| \`css/style.css\` | All the styling. Colors are variables at the top |
| \`js/syllabus.js\` | The course: weeks, topics, exercises, videos |
| \`lessons/*.md\` | The written lessons, in Markdown |
| \`js/markdown.js\` | A small hand-written Markdown → HTML converter |
| \`js/practice.js\` | The practice exercises and their tests |
| \`js/checker.js\` | Builds the test programs that check your answers |
| \`js/quiz.js\` | 244 multiple-choice questions for the quizzes and exams |
| \`js/app.js\` | Everything else: state, saving, pages, review, runners |
| \`tools/build-lessons.js\` | Bundles the lessons into \`js/lessons.js\` |
| \`tools/check-practice.js\` | Runs every exercise's model solution against its tests |
| \`tools/check-quiz.js\` | Checks every quiz question (4 different answers, an explanation…) |

After editing a lesson, run \`node tools/build-lessons.js\`. After changing exercises or questions, run \`npm test\`: it checks all of them.

## Putting it online yourself

In your GitHub repository, go to **Settings → Pages → Deploy from a branch**, then choose the branch and \`/ (root)\`. In about a minute it's live at \`https://<you>.github.io/<repo>/\`.
`;
function renderGuide() {
  $("#guideBody").innerHTML = renderMarkdown(GUIDE);
}

// ===================================================================
// 9. Practice: exercises checked automatically (data in practice.js, checking helpers in checker.js)
// ===================================================================
const practiceFor = (id) => (typeof PRACTICE !== "undefined" && PRACTICE[id]) || [];
const ALL_PRACTICE = ALL_TOPICS.flatMap((t) => practiceFor(t.id).map((x, n) => ({ ...x, topic: t.id, week: t.week, n, key: `${t.id}#${n}` })));
const TYPE_LABEL = { py: "Python", js: "JavaScript", sql: "SQL", html: "HTML", css: "CSS", dom: "JavaScript + page", predict: "Predict the output", short: "Short answer" };
const LANG_NAME = { py: "Python", js: "JavaScript", c: "C", sh: "shell" };

function practiceTotals() {
  const solved = ALL_PRACTICE.filter((x) => state.practice[x.key]?.passed).length;
  return { solved, total: ALL_PRACTICE.length };
}
function practiceChip(id) {
  const items = practiceFor(id);
  if (!items.length) return "";
  const done = items.filter((_, n) => state.practice[`${id}#${n}`]?.passed).length;
  return `<span class="chip ${done === items.length ? "done" : ""}">Practice ${done}/${items.length}</span>`;
}

function practiceSection(id) {
  const items = practiceFor(id);
  if (!items.length) return "";
  return `<section id="practice" class="practice-wrap">
    <h2>Practice <span class="muted small" style="font-family:var(--sans);font-weight:500">${items.length} exercise${items.length === 1 ? "" : "s"}, checked automatically</span></h2>
    ${items.map((x, n) => practiceCard(id, x, n)).join("")}
  </section>`;
}

function practiceCard(id, x, n) {
  const key = `${id}#${n}`;
  const p = state.practice[key] || {};
  const draft = p.code ?? (x.starter || "");
  const editable = ["py", "js", "sql", "html", "css", "dom"].includes(x.type);
  const indent = ["py", "sql"].includes(x.type) ? 4 : 2;
  const rows = Math.min(18, Math.max(5, draft.split("\n").length + 1));
  const given = x.type === "css" || x.type === "dom"
    ? `<details class="given"><summary>The HTML you're working with</summary><pre data-lang="html"><code>${esc(x.html)}</code></pre></details>` : "";
  const field = editable
    ? `<textarea class="code-input p-code" data-indent="${indent}" rows="${rows}" spellcheck="false" autocapitalize="off" autocorrect="off" aria-label="Your ${TYPE_LABEL[x.type]} code">${esc(draft)}</textarea>`
    : x.type === "predict"
      ? `<pre data-lang="${x.lang}"><code>${esc(x.code)}</code></pre>
         <label class="small muted" style="display:block">Your answer: exactly what it prints
           <textarea class="code-input p-code p-answer" rows="${Math.max(2, x.answer.split("\n").length)}" spellcheck="false" autocapitalize="off" autocorrect="off">${esc(p.code || "")}</textarea></label>`
      : `<input class="p-code p-short" type="text" spellcheck="false" autocapitalize="off" autocorrect="off" placeholder="Type your answer" value="${esc(p.code || "")}" aria-label="Your answer">`;
  const hintsShown = Math.min(p.hints || 0, (x.hints || []).length);
  return `<div class="card practice ${p.passed ? "solved" : ""}" id="pr-${n}" data-key="${esc(key)}">
    <div class="p-head">
      <span class="p-num">${n + 1}</span>
      <div><h3>${esc(x.title)}</h3>
        <span class="chip">${TYPE_LABEL[x.type]}${x.type === "predict" ? ` · ${LANG_NAME[x.lang]}` : ""}</span>
        <span class="p-status">${p.passed ? `<span class="chip done">✓ Solved${p.helped ? " with the solution" : ""}</span>` : p.attempts ? `<span class="chip">${p.attempts} attempt${p.attempts === 1 ? "" : "s"}</span>` : ""}</span></div>
    </div>
    <div class="p-prompt">${renderMarkdown(x.prompt)}</div>
    ${given}
    ${field}
    <div class="btn-row p-actions">
      <button type="button" class="btn small" data-p="check">Check${editable ? `<span class="kbd-hint"> (Ctrl+Enter)</span>` : ""}</button>
      ${["py", "js"].includes(x.type) ? `<button type="button" class="btn small ghost" data-p="run" title="Run your code and see what it prints, without the tests">▶ Run</button>` : ""}
      ${x.type === "py" ? `<button type="button" class="btn small ghost" data-p="trace" title="Watch your code run one line at a time">👣 Step through</button>` : ""}
      ${(x.hints || []).length ? `<button type="button" class="btn small ghost" data-p="hint" ${hintsShown >= x.hints.length ? "disabled" : ""}>Hint (${x.hints.length - hintsShown} left)</button>` : ""}
      <button type="button" class="btn small ghost" data-p="solution">Show solution</button>
      ${editable ? `<button type="button" class="btn small ghost" data-p="reset">Start over</button>` : ""}
    </div>
    <ol class="p-hints">${(x.hints || []).slice(0, hintsShown).map((h) => `<li>${md1(h)}</li>`).join("")}</ol>
    <div class="p-result" aria-live="polite"></div>
    <div class="p-solution" hidden></div>
  </div>`;
}

function practiceItem(card) {
  const [topic, n] = card.dataset.key.split("#");
  return { topic, n: Number(n), x: PRACTICE[topic][Number(n)], key: card.dataset.key };
}

function practiceAction(btn) {
  const card = btn.closest(".practice");
  const { x, key } = practiceItem(card);
  const p = (state.practice[key] = state.practice[key] || {});
  const what = btn.dataset.p;
  if (what === "check") checkPractice(card);
  if (what === "run") {
    const code = card.querySelector(".p-code").value;
    const res = card.querySelector(".p-result");
    res.innerHTML = `<div class="small muted" style="margin-top:.6rem">What your code prints (no tests yet: press <b>Check</b> for those)</div><pre class="run-out p-out"></pre>`;
    const out = res.querySelector(".p-out");
    (x.type === "js" ? runJS : runPy)(code, out, { onDone: () => {
      if (out.textContent === "(no output)") out.insertAdjacentHTML("afterend", `<p class="small muted">Nothing printed. To try your function, add a line that calls it, e.g. <code>${x.type === "js" ? "console.log(myFunction(3))" : "print(my_function(3))"}</code>.</p>`);
    } });
  }
  if (what === "trace") openTrace(card.querySelector(".p-code").value, card.querySelector(".p-actions"));
  if (what === "hint") {
    p.hints = Math.min((p.hints || 0) + 1, x.hints.length);
    save();
    card.querySelector(".p-hints").innerHTML = x.hints.slice(0, p.hints).map((h) => `<li>${md1(h)}</li>`).join("");
    btn.textContent = `Hint (${x.hints.length - p.hints} left)`;
    btn.disabled = p.hints >= x.hints.length;
  }
  if (what === "reset") {
    if (!confirmClick(btn, "Click again to erase your code")) return;
    delete p.code;
    save();
    card.querySelector(".p-code").value = x.starter || "";
    card.querySelector(".p-result").innerHTML = "";
  }
  if (what === "solution") {
    const box = card.querySelector(".p-solution");
    if (!box.hidden) { box.hidden = true; btn.textContent = "Show solution"; return; }
    if (!p.attempts && !p.passed && !confirmClick(btn, "Try it first? Click again to see it")) return;
    if (!p.passed) p.helped = true;
    save();
    const lang = { py: "python", js: "js", sql: "sql", html: "html", css: "css", dom: "js" }[x.type];
    box.innerHTML = `<div class="panel-title">Solution</div>
      ${x.solution ? `<pre data-lang="${lang}"><code>${esc(x.solution)}</code></pre>
        <div class="btn-row" style="margin:0 0 .6rem"><button type="button" class="btn small ghost" data-p="use">Put it in the editor</button></div>` : ""}
      ${x.answer !== undefined ? `<pre><code>${esc(x.answer)}</code></pre>` : ""}
      ${x.explain ? `<div class="p-explain">${renderMarkdown(x.explain)}</div>` : ""}
      ${x.solution && p.code && p.code.trim() && p.code.trim() !== x.solution.trim() && p.code.trim() !== (x.starter || "").trim()
        ? `<details class="diff-box"><summary>Compare with your code</summary>${diffHTML(p.code, x.solution)}</details>` : ""}
      ${x.type === "predict" && x.lang === "py" ? `<div class="btn-row" style="margin:.6rem 0 0"><button type="button" class="btn small ghost" data-trace-ref="${esc(key)}">👣 Watch it run, step by step</button></div>` : ""}`;
    box.hidden = false;
    btn.textContent = "Hide solution";
  }
  if (what === "use") {
    const field = card.querySelector(".p-code");
    field.value = x.solution;
    p.code = x.solution;
    save();
    field.focus();
  }
}

// Mark the attempt and update the card in place (keeps your results on screen).
function recordPractice(card, passed, total, okCount) {
  const { x, key, topic } = practiceItem(card);
  const p = (state.practice[key] = state.practice[key] || {});
  p.attempts = (p.attempts || 0) + 1;
  const first = passed && !p.passed;
  if (passed) { p.passed = true; p.date = p.date || todayISO(); }
  save();
  refreshChecklist();
  card.classList.toggle("solved", !!p.passed);
  card.querySelector(".p-status").innerHTML = p.passed
    ? `<span class="chip done">✓ Solved${p.helped ? " with the solution" : ""}</span>`
    : `<span class="chip">${p.attempts} attempt${p.attempts === 1 ? "" : "s"}</span>`;
  updateSessionBar();
  if (first && currentView === "session") notify("Solved! 🎉 Press Next when you're ready.");
  else if (first) {
    const left = practiceFor(topic).filter((_, n) => !state.practice[`${topic}#${n}`]?.passed).length;
    notify(left ? `Solved! ${left} more exercise${left === 1 ? "" : "s"} in this topic.` : "Solved! That's every exercise in this topic. 🎉");
  }
}

function resultList(rows) {
  return `<ul class="p-tests">${rows.map(([label, ok, got, exp]) => `<li class="${ok ? "ok" : "bad"}">
      <span class="mark">${ok ? "✓" : "✗"}</span><span><code>${esc(label)}</code>${ok ? "" :
        `<div class="small">${exp !== undefined ? `expected <code>${esc(exp)}</code>, ` : ""}got <code>${esc(got)}</code></div>`}</span></li>`).join("")}</ul>`;
}
function verdict(ok, okCount, total) {
  return ok ? `<div class="p-verdict ok">✓ All ${total} check${total === 1 ? "" : "s"} passed. Well done!</div>`
    : `<div class="p-verdict bad">${okCount} of ${total} check${total === 1 ? "" : "s"} passed. Read the ✗ lines, fix your code and check again.</div>`;
}

function checkPractice(card) {
  const { x, key } = practiceItem(card);
  const field = card.querySelector(".p-code");
  const code = field.value;
  const res = card.querySelector(".p-result");
  state.practice[key] = { ...(state.practice[key] || {}), code };
  save();

  if (x.type === "short") {
    const ok = shortOk(x, code);
    res.innerHTML = ok ? `<div class="p-verdict ok">✓ Correct!</div>${x.explain ? `<div class="p-explain">${renderMarkdown(x.explain)}</div>` : ""}`
      : `<div class="p-verdict bad">Not quite. ${code.trim() ? "Check the spelling and options, or use a hint." : "Type an answer first."}</div>`;
    if (code.trim()) recordPractice(card, ok, 1, ok ? 1 : 0);
    return;
  }
  if (x.type === "predict") {
    const mine = normOut(code).split("\n"), want = normOut(x.answer).split("\n");
    const ok = normOut(code) === normOut(x.answer);
    const right = want.filter((l, i) => mine[i] === l).length;
    const watch = x.lang === "py" && code.trim() ? `<div class="btn-row" style="margin:.6rem 0 0"><button type="button" class="btn small ghost" data-trace-ref="${esc(key)}">👣 Watch it run, step by step</button></div>` : "";
    res.innerHTML = ok ? `<div class="p-verdict ok">✓ Exactly right!</div><div class="p-explain">${renderMarkdown(x.explain)}</div>${watch}`
      : `<div class="p-verdict bad">Not quite: ${right} of ${want.length} line${want.length === 1 ? "" : "s"} match${mine.length !== want.length ? ` (the program prints ${want.length} line${want.length === 1 ? "" : "s"}, you wrote ${mine.filter(Boolean).length})` : ""}. Trace the code line by line on paper.</div>${watch.replace("👣 Watch it run, step by step", "Stuck? 👣 Watch it run (this shows the answer)")}`;
    if (code.trim()) recordPractice(card, ok, want.length, right);
    return;
  }
  if (x.type === "html" || x.type === "css") {
    res.innerHTML = `<div class="small muted">Checking…</div>`;
    const frame = document.createElement("iframe");
    frame.className = "p-preview";
    frame.title = "Preview of your page";
    frame.setAttribute("sandbox", "allow-same-origin");   // scripts can't run in here
    frame.srcdoc = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>body{font:16px/1.5 system-ui,sans-serif;margin:12px;color:#1f1e1d}</style>${x.type === "css" ? `<style>${code}</style>` : ""}</head><body>${x.type === "css" ? x.html : code}</body></html>`;
    frame.onload = () => {
      const rows = runDomChecks(x, frame.contentDocument);
      const okCount = rows.filter((r) => r[1]).length;
      const ok = okCount === rows.length;
      res.querySelector(".p-checks").innerHTML = verdict(ok, okCount, rows.length) + resultList(rows.map(([l, o, info]) => [l, o, info]));
      recordPractice(card, ok, rows.length, okCount);
    };
    res.innerHTML = `<div class="p-checks"></div><div class="small muted" style="margin-top:.6rem">Preview</div>`;
    res.append(frame);
    return;
  }
  if (x.type === "dom") {
    const token = Math.random().toString(36).slice(2);
    const frame = document.createElement("iframe");
    frame.className = "p-preview";
    frame.title = "Your page after the tests";
    frame.setAttribute("sandbox", "allow-scripts");   // its own sealed world: no access to this site or your data
    res.innerHTML = `<div class="p-checks small muted">Running your code…</div><div class="small muted" style="margin-top:.6rem">Your page (after the tests clicked around in it)</div>`;
    const onMsg = (ev) => {
      if (ev.source !== frame.contentWindow || ev.data?.token !== token) return;
      removeEventListener("message", onMsg);
      clearTimeout(timer);
      const box = res.querySelector(".p-checks");
      box.classList.remove("small", "muted");
      if (ev.data.error) { box.innerHTML = `<div class="p-verdict bad">Your code has an error: <code>${esc(ev.data.error)}</code></div>${errorHelpHTML(ev.data.error)}`; recordPractice(card, false, 1, 0); return; }
      const rows = ev.data.results;
      const okCount = rows.filter((r) => r[1]).length;
      box.innerHTML = verdict(okCount === rows.length, okCount, rows.length) + resultList(rows);
      recordPractice(card, okCount === rows.length, rows.length, okCount);
    };
    addEventListener("message", onMsg);
    const timer = setTimeout(() => { removeEventListener("message", onMsg); res.querySelector(".p-checks").innerHTML = `<div class="p-verdict bad">The tests didn't finish (an infinite loop?).</div>`; }, 5000);
    frame.srcdoc = domDoc(x, code, token);
    res.append(frame);
    return;
  }

  // py, js, sql: run in the background (Web Worker), then read the "@@" result lines.
  res.innerHTML = `<div class="p-checks"><div class="small muted">Running the tests…</div></div><pre class="run-out p-out"></pre>`;
  const out = res.querySelector(".p-out");
  const program = x.type === "js" ? jsHarness(x, code) : x.type === "sql" ? sqlHarness(x, code, PRACTICE_DB[x.db]) : pyHarness(x, code);
  const done = () => {
    const box = res.querySelector(".p-checks");
    const data = out._data || [];
    // Python never started (offline?): that's not your code's fault, so it isn't counted as an attempt.
    const loadFail = out.querySelector(".load-fail");
    if (loadFail) { box.innerHTML = `<div class="p-verdict bad">${esc(loadFail.textContent)}</div>`; out.remove(); return; }
    // Errors come either from our test program (@@E) or straight from the runner (e.g. a JavaScript syntax error).
    const runnerErr = out.querySelector(".err")?.textContent;
    const err = data.find((l) => l.startsWith("@@E ")) || (runnerErr && "@@E " + JSON.stringify(runnerErr.replace(/^Uncaught /, "")));
    if (x.type === "sql") {
      const line = data.find((l) => l.startsWith("@@SQL "));
      if (!line) { box.innerHTML = `<div class="p-verdict bad">${err ? `Your SQL has an error: <code>${esc(JSON.parse(err.slice(4)))}</code>` : "The query didn't finish."}</div>${err ? errorHelpHTML(JSON.parse(err.slice(4))) : ""}`; if (err) recordPractice(card, false, 1, 0); return; }
      const r = JSON.parse(line.slice(6));
      const table = r.cols.length ? `<div class="table-wrap"><table><thead><tr>${r.cols.map((c) => `<th>${esc(c)}</th>`).join("")}</tr></thead><tbody>${
        r.rows.map((row) => `<tr>${row.map((v) => `<td>${esc(v === null ? "NULL" : v)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>
        <div class="small muted">${r.count} row${r.count === 1 ? "" : "s"}${r.count > r.rows.length ? ` (first ${r.rows.length} shown)` : ""}</div>` : "";
      box.innerHTML = (r.pass ? `<div class="p-verdict ok">✓ Correct! Your query returns exactly the right ${r.count} row${r.count === 1 ? "" : "s"}.</div>`
        : `<div class="p-verdict bad">${r.orderOnly ? "The right rows, but in the wrong order. Check your ORDER BY." : `Not yet: your result has ${r.count} row${r.count === 1 ? "" : "s"}; the right answer has ${r.expCount}.`}</div>`) + table;
      recordPractice(card, r.pass, 1, r.pass ? 1 : 0);
      if (!out.textContent) out.remove();
      return;
    }
    const rows = data.filter((l) => l.startsWith("@@R ")).map((l) => JSON.parse(l.slice(4)));
    if (err && !rows.length) {
      box.innerHTML = `<div class="p-verdict bad">Your code has an error: <code>${esc(JSON.parse(err.slice(4)))}</code></div>${errorHelpHTML(JSON.parse(err.slice(4)))}`;
      recordPractice(card, false, x.tests.length, 0);
      if (runnerErr) out.remove();
    } else if (!rows.length) {
      box.innerHTML = `<div class="p-verdict bad">The tests didn't finish. See the message below.</div>`;
    } else {
      const missing = x.tests.length - rows.length;
      const okCount = rows.filter((r) => r[1]).length;
      box.innerHTML = verdict(okCount === x.tests.length, okCount, x.tests.length) + resultList(rows) +
        (missing > 0 ? `<p class="small muted">${missing} more test${missing === 1 ? "" : "s"} didn't run (too slow?).</p>` : "");
      recordPractice(card, okCount === x.tests.length, x.tests.length, okCount);
    }
    if (!out.isConnected) return;
    if (out.textContent) out.insertAdjacentHTML("beforebegin", `<div class="small muted" style="margin-top:.6rem">What your code printed</div>`);
    else out.remove();
  };
  x.type === "js" ? runJS(program, out, { onDone: done, wait: 50, quiet: true }) : runPy(program, out, { onDone: done, quiet: true });
}

// Save immediately when you leave or hide the page (typing is saved a moment later otherwise).
addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") save(); });
addEventListener("pagehide", save);

// Your answers are saved as you type.
document.addEventListener("input", (ev) => {
  const field = ev.target.closest?.(".p-code");
  if (!field) return;
  const { key } = practiceItem(field.closest(".practice"));
  state.practice[key] = { ...(state.practice[key] || {}), code: field.value };
  clearTimeout(savePosTimer);
  savePosTimer = setTimeout(save, 500);
});
document.addEventListener("keydown", (ev) => {
  if (ev.key === "Enter" && ev.target.classList?.contains("p-short")) { ev.preventDefault(); checkPractice(ev.target.closest(".practice")); }
});

function renderPracticePage() {
  const t = practiceTotals();
  const byType = {};
  ALL_PRACTICE.forEach((x) => {
    const k = ["py", "js", "dom"].includes(x.type) ? "Code" : x.type === "predict" ? "Predict" : ["sql"].includes(x.type) ? "SQL" : ["html", "css"].includes(x.type) ? "HTML & CSS" : "Short";
    byType[k] = byType[k] || [0, 0];
    byType[k][1]++;
    if (state.practice[x.key]?.passed) byType[k][0]++;
  });
  const helped = ALL_PRACTICE.filter((x) => state.practice[x.key]?.helped && state.practice[x.key]?.passed).length;
  $("#practiceStats").innerHTML = [
    [`${t.solved}/${t.total}`, "exercises solved"],
    [`${Math.round((t.solved / t.total) * 100)}%`, "of all practice"],
    [`${byType.Code ? byType.Code[0] : 0}/${byType.Code ? byType.Code[1] : 0}`, "coding exercises"],
    [`${t.solved - helped}`, "solved without the solution"],
  ].map(([n, l]) => `<div class="stat"><div class="num">${n}</div><div class="label">${esc(l)}</div></div>`).join("");

  const filter = $("#practiceFilter").value;
  const kind = $("#practiceType").value;
  const KIND = { code: ["py", "js", "dom"], predict: ["predict"], sql: ["sql"], web: ["html", "css"], short: ["short"] };
  $("#practiceList").innerHTML = SYLLABUS.map((w) => {
    const rows = w.topics.map((topic) => {
      const items = practiceFor(topic.id).map((x, n) => ({ x, n, p: state.practice[`${topic.id}#${n}`] || {} }))
        .filter(({ p }) => filter === "all" || (filter === "done" ? p.passed : !p.passed))
        .filter(({ x }) => kind === "all" || KIND[kind].includes(x.type));
      if (!items.length) return "";
      return `<div class="p-row"><a href="#${topic.id}" class="p-topic"><b>${esc(topic.title)}</b></a>
        <div class="p-items">${items.map(({ x, n, p }) => `<a href="#${topic.id}" data-practice-link="${n}" data-topic="${topic.id}" class="p-pill ${p.passed ? "ok" : p.attempts ? "tried" : ""}"
          title="${esc(TYPE_LABEL[x.type])}${p.passed ? " · solved" : p.attempts ? ` · ${p.attempts} attempts` : ""}">${p.passed ? "✓ " : ""}${esc(x.title)}</a>`).join("")}</div></div>`;
    }).join("");
    if (!rows) return "";
    const all = w.topics.flatMap((tp) => practiceFor(tp.id).map((_, n) => state.practice[`${tp.id}#${n}`]?.passed));
    return `<div class="card p-week"><div class="p-week-head"><span class="num">W${w.week}</span><h3>${esc(w.title)}</h3>
      <span class="chip ${all.every(Boolean) ? "done" : ""}">${all.filter(Boolean).length}/${all.length}</span>
      <button type="button" class="linkish small" data-action="sessionStart" data-week="${w.week}">One by one →</button></div>${rows}</div>`;
  }).join("") || `<p class="muted">Nothing here yet.</p>`;
}

// ---- A friendlier code box: Tab indents, Shift+Tab un-indents, Enter keeps the indentation ----
function insertText(el, text) {
  // execCommand keeps Ctrl+Z (undo) working; setRangeText is the fallback.
  if (!document.execCommand?.("insertText", false, text)) {
    el.setRangeText(text, el.selectionStart, el.selectionEnd, "end");
    el.dispatchEvent(new Event("input", { bubbles: true }));
  }
}
document.addEventListener("keydown", (ev) => {
  const el = ev.target;
  if (!el.classList?.contains("code-input")) return;
  if (ev.key === "Enter" && (ev.ctrlKey || ev.metaKey)) {
    ev.preventDefault();
    if (el.dataset.run === "play") runPlay();
    else el.closest(".practice")?.querySelector('[data-p="check"]')?.click();
    return;
  }
  const unit = " ".repeat(Number(el.dataset.indent) || (el.id === "playCode" && isPy() ? 4 : 2));
  const v = el.value, a = el.selectionStart, b = el.selectionEnd;
  const lineStart = v.lastIndexOf("\n", a - 1) + 1;
  if (ev.key === "Tab") {
    ev.preventDefault();
    if (!ev.shiftKey && a === b) { insertText(el, unit); return; }
    // Indent or un-indent every selected line.
    const end = b > a && v[b - 1] === "\n" ? b - 1 : b;
    const block = v.slice(lineStart, end);
    const changed = block.split("\n").map((l) => (ev.shiftKey ? l.replace(new RegExp("^ {1," + unit.length + "}"), "") : unit + l)).join("\n");
    el.setSelectionRange(lineStart, end);
    insertText(el, changed);
    el.setSelectionRange(lineStart, lineStart + changed.length);
    return;
  }
  if (ev.key === "Enter" && !ev.shiftKey && a === b) {
    const line = v.slice(lineStart, a);
    let ind = line.match(/^\s*/)[0];
    if (/[:{[(]\s*$/.test(line)) ind += unit;
    ev.preventDefault();
    insertText(el, "\n" + ind);
  }
});

// ===================================================================
// 10. Getting around: "More" menu, Jump to…, focus mode, swipes, back to top
// ===================================================================
function openMore() { $("#moreSheet").hidden = false; $("#moreBtn").setAttribute("aria-expanded", "true"); }
function closeMore() { $("#moreSheet").hidden = true; $("#moreBtn").setAttribute("aria-expanded", "false"); }

function setFocusMode(on) {
  document.body.classList.toggle("focus", on);
  $("#exitFocus").hidden = !on;
}

$("#toTop").addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

// ---- Jump to…: type a few letters of any page or lesson, press Enter ----
const PAGES = [
  ["home", "Today", "Your next lesson, timer and progress"],
  ["learn", "Learn", "The 12-week syllabus"],
  ["practice", "Practice", "Exercises checked automatically"],
  ["exams", "Exams", "Week exams, mid-term, final and your mistakes notebook"],
  ["transcript", "Transcript", "Your grades, GPA and certificate"],
  ["session", "Practice session", "One exercise at a time"],
  ["glossary", "Glossary · 术语表", "Programming words in English and Chinese"],
  ["review", "Review", "Spaced-repetition flashcards"],
  ["play", "Playground", "Run Python or JavaScript"],
  ["log", "Daily log", "Your study journal"],
  ["setup", "Setup", "Start date, goal, backup, install"],
  ["guide", "How to use this site", "The daily routine and every page explained"],
];
let jumpSel = 0;
function jumpItems(q) {
  q = q.trim().toLowerCase();
  const pages = PAGES.map(([id, title, sub]) => ({ id, title, sub: "Page · " + sub }));
  const lessons = ALL_TOPICS.map((t) => ({ id: t.id, title: t.title, sub: `Week ${t.week} · ${WEEK_BY_NUM[t.week].title}`, st: topicStatus(t.id) }));
  if (!q) {
    const recent = (state.recent || []).filter((id) => TOPIC_BY_ID[id]).slice(0, 4);
    const rec = recent.map((id) => ({ ...lessons.find((l) => l.id === id), sub: `Recently opened · Week ${TOPIC_BY_ID[id].week}` }));
    return [...rec, ...pages, ...lessons.filter((l) => l.st === "todo" && !recent.includes(l.id)).slice(0, 5)];
  }
  const words = q.split(/\s+/);
  const match = (x) => words.every((w) => (x.title + " " + x.sub + " " + x.id).toLowerCase().includes(w));
  const terms = GLOSS.filter((g) => [g.term, g.zh, ...g.alts].some((s) => s.toLowerCase().includes(q)))
    .map((g) => ({ id: "glossary", title: g.term, sub: `Glossary · ${g.zh}`, term: g.term }));
  return [...pages.filter(match), ...lessons.filter(match), ...terms.slice(0, 4)].slice(0, 14);
}
function drawJump() {
  const items = jumpItems($("#jumpInput").value);
  jumpSel = Math.min(jumpSel, Math.max(0, items.length - 1));
  $("#jumpList").innerHTML = items.length ? items.map((x, i) => `<a href="#${x.id}" ${x.term ? `data-gl-term="${esc(x.term)}"` : ""} role="option" class="${i === jumpSel ? "sel" : ""}" aria-selected="${i === jumpSel}">
      <b>${esc(x.title)}</b> ${x.st && x.st !== "todo" ? `<span class="chip done">${x.st === "done" ? "Done" : "Skipped"}</span>` : ""}
      <span class="small muted">${esc(x.sub)}</span></a>`).join("")
    : `<p class="muted small">Nothing matches.</p>`;
}
function openJump() {
  const dlg = $("#jumpDlg");
  if (dlg.open) return;
  $("#jumpInput").value = "";
  jumpSel = 0;
  drawJump();
  dlg.showModal();
  $("#jumpInput").focus();
}
$("#jumpBtn").addEventListener("click", openJump);
$("#jumpInput").addEventListener("input", () => { jumpSel = 0; drawJump(); });
$("#jumpInput").addEventListener("keydown", (ev) => {
  const n = $$("#jumpList a").length;
  if (ev.key === "ArrowDown") { ev.preventDefault(); jumpSel = (jumpSel + 1) % n; drawJump(); }
  if (ev.key === "ArrowUp") { ev.preventDefault(); jumpSel = (jumpSel - 1 + n) % n; drawJump(); }
  if (ev.key === "Enter") { ev.preventDefault(); $$("#jumpList a")[jumpSel]?.click(); }
});
$("#jumpList").addEventListener("click", (ev) => { if (ev.target.closest("a")) $("#jumpDlg").close(); });
// Clicking the dark area around a dialog closes it.
$$("dialog").forEach((d) => d.addEventListener("click", (ev) => { if (ev.target === d) d.close(); }));

// ---- Swipe left/right on a lesson to go to the next/previous one (phones and tablets) ----
let touch = null;
$("#view-lesson").addEventListener("touchstart", (ev) => {
  // Not when you're scrolling code or a table sideways.
  if (ev.touches.length !== 1 || ev.target.closest("pre, table, .table-wrap, textarea, input")) { touch = null; return; }
  touch = { x: ev.touches[0].clientX, y: ev.touches[0].clientY, t: Date.now() };
}, { passive: true });
$("#view-lesson").addEventListener("touchend", (ev) => {
  if (!touch) return;
  const dx = ev.changedTouches[0].clientX - touch.x;
  const dy = ev.changedTouches[0].clientY - touch.y;
  if (Math.abs(dx) > 90 && Math.abs(dy) < 50 && Date.now() - touch.t < 600) {
    const idx = ALL_TOPICS.findIndex((t) => t.id === currentTopic);
    const target = ALL_TOPICS[idx + (dx < 0 ? 1 : -1)];
    if (target) location.hash = target.id;
  }
  touch = null;
}, { passive: true });

// ===================================================================
// 12. Quizzes and exams (the questions are in quiz.js)
// ===================================================================
const quizFor = (id) => (typeof QUIZ !== "undefined" && QUIZ[id]) || [];
const PASS_MARK = 80;   // percent needed to pass an exam
const LETTERS = "ABCDEFGH";

// Shuffle a copy of an array (Fisher–Yates: every order is equally likely).
function shuffled(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
// The same "random" order every time for the same text (used when reviewing answers).
function seededOrder(seed, n) {
  let h = 2166136261;
  for (const ch of seed) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  const a = [...Array(n).keys()];
  for (let i = n - 1; i > 0; i--) {
    h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0;
    const j = h % (i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
const mmss = (sec) => `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, "0")}`;

// Every exam question has a name ("ref"): "q:topicId#n" is a multiple-choice question from quiz.js,
// "p:topicId#n" is a predict-the-output or short-answer exercise from practice.js.
function examItem(ref) {
  const m = /^([qp]):(.+)#(\d+)$/.exec(ref || "");
  if (!m || !TOPIC_BY_ID[m[2]]) return null;
  const [, kind, topic, n] = m;
  const week = TOPIC_BY_ID[topic].week;
  if (kind === "q") {
    const q = quizFor(topic)[n];
    return q ? { kind: "mcq", ref, topic, week, q: q[0], options: q[1], why: q[2] } : null;
  }
  const x = practiceFor(topic)[n];
  return x && (x.type === "predict" || x.type === "short") ? { kind: x.type, ref, topic, week, x } : null;
}
function itemCorrect(it, a) {
  if (!it || a === undefined || a === null || a === "") return false;
  if (it.kind === "mcq") return Number(a) === 0;           // option 0 is the right one in quiz.js
  if (it.kind === "predict") return normOut(a) === normOut(it.x.answer);
  return shortOk(it.x, a);
}
const itemText = (it) => (it.kind === "mcq" ? qTitle(it.q) : `${it.kind === "predict" ? "Predict the output" : "Short answer"}: ${it.x.title}`);
const answered = (a) => a !== undefined && a !== null && String(a).trim() !== "";

// ---- The mistakes notebook: questions you got wrong, until you get them right ----
function addMistake(ref) {
  const m = state.mistakes[ref] || { n: 0 };
  state.mistakes[ref] = { n: m.n + 1, date: todayISO() };
}
function clearMistake(ref) {
  if (!state.mistakes[ref]) return false;
  delete state.mistakes[ref];
  state.exams.fixed = (state.exams.fixed || 0) + 1;
  return true;
}
const mistakeRefs = () => Object.keys(state.mistakes).filter((r) => examItem(r));

// ---- Lesson quiz: 4 multiple-choice questions at the end of every lesson ----
let quizRun = null;   // the quiz on screen: { topic, orders: [[option order]], picks: [chosen option] }

function quizSection(id) {
  const qs = quizFor(id);
  if (!qs.length) return "";
  if (!quizRun || quizRun.topic !== id) quizRun = { topic: id, orders: qs.map((q) => shuffled(q[1].map((_, k) => k))), picks: [] };
  const best = state.quiz[id]?.best;
  return `<section id="quiz" class="quiz-wrap">
    <h2>Quick quiz <span class="muted small h2-note">${qs.length} questions · instant feedback${best !== undefined ? ` · your best ${best}/${qs.length}` : ""}</span></h2>
    <div class="card quiz">${qs.map((_, i) => quizQHTML(id, i)).join("")}
      <div class="quiz-score" aria-live="polite">${quizScoreHTML(id)}</div></div>
  </section>`;
}

// One question; once answered, the right option turns green, a wrong pick red, and the explanation appears.
function quizQHTML(id, i) {
  const q = quizFor(id)[i];
  const pick = quizRun.picks[i];
  const done = pick !== undefined;
  return `<div class="qq ${done ? (pick === 0 ? "ok" : "bad") : ""}" data-qq="${i}" tabindex="-1">
    <div class="qq-text">${mdQ(q[0], `<b>${i + 1}.</b> `)}</div>
    <div class="opts" role="group" aria-label="Question ${i + 1} answers">${quizRun.orders[i].map((o, k) => `<button type="button"
      class="opt ${done && o === 0 ? "right" : ""} ${done && o === pick && pick !== 0 ? "wrong" : ""}" data-quiz="${i}" data-o="${o}" ${done ? "disabled" : ""}>
      <span class="letter">${LETTERS[k]}</span><span class="otext">${md1(q[1][o])}</span></button>`).join("")}</div>
    ${done ? `<div class="eq-why ${pick === 0 ? "ok" : "bad"}"><b>${pick === 0 ? "✓ Right." : "✗ Not quite."}</b> ${md1(q[2])}</div>` : ""}
  </div>`;
}
function quizScoreHTML(id) {
  const total = quizFor(id).length;
  const picks = quizRun.picks.filter((x) => x !== undefined);
  if (picks.length < total) return `<span class="small muted">${picks.length} of ${total} answered</span>`;
  const score = picks.filter((x) => x === 0).length;
  const msg = score === total ? "Perfect! You've got this topic."
    : score >= total - 1 ? "Good. Read the explanation for the one you missed."
    : "Re-read the parts of the lesson you missed, then try again. Your wrong answers are in the mistakes notebook on the Exams page.";
  return `<div class="quiz-total"><b>${score} / ${total}</b> <span>${msg}</span>
    <button type="button" class="btn small ghost" data-action="quizAgain">Try again (new order)</button></div>`;
}
function quizPick(btn) {
  const id = quizRun?.topic;
  const i = Number(btn.dataset.quiz), o = Number(btn.dataset.o);
  if (!id || quizRun.picks[i] !== undefined) return;
  quizRun.picks[i] = o;
  if (o !== 0) addMistake(`q:${id}#${i}`);
  const qs = quizFor(id);
  btn.closest(".qq").outerHTML = quizQHTML(id, i);
  const picks = quizRun.picks.filter((x) => x !== undefined);
  if (picks.length === qs.length) {
    const score = picks.filter((x) => x === 0).length;
    const prev = state.quiz[id] || {};
    state.quiz[id] = { best: Math.max(prev.best ?? 0, score), last: score, tries: (prev.tries || 0) + 1, date: todayISO() };
    if (score === qs.length) notify("Perfect quiz! 🎉");
  }
  save();
  refreshChecklist();
  $("#quiz .quiz-score").innerHTML = quizScoreHTML(id);
  $(`#quiz .qq[data-qq="${i}"]`)?.focus({ preventScroll: true });   // keyboard users stay where they were
}
function quizChip(id) {
  const q = state.quiz[id];
  if (!q) return "";
  const total = quizFor(id).length;
  return `<span class="chip ${q.best === total ? "done" : ""}">Quiz ${q.best}/${total}</span>`;
}

// ---- Exams: a week exam for each week, a mid-term (weeks 1–6) and a final (all weeks) ----
function examDef(id) {
  if (id === "mid") return { id, title: "Mid-term exam", sub: "Weeks 1–6", weeks: [1, 2, 3, 4, 5, 6], total: 30, typed: 4, mins: 45 };
  if (id === "final") return { id, title: "Final exam", sub: `All ${SYLLABUS.length} weeks`, weeks: SYLLABUS.map((w) => w.week), total: 45, typed: 5, mins: 75 };
  if (id === "drill-ai") return { id, title: "AI code review", sub: "Find what's wrong in code an AI wrote", drill: true, aiReview: true, weeks: SYLLABUS.map((w) => w.week), total: 10, typed: 0, mins: 0 };
  // "retry-<time>": the questions you missed in one exam, again, with the answers shown straight away.
  if (/^retry-\d+$/.test(id)) {
    const e = state.exams.history.find((h) => h.at === Number(id.slice(6)));
    const refs = e ? e.items.filter((x) => !x[2]).map((x) => x[0]).filter((r) => examItem(r)) : [];
    return { id, title: "Retry what I missed", sub: e ? `${examDef(e.id)?.title || "Exam"} · ${e.date}` : "", drill: true, retryOf: e?.at, refs,
      weeks: [], total: refs.length, typed: refs.filter((r) => r.startsWith("p:")).length, mins: 0 };
  }
  if (id === "mistakes") return { id, title: "Mistakes practice", sub: "Questions you got wrong before", drill: true, fromMistakes: true, total: 15, typed: 0, mins: 0 };
  // "drill-week-N": untimed practice for a week, with the answer shown after each question. Not counted as an exam.
  if (/^drill-week-\d+$/.test(id)) {
    const w = WEEK_BY_NUM[Number(id.slice(11))];
    return w ? { id, title: `Week ${w.week} practice quiz`, sub: w.title, practiceFor: w.week, weeks: [w.week], drill: true, total: 10, typed: 2, mins: 0 } : null;
  }
  const wk = Number(String(id).replace("week-", ""));
  const w = WEEK_BY_NUM[wk];
  return w ? { id, title: `Week ${wk} exam`, sub: w.title, week: wk, weeks: [wk], total: 15, typed: 3, mins: 20 } : null;
}

// Which questions an exam can use, and how many of each kind it will ask.
function examPool(def) {
  if (def.fromMistakes) return { mcq: mistakeRefs().map((ref) => ({ ref, topic: examItem(ref).topic })), typed: [] };
  const withTopic = (refs) => refs.map((ref) => ({ ref, topic: examItem(ref).topic }));
  if (def.retryOf) return { mcq: withTopic(def.refs.filter((r) => r.startsWith("q:"))), typed: withTopic(def.refs.filter((r) => r.startsWith("p:"))) };
  if (def.aiReview) return { mcq: reviewPool().use, typed: [] };
  const topics = ALL_TOPICS.filter((t) => def.weeks.includes(t.week));
  return {
    mcq: topics.flatMap((t) => quizFor(t.id).map((_, n) => ({ ref: `q:${t.id}#${n}`, topic: t.id }))),
    typed: topics.flatMap((t) => practiceFor(t.id).map((x, n) => ({ x, ref: `p:${t.id}#${n}`, topic: t.id })))
      .filter(({ x }) => x.type === "predict" || x.type === "short"),
  };
}
function examPlan(def) {
  const pool = examPool(def);
  const typed = Math.min(def.typed, pool.typed.length);
  const mcq = Math.min(def.total - typed, pool.mcq.length);
  return { mcq, typed, total: mcq + typed, pool };
}
// Pick n questions spread evenly over the topics (one per topic in turn), at random within each topic.
function pickSpread(items, n) {
  const groups = {};
  shuffled(items).forEach((x) => (groups[x.topic] = groups[x.topic] || []).push(x));
  const lists = shuffled(Object.values(groups));
  const out = [];
  while (out.length < n && lists.some((l) => l.length)) {
    for (const l of lists) if (l.length && out.length < n) out.push(l.pop());
  }
  return out;
}
function buildExam(def) {
  const plan = examPlan(def);
  if (def.fromMistakes) {   // the questions you've missed most often first
    const refs = plan.pool.mcq.map((x) => x.ref)
      .sort((a, b) => state.mistakes[b].n - state.mistakes[a].n || state.mistakes[a].date.localeCompare(state.mistakes[b].date));
    return shuffled(refs.slice(0, plan.mcq));
  }
  // Part A: multiple choice, in random order. Part B: typed answers.
  return [...shuffled(pickSpread(plan.pool.mcq, plan.mcq)).map((x) => x.ref), ...pickSpread(plan.pool.typed, plan.typed).map((x) => x.ref)];
}

const examRuns = () => state.exams.history.filter((e) => { const d = examDef(e.id); return d && !d.drill; });   // real exams only
function examBest(id, before = Infinity) {
  const tries = state.exams.history.filter((e) => e.id === id && e.at < before);
  return tries.length ? Math.max(...tries.map((e) => e.pct)) : null;
}
const examPassed = (id) => (examBest(id) ?? -1) >= PASS_MARK;
function examLeft(cur = state.exams.current) {
  if (!cur || !cur.limit) return Infinity;
  return Math.max(0, cur.limit - Math.floor((Date.now() - cur.start) / 1000));
}
// A week is "ready for its exam" when you've finished (or skipped) all its topics.
const weekFinished = (wk) => WEEK_BY_NUM[wk].topics.every((t) => topicStatus(t.id) !== "todo");

let examIntro = null;   // exam id on the "Ready to start?" screen
let examShow = null;    // the finished exam (its "at" time) whose results are on screen

function openExamIntro(id) {
  if (!examDef(id)) return;
  examShow = null;
  const cur = state.exams.current;
  examIntro = cur && cur.id === id ? null : id;   // the same exam is already running: just continue it
  location.hash === "#exam" ? renderExam() : (location.hash = "exam");
}

function beginExam(id) {
  const def = examDef(id);
  const refs = buildExam(def);
  if (!refs.length) { notify(def.fromMistakes ? "Your mistakes notebook is empty. Nothing to practise!" : "There are no questions for this exam yet."); return; }
  const orders = {};
  refs.forEach((ref, i) => { const it = examItem(ref); if (it.kind === "mcq") orders[i] = shuffled(it.options.map((_, k) => k)); });
  state.exams.current = { id, refs, orders, answers: {}, flags: [], locked: {}, start: Date.now(), limit: def.mins * 60, idx: 0 };
  examIntro = null;
  examShow = null;
  save();
  renderExam();
  window.scrollTo(0, 0);
}

function renderExam() {
  const box = $("#examBox");
  const cur = state.exams.current;
  const hist = state.exams.history;
  const shown = examShow !== null && hist.find((e) => e.at === examShow);
  if (shown) { box.innerHTML = examResultHTML(shown); return; }
  if (examIntro) { box.innerHTML = examIntroHTML(examDef(examIntro)); return; }
  if (cur) {
    if (examLeft(cur) <= 0) { submitExam(true); return; }
    box.innerHTML = examTakingHTML(cur);
    return;
  }
  if (hist.length) { box.innerHTML = examResultHTML(hist[hist.length - 1]); return; }
  box.innerHTML = `<div class="card"><h1>No exam yet</h1><p>Choose one on the <a href="#exams">Exams</a> page.</p></div>`;
}

function examIntroHTML(def) {
  const plan = examPlan(def);
  const best = examBest(def.id);
  const cur = state.exams.current;
  const rules = def.fromMistakes
    ? [`You see the right answer and the explanation <b>straight after</b> each question.`,
       `Get a question right and it <b>leaves the notebook</b>. Get it wrong and it stays for next time.`,
       `No time limit. Take your time and read every explanation.`]
    : def.aiReview
    ? [`Each question shows code that "an AI wrote". Find the bug, the security hole or the wrong output, as you would before trusting it.`,
       ((rp) => rp.use === rp.all && rp.studied.length < rp.all.length
         ? `You haven't studied many topics yet, so some questions come from later weeks. Skip what you can't read yet.`
         : `Questions come from the ${new Set(rp.use.map((x) => x.topic)).size} topics you've studied.`)(reviewPool()),
       `You see the right answer and the explanation <b>straight after</b> each question. No time limit, and it doesn't count as an exam.`]
    : def.retryOf
    ? [`The ${plan.total} question${plan.total === 1 ? "" : "s"} you missed in your ${esc(def.sub)} exam, again.`,
       `You see the right answer and the explanation <b>straight after</b> each question. Right answers leave your mistakes notebook.`,
       `No time limit, and it doesn't count as an exam.`]
    : def.drill
    ? [`A warm-up for the week ${def.practiceFor} exam: ${plan.total} random questions from the week.`,
       `You see the right answer and the explanation <b>straight after</b> each question.`,
       `No time limit, and it doesn't count as an exam. Wrong answers go into your mistakes notebook.`]
    : [`One question at a time. Move with <b>Previous</b> / <b>Next</b> or the numbered squares, and <b>flag</b> questions to come back to.`,
       `Your answers save automatically. You can leave and come back, but <b>the clock keeps running</b>: at 0:00 the exam is submitted for you.`,
       `Nothing is marked until you submit. Then you get your score, a breakdown by topic, and every question explained.`,
       `Questions are drawn at random and the answers shuffled, so a retake is a new exam.`,
       `Wrong answers go into your <b>mistakes notebook</b> so you can practise them later.`];
  return `<div class="card exam-intro">
    <div class="eyebrow">${esc(def.sub)}</div>
    <h1>${esc(def.title)}</h1>
    <div class="exam-facts">
      <div><b>${plan.total}</b><span>question${plan.total === 1 ? "" : "s"}${plan.typed ? ` (${plan.mcq} multiple choice + ${plan.typed} typed)` : ""}</span></div>
      <div><b>${def.mins ? def.mins + " min" : "No limit"}</b><span>${def.mins ? "time limit" : "take your time"}</span></div>
      ${def.drill ? `<div><b>Instant</b><span>feedback after each answer</span></div>` : `<div><b>${PASS_MARK}%</b><span>to pass</span></div>`}
      ${best !== null && !def.drill ? `<div><b>${best}%</b><span>your best so far</span></div>` : ""}
    </div>
    <ul class="exam-rules">${rules.map((r) => `<li>${r}</li>`).join("")}
      <li class="kbd-hint">Keys: <kbd>A</kbd>–<kbd>D</kbd> choose an answer · <kbd>←</kbd> <kbd>→</kbd> previous / next · <kbd>F</kbd> flag.</li></ul>
    ${cur ? `<p class="exam-warn">You have the <b>${esc(examDef(cur.id)?.title || "exam")}</b> in progress. Starting this one abandons it (it won't be counted).
      <button type="button" class="btn small ghost" data-action="examContinue">Continue that one instead</button></p>` : ""}
    <div class="btn-row" style="margin:0">
      ${plan.total ? `<button type="button" class="btn" data-action="beginExam" data-exam="${def.id}">${def.drill ? "Start practising" : `Start the exam · ${def.mins}:00`}</button>`
        : `<p class="muted">${def.fromMistakes ? "Your mistakes notebook is empty. 🎉" : "No questions yet."}</p>`}
      ${def.week ? `<button type="button" class="btn ghost" data-action="examIntro" data-exam="drill-week-${def.week}">Practise untimed first</button>` : ""}
      ${def.practiceFor ? `<button type="button" class="btn ghost" data-action="examIntro" data-exam="week-${def.practiceFor}">The real exam instead</button>` : ""}
      <a class="btn ghost" href="#exams">Not now</a>
    </div>
  </div>`;
}

function examTakingHTML(cur) {
  const def = examDef(cur.id);
  const n = cur.refs.length;
  const i = Math.min(cur.idx, n - 1);
  const it = examItem(cur.refs[i]);
  const a = cur.answers[i];
  const flagged = cur.flags.includes(i);
  const locked = !!cur.locked[i];
  const done = cur.refs.filter((_, k) => answered(cur.answers[k])).length;
  const left = examLeft(cur);
  const firstTyped = cur.refs.findIndex((r) => r.startsWith("p:"));
  const dots = cur.refs.map((ref, k) => {
    const cls = [k === i && "cur", answered(cur.answers[k]) && "ans", cur.flags.includes(k) && "flag",
      cur.locked[k] && (itemCorrect(examItem(ref), cur.answers[k]) ? "ok" : "bad")].filter(Boolean).join(" ");
    return `<button type="button" class="dot ${cls}" data-action="examGo" data-i="${k}" aria-label="Question ${k + 1}${answered(cur.answers[k]) ? ", answered" : ""}${cur.flags.includes(k) ? ", flagged" : ""}"
      ${k === i ? 'aria-current="step"' : ""}>${k + 1}</button>`;
  }).join("");
  let body = "";
  if (!it) body = `<p class="muted">This question no longer exists. Skip it.</p>`;
  else if (it.kind === "mcq") {
    body = `<div class="eq-text">${mdQ(it.q)}</div>
      <div class="opts" role="radiogroup" aria-label="Answers">${cur.orders[i].map((o, k) => {
        const sel = answered(a) && Number(a) === o;
        const mark = locked ? (o === 0 ? "right" : sel ? "wrong" : "") : "";
        return `<button type="button" class="opt ${sel ? "sel" : ""} ${mark}" role="radio" aria-checked="${sel}" data-action="examPick" data-o="${o}" ${locked ? "disabled" : ""}>
          <span class="letter">${LETTERS[k]}</span><span class="otext">${md1(it.options[o])}</span></button>`;
      }).join("")}</div>`;
  } else if (it.kind === "predict") {
    body = `<div class="eq-text">${md1(it.x.prompt || "What does this print? Type the output exactly.")}</div>
      <pre data-lang="${esc(it.x.lang)}"><code>${esc(it.x.code)}</code></pre>
      <label class="small muted" style="display:block">Your answer: exactly what it prints, one line per line
        <textarea class="exam-ans mono" rows="${Math.max(2, it.x.answer.split("\n").length + 1)}" spellcheck="false" autocapitalize="off" autocorrect="off" ${locked ? "readonly" : ""}>${esc(a || "")}</textarea></label>`;
  } else {
    body = `<div class="eq-text">${renderMarkdown(it.x.prompt)}</div>
      <input class="exam-ans mono" type="text" spellcheck="false" autocapitalize="off" autocorrect="off" placeholder="Type your answer" aria-label="Your answer" value="${esc(a || "")}" ${locked ? "readonly" : ""}>`;
  }
  const typedCheck = def.drill && it && it.kind !== "mcq" && !locked ? `<button type="button" class="btn small" data-action="examCheck">Check</button>` : "";
  return `<div class="exam-top">
      <div><div class="eyebrow">${esc(def.sub)}</div><h1>${esc(def.title)}</h1></div>
      ${cur.limit ? `<div class="exam-clock ${left < 120 ? "low" : ""}" role="timer" aria-label="Time left"><span class="small muted">Time left</span><b id="examClock">${mmss(left)}</b></div>` : ""}
    </div>
    <div class="exam-progress"><div class="bar"><div style="width:${(done / n) * 100}%"></div></div>
      <span class="small muted" id="examCount">${done} of ${n} answered${cur.flags.length ? ` · ${cur.flags.length} flagged` : ""}</span></div>
    <div class="dots" role="group" aria-label="Questions">${dots}</div>
    <div class="card exam-q" tabindex="-1" role="group" aria-label="Question ${i + 1} of ${n}">
      <div class="eq-num">${firstTyped > 0 ? (i < firstTyped ? "Part A · " : "Part B · ") : ""}Question ${i + 1} of ${n}
        ${it && it.kind !== "mcq" ? `<span class="chip">${it.kind === "predict" ? `Predict the output · ${LANG_NAME[it.x.lang] || ""}` : "Short answer"}</span>` : ""}
        ${flagged ? `<span class="chip accent">⚑ Flagged</span>` : ""}</div>
      ${body}
      ${typedCheck ? `<div class="btn-row" style="margin:.7rem 0 0">${typedCheck}</div>` : ""}
      ${locked && it ? feedbackHTML(it, a) : ""}
    </div>
    <div class="exam-nav">
      <button type="button" class="btn ghost" data-action="examGo" data-i="${i - 1}" ${i === 0 ? "disabled" : ""}>← Previous</button>
      ${def.drill ? "<span></span>" : `<button type="button" class="btn ghost" data-action="examFlag" aria-pressed="${flagged}">${flagged ? "⚑ Unflag" : "⚐ Flag for review"}</button>`}
      ${i < n - 1 ? `<button type="button" class="btn" data-action="examGo" data-i="${i + 1}">Next →</button>`
        : `<button type="button" class="btn" data-action="examSubmit">${def.drill ? "Finish" : "Submit exam"}</button>`}
    </div>
    <div class="exam-foot">
      ${i < n - 1 ? `<button type="button" class="btn small ghost" data-action="examSubmit">${def.drill ? "Finish now" : "Submit exam"}</button>` : ""}
      <button type="button" class="btn small ghost" data-action="examAbandon">${def.drill ? "Stop" : "Abandon (not counted)"}</button>
    </div>`;
}

// The explanation shown after a question is marked.
function feedbackHTML(it, a) {
  const ok = itemCorrect(it, a);
  if (it.kind === "mcq") {
    return `<div class="eq-why ${ok ? "ok" : "bad"}"><b>${ok ? "✓ Correct." : `✗ The answer is: ${md1(it.options[0])}.`}</b> ${md1(it.why)}</div>`;
  }
  return `<div class="eq-why ${ok ? "ok" : "bad"}"><b>${ok ? "✓ Correct." : answered(a) ? "✗ Not quite. The answer:" : "The answer:"}</b>
    ${ok ? "" : `<pre><code>${esc(it.x.answer)}</code></pre>`}${it.x.explain ? `<div class="p-explain">${renderMarkdown(it.x.explain)}</div>` : ""}</div>`;
}

function examGo(i) {
  const cur = state.exams.current;
  if (!cur) return;
  cur.idx = Math.max(0, Math.min(cur.refs.length - 1, i));
  save();
  renderExam();
  const q = $("#examBox .exam-q");
  if (q && q.getBoundingClientRect().top < 60) q.scrollIntoView({ block: "start" });
  q?.focus({ preventScroll: true });
}
function examPick(o) {
  const cur = state.exams.current;
  if (!cur || cur.locked[cur.idx]) return;
  cur.answers[cur.idx] = o;
  if (examDef(cur.id).drill) lockDrill(cur);
  save();
  renderExam();
  $(`#examBox .opt[data-o="${o}"]`)?.focus({ preventScroll: true });
}
// Mistakes practice: mark the question at once.
function lockDrill(cur) {
  const ref = cur.refs[cur.idx];
  cur.locked[cur.idx] = true;
  if (itemCorrect(examItem(ref), cur.answers[cur.idx])) clearMistake(ref); else addMistake(ref);
}
function examFlag() {
  const cur = state.exams.current;
  if (!cur) return;
  const i = cur.idx;
  cur.flags = cur.flags.includes(i) ? cur.flags.filter((k) => k !== i) : [...cur.flags, i];
  save();
  renderExam();
}
// Update the counters without redrawing (so typing isn't interrupted).
function updateExamProgress() {
  const cur = state.exams.current;
  if (!cur || currentView !== "exam") return;
  const done = cur.refs.filter((_, k) => answered(cur.answers[k])).length;
  const bar = $("#examBox .exam-progress .bar > div");
  if (bar) bar.style.width = (done / cur.refs.length) * 100 + "%";
  const count = $("#examCount");
  if (count) count.textContent = `${done} of ${cur.refs.length} answered${cur.flags.length ? ` · ${cur.flags.length} flagged` : ""}`;
  $(`#examBox .dot[data-i="${cur.idx}"]`)?.classList.toggle("ans", answered(cur.answers[cur.idx]));
}

function submitExam(auto) {
  const cur = state.exams.current;
  if (!cur) return;
  const def = examDef(cur.id) || { title: "Exam" };
  const items = cur.refs.map((ref, i) => {
    const a = answered(cur.answers[i]) ? cur.answers[i] : null;
    return [ref, a, itemCorrect(examItem(ref), a)];
  });
  const score = items.filter((x) => x[2]).length;
  const entry = {
    id: cur.id, at: Date.now(), date: todayISO(), score, total: items.length,
    pct: items.length ? Math.round((score / items.length) * 100) : 0,
    secs: Math.round((Date.now() - cur.start) / 1000), limit: cur.limit, items, auto: !!auto,
  };
  if (cur.limit) entry.secs = Math.min(entry.secs, cur.limit);
  if (def.drill) {
    // Most were marked one by one already; mark any typed answers you didn't press Check on.
    items.forEach(([ref, a, ok], i) => { if (!cur.locked[i] && answered(a)) ok ? clearMistake(ref) : addMistake(ref); });
    entry.cleared = score;
  } else {
    items.forEach(([ref, a, ok]) => (ok ? clearMistake(ref) : answered(a) && addMistake(ref)));
  }
  state.exams.history.push(entry);
  if (state.exams.history.length > 150) state.exams.history.shift();
  state.exams.current = null;
  examShow = entry.at;
  save();
  if (currentView === "exam") { renderExam(); window.scrollTo(0, 0); }
  else notify(`Time's up! Your ${def.title.toLowerCase()} was submitted: ${entry.pct}%.`, { label: "See results", run: () => { examShow = entry.at; location.hash = "exam"; } });
  if (!def.drill && auto && currentView === "exam") notify(`Time's up! The exam was submitted automatically.`);
  updateExamClock();
}

function examResultHTML(e) {
  const def = examDef(e.id) || { title: "Exam", sub: "" };
  const passed = e.pct >= PASS_MARK;
  const rows = e.items.map(([ref, a, ok]) => ({ it: examItem(ref), a, ok })).filter((x) => x.it);
  const byTopic = {};
  rows.forEach(({ it, ok }) => { const b = (byTopic[it.topic] = byTopic[it.topic] || [0, 0]); b[1]++; if (ok) b[0]++; });
  const topics = ALL_TOPICS.filter((t) => byTopic[t.id]);
  const weak = topics.filter((t) => byTopic[t.id][0] / byTopic[t.id][1] < 0.75)
    .sort((a, b) => byTopic[a.id][0] / byTopic[a.id][1] - byTopic[b.id][0] / byTopic[b.id][1]);
  const prevBest = examBest(e.id, e.at);
  const wk = def.week;
  const weekTodo = wk ? WEEK_BY_NUM[wk].topics.filter((t) => topicStatus(t.id) === "todo").length : 0;
  const missed = rows.filter((x) => !x.ok).length;
  const nMistakes = mistakeRefs().length;
  const headline = def.drill ? "Practice finished" : passed ? "Passed ✓" : "Not passed yet";
  const sub = def.fromMistakes ? `${e.cleared || 0} question${e.cleared === 1 ? "" : "s"} cleared from your notebook`
    : def.drill ? "Untimed practice: not counted as an exam"
    : `Pass mark ${PASS_MARK}% · time ${mmss(e.secs)}${e.limit ? ` of ${mmss(e.limit)}` : ""}${e.auto ? " · submitted when time ran out" : ""}`;
  return `<div class="card exam-result ${def.drill ? "" : passed ? "pass" : "fail"}">
    <div class="eyebrow">${esc(def.title)} · ${esc(e.date)}</div>
    <h1>${headline}</h1>
    <div class="score-row">
      <div class="score-big">${e.pct}%${def.drill ? "" : gradeBadge(e.pct)}</div>
      <div><b>${e.score} of ${e.total} correct</b>
        <div class="small muted">${sub}</div>
        ${prevBest !== null && !def.drill ? `<div class="small muted">${e.pct > prevBest ? `New best! Previous best ${prevBest}%.` : `Your best: ${Math.max(prevBest, e.pct)}%.`}</div>` : ""}
      </div>
    </div>
    ${passed && weekTodo ? `<div class="exam-skip"><span>You passed, so you know week ${wk}. Skip its ${weekTodo} unfinished topic${weekTodo === 1 ? "" : "s"}?</span>
      <button type="button" class="btn small" data-action="examSkipWeek" data-week="${wk}">Skip the rest of week ${wk}</button></div>` : ""}
    ${weak.length && !def.drill ? `<p class="exam-study"><b>Study these again:</b> ${weak.map((t) => `<a href="#${t.id}">${esc(t.title)}</a>`).join(" · ")}</p>` : ""}
    <div class="btn-row" style="margin:0">
      ${def.practiceFor ? `<button type="button" class="btn" data-action="examIntro" data-exam="week-${def.practiceFor}">Take the week ${def.practiceFor} exam</button>` : ""}
      ${missed && !def.fromMistakes && !def.retryOf ? `<button type="button" class="btn" data-action="beginExam" data-exam="retry-${e.at}">Retry the ${missed} I missed</button>` : ""}
      <button type="button" class="btn ${def.practiceFor || (missed && !def.fromMistakes && !def.retryOf) ? "ghost" : ""}" data-action="examIntro" data-exam="${esc(e.id)}">${def.drill ? "Practise again" : "Retake with new questions"}</button>
      ${nMistakes && !def.drill ? `<button type="button" class="btn ghost" data-action="examIntro" data-exam="mistakes">Practise my mistakes (${nMistakes})</button>` : ""}
      <a class="btn ghost" href="#exams">All exams</a>
    </div>
  </div>
  ${def.fromMistakes ? "" : `<h2>By topic</h2>
  <div class="card t-rows">${topics.map((t) => {
    const [r, n] = byTopic[t.id];
    const p = Math.round((r / n) * 100);
    return `<div class="t-row"><a href="#${t.id}">W${t.week} · ${esc(t.title)}</a>
      <div class="bar ${p < 75 ? "weak" : ""}"><div style="width:${Math.max(p, 2)}%"></div></div><span>${r}/${n}</span></div>`;
  }).join("")}</div>`}
  <div class="rv-head-row"><h2>Every question</h2>
    ${missed && missed < rows.length ? `<label class="check small"><input type="checkbox" id="onlyWrong"> Only the ${missed} I missed</label>` : ""}</div>
  <div class="exam-review">${rows.map((x, i) => reviewItemHTML(x, i)).join("")}</div>`;
}

function reviewItemHTML({ it, a, ok }, i) {
  const t = TOPIC_BY_ID[it.topic];
  let body;
  if (it.kind === "mcq") {
    const order = seededOrder(it.ref, it.options.length);
    body = `<div class="eq-text">${mdQ(it.q)}</div>
      <ul class="rv-opts">${order.map((k) => {
        const mine = a !== null && Number(a) === k;
        return `<li class="${k === 0 ? "right" : mine ? "wrong" : ""}"><span>${md1(it.options[k])}</span>
          ${k === 0 ? `<span class="chip done">Right answer${mine ? " · yours" : ""}</span>` : mine ? `<span class="chip">Your answer</span>` : ""}</li>`;
      }).join("")}</ul>
      ${a === null ? `<p class="small muted" style="margin:.3rem 0">Not answered.</p>` : ""}
      <div class="eq-why">${md1(it.why)}</div>`;
  } else {
    body = `<div class="eq-text">${it.kind === "predict" ? md1(it.x.prompt || "What does this print?") : renderMarkdown(it.x.prompt)}</div>
      ${it.kind === "predict" ? `<pre data-lang="${esc(it.x.lang)}"><code>${esc(it.x.code)}</code></pre>` : ""}
      <div class="rv-typed">
        <div><span class="small muted">Your answer</span><pre class="${ok ? "right" : "wrong"}"><code>${a === null ? "(not answered)" : esc(a)}</code></pre></div>
        ${ok ? "" : `<div><span class="small muted">Right answer</span><pre class="right"><code>${esc(it.x.answer)}</code></pre></div>`}
      </div>
      ${it.x.explain ? `<div class="eq-why">${renderMarkdown(it.x.explain)}</div>` : ""}`;
  }
  return `<div class="card rv ${ok ? "ok" : "bad"}">
    <div class="rv-top"><span class="mark" aria-label="${ok ? "Correct" : "Wrong"}">${ok ? "✓" : "✗"}</span><b>${i + 1}.</b>
      <a class="small" href="#${t.id}">W${t.week} · ${esc(t.title)}</a></div>
    ${body}</div>`;
}

// ---- The Exams page ----
function renderExams() {
  const runs = examRuns();
  const cur = state.exams.current;
  const curDef = cur && examDef(cur.id);
  $("#examResume").innerHTML = cur ? `<div class="card nudge">
      <div><b>${esc(curDef?.title || "Exam")} in progress</b>
        <div class="small muted">${cur.refs.filter((_, k) => answered(cur.answers[k])).length} of ${cur.refs.length} answered${cur.limit ? ` · <span class="exam-left">${mmss(examLeft(cur))}</span> left` : ""}</div></div>
      <div class="btn-row" style="margin:0"><button type="button" class="btn small" data-action="examContinue">Continue</button></div></div>` : "";

  const weekPassed = SYLLABUS.filter((w) => examPassed("week-" + w.week)).length;
  const avg = runs.length ? Math.round(runs.reduce((s, e) => s + e.pct, 0) / runs.length) : null;
  const nMistakes = mistakeRefs().length;
  $("#examStats").innerHTML = [
    [`${weekPassed}/${SYLLABUS.length}`, "week exams passed"],
    [`${examPassed("mid") ? "✓" : "–"} / ${examPassed("final") ? "✓" : "–"}`, "mid-term / final passed"],
    [avg === null ? "–" : `${avg}%`, `average over ${runs.length} exam${runs.length === 1 ? "" : "s"}`],
    [`${nMistakes}`, `question${nMistakes === 1 ? "" : "s"} in your mistakes notebook`],
  ].map(([n, l]) => `<div class="stat"><div class="num">${n}</div><div class="label">${esc(l)}</div></div>`).join("");

  const card = (id) => {
    const def = examDef(id);
    const plan = examPlan(def);
    const tries = runs.filter((e) => e.id === id);
    const best = examBest(id);
    const passed = best !== null && best >= PASS_MARK;
    const ready = !passed && (def.week ? weekFinished(def.week) : def.weeks.every(weekFinished));
    const running = cur && cur.id === id;
    return `<div class="card exam-card ${passed ? "passed" : ""}">
      <div class="ec-head">${def.week ? `<span class="num">W${def.week}</span>` : `<span class="num big">${id === "mid" ? "½" : "★"}</span>`}
        <div><h3>${esc(def.week ? def.sub : def.title)}</h3><div class="small muted">${def.week ? "" : esc(def.sub) + " · "}${plan.total} questions · ${def.mins} min</div></div></div>
      <div class="ec-best">${best !== null ? `<div class="bar ${passed ? "pass" : ""}"><div style="width:${best}%"></div></div>
        <span class="small">best <b>${best}%</b> ${gradeBadge(best)} · ${tries.length} attempt${tries.length === 1 ? "" : "s"}</span>` : `<span class="small muted">Not taken yet</span>`}
        ${dueHTML(id)}
        ${def.week ? `<button type="button" class="linkish small" data-action="examIntro" data-exam="drill-week-${def.week}">Untimed practice quiz</button>` : ""}</div>
      <div class="ec-foot">${running ? `<span class="chip accent">In progress</span>` : passed ? `<span class="chip done">✓ Passed</span>` : ready ? `<span class="chip accent">Ready</span>` : "<span></span>"}
        <button type="button" class="btn small ${running || ready ? "" : "ghost"}" data-action="${running ? "examContinue" : "examIntro"}" data-exam="${id}">${running ? "Continue" : tries.length ? "Retake" : "Start"}</button></div>
    </div>`;
  };
  const rp = reviewPool();
  const aiRuns = state.exams.history.filter((e) => e.id === "drill-ai");
  $("#examBig").innerHTML = ["mid", "final"].map(card).join("") + `<div class="card exam-card ai-card">
      <div class="ec-head"><span class="num big">🤖</span>
        <div><h3>AI code review</h3><div class="small muted">10 questions · untimed practice</div></div></div>
      <p class="small" style="margin:0">Code "an AI wrote", with a bug, a security hole or a wrong answer in it. Can you spot it before you trust it? ${rp.all.length} questions from ${new Set(rp.all.map((x) => x.topic)).size} topics.</p>
      <div class="ec-foot">${aiRuns.length ? `<span class="small muted">last: <b>${aiRuns[aiRuns.length - 1].pct}%</b> · ${aiRuns.length} round${aiRuns.length === 1 ? "" : "s"}</span>` : "<span></span>"}
        <button type="button" class="btn small" data-action="examIntro" data-exam="drill-ai">Start</button></div>
    </div>`;
  $("#examWeeks").innerHTML = SYLLABUS.map((w) => card("week-" + w.week)).join("");

  $("#weakSpots").innerHTML = weakSpotsHTML();

  // Mistakes notebook
  const ms = mistakeRefs().map((ref) => ({ ref, it: examItem(ref), ...state.mistakes[ref] }))
    .sort((a, b) => b.n - a.n || b.date.localeCompare(a.date));
  const fixed = state.exams.fixed || 0;
  $("#mistakesBox").innerHTML = ms.length ? `<div class="card">
      <p style="margin-top:0">Every question you get wrong, in an exam or a lesson quiz, lands here. Answer it correctly in <b>mistakes practice</b> or an exam and it leaves the notebook.${fixed ? ` You've cleared <b>${fixed}</b> so far.` : ""}</p>
      <div class="btn-row"><button type="button" class="btn" data-action="examIntro" data-exam="mistakes">Practise my mistakes (${Math.min(15, ms.length)})</button></div>
      <ul class="mistake-list">${ms.slice(0, 10).map((x) => `<li><span class="chip ${x.n > 1 ? "accent" : ""}" title="Times wrong">${x.n}×</span>
        <span>${md1(itemText(x.it))} <a class="small" href="#${x.it.topic}">W${x.it.week} · ${esc(TOPIC_BY_ID[x.it.topic].title)}</a></span></li>`).join("")}</ul>
      ${ms.length > 10 ? `<p class="small muted" style="margin-bottom:0">…and ${ms.length - 10} more.</p>` : ""}
    </div>`
    : `<div class="card"><p class="muted" style="margin:0">${fixed ? `Empty: you've cleared all ${fixed} mistakes. 🎉` : "Empty. Questions you get wrong in exams and lesson quizzes are collected here, so you can practise exactly what you don't know yet."}</p></div>`;

  // History: a small chart of recent scores, then a table.
  const recent = state.exams.history.slice(-30).reverse();
  const chartRuns = runs.slice(-24);
  $("#examHistory").innerHTML = recent.length ? `
    ${chartRuns.length > 1 ? `<div class="card"><div class="panel-title">Your last ${chartRuns.length} exam scores</div>
      <div class="exam-chart" role="img" aria-label="Bar chart of your last ${chartRuns.length} exam scores">
        ${chartRuns.map((e) => `<div class="ecol" title="${esc(examDef(e.id)?.title || e.id)} · ${esc(e.date)} · ${e.pct}%"><div class="ebar ${e.pct >= PASS_MARK ? "pass" : ""}" style="height:${Math.max(3, e.pct)}%"></div></div>`).join("")}
        <div class="pass-line" style="bottom:${PASS_MARK}%"><span>${PASS_MARK}% pass</span></div>
      </div></div>` : ""}
    <div class="card table-wrap"><table class="hist">
      <thead><tr><th>Date</th><th>Exam</th><th>Score</th><th>Time</th><th></th></tr></thead>
      <tbody>${recent.map((e) => {
        const d = examDef(e.id);
        const pass = e.pct >= PASS_MARK;
        return `<tr><td>${esc(e.date)}</td><td>${esc(d?.title || e.id)}</td>
          <td><b class="${d?.drill ? "" : pass ? "ok" : "bad"}">${e.pct}%</b> ${d && !d.drill ? gradeBadge(e.pct) : ""} <span class="small muted">${e.score}/${e.total}</span></td>
          <td class="small muted">${mmss(e.secs)}${e.auto ? " ⏱" : ""}</td>
          <td><button type="button" class="btn small ghost" data-action="examShowResult" data-at="${e.at}">Review</button></td></tr>`;
      }).join("")}</tbody></table></div>`
    : `<p class="muted">No exams yet. Start with the exam for the week you've just finished.</p>`;
}

// ---- The clock: counts down, warns, and submits at 0:00 (even if you're on another page) ----
function updateExamClock() {
  const cur = state.exams.current;
  const pill = $("#examPill");
  pill.hidden = !cur || currentView === "exam";
  document.body.classList.toggle("exam-running", !pill.hidden);
  if (!cur) return;
  const left = examLeft(cur);
  const text = cur.limit ? mmss(left) : "";
  pill.querySelector("span").textContent = cur.limit ? `${text} left` : "in progress";
  pill.classList.toggle("low", left < 120);
  const clock = $("#examClock");
  if (clock) { clock.textContent = text; clock.parentElement.classList.toggle("low", left < 120); }
  $$(".exam-left").forEach((el) => (el.textContent = text));
}
setInterval(() => {
  const cur = state.exams.current;
  if (!cur) return;
  const left = examLeft(cur);
  if (left <= 0) { submitExam(true); return; }
  for (const [mins, flag] of [[5, "w5"], [1, "w1"]]) {
    if (cur.limit > mins * 120 && left <= mins * 60 && !cur[flag]) {
      cur[flag] = true;
      save();
      notify(`${mins} minute${mins === 1 ? "" : "s"} left in your exam.`);
    }
  }
  updateExamClock();
}, 1000);

// Keys while taking an exam: A–D (or 1–4) answer, ← → move, F flags. Number keys don't leave the exam.
function examKey(ev) {
  const cur = state.exams.current;
  if (!cur || examShow !== null || examIntro) return false;
  const k = ev.key.toLowerCase();
  const it = examItem(cur.refs[cur.idx]);
  const nOpt = it?.kind === "mcq" ? cur.orders[cur.idx].length : 0;
  let pick = k.length === 1 ? "abcdefgh".slice(0, nOpt).indexOf(k) : -1;
  if (pick < 0 && /^[1-9]$/.test(k) && Number(k) <= nOpt) pick = Number(k) - 1;
  if (pick >= 0) { examPick(cur.orders[cur.idx][pick]); return true; }
  if (k === "arrowright") { examGo(cur.idx + 1); return true; }
  if (k === "arrowleft") { examGo(cur.idx - 1); return true; }
  if (k === "f" && !examDef(cur.id).drill) { examFlag(); return true; }
  return /^[0-9/]$/.test(k);
}

// Typed answers save as you type; Enter in a one-line answer goes to the next question.
document.addEventListener("input", (ev) => {
  if (!ev.target.classList?.contains("exam-ans")) return;
  const cur = state.exams.current;
  if (!cur) return;
  cur.answers[cur.idx] = ev.target.value;
  clearTimeout(savePosTimer);
  savePosTimer = setTimeout(save, 400);
  updateExamProgress();
});
document.addEventListener("keydown", (ev) => {
  if (ev.key !== "Enter" || ev.target.tagName !== "INPUT" || !ev.target.classList.contains("exam-ans")) return;
  ev.preventDefault();
  const cur = state.exams.current;
  if (!cur) return;
  if (examDef(cur.id).drill && !cur.locked[cur.idx]) { lockDrill(cur); save(); renderExam(); return; }
  if (cur.idx < cur.refs.length - 1) examGo(cur.idx + 1);
});
document.addEventListener("change", (ev) => {
  if (ev.target.id === "onlyWrong") $(".exam-review")?.classList.toggle("only-wrong", ev.target.checked);
});

// The exam buttons (called from the main click handler).
function examAction(btn) {
  const { action } = btn.dataset;
  const cur = state.exams.current;
  if (action === "examIntro") openExamIntro(btn.dataset.exam);
  if (action === "beginExam") {
    if (cur && cur.id !== btn.dataset.exam && !confirmClick(btn, "Click again to abandon the other exam")) return;
    beginExam(btn.dataset.exam);
  }
  if (action === "examContinue") { examShow = null; examIntro = null; location.hash === "#exam" ? renderExam() : (location.hash = "exam"); }
  if (action === "examGo") examGo(Number(btn.dataset.i));
  if (action === "examPick") examPick(Number(btn.dataset.o));
  if (action === "examFlag") examFlag();
  if (action === "examCheck" && cur) { lockDrill(cur); save(); renderExam(); }
  if (action === "examSubmit" && cur) {
    const left = cur.refs.filter((_, k) => !answered(cur.answers[k])).length;
    const drill = examDef(cur.id).drill;
    if (!drill && !confirmClick(btn, left ? `${left} unanswered! Click again to submit` : cur.flags.length ? `${cur.flags.length} flagged. Click again to submit` : "Click again to submit")) return;
    submitExam(false);
  }
  if (action === "examAbandon" && cur) {
    if (!examDef(cur.id).drill && !confirmClick(btn, "Click again: this attempt will be thrown away")) return;
    state.exams.current = null;
    save();
    updateExamClock();
    location.hash = "exams";
    notify(examDef(cur.id).drill ? "Stopped. Your progress in the notebook is saved." : "Exam abandoned. It wasn't counted.");
  }
  if (action === "examShowResult") { examShow = Number(btn.dataset.at); examIntro = null; location.hash === "#exam" ? renderExam() : (location.hash = "exam"); }
  if (action === "examSkipWeek") {
    const wk = Number(btn.dataset.week);
    WEEK_BY_NUM[wk].topics.forEach((t) => { if (topicStatus(t.id) === "todo") state.topics[t.id] = { ...(state.topics[t.id] || {}), status: "skipped" }; });
    save();
    renderExam();
    notify(`Week ${wk} skipped. You can undo it from Learn.`, { label: "Go to Learn", run: () => { openWeeks.add(wk); location.hash = "learn"; } });
  }
  if (action === "quizAgain") {
    quizRun = null;
    const sec = $("#quiz");
    if (sec) { sec.outerHTML = quizSection(currentTopic); $("#quiz").scrollIntoView({ block: "start" }); }
  }
}
const EXAM_ACTIONS = new Set(["examIntro", "beginExam", "examContinue", "examGo", "examPick", "examFlag", "examCheck", "examSubmit", "examAbandon", "examShowResult", "examSkipWeek", "quizAgain"]);


// ---- Version 10: one place that ties lessons, quizzes, practice and exams together ----

// The four numbers at the top of each week on Learn.
function weekDash(w) {
  const ids = w.topics.map((t) => t.id);
  const done = ids.filter((id) => topicStatus(id) !== "todo").length;
  const pr = ids.flatMap((id) => practiceFor(id).map((_, n) => state.practice[`${id}#${n}`]?.passed));
  const perfect = ids.filter((id) => quizFor(id).length && state.quiz[id]?.best === quizFor(id).length).length;
  const best = examBest("week-" + w.week);
  const cell = (n, label, ok) => `<div class="${ok ? "ok" : ""}"><b>${n}</b><span>${label}</span></div>`;
  return `<div class="week-dash">
    ${cell(`${done}/${ids.length}`, "topics finished", done === ids.length)}
    ${cell(`${pr.filter(Boolean).length}/${pr.length}`, "practice solved", pr.length && pr.every(Boolean))}
    ${cell(`${perfect}/${ids.length}`, "perfect quizzes", perfect === ids.length)}
    ${cell(best === null ? "–" : best + "%", "week exam best", best !== null && best >= PASS_MARK)}
  </div>`;
}

// "Your steps for this topic": read → quiz → practice → exercise → done, with links.
function checklistHTML(id) {
  const t = state.topics[id] || {};
  const q = state.quiz[id];
  const nq = quizFor(id).length;
  const pr = practiceFor(id);
  const solved = pr.filter((_, n) => state.practice[`${id}#${n}`]?.passed).length;
  const st = topicStatus(id);
  const steps = [
    [!!t.read || st !== "todo", "Read the lesson", t.read ? "" : "Scroll to the end to tick this off", null],
    nq && [!!q, "Take the quick quiz", q ? `best ${q.best}/${nq}` : `${nq} questions`, "quiz"],
    pr.length && [solved === pr.length, "Solve the practice exercises", `${solved}/${pr.length} solved`, "practice"],
    [!!t.exercise, "Do the exercise", t.exercise ? "" : "Tick it when you've finished", null],
    [st !== "todo", st === "skipped" ? "Skipped: you know it" : "Mark the topic as done", "", null],
  ].filter(Boolean);
  const n = steps.filter((x) => x[0]).length;
  return `<div class="panel-title">Your steps for this topic <span class="muted small">${n} of ${steps.length} done</span></div>
    <ol class="checklist">${steps.map(([ok, label, sub, go]) => `<li class="${ok ? "ok" : ""}"><span class="tick" aria-hidden="true">${ok ? "✓" : ""}</span>
      <span>${go && !ok ? `<button type="button" class="linkish" data-goto="${go}">${label}</button>` : label}${sub ? ` <span class="small muted">· ${sub}</span>` : ""}</span>
      <span class="sr-only">${ok ? "(done)" : "(to do)"}</span></li>`).join("")}</ol>`;
}
function refreshChecklist() {
  const box = $("#checklist");
  if (box && currentView === "lesson") box.innerHTML = checklistHTML(currentTopic);
}

// How often you answer each topic's questions correctly (exams plus your latest quiz).
function topicAccuracy() {
  const acc = {};
  const add = (topic, right, total) => { const a = (acc[topic] = acc[topic] || [0, 0]); a[0] += right; a[1] += total; };
  examRuns().forEach((e) => e.items.forEach(([ref, a, ok]) => { const it = examItem(ref); if (it && a !== null) add(it.topic, ok ? 1 : 0, 1); }));
  Object.entries(state.quiz).forEach(([id, q]) => { if (TOPIC_BY_ID[id]) add(id, q.last ?? q.best ?? 0, quizFor(id).length); });
  return acc;
}
function weakSpotsHTML() {
  const acc = topicAccuracy();
  const rated = ALL_TOPICS.filter((t) => acc[t.id] && acc[t.id][1] >= 3);
  if (!rated.length) return `<div class="card"><p class="muted" style="margin:0">Take a few quizzes and exams, and the topics you find hardest will show up here.</p></div>`;
  const weak = rated.map((t) => ({ t, p: Math.round((acc[t.id][0] / acc[t.id][1]) * 100), n: acc[t.id][1] }))
    .filter((x) => x.p < PASS_MARK).sort((a, b) => a.p - b.p).slice(0, 6);
  if (!weak.length) return `<div class="card"><p style="margin:0">✓ No weak spots: you score ${PASS_MARK}% or more on all ${rated.length} topics you've been tested on.</p></div>`;
  return `<div class="card t-rows"><p class="small muted" style="margin-top:0">Topics where less than ${PASS_MARK}% of your answers (exams and quizzes) were right. Re-read the lesson, then retake its quiz.</p>
    ${weak.map(({ t, p, n }) => `<div class="t-row"><a href="#${t.id}">W${t.week} · ${esc(t.title)}</a>
      <div class="bar weak"><div style="width:${Math.max(p, 2)}%"></div></div><span title="${n} answers">${p}%</span></div>`).join("")}</div>`;
}

// The Exams button on Today: what to do next.
function examQuick() {
  const cur = state.exams.current;
  if (cur) return `<button type="button" class="qa-btn" data-action="examContinue">⏱ ${esc(examDef(cur.id)?.title || "Exam")} in progress${cur.limit ? ` · <b class="exam-left">${mmss(examLeft(cur))}</b> left` : ""}</button>`;
  const ready = SYLLABUS.find((w) => weekFinished(w.week) && !examPassed("week-" + w.week));
  if (ready) return `<button type="button" class="qa-btn" data-action="examIntro" data-exam="week-${ready.week}">📝 Week ${ready.week} exam is ready</button>`;
  const nMistakes = mistakeRefs().length;
  return `<a class="qa-btn" href="#exams">📝 Exams${nMistakes ? ` · ${nMistakes} mistake${nMistakes === 1 ? "" : "s"} to fix` : ""}</a>`;
}

// ---- Version 11: AI code review, grades, exam dates, transcript, practice sessions ----

// Questions that show code "an AI wrote" and ask you to find what's wrong with it (in quiz.js).
const isReviewQ = (q) => String(q[0]).startsWith("🤖");
function reviewPool() {
  const all = ALL_TOPICS.flatMap((t) => quizFor(t.id).map((q, n) => ({ q, ref: `q:${t.id}#${n}`, topic: t.id }))
    .filter((x) => isReviewQ(x.q)));
  const studied = all.filter((x) => state.topics[x.topic]?.read || topicStatus(x.topic) !== "todo");
  return { all, studied, use: studied.length >= 10 ? studied : all };
}

// Grades, as at university: A 90%+, B 80%+ (the pass mark), C 70%+, D 60%+, F below.
const GRADE_STEPS = [[90, "A", 4], [80, "B", 3], [70, "C", 2], [60, "D", 1], [0, "F", 0]];
const gradeOf = (pct) => GRADE_STEPS.find(([min]) => pct >= min);
const gradeBadge = (pct) => (pct === null || pct === undefined ? "" : `<span class="grade g-${gradeOf(pct)[1]}" title="Grade ${gradeOf(pct)[1]}">${gradeOf(pct)[1]}</span>`);

// The exam schedule: each week exam on the last day of its week in the 90-day plan, the mid-term after week 6, the final on day 90.
function examDue(id) {
  const def = examDef(id);
  if (!def || def.drill) return null;
  const day = id === "final" ? TOTAL_DAYS : Math.floor(7.5 * (def.week || 6));
  return addDays(state.startDate, day - 1);
}
const niceDate = (iso) => new Date(iso + "T00:00").toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
function dueWhen(id) {
  const due = examDue(id);
  const d = daysBetween(todayISO(), due);
  return { d, text: d < 0 ? `planned for ${niceDate(due)}, ${-d} day${d === -1 ? "" : "s"} ago` : d === 0 ? "planned for today" : d === 1 ? "planned for tomorrow" : `planned for ${niceDate(due)} (in ${d} days)` };
}
function dueHTML(id) {
  if (examPassed(id)) return "";
  const { d, text } = dueWhen(id);
  return `<div class="ec-due ${d < 0 ? "late" : d <= 2 ? "soon" : ""}">📅 ${d < 0 ? "Behind plan: " : ""}${text}</div>`;
}
// The next exam you haven't passed, by planned date (for Today).
function nextExam() {
  const ids = [...SYLLABUS.map((w) => "week-" + w.week), "mid", "final"].filter((id) => !examPassed(id));
  return ids.sort((a, b) => examDue(a).localeCompare(examDue(b)))[0] || null;
}
function nextExamHTML() {
  const id = nextExam();
  if (!id) return `<p class="small" style="margin:.4rem 0 0">✓ You've passed every exam.</p>`;
  const def = examDef(id);
  const { d, text } = dueWhen(id);
  return `<p class="small next-exam ${d < 0 ? "late" : ""}" style="margin:.4rem 0 0">📝 Next exam: <button type="button" class="linkish" data-action="examIntro" data-exam="${id}">${esc(def.title)}</button>, ${text}.</p>`;
}

// ---- Transcript: every grade in one place, and a certificate when you pass the final ----
function transcriptData() {
  const weeks = SYLLABUS.map((w) => {
    const ids = w.topics.map((t) => t.id);
    const quizzes = ids.filter((id) => state.quiz[id] && quizFor(id).length).map((id) => state.quiz[id].best / quizFor(id).length);
    const pr = ids.flatMap((id) => practiceFor(id).map((_, n) => !!state.practice[`${id}#${n}`]?.passed));
    return {
      id: "week-" + w.week, label: `Week ${w.week}`, title: w.title,
      topics: [ids.filter((id) => topicStatus(id) !== "todo").length, ids.length],
      quiz: quizzes.length ? Math.round((quizzes.reduce((a, b) => a + b, 0) / quizzes.length) * 100) : null,
      practice: [pr.filter(Boolean).length, pr.length],
      best: examBest("week-" + w.week),
      tries: examRuns().filter((e) => e.id === "week-" + w.week).length,
    };
  });
  const big = [["mid", "Mid-term", "Weeks 1–6"], ["final", "Final", `All ${SYLLABUS.length} weeks`]].map(([id, label, title]) =>
    ({ id, label, title, best: examBest(id), tries: examRuns().filter((e) => e.id === id).length }));
  const graded = [...weeks, ...big].filter((r) => r.best !== null);
  const avg = graded.length ? Math.round(graded.reduce((a, r) => a + r.best, 0) / graded.length) : null;
  const gpa = graded.length ? graded.reduce((a, r) => a + gradeOf(r.best)[2], 0) / graded.length : null;
  const passed = graded.filter((r) => r.best >= PASS_MARK).length;
  return { weeks, big, graded, avg, gpa, passed, all: weeks.length + big.length };
}

function renderTranscript() {
  const T = transcriptData();
  const s = stats();
  const pt = practiceTotals();
  const done = examPassed("final");
  const cell = (r) => r.best === null ? `<span class="muted">${r.tries ? "–" : "Not taken"}</span>`
    : `<b class="${r.best >= PASS_MARK ? "ok" : "bad"}">${r.best}%</b>`;
  const row = (r, week) => `<tr class="${r.best !== null && r.best >= PASS_MARK ? "passed" : ""}">
    <td><b>${esc(r.label)}</b><div class="small muted">${esc(r.title)}</div></td>
    ${week ? `<td>${r.topics[0]}/${r.topics[1]}</td><td>${r.quiz === null ? `<span class="muted">–</span>` : r.quiz + "%"}</td><td>${r.practice[1] ? `${r.practice[0]}/${r.practice[1]}` : "–"}</td>` : `<td colspan="3" class="small muted">${r.tries} attempt${r.tries === 1 ? "" : "s"}</td>`}
    <td>${cell(r)}</td>
    <td>${r.best === null ? `<button type="button" class="btn small ghost no-print" data-action="examIntro" data-exam="${r.id}">Take it</button>` : gradeBadge(r.best)}</td></tr>`;
  const steps = [
    [`${T.weeks.filter((r) => r.best !== null && r.best >= PASS_MARK).length} of ${SYLLABUS.length} week exams passed`, T.weeks.every((r) => r.best !== null && r.best >= PASS_MARK)],
    ["Mid-term passed", examPassed("mid")],
    ["Final exam passed (80% or more)", done],
  ];
  const finalBest = examBest("final");
  const lastFinal = done ? examRuns().filter((e) => e.id === "final" && e.pct >= PASS_MARK)[0] : null;
  $("#transcriptBox").innerHTML = `
    <div class="stats">
      ${[[T.avg === null ? "–" : `${T.avg}% ${gradeBadge(T.avg)}`, "overall: average of your best exam scores"],
         [T.gpa === null ? "–" : T.gpa.toFixed(2), "GPA (A = 4, B = 3, C = 2, D = 1, F = 0)"],
         [`${T.passed}/${T.all}`, "exams passed"],
         [`${s.finished}/${s.total}`, `topics finished · ${pt.solved}/${pt.total} exercises solved`]]
        .map(([n, l]) => `<div class="stat"><div class="num">${n}</div><div class="label">${esc(l)}</div></div>`).join("")}
    </div>
    <div class="card table-wrap"><table class="hist transcript">
      <thead><tr><th>Course</th><th>Topics</th><th>Quizzes</th><th>Practice</th><th>Best exam</th><th>Grade</th></tr></thead>
      <tbody>${T.weeks.map((r) => row(r, true)).join("")}</tbody>
      <tbody class="tx-big">${T.big.map((r) => row(r, false)).join("")}</tbody></table>
      <p class="small muted" style="margin:.8rem 0 0">Your grade for each course is your <b>best exam score</b>: A 90%+, B 80%+ (the pass mark), C 70%+, D 60%+, F below 60%.
        Quizzes are the average of your best lesson-quiz scores in that week.</p></div>
    <div class="btn-row no-print"><button type="button" class="btn ghost" data-action="printTranscript">🖨 Print the transcript</button>
      <a class="btn ghost" href="#exams">Back to Exams</a></div>
    <h2>Certificate</h2>
    ${done ? `<div id="certWrap">
      <div class="cert" id="cert">
        <div class="cert-eyebrow">Certificate of completion</div>
        <div class="cert-name" id="certNameShow">${esc(state.name || "Your name")}</div>
        <p>has completed <b>Code Journey</b>, a ${SYLLABUS.length}-week, university-style course in programming from scratch:
          ${ALL_TOPICS.length} topics, from how computers work and Python to web development, databases, security and shipping a real website.</p>
        <div class="cert-facts">
          <div><b>${finalBest}%</b><span>final exam ${gradeBadge(finalBest)}</span></div>
          <div><b>${T.gpa.toFixed(2)}</b><span>GPA</span></div>
          <div><b>${T.passed}/${T.all}</b><span>exams passed</span></div>
          <div><b>${esc(lastFinal ? niceDate(lastFinal.date) : niceDate(todayISO()))}</b><span>date</span></div>
        </div>
      </div>
      <div class="cert-tools no-print">
        <label>Name on the certificate <input type="text" id="certName" value="${esc(state.name || "")}" placeholder="Your name" maxlength="60"></label>
        <button type="button" class="btn" data-action="printCert">🖨 Print or save as PDF</button>
      </div></div>`
    : `<div class="card cert-locked">
      <p style="margin-top:0">🔒 Your certificate unlocks when you pass the <b>final exam</b>. Here's how far you are:</p>
      <ol class="checklist">${steps.map(([label, ok]) => `<li class="${ok ? "ok" : ""}"><span class="tick" aria-hidden="true">${ok ? "✓" : ""}</span><span>${label}</span>
        <span class="sr-only">${ok ? "(done)" : "(to do)"}</span></li>`).join("")}</ol>
      <p class="small muted" style="margin-bottom:0">You can take the final at any time${s.dayNumber < TOTAL_DAYS ? `; the plan has it on ${esc(niceDate(examDue("final")))}` : ""}.</p></div>`}`;
}
document.addEventListener("input", (ev) => {
  if (ev.target.id !== "certName") return;
  state.name = ev.target.value.trim();
  $("#certNameShow").textContent = state.name || "Your name";
  clearTimeout(savePosTimer);
  savePosTimer = setTimeout(save, 500);
});
function printPart(cls) {
  document.body.classList.add(cls);
  const done = () => { document.body.classList.remove(cls); removeEventListener("afterprint", done); };
  addEventListener("afterprint", done);
  window.print();
  setTimeout(done, 1000);   // some browsers don't fire afterprint
}

// ---- Practice sessions: one exercise at a time, Previous / Next, with your progress ----
function sessionKeys(scope) {
  if (scope.week) {
    const all = ALL_PRACTICE.filter((x) => x.week === scope.week);
    const todo = all.filter((x) => !state.practice[x.key]?.passed);
    return { keys: (todo.length ? todo : all).map((x) => x.key), title: `Week ${scope.week} practice`,
      sub: todo.length ? `${todo.length} unsolved exercise${todo.length === 1 ? "" : "s"}` : "Everything solved: a second round" };
  }
  // From the Practice page: what the filters show, topics you've studied first, at most 15.
  const filter = $("#practiceFilter").value;
  const kind = $("#practiceType").value;
  const KIND = { code: ["py", "js", "dom"], predict: ["predict"], sql: ["sql"], web: ["html", "css"], short: ["short"] };
  const list = ALL_PRACTICE.filter((x) => {
    const p = state.practice[x.key] || {};
    return (filter === "all" ? !p.passed : filter === "done" ? p.passed : !p.passed) && (kind === "all" || KIND[kind].includes(x.type));
  });
  const studied = (x) => state.topics[x.topic]?.read || topicStatus(x.topic) !== "todo";
  const ordered = [...list.filter(studied), ...list.filter((x) => !studied(x))].slice(0, 15);
  const kindName = { all: "", code: "Write code", predict: "Predict the output", sql: "SQL", web: "HTML & CSS", short: "Short answer" }[kind];
  return { keys: ordered.map((x) => x.key), title: "Practice session", sub: [filter === "done" ? "Solved exercises, again" : "Unsolved exercises", kindName].filter(Boolean).join(" · ") };
}
function startSession(scope) {
  const s = sessionKeys(scope);
  if (!s.keys.length) { notify("Nothing to practise with these filters. 🎉"); return; }
  state.session = { ...s, idx: 0, start: todayISO(), solvedAtStart: s.keys.filter((k) => state.practice[k]?.passed) };
  save();
  location.hash === "#session" ? renderSession() : (location.hash = "session");
}
function renderSession() {
  const box = $("#sessionBox");
  const S = state.session;
  if (!S || !S.keys.length) {
    box.innerHTML = `<div class="card"><h1>Practice session</h1><p>Practise one exercise at a time. Start a session from the <a href="#practice">Practice</a> page or from a week on <a href="#learn">Learn</a>.</p>
      <button type="button" class="btn" data-action="sessionStart">Start with my unsolved exercises</button></div>`;
    return;
  }
  const n = S.keys.length;
  const solved = S.keys.filter((k) => state.practice[k]?.passed).length;
  if (S.idx >= n) {   // the summary
    const fresh = S.keys.filter((k) => state.practice[k]?.passed && !S.solvedAtStart.includes(k)).length;
    const left = S.keys.filter((k) => !state.practice[k]?.passed);
    box.innerHTML = `<div class="card exam-result ${left.length ? "" : "pass"}">
      <div class="eyebrow">${esc(S.title)} · ${esc(S.sub)}</div>
      <h1>Session finished</h1>
      <div class="score-row"><div class="score-big">${solved}/${n}</div>
        <div><b>${fresh} newly solved in this session</b><div class="small muted">${left.length ? `${left.length} still to solve` : "Every exercise in the session is solved. 🎉"}</div></div></div>
      <div class="btn-row" style="margin:0">
        ${left.length ? `<button type="button" class="btn" data-action="sessionAgain">Try the ${left.length} unsolved again</button>` : ""}
        <button type="button" class="btn ghost" data-action="sessionGo" data-i="0">Go through it again</button>
        <a class="btn ghost" href="#practice">Back to Practice</a></div></div>
      <div class="card"><div class="panel-title">The exercises</div><ol class="checklist">${S.keys.map((k, i) => {
        const [topic, nn] = k.split("#");
        const x = practiceFor(topic)[Number(nn)];
        const ok = state.practice[k]?.passed;
        return x ? `<li class="${ok ? "ok" : ""}"><span class="tick" aria-hidden="true">${ok ? "✓" : ""}</span>
          <span><button type="button" class="linkish" data-action="sessionGo" data-i="${i}">${esc(x.title)}</button> <span class="small muted">· W${TOPIC_BY_ID[topic].week} · ${esc(TOPIC_BY_ID[topic].title)}</span></span></li>` : "";
      }).join("")}</ol></div>`;
    return;
  }
  const key = S.keys[S.idx];
  const [topic, nn] = key.split("#");
  const x = practiceFor(topic)[Number(nn)];
  const t = TOPIC_BY_ID[topic];
  box.innerHTML = `<div class="exam-top"><div><div class="eyebrow">${esc(S.sub)}</div><h1>${esc(S.title)}</h1></div>
      <button type="button" class="btn small ghost" data-action="sessionEnd">End session</button></div>
    <div class="exam-progress"><div class="bar"><div style="width:${(solved / n) * 100}%"></div></div>
      <span class="small muted" id="sessionCount">Exercise ${S.idx + 1} of ${n} · ${solved} solved</span></div>
    <p class="small session-from">From <a href="#${t.id}">W${t.week} · ${esc(t.title)}</a>: open the lesson if you need to look something up.</p>
    ${x ? practiceCard(topic, x, Number(nn)) : `<p class="muted">This exercise no longer exists.</p>`}
    <div class="exam-nav">
      <button type="button" class="btn ghost" data-action="sessionGo" data-i="${S.idx - 1}" ${S.idx === 0 ? "disabled" : ""}>← Previous</button>
      <span class="small muted kbd-hint">← → to move</span>
      <button type="button" class="btn ${state.practice[key]?.passed ? "" : "ghost"}" id="sessionNext" data-action="sessionGo" data-i="${S.idx + 1}">${S.idx === n - 1 ? "Finish" : state.practice[key]?.passed ? "Next →" : "Skip →"}</button>
    </div>`;
}
// After a check on the session page: update the counter and turn "Skip" into "Next".
function updateSessionBar() {
  const S = state.session;
  if (currentView !== "session" || !S) return;
  const n = S.keys.length;
  const solved = S.keys.filter((k) => state.practice[k]?.passed).length;
  const bar = $("#sessionBox .exam-progress .bar > div");
  if (bar) bar.style.width = (solved / n) * 100 + "%";
  if ($("#sessionCount")) $("#sessionCount").textContent = `Exercise ${S.idx + 1} of ${n} · ${solved} solved`;
  const next = $("#sessionNext");
  if (next && state.practice[S.keys[S.idx]]?.passed) {
    next.classList.remove("ghost");
    if (S.idx < n - 1) next.textContent = "Next →";
  }
}
function sessionGo(i) {
  const S = state.session;
  if (!S) return;
  S.idx = Math.max(0, Math.min(S.keys.length, i));
  save();
  renderSession();
  window.scrollTo(0, 0);
  $("#sessionBox .p-code")?.focus({ preventScroll: true });
}
function sessionAction(btn) {
  const { action } = btn.dataset;
  if (action === "sessionStart") startSession(btn.dataset.week ? { week: Number(btn.dataset.week) } : {});
  if (action === "sessionGo") sessionGo(Number(btn.dataset.i));
  if (action === "sessionAgain") {
    const S = state.session;
    const left = S.keys.filter((k) => !state.practice[k]?.passed);
    state.session = { ...S, keys: left, idx: 0, sub: `${left.length} still unsolved`, solvedAtStart: [] };
    save();
    renderSession();
  }
  if (action === "sessionEnd") { state.session = null; save(); location.hash = "practice"; notify("Session ended. Your answers are saved."); }
  if (action === "printTranscript") printPart("print-transcript");
  if (action === "printCert") printPart("print-cert");
}
const SESSION_ACTIONS = new Set(["sessionStart", "sessionGo", "sessionAgain", "sessionEnd", "printTranscript", "printCert"]);
document.addEventListener("keydown", (ev) => {
  if (currentView !== "session" || !state.session || (ev.key !== "ArrowLeft" && ev.key !== "ArrowRight")) return;
  if (/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName) || ev.metaKey || ev.ctrlKey || ev.altKey || document.querySelector("dialog[open]")) return;
  sessionGo(state.session.idx + (ev.key === "ArrowRight" ? 1 : -1));
});

// What's new, by version: the card on Today shows what came out since you last closed it.
const NEWS = {
  12: [
    `<b>👣 Step through</b>: watch Python run one line at a time, with every variable and the output so far. On Python examples in lessons, in the <a href="#play">Playground</a>, and after a "predict the output" exercise.`,
    `<b>💡 What this error means</b>: when code fails, a plain explanation of the error appears under it, with what to check.`,
    `<b>📖 Glossary · 术语表</b>: ${typeof GLOSSARY !== "undefined" ? GLOSSARY.length : ""} programming words in English and Chinese. In lessons they're <span class="gl-sample">underlined</span>: tap one for the meaning. <a href="#glossary">Open it</a>`,
    `<b>☀️ Daily challenge</b> on Today: 3 quick questions a day from what you've studied, with a streak.`,
    `<b>▶ Run</b> in Python and JavaScript exercises (see what your code prints before checking), and <b>Compare with your code</b> in the solution.`,
    `At the top of every lesson, the <b>week's topics</b> as a row of links.`,
  ],
  11: [
    `<b>🤖 AI code review</b>: ${reviewPool().all.length} questions that show code "an AI wrote" and ask you to find the bug, the security hole or the wrong output, from the shell to SQL. They're in every lesson quiz and in exams, and there's a practice round on the <a href="#exams">Exams</a> page.`,
    `<b>📜 Transcript</b>: a grade (A–F) for every week, your GPA, and a <b>certificate</b> you can print once you pass the final. <a href="#transcript">Open it</a>`,
    `<b>📅 Exam dates</b>: every exam has a planned date in your 90 days, and Today shows the next one.`,
    `<b>🧩 Practice sessions</b>: one exercise at a time with Previous / Next. Start one on <a href="#practice">Practice</a> or from any week on Learn.`,
    `<b>Retry what I missed</b>: after an exam, practise just the questions you got wrong, with the answers shown straight away.`,
    `<b>Jump to…</b> (Ctrl K) now lists the lessons you opened recently.`,
  ],
  10: [
    `<b>Exams</b>: a timed exam for every week, plus a mid-term and a final. Pass a week exam (80%) to skip that week.`,
    `<b>Quick quiz</b> at the end of every lesson, and <b>Practice</b>: ${ALL_PRACTICE.length} exercises checked automatically.`,
    `<b>Mistakes notebook</b>: everything you got wrong, collected so you can practise it again.`,
    `<b>Works offline and installs like an app</b>: on iPad, Safari → Share → <b>Add to Home Screen</b>.`,
  ],
};

// ---- Glossary (words in glossary.js): its page, the underlined words in lessons, and the pop-up ----
const GLOSS = (typeof GLOSSARY !== "undefined" ? GLOSSARY : []).map(([term, zh, def, topic, alts = [], own = ""], i) =>
  ({ i, term, zh, def, topic, alts, own: own === "own", slug: "g-" + term.toLowerCase().replace(/[^a-z0-9]+/g, "-") }));
let glossaryQuery = "";
const hintsOn = () => state.prefs.zhHints !== false;

function renderGlossary() {
  const input = $("#glSearch");
  if (glossaryQuery) { input.value = glossaryQuery; $("#glWeek").value = "all"; }
  $("#glHints").checked = hintsOn();
  const q = input.value.trim().toLowerCase();
  const wk = $("#glWeek").value;
  const hit = (g) => !q || [g.term, g.zh, g.def, ...g.alts].some((s) => s.toLowerCase().includes(q));
  const items = GLOSS.filter((g) => hit(g) && (wk === "all" || TOPIC_BY_ID[g.topic].week === Number(wk)));
  // Exact matches first when searching.
  if (q) items.sort((a, b) => Number([b.term, b.zh, ...b.alts].some((s) => s.toLowerCase() === q)) - Number([a.term, a.zh, ...a.alts].some((s) => s.toLowerCase() === q)));
  const card = (g) => {
    const t = TOPIC_BY_ID[g.topic];
    const learned = topicStatus(g.topic) !== "todo";
    return `<div class="gl-card ${learned ? "learned" : ""}" id="${g.slug}">
      <div class="gl-term"><b>${esc(g.term)}</b> <span class="zh" lang="zh">${esc(g.zh)}</span>${learned ? ` <span class="chip done" title="You've finished this topic">✓</span>` : ""}</div>
      <div class="gl-def">${md1(g.def)}</div>
      <div class="small muted">${g.alts.length ? `Also: ${g.alts.map(esc).join(", ")} · ` : ""}<a href="#${t.id}">W${t.week} · ${esc(t.title)}</a></div></div>`;
  };
  $("#glCount").textContent = `${items.length} of ${GLOSS.length} words`;
  $("#glList").innerHTML = !items.length ? `<p class="muted">No word matches "${esc(input.value)}". Try a shorter word, or the Chinese.</p>`
    : q ? `<div class="gl-grid">${items.map(card).join("")}</div>`
    : SYLLABUS.map((w) => {
      const ws = items.filter((g) => TOPIC_BY_ID[g.topic].week === w.week);
      return ws.length ? `<h2>Week ${w.week} · ${esc(w.title)}</h2><div class="gl-grid">${ws.map(card).join("")}</div>` : "";
    }).join("");
  if (glossaryQuery) {
    const g = GLOSS.find((x) => x.term === glossaryQuery);
    glossaryQuery = "";
    const el = g && document.getElementById(g.slug);
    if (el) { el.scrollIntoView({ block: "center" }); el.classList.add("flash"); setTimeout(() => el.classList.remove("flash"), 1600); }
  }
}
$("#glSearch").addEventListener("input", renderGlossary);
$("#glWeek").addEventListener("change", renderGlossary);
$("#glWeek").innerHTML = `<option value="all">All weeks</option>` + SYLLABUS.map((w) => `<option value="${w.week}">Week ${w.week}: ${esc(w.title)}</option>`).join("");
document.addEventListener("change", (ev) => {
  if (ev.target.id !== "glHints" && ev.target.id !== "zhHints") return;
  state.prefs.zhHints = ev.target.checked;
  save();
  $$("#glHints, #zhHints").forEach((c) => (c.checked = hintsOn()));
  notify(hintsOn() ? "Programming words in lessons are underlined: tap one for the Chinese and a short explanation." : "Word hints in lessons are off.");
});

// Underline the first time each glossary word appears in a lesson (not in code, links or headings).
function addTermHints(root, topicId) {
  if (!root || !hintsOn() || !GLOSS.length) return;
  const forms = GLOSS.filter((g) => !g.own || g.topic === topicId)
    .flatMap((g) => [g.term, ...g.alts].map((f) => ({ f, g, cs: /[A-Z]/.test(f) })))
    .sort((a, b) => b.f.length - a.f.length);
  const reEsc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const re = new RegExp(`(^|[^\\w-])(${forms.map((x) => reEsc(x.f)).join("|")})(?![\\w-])`, "gi");
  const used = new Set();
  const SKIP = "pre, code, a, h1, h2, h3, h4, button, summary, label, kbd, script, style, textarea";
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode: (n) => (n.parentElement.closest(SKIP) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT),
  });
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  let count = 0;
  for (const node of nodes) {
    if (count >= 40) break;
    const text = node.nodeValue;
    re.lastIndex = 0;
    let m, last = 0;
    const parts = [];
    while ((m = re.exec(text))) {
      const word = m[2];
      const form = forms.find((x) => (x.cs ? x.f === word : x.f.toLowerCase() === word.toLowerCase()));
      if (!form || used.has(form.g.i)) continue;
      used.add(form.g.i);
      const start = m.index + m[1].length;
      parts.push(text.slice(last, start));
      const b = document.createElement("button");
      b.type = "button";
      b.className = "gl";
      b.dataset.g = form.g.i;
      b.textContent = word;
      b.setAttribute("aria-label", `${word}: ${form.g.zh}. Show the explanation`);
      parts.push(b);
      last = start + word.length;
      count++;
    }
    if (!parts.length) continue;
    parts.push(text.slice(last));
    node.replaceWith(...parts.filter((p) => p !== ""));
  }
}

// The pop-up with the Chinese and the explanation.
const glPop = document.createElement("div");
glPop.className = "gl-pop";
glPop.setAttribute("role", "dialog");
glPop.hidden = true;
document.body.append(glPop);
let glFor = null, glPinned = false;   // pinned: opened by a click or tap (pointing alone opens it unpinned)
function showGloss(btn) {
  const g = GLOSS[Number(btn.dataset.g)];
  if (!g) return;
  glFor = btn;
  const t = TOPIC_BY_ID[g.topic];
  glPop.innerHTML = `<div class="gl-term"><b>${esc(g.term)}</b> <span class="zh" lang="zh">${esc(g.zh)}</span></div>
    <div class="gl-def">${md1(g.def)}</div>
    <div class="small">${g.topic !== currentTopic ? `<a href="#${t.id}">W${t.week} · ${esc(t.title)}</a> · ` : ""}<a href="#glossary" data-gl-term="${esc(g.term)}">All words →</a></div>`;
  glPop.hidden = false;
  const r = btn.getBoundingClientRect();
  const w = Math.min(340, innerWidth - 24);
  glPop.style.width = w + "px";
  glPop.style.left = Math.max(12, Math.min(innerWidth - w - 12, r.left + r.width / 2 - w / 2)) + scrollX + "px";
  const below = r.bottom + 8 + glPop.offsetHeight < innerHeight;
  glPop.style.top = (below ? r.bottom + 8 : r.top - 8 - glPop.offsetHeight) + scrollY + "px";
}
function hideGloss() { glPop.hidden = true; glFor = null; glPinned = false; }
document.addEventListener("click", (ev) => {
  const b = ev.target.closest(".gl");
  if (b) { if (glFor === b && glPinned) hideGloss(); else { showGloss(b); glPinned = true; } return; }
  const link = ev.target.closest("[data-gl-term]");
  if (link) {
    glossaryQuery = link.dataset.glTerm;
    hideGloss();
    if (location.hash === "#glossary") { ev.preventDefault(); renderGlossary(); }
    return;
  }
  if (!ev.target.closest(".gl-pop")) hideGloss();
});
document.addEventListener("keydown", (ev) => { if (ev.key === "Escape" && !glPop.hidden) { const b = glFor; hideGloss(); b?.focus(); } });
addEventListener("hashchange", hideGloss);
// On a computer, pointing at a word is enough.
if (matchMedia("(hover: hover)").matches) {
  let hideTimer = null;
  document.addEventListener("mouseover", (ev) => {
    const b = ev.target.closest(".gl");
    if (b) { clearTimeout(hideTimer); if (glFor !== b) showGloss(b); return; }
    if (ev.target.closest(".gl-pop")) { clearTimeout(hideTimer); return; }
    if (!glPop.hidden && !glPinned) { clearTimeout(hideTimer); hideTimer = setTimeout(hideGloss, 250); }
  });
}

// The topics of this week as a row of links at the top of a lesson.
function weekStripHTML(id) {
  const w = WEEK_BY_NUM[TOPIC_BY_ID[id].week];
  return `<nav class="week-strip" aria-label="Topics in week ${w.week}">${w.topics.map((t, k) => {
    const st = topicStatus(t.id);
    return `<a href="#${t.id}" class="${t.id === id ? "cur" : ""} ${st !== "todo" ? "fin" : ""}" ${t.id === id ? 'aria-current="page"' : ""} title="${esc(t.title)}">
      <span class="ws-n">${st !== "todo" ? "✓" : k + 1}</span><span class="ws-t">${esc(t.title)}</span></a>`;
  }).join("")}</nav>`;
}

// ---- Daily challenge: 3 quick questions on Today, from what you've studied, with a streak ----
function buildDaily() {
  const studied = ALL_TOPICS.filter((t) => state.topics[t.id]?.read || topicStatus(t.id) !== "todo");
  // New learners: use the first topics of the course.
  const topics = studied.length >= 2 ? studied : ALL_TOPICS.slice(0, Math.max(3, studied.length + 2));
  const ids = new Set(topics.map((t) => t.id));
  const items = [];
  // One question from your mistakes notebook, if there is one.
  const mist = mistakeRefs().filter((r) => r.startsWith("q:") && ids.has(examItem(r).topic));
  if (mist.length) items.push({ k: "q", ref: shuffled(mist)[0], fix: true });
  const pool = shuffled(topics.flatMap((t) => quizFor(t.id).map((_, n) => `q:${t.id}#${n}`))).filter((r) => !items.some((x) => x.ref === r));
  for (const ref of pool) { if (items.length >= 2) break; items.push({ k: "q", ref }); }
  // One glossary word: what does it mean, or what's it called in English?
  const words = GLOSS.filter((g) => ids.has(g.topic));
  const wordPool = words.length >= 1 ? words : GLOSS.slice(0, 20);
  if (wordPool.length && GLOSS.length >= 4) {
    const g = shuffled(wordPool)[0];
    const others = shuffled(GLOSS.filter((x) => x.i !== g.i)).slice(0, 3).map((x) => x.i);
    items.push({ k: "g", i: g.i, mode: Math.random() < 0.5 ? "def" : "zh", opts: [g.i, ...others] });
  }
  items.forEach((it) => { if (it.k === "q") it.order = shuffled(examItem(it.ref).options.map((_, k) => k)); else it.order = shuffled([0, 1, 2, 3]); });
  return { date: todayISO(), items, picks: {}, streak: state.daily?.streak || 0, best: state.daily?.best || 0, lastDone: state.daily?.lastDone || null };
}
function dailyState() {
  if (!state.daily || state.daily.date !== todayISO() || !state.daily.items?.length) { state.daily = buildDaily(); save(); }
  return state.daily;
}
function dailyQ(D, n) {
  const it = D.items[n];
  const pick = D.picks[n];
  const done = pick !== undefined;
  let q, opts, why;
  if (it.k === "q") {
    const x = examItem(it.ref);
    if (!x) return "";
    q = mdQ(x.q);
    opts = x.options.map((o) => md1(o));
    why = md1(x.why);
  } else {
    const g = GLOSS[it.i];
    const ws = it.opts.map((i) => GLOSS[i]);
    q = it.mode === "def" ? `📖 What does <b>${esc(g.term)}</b> mean?` : `📖 What is <span class="zh" lang="zh">${esc(g.zh)}</span> called in English?`;
    opts = ws.map((w) => (it.mode === "def" ? md1(w.def) : `<b>${esc(w.term)}</b>`));
    why = `<b>${esc(g.term)}</b> · <span lang="zh">${esc(g.zh)}</span>: ${md1(g.def)}`;
  }
  return `<div class="qq daily-q ${done ? (pick === 0 ? "ok" : "bad") : ""}" data-dq="${n}" tabindex="-1">
    <div class="qq-text">${it.fix ? `<span class="chip accent">From your mistakes</span> ` : ""}${q}</div>
    <div class="opts" role="group" aria-label="Answers">${it.order.map((o, k) => `<button type="button"
      class="opt ${done && o === 0 ? "right" : ""} ${done && o === pick && pick !== 0 ? "wrong" : ""}" data-daily="${n}" data-o="${o}" ${done ? "disabled" : ""}>
      <span class="letter">${LETTERS[k]}</span><span class="otext">${opts[o]}</span></button>`).join("")}</div>
    ${done ? `<div class="eq-why ${pick === 0 ? "ok" : "bad"}"><b>${pick === 0 ? "✓ Right." : "✗ Not quite."}</b> ${why}</div>` : ""}
  </div>`;
}
function renderDaily() {
  const D = dailyState();
  const n = D.items.length;
  const answered = Object.keys(D.picks).length;
  const right = Object.values(D.picks).filter((p) => p === 0).length;
  const finished = answered === n;
  const open = !finished || $("#daily details")?.open;
  $("#daily").innerHTML = n ? `<details class="card daily" ${open ? "open" : ""}>
    <summary><span class="daily-title">☀️ Daily challenge</span>
      <span class="small muted">${finished ? `Done today: ${right}/${n} right` : `${n} quick questions · ${answered} answered`}</span>
      ${D.streak ? `<span class="chip ${D.lastDone === todayISO() ? "done" : "accent"}" title="Days in a row you finished the daily challenge">🔥 ${D.streak} day${D.streak === 1 ? "" : "s"}</span>` : ""}</summary>
    <div class="daily-body">${D.items.map((_, i) => dailyQ(D, i)).join("")}
      ${finished ? `<p class="small" style="margin:.4rem 0 0">${right === n ? "Perfect! " : ""}Come back tomorrow for 3 new questions.${D.best > 1 ? ` Your best streak: ${D.best} days.` : ""}</p>` : ""}</div>
  </details>` : "";
}
function dailyPick(btn) {
  const D = dailyState();
  const n = Number(btn.dataset.daily), o = Number(btn.dataset.o);
  if (D.picks[n] !== undefined) return;
  D.picks[n] = o;
  const it = D.items[n];
  if (it.k === "q") (o === 0 ? clearMistake : addMistake)(it.ref);
  if (Object.keys(D.picks).length === D.items.length && D.lastDone !== todayISO()) {
    D.streak = D.lastDone === addDays(todayISO(), -1) ? D.streak + 1 : 1;
    D.best = Math.max(D.best || 0, D.streak);
    D.lastDone = todayISO();
    notify(D.streak > 1 ? `Daily challenge done: ${D.streak} days in a row! 🔥` : "Daily challenge done! Come back tomorrow. 🔥");
  }
  save();
  renderDaily();
  $(`#daily .qq[data-dq="${n}"]`)?.focus({ preventScroll: true });
}
document.addEventListener("click", (ev) => {
  const b = ev.target.closest("[data-daily]");
  if (b) dailyPick(b);
});

$("#appVersion").textContent = "Version " + APP_VERSION;

// ===================================================================
// 11. Start
// ===================================================================
// Offline support: register the service worker (sw.js). Skipped where it isn't allowed.
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  navigator.serviceWorker.register("sw.js").catch(() => {});
}
// "Install" button for browsers that support it (Chrome, Edge, Android).
let installPrompt = null;
window.addEventListener("beforeinstallprompt", (ev) => {
  ev.preventDefault();
  installPrompt = ev;
  $("#installBtn").hidden = false;
});
$("#installBtn").addEventListener("click", async () => {
  if (!installPrompt) return;
  installPrompt.prompt();
  await installPrompt.userChoice;
  installPrompt = null;
  $("#installBtn").hidden = true;
});
// A small "Offline" label while there's no internet (everything still saves).
const netPill = document.createElement("span");
netPill.className = "net";
netPill.textContent = "Offline · still saving";
netPill.hidden = navigator.onLine;
$(".top").append(netPill);
addEventListener("online", () => (netPill.hidden = true));
addEventListener("offline", () => (netPill.hidden = false));
// Once you have real progress, ask the browser not to delete it (works quietly where allowed).
if (state.log.length) navigator.storage?.persist?.().catch(() => {});

route();
renderAll();
