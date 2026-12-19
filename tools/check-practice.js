#!/usr/bin/env node
/*
 * Checks every practice exercise in js/practice.js:
 *   - py / js / sql: the model solution passes every test, and the starter code fails at least one
 *     (so the tests really test something);
 *   - predict: running the code (Python, JavaScript, C or bash) prints exactly the expected answer;
 *   - short: the model answer is accepted.
 * html, css and dom exercises need a browser; they're checked by the site's own test run.
 *
 * Run:  node tools/check-practice.js        (needs python3, and gcc/clang for the C questions)
 */
const { execFileSync } = require("child_process");
const fs = require("fs");
const os = require("os");
const path = require("path");
const vm = require("vm");
const { PRACTICE, PRACTICE_DB } = require("../js/practice.js");
const { pyHarness, jsHarness, sqlHarness, normOut, shortOk } = require("../js/checker.js");

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "practice-"));
const run = (cmd, args, input) => {
  try {
    return execFileSync(cmd, args, { input, encoding: "utf8", timeout: 20000, stdio: ["pipe", "pipe", "pipe"] });
  } catch (e) {
    return (e.stdout || "") + "\n@@E " + JSON.stringify(e.killed ? "timed out" : String(e.stderr || e.message).trim().split("\n").pop());
  }
};
const py = (src) => run("python3", ["-I", "-"], src);

// The same console formatting as the site's JavaScript runner.
async function js(src) {
  const lines = [];
  const fmt = (v) => (typeof v === "string" ? v : (() => { try { return JSON.stringify(v) ?? String(v); } catch { return String(v); } })());
  const log = (...a) => lines.push(a.map(fmt).join(" "));
  const ctx = vm.createContext({ console: { log, info: log, warn: log, error: log }, URL, setTimeout, clearTimeout });
  try {
    await vm.runInContext(`"use strict"; (async () => {\n${src}\n})()`, ctx, { timeout: 5000 });
    await new Promise((r) => setTimeout(r, 50));
  } catch (e) {
    lines.push("@@E " + JSON.stringify(String(e && e.message)));
  }
  return lines.join("\n");
}

const results = (out) => out.split("\n").filter((l) => l.startsWith("@@R ")).map((l) => JSON.parse(l.slice(4)));
let failures = 0, checked = 0;
const fail = (where, msg) => { failures++; console.log(`✗ ${where}: ${msg}`); };

(async () => {
  for (const [topic, items] of Object.entries(PRACTICE)) {
    for (const [i, x] of items.entries()) {
      const where = `${topic}#${i} (${x.type}) ${x.title}`;
      checked++;
      if (x.type === "py" || x.type === "js") {
        const exec = x.type === "py" ? (c) => py(pyHarness(x, c)) : (c) => js(jsHarness(x, c));
        const good = await exec(x.solution);
        const r = results(good);
        if (r.length !== x.tests.length || r.some((t) => !t[1])) fail(where, "solution fails: " + JSON.stringify(r.filter((t) => !t[1])) + good.split("\n").filter((l) => l.startsWith("@@E")).join(" "));
        const bad = results(await exec(x.starter));
        if (bad.length === x.tests.length && bad.every((t) => t[1])) fail(where, "the starter code already passes every test");
      } else if (x.type === "sql") {
        const out = (q) => { const o = py(sqlHarness(x, q, PRACTICE_DB[x.db])); const l = o.split("\n").find((s) => s.startsWith("@@SQL ")); return l ? JSON.parse(l.slice(6)) : { error: o }; };
        const good = out(x.solution);
        if (!good.pass) fail(where, "solution fails: " + JSON.stringify(good));
        else if (good.count === 0) fail(where, "the model answer returns no rows");
        if (out(x.starter).pass) fail(where, "the starter query already passes");
      } else if (x.type === "predict") {
        let got;
        if (x.lang === "py") got = py(x.code);
        else if (x.lang === "js") got = await js(x.code);
        else if (x.lang === "sh") got = run("bash", ["-c", x.code]);
        else if (x.lang === "c") {
          fs.writeFileSync(path.join(tmp, "p.c"), x.code);
          const cc = run("gcc", ["-Wall", "-Werror", "-o", path.join(tmp, "p"), path.join(tmp, "p.c")]);
          got = cc.includes("@@E") ? cc : run(path.join(tmp, "p"), []);
        }
        if (normOut(got) !== normOut(x.answer)) fail(where, `prints ${JSON.stringify(normOut(got))}, answer says ${JSON.stringify(normOut(x.answer))}`);
      } else if (x.type === "short") {
        if (!shortOk(x, x.answer)) fail(where, `the model answer "${x.answer}" isn't accepted`);
      } else {
        checked--;   // html, css, dom: browser only
      }
      for (const k of ["title", "prompt"]) if (!x[k]) fail(where, `missing ${k}`);
      if (["py", "js", "sql", "html", "css", "dom"].includes(x.type) && !x.solution) fail(where, "missing solution");
    }
  }
  console.log(`\n${checked} exercises checked, ${failures} problem${failures === 1 ? "" : "s"}.`);
  process.exit(failures ? 1 : 0);
})();
