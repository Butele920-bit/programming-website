In week 3 you tested single Python functions. Web apps have more moving parts (the browser, the server, the database and the network), so you need several **kinds** of tests. Good test suites let you change code, or accept an AI's changes, with confidence.

## The testing pyramid

```text
          /\        End-to-end (E2E): a real browser clicks through the real app
         /  \       few, slow, the most realistic
        /----\
       / Integ-\    Integration: several parts together (route + DB)
      /  ration \   some
     /------------\
    /    Unit      \  Unit: one function or component in isolation
   /________________\ many, fast, precise
```

Write **many fast unit tests**, a good number of integration tests, and a **few** E2E tests for the critical paths (sign up, log in, the main feature).

## Unit tests in JavaScript (Vitest or Jest)

```javascript
// sum.js
export function average(nums) {
  if (nums.length === 0) throw new Error("empty");
  return nums.reduce((a, b) => a + b, 0) / nums.length;
}
```

```javascript
// sum.test.js
import { describe, it, expect } from "vitest";
import { average } from "./sum.js";

describe("average", () => {
  it("averages numbers", () => {
    expect(average([2, 4, 6])).toBe(4);
  });
  it("handles a single item", () => {
    expect(average([5])).toBe(5);
  });
  it("rejects empty input", () => {
    expect(() => average([])).toThrow("empty");
  });
  it("is close for floats", () => {
    expect(average([0.1, 0.2])).toBeCloseTo(0.15);   // week 1: floats!
  });
});
```

Run it with `npx vitest`. The ideas are the same as pytest: arrange, act, assert, plus edge cases.

## Integration tests for a Flask API

```python
# test_api.py
import pytest
from app import app, init_db

@pytest.fixture
def client(tmp_path):
    app.config.update(TESTING=True, DATABASE=str(tmp_path / "test.db"))  # a fresh DB per test
    init_db()
    return app.test_client()

def test_create_and_get_note(client):
    r = client.post("/api/notes", json={"title": "Hello"})
    assert r.status_code == 201
    note_id = r.get_json()["id"]
    r = client.get(f"/api/notes/{note_id}")
    assert r.get_json()["title"] == "Hello"

def test_title_required(client):
    r = client.post("/api/notes", json={})
    assert r.status_code == 400

def test_cannot_read_other_users_note(client):
    ...   # log in as user A, create a note, log in as B, expect 404 (IDOR regression test!)
```

A **fixture** gives each test a clean setup. Tests must never depend on each other or on your real database.

## End-to-end tests with Playwright

Playwright drives a real browser:

```javascript
// e2e/login.spec.js
import { test, expect } from "@playwright/test";

test("user can log in and see their notes", async ({ page }) => {
  await page.goto("http://localhost:5000/login");
  await page.getByLabel("Username").fill("ana");
  await page.getByLabel("Password").fill("correct horse battery staple");
  await page.getByRole("button", { name: "Log in" }).click();
  await expect(page.getByRole("heading", { name: "My notes" })).toBeVisible();
});
```

Notice the selectors: `getByLabel` and `getByRole` find elements **the way a user (or a screen reader) would**. So good accessibility (week 8) also makes your tests robust. This website itself was checked with Playwright scripts after every version.

## Mocks and test doubles

To unit-test code that calls a slow or unreliable dependency (a payment API, the clock, randomness), replace it with a fake:

```python
from unittest.mock import patch

@patch("app.send_email")                 # replace the real function during this test
def test_signup_sends_welcome(mock_send, client):
    client.post("/register", data={"username": "ana", "password": "x" * 12})
    mock_send.assert_called_once()
```

Don't over-mock: tests that mock everything only test your mocks.

## Continuous integration (CI)

Run every test automatically on every push with **GitHub Actions**:

```yaml
# .github/workflows/test.yml
name: tests
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-python@v5
        with: { python-version: "3.12" }
      - run: pip install -r requirements.txt pytest
      - run: pytest
```

Then a red ❌ on a pull request means "don't merge yet". This is your safety net when reviewing AI-generated pull requests.

## What makes a test valuable?

- It fails when the behavior breaks, and **only** then (it isn't brittle).
- It tests **behavior**, not implementation details (it doesn't care about private helper names).
- Its name explains the requirement: `test_withdraw_more_than_balance_is_rejected`.
- It's fast and deterministic.

:::takeaways
- The pyramid: many unit tests, some integration tests, a few E2E tests on critical paths.
- Use fixtures for clean, isolated state. Never use the real database.
- Playwright tests the real browser. Role and label selectors double as accessibility checks.
- CI runs the tests on every push. Mock slow external dependencies, but not everything.
:::

## Check yourself

??? Why have fewer E2E tests than unit tests?
They're slow and more fragile, and when they fail they're less precise about where the bug is.

??? What does a pytest fixture give you?
Reusable setup (like a fresh test database or a client), so each test starts from a clean, known state.

??? Why prefer `getByRole("button", { name: "Log in" })` over a CSS class selector?
It matches how users and assistive technologies see the page, and it survives styling changes.
