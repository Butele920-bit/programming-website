The last step is the one most people skip: **shipping**, which means putting your work in front of real people and telling its story. A finished, public project with a clear README is worth far more than a brilliant unfinished one.

## 1. Deploy the final version

Follow week 11's deployment checklist. Then test the **live** site from a different device and network (your phone on mobile data): register a fresh account and complete the main flow.

## 2. Write a great README

Your README is the front page of your project for anyone who visits it, including future employers.

```markdown
# Recipe Box 🍲
A private, searchable home for your family's recipes.

**Live:** https://recipebox.example.com · **Demo video:** (link)

![Screenshot](docs/screenshot.png)

## Features
- Accounts with secure (scrypt) password hashing
- Add, edit and delete recipes; search by title or tag
- Mobile-friendly, keyboard-accessible (Lighthouse 95+)

## Tech stack
Flask · Jinja · PostgreSQL · vanilla JS · pytest · Playwright · GitHub Actions · Render

## Run locally
    git clone …
    python -m venv .venv && source .venv/bin/activate
    pip install -r requirements.txt
    cp .env.example .env
    flask --app app run --debug

## Tests
    pytest

## What I learned
- Designing a many-to-many schema (recipes ↔ tags)
- Preventing IDOR with ownership checks in every query
- …

## Roadmap
- Photo uploads · shareable read-only links
```

## 3. Record a 3-minute demo video

A simple structure:
1. **The problem** (15 s): "My family's recipes were scattered across chats."
2. **A live demo** (2 min): the main user flow, without explaining code.
3. **Under the hood** (45 s): the stack, one interesting technical challenge and how you solved it.

Screen-record it with OBS (free) or your OS's built-in recorder. Speak slowly. One take is fine.

## 4. Share it

- Pin the repo on your GitHub profile.
- Post the link where people who'd use it will see it (family, friends, a club), and ask for feedback.
- Watch someone use it **without helping them**. Where do they hesitate? That's your next improvement.

## 5. The retrospective

In your daily log, write a retrospective of the whole 90 days:

- **What went well?** Which skills feel solid now?
- **What was hard?** Which weeks did you skip or struggle with, and what would you study differently?
- **The numbers**: hours studied, lessons, exercises, projects, longest streak (see the Today page).
- **Next 90 days**: what will you build or learn next?

Then commit your exported progress and your log (Daily log → "Copy log as Markdown") to GitHub as `JOURNAL.md`. It's a remarkable record of your growth.

## Where to go next

You've covered the core of an intro CS sequence plus full-stack web development. Some next steps:

| Direction | Learn |
|---|---|
| Deeper CS | Operating systems, networking, databases internals (CMU 15-445), compilers |
| Back end | PostgreSQL in depth, caching (Redis), queues, Docker, cloud basics |
| Front end | TypeScript, React in depth, performance, design systems |
| Data / AI | NumPy, pandas, statistics, machine learning (fast.ai, Stanford CS229) |
| Interviews | 100+ LeetCode problems by pattern, system design basics |

Keep the habit going: **build things, read code, write down what you learn, every day.**

:::takeaways
- Ship: a deployed, tested live site that you've checked from another device.
- The README explains what it is, a live link, a screenshot, how to run it, the stack and what you learned.
- A 3-minute demo: the problem, the flow, one technical story.
- Write a retrospective, commit your journal, choose your next 90 days.
:::

## Check yourself

??? What are the three parts of a good 3-minute demo?
The problem, a live demo of the main flow, and one technical challenge with how you solved it.

??? Why watch someone use your app without helping?
It reveals real usability problems that you can't see, because you already know how it works.

??? Where can you find your numbers for the retrospective on this site?
The Today page: hours, streaks, lessons read, achievements and progress by week.
