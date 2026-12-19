/*
 * checker.js: builds the hidden test programs for practice exercises and compares answers.
 * Pure functions (no page access), so tools/check-practice.js can use exactly the same code.
 *
 * How a Python exercise is checked: we build one Python program that
 *   1. runs YOUR code (as text in `_src`),
 *   2. runs the exercise's hidden helper code (`check`),
 *   3. evaluates every test expression and prints a line "@@R [label, passed, got, expected]".
 * The page reads those lines and shows ✓ or ✗ for each test.
 */

// A string as a literal that is valid in BOTH Python and JavaScript (JSON string syntax).
const lit = (s) => JSON.stringify(String(s ?? ""));

function pyHarness(item, code) {
  return `import json as __json
_src = ${lit(code)}

def raises(f, exc=Exception):
    try:
        f()
    except exc:
        return True
    except BaseException:
        return False
    return False

def __where(e):
    line = getattr(e, "lineno", None) if isinstance(e, SyntaxError) else None
    tb = e.__traceback__
    while tb is not None:
        if tb.tb_frame.f_code.co_filename == "<your code>":
            line = tb.tb_lineno
        tb = tb.tb_next
    return f" (line {line} of your code)" if line else ""

def __show(v):
    s = repr(v)
    return s if len(s) < 300 else s[:300] + "…"

__ok = True
try:
    exec(compile(_src, "<your code>", "exec"), globals())
except BaseException as __e:
    __ok = False
    print("@@E " + __json.dumps(f"{type(__e).__name__}: {__e}{__where(__e)}"))
if __ok:
    try:
        exec(compile(${lit(item.check || "")}, "<tests>", "exec"), globals())
    except BaseException as __e:
        __ok = False
        print("@@E " + __json.dumps(f"{type(__e).__name__}: {__e}{__where(__e)} (while preparing the tests: check your function and class names)"))
if __ok:
    for __c, __x, __l in __json.loads(${lit(JSON.stringify(item.tests.map((t) => [t[0], t[1], t[2] || null])))}):
        try:
            __got = eval(__c, globals())
            __exp = eval(__x, globals())
            print("@@R " + __json.dumps([__l or __c, bool(__got == __exp), __show(__got), __show(__exp)]))
        except BaseException as __e:
            print("@@R " + __json.dumps([__l or __c, False, f"{type(__e).__name__}: {__e}{__where(__e)}", __x]))
`;
}

function jsHarness(item, code) {
  const tests = item.tests.map(([call, exp, label]) => `
try {
  const __g = await (${call});
  const __e = await (${exp});
  console.log("@@R " + JSON.stringify([${lit(label || call)}, __show(__g) === __show(__e), __show(__g), __show(__e)]));
} catch (__err) {
  console.log("@@R " + JSON.stringify([${lit(label || call)}, false, __err && __err.name ? __err.name + ": " + __err.message : String(__err), ${lit(exp)}]));
}`).join("");
  return `${code}
;
const raises = async (f) => { try { await f(); return false; } catch { return true; } };
const __show = (v) => {
  if (v === undefined) return "undefined";
  if (typeof v === "function") return "a function";
  try { const s = JSON.stringify(v); return s === undefined ? String(v) : s; } catch { return String(v); }
};
${item.check || ""}
;${tests}
`;
}

// SQL: run your query and the model answer on two fresh copies of the database, then compare the rows.
function sqlHarness(item, sql, setup) {
  return `import sqlite3, json as __json
__setup = ${lit(setup)}
__check = ${lit(item.check || "")}

def __run(q):
    db = sqlite3.connect(":memory:")
    db.executescript(__setup)
    q = q.strip()
    if __check:
        db.executescript(q)
        cur = db.execute(__check)
    else:
        cur = db.execute(q.rstrip(";").strip())
    cols = [d[0] for d in cur.description] if cur.description else []
    return cols, [list(r) for r in cur.fetchall()]

__exp_cols, __exp = __run(${lit(item.solution)})
try:
    __cols, __rows = __run(${lit(sql)})
    __same = __rows == __exp if ${item.ordered ? "True" : "False"} else sorted(map(repr, __rows)) == sorted(map(repr, __exp))
    print("@@SQL " + __json.dumps({"cols": __cols, "rows": __rows[:30], "count": len(__rows), "pass": __same, "expCount": len(__exp), "orderOnly": (not __same) and sorted(map(repr, __rows)) == sorted(map(repr, __exp))}))
except Exception as __e:
    print("@@E " + __json.dumps(f"{type(__e).__name__}: {__e}"))
`;
}

// A page for "dom" exercises: your script runs in a sealed frame, then the tests click and read the page.
function domDoc(item, code, token) {
  const safe = (s) => String(s).replace(/<\/script/gi, "<\\/script");
  const tests = item.tests.map(([call, exp, label]) => `
  try { const g = (${call}); const e = (${exp}); out.push([${lit(label || call)}, show(g) === show(e), show(g), show(e)]); }
  catch (err) { out.push([${lit(label || call)}, false, err.name + ": " + err.message, ${lit(exp)}]); }`).join("");
  return `<!DOCTYPE html><html><head><meta charset="utf-8">
<style>body{font:16px/1.5 system-ui,sans-serif;margin:12px;color:#1f1e1d}button{font:inherit;padding:.3rem .7rem}</style>
<script>window.__errors = []; addEventListener("error", (e) => __errors.push(e.message));</script>
</head><body>
${item.html}
<script>
${safe(code)}
</script>
<script>
(() => {
  const show = (v) => { try { const s = JSON.stringify(v); return s === undefined ? String(v) : s; } catch { return String(v); } };
  if (__errors.length) { parent.postMessage({ token: ${lit(token)}, error: __errors[0] }, "*"); return; }
  const out = [];${safe(tests)}
  parent.postMessage({ token: ${lit(token)}, results: out }, "*");
})();
</script>
</body></html>`;
}

// Run the declarative checks of an html/css exercise against a rendered document.
function runDomChecks(item, doc) {
  const win = doc.defaultView;
  return item.checks.map(([label, c]) => {
    try {
      if (c.allLabeled) {
        const fields = [...doc.querySelectorAll("input:not([type=submit]):not([type=button]):not([type=hidden]):not([type=reset]), select, textarea")];
        const bad = fields.filter((f) => !(f.labels && f.labels.length) && !f.getAttribute("aria-label") && !f.getAttribute("aria-labelledby"));
        return [label, fields.length > 0 && bad.length === 0, fields.length ? `${fields.length - bad.length} of ${fields.length} fields labelled` : "no fields found"];
      }
      if (c.allAlt) {
        const imgs = [...doc.querySelectorAll("img")];
        const bad = imgs.filter((i) => !i.hasAttribute("alt"));
        return [label, imgs.length > 0 && bad.length === 0, imgs.length ? `${imgs.length - bad.length} of ${imgs.length} images have alt` : "no images found"];
      }
      const els = doc.querySelectorAll(c.sel);
      if (c.prop) {
        if (!els.length) return [label, false, `nothing matches ${c.sel}`];
        const v = win.getComputedStyle(els[0]).getPropertyValue(c.prop).trim();
        return [label, v === c.value, `${c.prop}: ${v || "(not set)"}`];
      }
      if (c.gridCols) {
        if (!els.length) return [label, false, `nothing matches ${c.sel}`];
        const cols = win.getComputedStyle(els[0]).gridTemplateColumns.split(" ").filter(Boolean).map(parseFloat);
        const equal = cols.every((x) => Math.abs(x - cols[0]) < 1);
        return [label, cols.length === c.gridCols && equal, `columns: ${cols.length ? cols.map((x) => Math.round(x) + "px").join(" ") : "none"}`];
      }
      const n = els.length;
      const ok = c.count !== undefined ? n === c.count : n >= (c.min ?? 1);
      return [label, ok, `found ${n}`];
    } catch (err) {
      return [label, false, err.message];
    }
  });
}

// "Predict the output": compare ignoring spaces at line ends and blank lines at the start/end.
const normOut = (s) => String(s).replace(/\r\n?/g, "\n").split("\n").map((l) => l.trimEnd()).join("\n").trim();

// Short answers: ignore case, extra spaces, a leading "$ " prompt, and surrounding `backticks`.
function shortOk(item, text) {
  const t = String(text).trim().replace(/^\$\s*/, "").replace(/^`+|`+$/g, "").replace(/;$/, "").replace(/\s+/g, " ").trim();
  return item.accept.some((re) => new RegExp(re, "i").test(t));
}

if (typeof module !== "undefined") module.exports = { pyHarness, jsHarness, sqlHarness, domDoc, runDomChecks, normOut, shortOk };
