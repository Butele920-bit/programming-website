Your MVP works. Now make it **trustworthy**: tested, secure, fast and accessible. This "polish" phase separates a project you're proud to show from a demo that breaks when someone else touches it.

## 1. Test pass

- Unit tests for your core logic (validation, calculations, parsing).
- Integration tests for every route: success, validation error (400), unauthorized (401 or redirect), **someone else's resource (404 or 403)**.
- One or two Playwright E2E tests: register → log in → main action.
- Check coverage with `pytest --cov`. Aim to cover every branch of the important code, not to hit 100% everywhere.

## 2. Security pass

Go through the week 11 checklist **line by line**, and grep for danger signs:

```bash
grep -rn "f\"SELECT\|f'SELECT\|execute(f" .          # string-built SQL
grep -rn "|safe\|innerHTML\|dangerouslySetInnerHTML" .
grep -rn "debug=True\|SECRET_KEY = \"" .
git log -p | grep -i "api_key\|secret\|password ="   # secrets in history?
```

Then try to break it yourself: change IDs in URLs, submit empty and huge forms, put `<script>` in every text field, and log out and press Back.

## 3. Performance pass: Lighthouse

DevTools → **Lighthouse** → run it in mobile mode. The common fixes:

| Issue | Fix |
|---|---|
| Large images | Resize them to the displayed size, use WebP, and add `loading="lazy"` below the fold |
| Render-blocking JS | `defer` scripts. Load only what the page needs |
| No caching | Cache static files (hosts usually do). Version file names |
| Slow server responses | Add database indexes (week 10), fix N+1 queries, paginate |
| Layout shift | Set `width` and `height` on images, and reserve space for content that loads later |

Measure, fix the biggest problem, measure again. Don't guess.

## 4. Accessibility pass

- Lighthouse Accessibility 100 (week 8).
- Tab through every page: focus is visible, the order is logical, and everything is operable.
- Screen reader spot-check of the main flow.
- Form errors are announced and explain how to fix the problem.

## 5. Quality pass

- Remove dead code, debugging prints and commented-out blocks.
- Use consistent naming and formatting (run the formatter and linter: Black or Ruff, Prettier, ESLint).
- Make error pages friendly: custom 404 and 500 pages with a link home.
- Add empty states ("No recipes yet. Add your first one!") and loading states.

## 6. Data safety

- Back up the production database (most hosts offer it, so turn it on).
- Migrations are committed and tested on a copy of real-looking data.
- Deletions ask for confirmation (or offer undo, like this site's log).

## Example: a Lighthouse-driven fix

Before:

```html
<img src="hero.png">                              <!-- a 3 MB, 4000×3000 PNG shown at 800px -->
<script src="app.js"></script>                    <!-- in the <head>, blocks rendering -->
```

After:

```html
<img src="hero-800.webp" width="800" height="600" alt="Bowl of jollof rice" loading="lazy">
<script src="app.js" defer></script>
```

That's often +30 points on the mobile Performance score from two lines.

## The goal

- Lighthouse **≥ 90** in all four categories (Performance, Accessibility, Best Practices, SEO).
- **Zero known** OWASP issues from your checklist.
- All tests green in CI.

:::takeaways
- Test every route for success, invalid input, unauthorized access and other users' resources.
- Security: grep for danger patterns, then try to break your own app.
- Performance: measure with Lighthouse, fix images and blocking scripts, index the database.
- Accessibility and quality: keyboard, screen reader, linters, friendly errors and empty states.
:::

## Check yourself

??? Which four Lighthouse categories should reach 90+?
Performance, Accessibility, Best Practices and SEO.

??? What does `loading="lazy"` on an image do?
It delays loading the image until it's near the viewport, which speeds up the first page load.

??? Name one integration test every route with an id in its URL should have.
Another user requesting that resource gets 404 or 403 (an IDOR regression test).
