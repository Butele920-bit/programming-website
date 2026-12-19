// Checks js/glossary.js: every entry is complete, points to a real topic, and no word appears twice.
// Run: node tools/check-glossary.js
const fs = require("fs");
const vm = require("vm");
const path = require("path");
const ctx = {};
vm.createContext(ctx);
for (const f of ["syllabus.js", "glossary.js"]) vm.runInContext(fs.readFileSync(path.join(__dirname, "..", "js", f), "utf8") + "\nthis.SYLLABUS = SYLLABUS; this.GLOSSARY = typeof GLOSSARY === 'undefined' ? null : GLOSSARY;", ctx);
const topics = new Set(ctx.SYLLABUS.flatMap((w) => w.topics.map((t) => t.id)));
const problems = [];
const seen = new Map();
ctx.GLOSSARY.forEach((e, i) => {
  const [term, zh, def, topic, alts = [], own = ""] = e;
  const where = `#${i} ${term}`;
  if (typeof term !== "string" || !term.trim()) problems.push(`${where}: no term`);
  if (typeof zh !== "string" || !/[\u4e00-\u9fff]/.test(zh)) problems.push(`${where}: the Chinese is missing`);
  if (typeof def !== "string" || def.length < 15 || def.length > 260) problems.push(`${where}: explanation length ${def && def.length}`);
  if ((def.match(/`/g) || []).length % 2) problems.push(`${where}: unbalanced code marks`);
  if (!topics.has(topic)) problems.push(`${where}: unknown topic ${topic}`);
  if (!Array.isArray(alts)) problems.push(`${where}: other spellings must be a list`);
  if (own !== "" && own !== "own") problems.push(`${where}: last field must be "own" or nothing`);
  for (const f of [term, ...alts]) {
    const k = f;   // exact spelling: "Big-O" and "big-O" are both needed, because capitalised words match exactly
    if (seen.has(k)) problems.push(`${where}: "${f}" is also used by ${seen.get(k)}`);
    seen.set(k, term);
  }
});
problems.forEach((p) => console.log("✗ " + p));
console.log(`\n${ctx.GLOSSARY.length} glossary words checked, ${problems.length} problem${problems.length === 1 ? "" : "s"}.`);
process.exit(problems.length ? 1 : 0);
