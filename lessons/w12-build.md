Time to build. This lesson is about **how** to build a real project efficiently: working in small, safe steps, staying unblocked, and keeping a professional Git history that shows your progress.

## Work in vertical slices

Don't build "all the database", then "all the back end", then "all the front end". Build **one feature at a time, top to bottom**:

```text
Slice 1: "list my recipes"  →  table + query + route + template + test   ✓ works and is deployed
Slice 2: "add a recipe"     →  form + validation + insert + redirect + test   ✓ works and is deployed
Slice 3: …
```

After every slice you have a **working app** that's a bit better than before. If time runs out, you still have something to show.

## The daily loop

1. **Pick one small task** from your board.
2. **Write the test or the manual check first**: how will you know it's done?
3. **Implement it** in the smallest steps that work. Run the app constantly.
4. **Commit** when it works (or after any meaningful step):

```bash
git add -p                      # review each change before staging it (a great habit)
git commit -m "Add recipe search by title"
git push
```

5. **Log** what you did and learned in your daily log.

The exercise says commit **at least once per day**. Your GitHub contribution graph becomes the public record of your 90 days.

## Branches and pull requests, even when solo

```bash
git switch -c feature/search
# …work, commit…
git push -u origin feature/search
# open a pull request on GitHub, review your own diff, let CI run, then merge
```

Reviewing your own PR diff the next morning catches a surprising number of bugs. It's week 11's review skill applied to your own work.

## When you're stuck (you will be)

A **20-minute rule**: struggle productively for 20 minutes, then change approach.

1. **Read the error message** fully (week 2: bottom up).
2. **Reproduce** it with the smallest input. **Isolate** it: is the bug in the front end, the network or the back end? DevTools Network tab: what did the request and response actually contain?
3. **Print or debug** the values at the boundary where expected and actual first differ.
4. **Search** the exact error message plus your framework name. Read the official docs.
5. **Rubber duck** it: write the problem out in your log.
6. **Ask** (a person or an AI) with a minimal example: what you tried, what you expected, what happened.
7. **Take a break.** It's genuinely effective.

## Keep code organised as it grows

```text
recipe-box/
  app.py              # create the app, register routes
  db.py               # get_db(), init_db()
  auth.py             # register/login/logout, login_required
  recipes.py          # recipe routes
  templates/
  static/
  tests/
  migrations/
  SPEC.md  README.md  requirements.txt  .env.example  .gitignore
```

When a file passes about 300 lines, or mixes concerns, split it (Flask **Blueprints** group related routes). Name things clearly. Delete dead code. Git remembers it if you ever need it back.

## Definition of done (for each feature)

- [ ] Works for the normal case **and** the edge cases (empty, invalid, unauthorized).
- [ ] Validated on the server, with helpful error messages.
- [ ] Ownership and authorization checked.
- [ ] Has at least one test.
- [ ] Looks fine on a phone. Usable by keyboard.
- [ ] Committed and deployed.

## Pace yourself

An MVP built steadily over 5 days beats a "perfect" app that's 60% finished. When you have a cool idea, add it to the **Later** list in SPEC.md, and return to the current task.

:::takeaways
- Build vertical slices: one feature end to end, deployed, then the next.
- Daily loop: small task → check → implement → commit → log.
- Use branches and PRs even alone, and review your own diffs.
- Stuck? Read, reproduce, isolate, search the docs, rubber duck, ask, take a break.
:::

## Check yourself

??? Why build in vertical slices instead of layer by layer?
You always have a working, demonstrable app, and integration problems show up early instead of at the end.

??? What does `git add -p` do?
It lets you review and stage changes chunk by chunk, so you catch stray debug code and commit focused changes.

??? What should a good "help me" question include?
A minimal example, what you tried, what you expected, what actually happened, and the exact error.
