#!/usr/bin/env node
/*
 * Checks the quiz and exam question bank in js/quiz.js:
 *   - every topic in the syllabus has questions, and every question belongs to a real topic;
 *   - each question has a text, 4 different answers (the first is the right one) and an explanation;
 *   - no question appears twice, and inline `code` marks are balanced;
 *   - every week has enough questions for its exam (12 multiple choice + typed questions from practice.js).
 *
 * Run:  node tools/check-quiz.js
 */
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const { QUIZ } = require("../js/quiz.js");
const { PRACTICE } = require("../js/practice.js");

// syllabus.js is plain browser code (no exports), so run it in a sandbox and read SYLLABUS from there.
const box = {};
vm.runInNewContext(fs.readFileSync(path.join(__dirname, "../js/syllabus.js"), "utf8") + "\nthis.SYLLABUS = SYLLABUS;", box);
const SYLLABUS = box.SYLLABUS;
const topics = SYLLABUS.flatMap((w) => w.topics.map((t) => ({ ...t, week: w.week })));
const ids = new Set(topics.map((t) => t.id));

let problems = 0;
const fail = (where, msg) => { problems++; console.log(`✗ ${where}: ${msg}`); };
const ticksOk = (s) => (String(s).match(/`/g) || []).length % 2 === 0;

for (const id of Object.keys(QUIZ)) if (!ids.has(id)) fail(id, "not a topic in the syllabus");

const seen = new Map();
let count = 0;
for (const t of topics) {
  const qs = QUIZ[t.id];
  if (!qs || qs.length < 3) { fail(t.id, `needs at least 3 questions (has ${qs ? qs.length : 0})`); continue; }
  qs.forEach((item, i) => {
    const where = `${t.id} #${i + 1}`;
    count++;
    if (!Array.isArray(item) || item.length !== 3) return fail(where, "should be [question, [answers], why]");
    const [q, options, why] = item;
    if (typeof q !== "string" || q.trim().length < 5) fail(where, "question text is missing");
    if (!Array.isArray(options) || options.length !== 4) return fail(where, "needs exactly 4 answers");
    if (options.some((o) => typeof o !== "string" || !o.trim())) fail(where, "an answer is empty");
    const norm = options.map((o) => String(o).trim().toLowerCase());
    if (new Set(norm).size !== 4) fail(where, "two answers are the same");
    if (typeof why !== "string" || why.trim().length < 5) fail(where, "the explanation (why) is missing");
    for (const s of [q, ...options, why]) if (!ticksOk(s)) fail(where, `unbalanced \` in: ${s}`);
    const key = String(q).trim().toLowerCase();
    if (seen.has(key)) fail(where, `same question as ${seen.get(key)}`);
    seen.set(key, where);
  });
}

// Enough questions for every week exam (15 questions: up to 3 typed, the rest multiple choice).
for (const w of SYLLABUS) {
  const mcq = w.topics.reduce((n, t) => n + (QUIZ[t.id] || []).length, 0);
  const typed = w.topics.reduce((n, t) => n + (PRACTICE[t.id] || []).filter((x) => x.type === "predict" || x.type === "short").length, 0);
  if (mcq + Math.min(3, typed) < 15) fail(`week ${w.week}`, `only ${mcq} multiple-choice + ${typed} typed questions; the week exam needs 15`);
}

console.log(`${count} questions over ${topics.length} topics checked, ${problems} problem${problems === 1 ? "" : "s"}.`);
process.exit(problems ? 1 : 0);
