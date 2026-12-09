# 90-Day Code Journey

A personal website to learn programming from scratch in 12 weeks and record your progress every day.

## Features
- **A demanding 12-week syllabus** based on university courses: Harvard CS50 / CS50 Web / CS50 SQL,
  MIT 6.100L, MIT 6.006, Berkeley CS61A, Stanford CS107/CS161, MIT Missing Semester, and OWASP.
  Each topic includes an exercise, links to resources, and a weekly project.
- **Skip what you know:** skip one topic with "I know this", or skip a whole week. You can undo either.
- **Daily log** of hours, what you learned, what was hard, and a link to your code.
- **Dashboard** showing the day number (out of 90), % complete, whether you're on pace, your streak, total hours and a heatmap.
- **Notes** for every topic.
- **Export and import** your progress as JSON. Data is stored in your browser's localStorage.

## Run it
Open `index.html` in a browser. There's no install or build step.

To put it online, turn on GitHub Pages: in the repo, go to **Settings → Pages**, choose **Deploy from a branch**, then pick the branch and `/ (root)`.

## Code map (read in this order)
| File | What it is |
|------|-----------|
| `index.html` | Page structure, with the four tabs |
| `css/style.css` | All styling. Colors are at the top |
| `js/syllabus.js` | The curriculum as data. Edit this to change the course |
| `js/app.js` | All the logic: state, saving, rendering, buttons |

The week 9 and week 11 exercises ask you to read and review this code, so the site is part of the course.
