AI can now write a lot of code quickly. That makes **reading code critically** one of the most valuable skills a programmer has. This is the skill you said you wanted: to check the code an AI writes for you. Everything you've learned so far comes together here.

## Why review AI code?

AI coding assistants are powerful, but they:
- **Hallucinate**: they invent functions, library options or APIs that don't exist, or that existed in an older version.
- Produce code that **looks right but is subtly wrong**: off-by-one errors, unhandled edge cases, the wrong default.
- Copy **insecure patterns** common in their training data: string-built SQL, `innerHTML`, hard-coded secrets.
- Solve **a slightly different problem** than the one you asked for.
- Write tests that **pass but don't test anything meaningful**.

The code compiling, or even running, proves very little. *You* are responsible for every line you commit.

## A review process (based on Google's engineering practices)

**1. Understand the goal first.** What should this change do? Write it in one sentence before you read the code. If you can't, ask.

**2. Read the big picture.** Which files changed? Is the design reasonable? Is it in the right place? Is it far more complex than necessary?

**3. Read every line, asking:**

| Area | Questions |
|---|---|
| **Correctness** | Does it do what the spec says, for *all* inputs? Trace one normal input and two edge cases by hand. |
| **Edge cases** | Empty input, None/null, zero, negatives, duplicates, huge inputs, Unicode, time zones? |
| **Errors** | What happens when the network, file or database fails? Are errors swallowed silently? |
| **Security** | Is any user input used in SQL, shell commands, HTML or file paths? Are the auth checks there? Any secrets? (Week 11 checklist) |
| **Performance** | Any hidden O(n²)? A query inside a loop (N+1)? Unbounded memory? |
| **Readability** | Clear names? Functions doing one thing? Comments that explain *why*? |
| **Tests** | Do the tests cover the edge cases? Would they fail if the code were wrong? |

**4. Verify claims.** Does that library function really exist, with that signature? Check the **official documentation**, not a blog post or the AI's own explanation.

**5. Run it.** Run the tests, try it manually, and try to break it.

## Spotting hallucinations

```python
import requests
data = requests.get(url, retries=3).json()   # requests.get has NO retries option → TypeError
```

```javascript
const unique = myArray.unique();      // there's no Array.prototype.unique in JavaScript
```

Red flags:
- A function you've never seen, that would be "too convenient".
- Options or parameters with plausible names.
- Version mismatches (React class components mixed with hooks, Python 2 syntax).
- Confident comments explaining behavior that the code doesn't actually have.

Tools that help: your editor's go-to-definition (F12), the linter's red underlines, `help(fn)` in Python, and MDN for JavaScript.

## A practice review

An AI wrote this "average grade" function. Find the problems before reading on.

```python
def average_grade(students):
    total = 0
    for s in students:
        total += s["grade"]
    return round(total / len(students))
```

Problems:
1. An empty list raises **ZeroDivisionError**.
2. A student with no `"grade"` key raises **KeyError**. Is that allowed by the spec?
3. `round` returns an int and loses precision. Is that what's wanted? (Python also rounds 2.5 to 2: "banker's rounding".)
4. There are no tests, and no docstring saying what's assumed.

A better version makes the decisions explicit:

```python
def average_grade(students):
    """Mean of the 'grade' values, to 1 decimal place. Returns None for an empty list."""
    grades = [s["grade"] for s in students]
    if not grades:
        return None
    return round(sum(grades) / len(grades), 1)
```

…plus tests for an empty list, one student and fractional results.

## Writing review comments

- Be specific and kind: "If `items` is empty this divides by zero (line 12). Could we return 0 or raise ValueError?" beats "this is wrong".
- Separate **must-fix** issues (bugs, security) from **nits** (style).
- Suggest a fix or ask a question, and explain *why*.

## Using AI well in this course

- Ask the AI to **explain** code, then check the explanation against the docs.
- Ask it for **test cases** and edge cases, then read them critically.
- **Type the code yourself** while learning. Pasting it skips the learning.
- Never commit code you can't explain line by line. Write that explanation in your daily log.

:::takeaways
- AI code can hallucinate APIs, miss edge cases and copy insecure patterns.
- Review the goal, then the design, then every line for correctness, edge cases, errors, security, performance, readability and tests.
- Verify unfamiliar functions in the official docs. Run the code and try to break it.
- Comments should be specific, kind and explain why. Never commit code you can't explain.
:::

## Check yourself

??? Name three things to check when AI code takes user input.
Whether it reaches SQL (parameterized?), HTML (escaped?) or the shell or file paths (safe?). Also whether it's validated on the server.

??? How do you check whether a suggested library function really exists?
Read the official documentation for your installed version, or use go-to-definition and `help()`. Don't trust the AI's explanation.

??? What does `round(2.5)` return in Python, and why might that matter in reviewed code?
2. Python rounds halves to the nearest even number (banker's rounding), which can surprise people writing grade or money calculations.
