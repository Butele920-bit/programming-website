Welcome to the capstone. For the next week and a half you'll design, build and ship **your own website**: the goal you started this journey for. Professionals spend real time **planning** before coding, because a bug in the plan costs minutes to fix, and the same bug in code costs days.

## Step 1: choose the project

Good capstones are:
- **Personal**: you'd use it, or you know someone who would.
- **Small enough**: an MVP (minimum viable product) you can finish in about 5 days.
- **Full-stack**: a front end, a back end and a database, so every skill gets used.

Ideas:
- A habit or study tracker with accounts (a multi-user version of this site!)
- A recipe box with search and tags
- A small shop catalogue for a local business, with an admin page
- A flashcard app with spaced repetition
- A booking or queue system for a club

## Step 2: the one-page spec

Write `SPEC.md` in your repo:

```markdown
# Recipe Box: spec

## Problem
I lose recipes across screenshots and chats. I want one searchable place.

## Users
Me and my family (each has an account).

## User stories (MVP)
- As a user, I can register, log in and log out.
- As a user, I can add a recipe with a title, ingredients, steps and tags.
- As a user, I can search my recipes by title or tag.
- As a user, I can edit and delete MY recipes (not other people's).

## Later (not MVP)
- Photos, sharing links, a meal planner.

## Pages
/ (my recipes + search), /recipes/new, /recipes/<id>, /recipes/<id>/edit, /login, /register

## Data model
users(id, username UNIQUE, hash, created_at)
recipes(id, user_id → users.id, title, ingredients, steps, created_at)
tags(id, name UNIQUE)
recipe_tags(recipe_id, tag_id)          -- many-to-many

## API / routes
GET  /api/recipes?q=&tag=     list mine
POST /api/recipes             create
...

## Non-functional
HTTPS, hashed passwords, parameterized SQL, mobile-friendly, Lighthouse ≥ 90.
```

**User stories** ("As a … I can … so that …") keep you focused on what users need. A strict **MVP list** with a separate **Later** list protects you from scope creep, the main reason projects never finish.

## Step 3: wireframes

Sketch each page on paper or in a free tool like Excalidraw: boxes and labels, no colors. Ask: *what's the one main action on this page?* Make that the most prominent element. Mark what changes on a phone (week 8: mobile-first).

## Step 4: the data model

Draw your tables and their relationships:
- **One-to-many**: a user has many recipes, so `recipes.user_id` is a foreign key.
- **Many-to-many**: a recipe has many tags and a tag has many recipes, so you need a **join table** (`recipe_tags`).

Check that the model handles every user story. "Search by tag" needs the join, and "edit only MY recipes" needs `user_id`.

## Step 5: choose your stack

Pick tools you've used in this course. This isn't the time to learn something brand new:

| Option | Stack | Good for |
|---|---|---|
| A | Flask + Jinja + SQLite/PostgreSQL | simplest. Server-rendered pages, fewer moving parts |
| B | Flask API + vanilla JS front end | practising fetch and DOM skills |
| C | Flask or Express API + React | the most "industry-like", with more tooling |

## Step 6: plan the work

Break the MVP into tasks of a few hours each, in an order where something **works end to end early**:

1. Repo, README, `.gitignore`, a hello-world route, deployed (yes, deploy on day 1!)
2. Database schema + migrations
3. Register, log in, log out (week 10)
4. Create and list recipes
5. Edit and delete with ownership checks
6. Search and tags
7. Styling and responsive layout, accessibility
8. Tests, security review, Lighthouse
9. README, demo, launch

Put these in **GitHub Issues** or a project board, and close them with your commits (`Fixes #4`).

:::takeaways
- Choose a personal, small, full-stack project. Define a strict MVP plus a Later list.
- Write SPEC.md: problem, user stories, pages, data model, routes and quality goals.
- Wireframe each page, and model one-to-many and many-to-many relationships properly.
- Use a stack you know. Plan small tasks. Deploy on day 1.
:::

## Check yourself

??? What's an MVP, and why define one?
The minimum viable product: the smallest version that's genuinely useful. It keeps the scope finishable.

??? How do you model "recipes have many tags and tags have many recipes"?
With a join table, such as recipe_tags(recipe_id, tag_id), holding a foreign key to each side.

??? Why deploy on the first day?
Deployment problems surface early, while the app is tiny and easy to debug, and every later step is visible live.
