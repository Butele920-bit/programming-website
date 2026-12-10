# 90-Day Code Journey

A personal website for learning programming **from scratch to building your own full-stack website in 12 weeks**, and for recording your progress every day.

**Open it:** https://butele920-bit.github.io/programming-website/ (a clean page with no Claude frame, once GitHub Pages is on; see below). It also works at https://claude.ai/artifact/4XbJ5QWHnhjygnLF5ajXsv, or open `index.html` in any browser.

## What's inside
- **A demanding 12-week syllabus (61 topics)** modelled on Harvard CS50 / CS50 Web / CS50 SQL, MIT 6.100L and 6.006, Berkeley CS61A, Stanford CS107/CS161, MIT's Missing Semester and OWASP.
- **61 written lessons** with explanations, code examples, tips, key takeaways and check-yourself questions, plus **lecture videos** for every week.
- **Run code in the page**: JavaScript and Python (via Pyodide) examples have ▶ Run buttons, and there's a **Playground** for your own code.
- **Skip what you know**: skip topics or whole weeks, or pass a week's **placement test** (80%).
- **Daily log** (Markdown, search, edit, undo, export as a Markdown journal), **study timer**, topic **notes** and **bookmarks**.
- **Spaced-repetition review** of every lesson's questions.
- **Today dashboard**: next lesson, goal ring, streaks, hours per week, projected finish date, 90-day heatmap and achievements.
- A warm, light design that works on phones, and can be used with a keyboard and screen readers.

## Project layout
| Path | What it is |
|---|---|
| `index.html` | Page structure (all views) |
| `css/style.css` | All styling. The palette is in variables at the top |
| `js/syllabus.js` | The course: weeks, topics, exercises, resources, videos |
| `lessons/*.md` | The 61 written lessons (read them right here on GitHub) |
| `js/markdown.js` | A small hand-written Markdown → HTML converter |
| `js/lessons.js` | **Generated** from `lessons/` by `tools/build-lessons.js` |
| `js/app.js` | State, saving, routing, rendering, review, code runners |
| `CHANGELOG.md` | What changed in versions 1–5 |

Lesson conventions: a ```` ```js ```` block gets a Run button, and so does a ```` ```py ```` block (which has been checked to run cleanly). ```` ```python ```` blocks get "Try in Playground". `:::tip`, `:::warn` and `:::takeaways` make boxes, and `??? Question` followed by answer lines makes a click-to-reveal question.

After editing a lesson, run:

```bash
node tools/build-lessons.js
```

## Your data
Progress is stored in your browser (localStorage, key `codeJourney.v1`). Use **Setup → Export progress** to back it up, and **Import** to restore it on another device.

## Put it online with GitHub Pages
In the repository, go to **Settings → Pages**. Under **Build and deployment**, set Source to **Deploy from a branch**, choose `claude/confident-bohr-ho8vae` (or `main` after merging) and `/ (root)`, then press **Save**. After about a minute the site is live at https://butele920-bit.github.io/programming-website/. The empty `.nojekyll` file tells GitHub to serve the files as they are.
