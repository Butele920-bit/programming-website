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

## Version 3: algorithms and web lessons, spaced repetition, progress insights
1. **15 new written lessons** for weeks 6–8: Big-O analysis, binary search and invariants, four sorting algorithms, linked lists, stacks and queues, hash tables, BSTs and traversals, heaps, BFS and DFS, Dijkstra, dynamic programming, HTTP and the internet, semantic HTML and forms, the CSS cascade and box model, Flexbox, Grid and responsive design, accessibility and DevTools.
2. **Review tab with spaced repetition**: questions from lessons you've read come back after 1, 3, 7, 14, 30 and 60 days. Missed cards return tomorrow. The tab shows how many cards are due.
3. **Hours-per-week chart** on Today, with your weekly goal line.
4. **"This week" summary**: hours against the goal, days logged, topics finished and review cards due.
5. **Projected finish date** based on your actual pace.
6. **Search and a week filter** for the daily log.
7. **Bookmarks**: star lessons, which then appear at the top of Learn.
8. **"I finished this exercise"** checkbox on every lesson, shown as a chip in Learn.
9. **Week project checkboxes**, so you can track the 12 big projects.
10. **Difficulty level labels** for each week (Foundation, Core, Advanced, Applied, Professional, Capstone).
11. **Print-friendly lessons**: a Print button and a clean print layout with every answer shown.

## Version 4: JavaScript and back-end lessons, a code runner and a Playground
1. **10 new written lessons** for weeks 9–10: the JavaScript language, the DOM and events, async (event loop, promises, async/await), fetch, JSON and CORS, modules, localStorage, `this` and prototypes, SQL, Flask servers and templates, REST API design, databases from Python with SQL injection prevention, and authentication and authorization.
2. **Run JavaScript examples in lessons**: every `js` code block has a ▶ Run button that shows its console output.
3. **Playground page** for writing and running your own JavaScript (Tab indents, Ctrl+Enter runs, and your draft is saved).
4. **Edit in Playground** button on every runnable example.
5. **Safe sandbox**: code runs in a Web Worker, infinite loops are stopped after 4 seconds, and errors and warnings are shown in color.
6. **Achievements**: 12 milestones (streaks, lessons read, exercises, projects, hours, review cards).
7. **Today's goal ring**: today's hours against your daily goal.
8. **All my topic notes** gathered in one place on the Daily log page.
9. **Undo** after deleting a log entry.
10. **Markdown in log entries and notes** (bold, `code`, lists, code blocks).
11. **Copy log as Markdown**, ready to commit to GitHub as a journal.
12. **Accessibility**: a "Skip to content" link, and keyboard and screen-reader focus moves to the new page's heading after navigation.

## Version 5: the complete course, a Python runner and the daily routine
1. **The final 10 written lessons** for weeks 11–12: React, web security (OWASP), testing web apps (unit, integration, Playwright, CI), code review and reading AI-generated code, deployment, capstone planning, building, using AI responsibly, polishing (tests, security, Lighthouse) and shipping. **All 61 topics now have full lessons.**
2. **Run Python in the page** (Pyodide, real CPython in WebAssembly), in a sandboxed worker with a 10-second limit, readable tracebacks and a helpful note when `input()` is used.
3. **24 Python lesson examples are runnable.** Each was checked to run cleanly and print exactly what the lesson says. Every other Python example has **Try in Playground**.
4. **The Playground runs Python or JavaScript**, with a separate saved draft for each.
5. **Welcome card** on first visit: set your start date and daily hours, and learn how to skip topics.
6. **Guide page** ("How to use this site"): the daily routine, skipping, the pages, your data, a code map, and how to deploy.
7. **Study timer** on Today that survives reloads. **Log this time** fills in the log form, rounded to 15 minutes.
8. **Week-complete celebration** and a **Next lesson →** button after marking a topic done.
9. **Faster**: only the page you're viewing is re-rendered when something changes.
10. **Versioned saved data**, with a `migrate()` step so progress from any earlier version (and imported backups) upgrades safely.
11. **Phone menu** now wraps onto two lines, so every page is visible without sideways scrolling.
12. **Lesson accuracy fixes**, found by running the code: bisection takes 25 steps (not ~30), a better hallucination example, and machine-dependent timing reworded.
13. **README** rewritten with the project layout, lesson conventions and the live link.

## Version 6: its own app, offline use and safer data
1. **Install it like an app**: a web app manifest and icons, so "Add to Home Screen" on iPad/iPhone opens the site full screen from its own icon, with no browser bars at all.
2. **Works offline**: a service worker (`sw.js`) keeps a copy of the site, the lessons and the fonts. It always fetches the newest version when you're online.
3. **App icons**: a terracotta `<>` icon for the Home Screen, the browser tab and Android (including a "maskable" version).
4. **Fits the iPhone/iPad screen**: the header and messages stay clear of the clock, the notch and the rounded corners in the installed app.
5. **"Install" button** in Setup on browsers that support it (Chrome, Edge, Android), and step-by-step instructions for Safari.
6. **Backup reminder** on Today when your last backup is a week old (or you've never made one), with one-tap "Back up now" and "Later".
7. **Merge when importing**: importing a backup now combines it with your current progress (log entries, statuses, notes, review cards, bookmarks) instead of replacing it. Untick "Merge" to replace.
8. **Moving from the old claude.ai link**: three simple steps in Setup.
9. **Storage panel** in Setup: how much is saved, how many entries, the date of your last backup.
10. **Ask the browser to keep your data**: Safari can delete data from sites you haven't opened for a while. The site now asks the browser to keep it, and Setup shows whether it agreed.
11. **"Offline · still saving" label** appears when the internet drops.
12. **No GitHub error page**: a mistyped address returns to the site (`404.html`).
13. Page description and theme colour for link previews and the browser bar.

## Version 7: easier to use and faster to get around
1. **Tab bar on phones**: Today, Learn, Review and Log sit at the bottom of the screen, where your thumb is, with the number of review cards due. **More** opens Playground, Setup and the guide.
2. **Jump to…** (the search pill at the top, or Ctrl+K): type a few letters of any page or lesson, use ↑ ↓ and press Enter.
3. **Back returns you to the same place**: each page remembers how far down you had scrolled.
4. **Lesson bar** at the bottom of every lesson: ← Previous, how far you've read (%), and Next →.
5. **Swipe** left or right on a lesson to go to the next or previous one (phones and tablets). Swiping inside code or tables still scrolls them.
6. **Continue where you stopped**: reopen a half-read lesson and one tap takes you back to your place.
7. **"Mark as done & go to next"**: one button finishes a lesson and opens the next.
8. **Back to the week**: the *Week N* link at the top of a lesson (and in the lesson bar) opens Learn with that week expanded and the topic highlighted.
9. **Week index** on Learn: W1 to W12 buttons jump straight to any week. ✓ marks finished weeks, and your current week is highlighted and opened for you on your first visit.
10. **Quick actions** on Today: start the timer, review due cards, write today's log, or open the Playground in one tap.
11. **Focus mode** (the Focus button or the F key) hides everything except the lesson. Esc or "Exit focus mode" brings it back.
12. **Keyboard shortcuts**: 1–6 switch pages and ? shows the list. There's also a shortcuts window in the footer and the More menu.
13. **Back to top** button on long pages, and a smooth cross-fade between pages (turned off if you prefer reduced motion).

## Version 8: practice after every topic, checked automatically
1. **131 practice exercises**, 2–3 for every one of the 61 topics, at the bottom of each lesson (and in the lesson's "On this page" list). The syllabus itself is unchanged.
2. **Python and JavaScript coding exercises** (68): hidden tests call your functions and show ✓ or ✗ for each, with *expected* and *got* values, plus anything your code printed.
3. **SQL exercises** on a real SQLite database (a small movie database), run in the browser. Your rows are compared with the right answer, and a wrong order is pointed out separately.
4. **HTML and CSS exercises** with a live preview. The page is measured: labels, alt text, headings, padding, borders, Flexbox and Grid columns.
5. **"JavaScript + page" exercises**: your code runs in a sealed frame, and the tests click your buttons and read the page.
6. **Predict the output** (26): read Python, JavaScript, C or shell code and type exactly what it prints. This is the best training for checking AI-written code. Answers are compared line by line.
7. **Short answers** (24): commands (shell, Git, compilers, Valgrind), Big-O, status codes. Extra spaces, capital letters and a leading `$` are forgiven.
8. **Hints one at a time**, then **Show solution** (after a first try) with an explanation of *why*, and "Put it in the editor".
9. **Your code is saved as you type** and comes back when you return. Solved exercises are remembered, including whether you needed the solution.
10. **Practice page** (new tab): progress by week and type, a filter (all, unsolved, solved), **Next unsolved exercise** (preferring topics you've studied) and **Surprise me**.
11. **Better code editor** everywhere, including the Playground: Enter keeps the indentation (and indents after `:` or `{`), Tab and Shift+Tab indent and un-indent selected lines, Ctrl+Z still works, and Ctrl+Enter checks.
12. **Practice progress everywhere**: "Practice 1/2" chips on Learn, a Practice button on Today, three new achievements, and a "practice exercises are waiting" nudge when you mark a topic done.
13. **Every exercise is verified**: `tools/check-practice.js` runs each model solution for real (Python, Node.js, gcc, bash, SQLite). It proves the solutions pass and the starter code fails, so the tests really test something.
14. Fixed: reaching the end of a lesson no longer redraws the whole page (it used to interrupt you while typing below it). Everything you type is also saved when you leave the page.

## Version 9: quizzes and exams
1. **Quick quiz at the end of every lesson**: 4 multiple-choice questions with shuffled answers. Each answer is marked instantly, with an explanation of *why*. Your best score is saved, and **Try again** reshuffles.
2. **A bank of 244 questions** (`js/quiz.js`), 4 for each of the 61 topics. Every question has a written explanation.
3. **Week exams** for all 12 weeks: 15 questions (12 multiple choice plus 3 typed *predict the output* or *short answer*), 20 minutes, pass mark 80%.
4. **Mid-term** (weeks 1–6: 30 questions, 45 minutes) and **final** (all 12 weeks: 45 questions, 75 minutes). Questions are drawn at random and spread evenly over the topics, so every retake is a new exam.
5. **A real exam screen**:
   - one question at a time;
   - numbered squares showing answered and flagged questions;
   - a progress bar, **flag for review**, and Previous/Next;
   - Part A (multiple choice) and Part B (typed);
   - submitting asks again and warns about unanswered or flagged questions.
6. **Countdown clock**: warnings at 5 minutes and 1 minute. At 0:00 the exam is **submitted automatically**, even if you're on another page. Answers save as you go, so a reload or a closed tab picks up where you were.
7. **"Exam in progress" button** on every other page, with the time left, to jump back in. Leaving the exam reminds you that the clock keeps running.
8. **Exam keys**: **A–D** (or 1–4) answer, **←/→** move, **F** flags. Number keys don't leave the exam by accident.
9. **Results page**:
   - score, pass or fail, time used, and your previous best;
   - a bar for every topic, with weak topics listed as **Study these again**;
   - every question reviewed with your answer, the right answer and the explanation;
   - an **Only the ones I missed** filter.
10. **Pass a week exam to skip the week**: the results page offers to mark the week's unfinished topics as known.
11. **Mistakes notebook**: every wrong answer, from an exam or a lesson quiz, is collected. **Practise my mistakes** asks only those questions, marked instantly, and a question leaves the notebook when you get it right.
12. **Exams page** (in the top menu, the phone's More menu, and key **4**):
    - stats;
    - a card for every exam with your best score, attempts and a **Ready** label once you've finished that week;
    - a chart of your scores against the 80% line;
    - a history table where any past exam can be reviewed.
13. **Exams everywhere it matters**:
    - a **Week N exam** button in every week on Learn, plus *Quiz 3/4* and *✓ Exam* labels;
    - a Today shortcut that suggests the exam you're ready for;
    - 5 new badges (Quiz whiz, Exam ready, Six weeks strong, Graduate, Learn from mistakes);
    - Exams in **Jump to…**;
    - a new guide section explaining every kind of test.
14. **Importing a backup now merges** practice exercises, quiz scores, exam history and the mistakes notebook (before, practice progress on the other device was ignored).
15. Messages no longer cover the lesson bar or the exam button. Hover highlights no longer stick after a tap on phones and iPads.

## Version 10: everything tied together
1. **"What's new" card** on Today after an update. It lists the new features since your last visit (exams, quizzes, practice, mistakes notebook, getting around, installing). The footer shows the version.
2. **Your steps for this topic** at the end of every lesson: read → quick quiz → practice → exercise → done.
   - Each step is ticked as you finish it, live.
   - Unfinished steps jump straight to the quiz or the exercises.
3. **Week summary on Learn**: every week shows topics finished, practice solved, perfect quizzes and your best week-exam score.
4. **Finishing a week suggests its exam**: marking the last topic done offers a one-tap **Week exam** button.
5. **Untimed practice quiz for every week**: 10 questions with the answer and explanation after each one, as a warm-up. It isn't counted as an exam. You can start it from:
   - the exam's start screen (*Practise untimed first*);
   - every week card on the Exams page.

   Its results lead straight to the real exam.
6. **Weak spots** on the Exams page: the topics where less than 80% of your answers (in exams and quizzes) were right, lowest first, with links to their lessons.
7. **Practice page filter by type**: writing code, predicting output, SQL, HTML & CSS, or short answers.
8. **Review page** shows how many questions are in your mistakes notebook, with a button to practise them.
9. **Setup → Clear exam results** (asks twice) resets exam history, quiz scores and the mistakes notebook without touching anything else.
10. **Today's plan** now includes the quick quiz and practice. While an exam is running, the Today button names it and shows the time left.
11. **Clearer when Python can't load**:
    - offline on the very first run, you get a plain "couldn't be downloaded" message instead of "Your code has an error";
    - that try isn't counted as an attempt;
    - the "didn't load" message no longer appears a second time later.
12. **`npm test`** checks the whole course in one go: every exercise's solution against its tests (`tools/check-practice.js`), and the new `tools/check-quiz.js`. The quiz check covers:
    - 4 different answers and an explanation for every question;
    - no duplicate questions;
    - balanced code marks;
    - enough questions for every week exam.
13. **README rewritten** with screenshots (in `docs/screenshots/`) of Today, a checked exercise, an exam, results, and the phone layout. Screenshots that had been committed to the top folder by mistake were removed.
14. **Guide updated**: the topic steps, the week summary, and how to check exercises and questions after editing them.
15. **Accessibility**: each exam question is announced as "Question N of M", and the topic steps say "done" or "to do" for screen readers.

## Version 11: check AI code, grades, transcript and practice sessions
1. **33 "AI-written code" questions** (🤖), in 32 topics from the shell to SQL, security and shipping. Each shows a short program "an AI wrote" and asks what's wrong with it: a bug, a security hole, a wrong output, a slow algorithm. Every one was checked by running the code for real (one, about shipping, is a judgement question).
2. **Code inside questions** is shown as a proper code block in quizzes, exams and results. Quiz code has no Run or Copy button, because running it would give the answer away.
3. **AI code review round** on the Exams page: 10 random 🤖 questions, untimed, with the answer after each one. It uses the topics you've studied, or all of them if you've only just started.
4. **Grades A–F** on exam results, exam cards and the history table: A 90%+, B 80%+ (the pass mark), C 70%+, D 60%+, F below.
5. **Transcript page**, like a university one:
   - every week with topics finished, quiz average, practice solved, best exam and grade;
   - the mid-term and final;
   - your average, **GPA** and exams passed;
   - **Print the transcript**.
6. **Certificate of completion**, unlocked by passing the final: your name (typed in, saved), the final score and grade, GPA and date. **Print or save as PDF** prints only the certificate.
7. Before then, the certificate box shows **how far you are**: week exams passed, mid-term, final.
8. **Exam dates**: every exam has a planned date in your 90-day plan (the last day of its week; the mid-term after week 6; the final on day 90). Cards show it, coloured when it's soon or past.
9. **Today shows your next exam** and its planned date in *This week*.
10. **Practice sessions**: one exercise at a time with **Previous / Next** (or ← →), a progress bar, and a summary at the end with **Try the unsolved again**. A session survives a reload.
11. Start a session from:
    - **Start a session** on the Practice page, which uses the filters (e.g. only unsolved *Predict the output*);
    - **One by one →** on every week of the Practice page;
    - **Practise the week, one by one** on every week in Learn.
12. **Retry the ones I missed** on every exam result: an instant practice round with just the questions you got wrong.
13. **Jump to…** lists the lessons you opened most recently before you type anything.
14. **"What's new" lists only what's new for you**: version 11 news if you saw version 10, both if you're coming from an older version.
15. **Every exercise now verified in real Python in the browser**, including the 8 SQL and password-hashing ones that could only be checked offline before: each solution passes and each starter fails.
16. **Phone layout**: the transcript shows course, best exam and grade on small screens. **Guide**, keyboard list and README updated.

## Version 12: understand what code does
1. **👣 Step through**: watch Python run one line at a time, like a debugger.
   - The arrow ➜ marks the line that runs next; the line that just ran is green.
   - Every variable is shown, and the ones that just changed are highlighted ("`total` changed from 72 to 163").
   - Function calls and returns are shown, each call with its own variables.
   - You see the output so far.
   - Move with Next / Back, the slider, or ← →.

   It uses Python's own tracer (`sys.settrace`) and stops after 300 steps.
2. Step through is on **Python examples in lessons**, in the **Playground**, and in **Python exercises** (your own code).
3. After a **predict the output** exercise: **Watch it run, step by step**. After a wrong answer the button says it shows the answer.
4. **💡 What this error means**: under any error, a plain explanation of what usually causes it and what to check, with the error's Chinese name. It covers about 40 common Python, JavaScript and SQL errors, such as:
   - `NameError`, `TypeError` (8 kinds), `IndexError`, `KeyError`;
   - `AttributeError` on `None`, `SyntaxError`, `IndentationError`, `RecursionError`;
   - JavaScript's "Cannot read properties of undefined";
   - SQL's "no such column".

   It appears in lessons, the Playground, exercises and step through.
5. **▶ Run** button in Python and JavaScript exercises: see what your code prints, without the tests. If nothing prints, it suggests how to call your function.
6. **Compare with your code** in *Show solution*: a line-by-line comparison of your code and the solution.
7. **📖 Glossary · 术语表**: 209 programming words with their Chinese, a plain explanation and the lesson that teaches them. It has a search (English or Chinese), a week filter, and a ✓ on words from topics you've finished.
8. **Words underlined in lessons**: the first time a glossary word appears in a lesson, tap it (or point at it) to see the Chinese and the explanation.
   - Words with an everyday meaning ("set", "class", "key") are only underlined in their own lesson.
   - The hints can be turned off in Setup or on the Glossary page.
9. **Jump to…** finds glossary words in English or Chinese (try 指针).
10. **☀️ Daily challenge** on Today: 3 questions a day from what you've studied: 2 lesson-quiz questions (one from your mistakes notebook if you have any) and a glossary word. Finishing them every day builds a 🔥 streak. Your best streak is kept.
11. **The week's topics at the top of every lesson**, as a row of links with ✓ for finished ones, so you can move around the week in one tap.
12. **Glossary links** on Learn and in the More menu. The guide has new sections: *Understanding code* and *Daily challenge*.
13. **`npm test` also checks the glossary** (`tools/check-glossary.js`): Chinese present, real topics, no duplicate words, balanced code marks.
14. The service worker caches the glossary for offline use. The README has new screenshots.

