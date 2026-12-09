# Changelog

Each version adds at least 10 improvements over the previous one.

## Version 1: written lessons and a Claude-style design
1. **New light design** in warm ivory, ink and terracotta (similar to Claude's app), replacing the dark theme. Serif headings, a sans-serif interface font and a monospace code font.
2. **Written lessons** for all 11 topics in weeks 1–2 (binary, CPU and OS, shell, Git, editor, Python values, control flow, strings, functions, numeric algorithms, debugging), each with explanations and code examples.
3. **Lesson reader page** with comfortable typography for long reading, plus tables and code blocks.
4. **"Watch" lecture videos** for every week (CS50, MIT OCW, CS61A, Missing Semester, Princeton), shown on each week and lesson.
5. **Check-yourself questions** with click-to-reveal answers at the end of each lesson.
6. **Key takeaways, tip and warning boxes** inside lessons.
7. **Copy button** on every code block.
8. **Previous and next lesson** navigation.
9. **Reading time** estimate for each lesson.
10. **Links for every page and lesson** (e.g. `#w2-strings`), so the browser Back button works and lessons can be bookmarked.
11. Lessons are **Markdown files** in `lessons/` that you can read on GitHub, bundled into the site by `tools/build-lessons.js`.
12. New **Today** page: today's topic, a 5-step daily plan, stats, a 90-day heatmap and clickable week progress.

## Version 2: 15 new lessons, search and placement tests
1. **15 new written lessons** for weeks 3–5: lists and aliasing, dictionaries and sets, recursion, exceptions, testing with pytest, higher-order functions, closures and decorators, classes, inheritance and dunder methods, iterators and generators, C basics, arrays and strings in C, pointers, malloc/free and Valgrind, file I/O and structs.
2. **Search** across every topic title and the full text of every lesson, with highlighted snippets.
3. **"Test out of this week"**: a placement test built from the week's check-yourself questions. Score 80% or more to skip the whole week.
4. **"On this page" contents list** at the top of each lesson. It jumps straight to any section.
5. **Text size controls** (A− / A+) for lessons, remembered between visits.
6. **Reading progress bar** at the top of the screen while you read.
7. **Lessons are marked "Read" automatically** when you reach the end. The Today page counts lessons read.
8. **Continue reading**: the Today page resumes the lesson you last opened.
9. **Edit log entries** as well as delete them.
10. **Keyboard shortcuts**: `/` to search, ← and → for the previous and next lesson.
11. **"Hide finished" setting** is now remembered.
12. **Code shows real characters**: turned off font ligatures that displayed `<=` as `≤`.
13. Older saved progress loads safely into the new data format (new fields are merged in).
