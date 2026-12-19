# 90-Day Code Journey

A personal website for learning programming **from scratch to building your own full-stack website in 12 weeks**, for recording your progress every day, and for learning to **read and check code**, including code written by AI.

**Open it:** https://butele920-bit.github.io/programming-website/

It works on a computer, a phone or an iPad, and offline. On an iPad or iPhone, open it in Safari, tap **Share**, then **Add to Home Screen**. It then opens full screen like an app.

![The Today page](docs/screenshots/today.png)

## What's inside

**Learn**
- **A demanding 12-week syllabus (61 topics)** modelled on Harvard CS50 / CS50 Web / CS50 SQL, MIT 6.100L and 6.006, Berkeley CS61A, Stanford CS107/CS161, MIT's Missing Semester and OWASP.
- **61 written lessons** with explanations, code examples, tips, key takeaways and check-yourself questions, plus **lecture videos** for every week.
- **Run code in the page**: JavaScript and Python examples have ▶ Run buttons, and the **Playground** runs your own code.
- **Skip what you know**: skip topics or whole weeks, or pass the week exam.

**Understand what code does**
- **👣 Step through**: watch Python run one line at a time, with every variable, each function call and return, and the output so far.
  It's on Python examples in lessons, in the Playground, in Python exercises, and after *predict the output* exercises.
- **💡 What this error means**: a plain explanation under every error message (Python, JavaScript and SQL), with its Chinese name.
- **📖 Glossary · 术语表**: 209 programming words in English and Chinese, each with a short explanation and its lesson.
  In lessons they're underlined: tap one to see it.

![Stepping through a Python function](docs/screenshots/step-through.png)

![A glossary word in a lesson](docs/screenshots/glossary-hint.png)

**Practise**: 131 exercises, 2–3 after every topic, **checked automatically**:
- write Python, JavaScript, SQL, HTML or CSS;
- predict what a program prints;
- type the right command.

Hints, solutions and explanations are included, plus a **▶ Run** button to see what your code prints before you check it, and **Compare with your code** in the solution. **Practice sessions** give you one exercise at a time with Previous / Next: a whole week, or whatever the filters show (say, only *Predict the output*).

![A practice exercise with its test results](docs/screenshots/practice.png)

**Test yourself**
- A **quick quiz** at the end of every lesson: 4–5 questions, marked instantly, each with an explanation.
- Timed **week exams** for every week, a **mid-term** and a **final**:
  - questions drawn at random from 277 multiple-choice questions plus the typed exercises;
  - pass mark 80%;
  - auto-submit when the time runs out.
- An untimed **practice quiz** for every week, as a warm-up.
- **Results** with a breakdown by topic and every question explained.
- A **mistakes notebook** that collects everything you got wrong, so you can practise it until it's right.
- **Weak spots**: the topics where you score lowest.
- **Retry what I missed** after any exam: just the questions you got wrong, with the answers shown straight away.
- Every exam has a **planned date** in your 90 days, so you know if you're on track.

**Check AI-written code**
- **33 "AI-written code" questions** (🤖), spread over 32 topics: a short program with a bug, a security hole, a wrong output or a slow algorithm in it. Find it.
  Every one was checked by actually running the code.
- They're mixed into lesson quizzes and exams, and the **AI code review** round on the Exams page asks 10 at a time.

![An AI code review question](docs/screenshots/ai-review.png)

**Grades, transcript and certificate**
- Every exam gets a grade (**A** 90%+, **B** 80%+, **C** 70%+, **D** 60%+, **F**).
- The **Transcript** lists every week (topics, quizzes, practice, best exam, grade), the mid-term and final, your average and **GPA**.
- Pass the final and you get a **certificate** with your name, to print or save as PDF.

| Transcript | Certificate |
|---|---|
| ![The transcript](docs/screenshots/transcript.png) | ![The certificate](docs/screenshots/certificate.png) |

| Taking an exam | Results |
|---|---|
| ![An exam question](docs/screenshots/exam.png) | ![Exam results by topic](docs/screenshots/results.png) |

**Keep going**
- **☀️ Daily challenge** on Today: 3 quick questions a day from what you've studied, with a streak.
- **Today**: your next lesson, study timer, goal ring, streaks, hours per week, projected finish date, a 90-day heatmap and achievements.
- **Daily log** (Markdown, search, edit, export as a journal), topic **notes** and **bookmarks**.
- **Spaced-repetition review** of every lesson's questions.

**Get around fast**
- **Jump to…** (Ctrl K), which also lists the lessons you opened recently, and keyboard shortcuts (press **?**).
- A tab bar on phones.
- **Continue where you stopped** in a lesson; Back returns you to where you were.
- Every lesson starts with **the week's topics** as a row of links, and ends with **your steps for this topic**: read, quiz, practice, exercise, done.

<p>
  <img src="docs/screenshots/phone-quiz.png" alt="The quick quiz on a phone" width="260">
  <img src="docs/screenshots/phone-exams.png" alt="The Exams page on a phone" width="260">
</p>

## Your data
Progress is stored **in your browser** (localStorage, key `codeJourney.v1`); nothing is sent anywhere. Use **Setup → Export progress** to back it up, and **Import** to restore it on another device. Import merges with what's already there, so nothing is lost.

## Project layout
Plain HTML, CSS and JavaScript with no frameworks and no build step, so you can read every line.

| Path | What it is |
|---|---|
| `index.html` | Page structure (all pages) |
| `css/style.css` | All styling. The palette is in variables at the top |
| `js/syllabus.js` | The course: weeks, topics, exercises, resources, videos |
| `lessons/*.md` | The 61 written lessons (read them right here on GitHub) |
| `js/lessons.js` | **Generated** from `lessons/` by `tools/build-lessons.js` |
| `js/practice.js` | The 131 practice exercises, their tests and solutions |
| `js/checker.js` | Builds the test programs that check your answers (shared with the tools) |
| `js/quiz.js` | 277 multiple-choice questions for the quizzes and exams (33 of them "find the bug in AI-written code") |
| `js/glossary.js` | 209 programming words in English and Chinese, with explanations |
| `js/markdown.js` | A small hand-written Markdown → HTML converter |
| `js/app.js` | State, saving, pages, review, practice, exams, code runners, step through, error help |
| `sw.js`, `manifest.webmanifest`, `icons/` | Offline support and "install as an app" |
| `tools/check-practice.js` | Runs every exercise's model solution against its tests |
| `tools/check-quiz.js` | Checks every quiz question and that each week exam has enough questions |
| `tools/check-glossary.js` | Checks every glossary word (Chinese, topic, no duplicates) |
| `CHANGELOG.md` | What changed in each of the 12 versions |

## Editing
After editing a lesson, rebuild the bundle:

```bash
node tools/build-lessons.js
```

After changing exercises or questions, check them all (needs Node, Python 3, and gcc for the C questions):

```bash
npm test
```

Lesson conventions:
- A ```` ```js ```` block gets a Run button.
- A ```` ```py ```` block also gets one; it has been checked to run cleanly.
- A ```` ```python ```` block gets "Try in Playground".
- `:::tip`, `:::warn` and `:::takeaways` make boxes.
- `??? Question` followed by answer lines makes a click-to-reveal question.

## Put it online with GitHub Pages
In the repository, go to **Settings → Pages**:
1. Under **Build and deployment**, set Source to **Deploy from a branch**.
2. Choose `claude/confident-bohr-ho8vae` (or `main` after merging) and `/ (root)`, then press **Save**.

After about a minute the site is live at https://butele920-bit.github.io/programming-website/. The empty `.nojekyll` file tells GitHub to serve the files as they are.
