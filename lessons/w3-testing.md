"It works on my example" is not proof. **Testing** gives you evidence that code is correct, and, just as importantly, lets you change code later without fear. When you use AI to generate code, tests are your main way to check it.

## Install pytest

```bash
python3 -m pip install pytest
```

## Your first tests

```python
# strings_utils.py
def is_palindrome(s):
    cleaned = "".join(ch.lower() for ch in s if ch.isalnum())
    return cleaned == cleaned[::-1]
```

```python
# test_strings_utils.py   (file and function names must start with test_)
from strings_utils import is_palindrome

def test_simple_palindrome():
    assert is_palindrome("racecar")

def test_not_palindrome():
    assert not is_palindrome("python")

def test_ignores_case_and_punctuation():
    assert is_palindrome("A man, a plan, a canal: Panama")

def test_empty_string():
    assert is_palindrome("")
```

Run `pytest` in the folder. It finds every `test_*.py` file and every `test_*` function, runs them, and reports a dot for each pass and an **F** with a detailed diff for each failure.

## What to test: partitions and edge cases

You can't test every input, so divide the inputs into **partitions** that should behave alike, and test one or more from each:

| For `abs_diff(a, b)` | Example |
|---|---|
| both positive | (5, 3) |
| both negative | (-5, -3) |
| mixed signs | (-2, 3) |
| equal | (4, 4) |
| zero | (0, 7) |

Then **boundaries and edge cases**, where most bugs live:
- empty input (`""`, `[]`, `{}`)
- one element
- very large values
- duplicates
- negative numbers and zero
- the first and last positions (off-by-one errors!)

## Black-box vs glass-box testing

- **Black-box**: design tests from the **specification** alone, without looking at the code. Good because you don't inherit the coder's assumptions. Use this for AI-generated code.
- **Glass-box**: look at the code and make sure every branch (`if`/`else`) and every loop case (0 iterations, 1, many) runs at least once. `pytest --cov` (from the pytest-cov plugin) measures this **coverage**.

## Testing exceptions

```python
import pytest
from bank import withdraw

def test_withdraw_too_much_raises():
    with pytest.raises(ValueError):
        withdraw(100, 500)
```

## Parametrize: many cases, one test

```python
@pytest.mark.parametrize("text, expected", [
    ("racecar", True),
    ("Racecar", True),
    ("ab", False),
    ("", True),
    ("a", True),
])
def test_is_palindrome(text, expected):
    assert is_palindrome(text) == expected
```

## Test-driven development (TDD)

1. **Red**: write a failing test for the next small behavior.
2. **Green**: write the simplest code that passes it.
3. **Refactor**: clean up while the tests keep you safe.

TDD forces you to think about *what* the code should do before *how*. Try it for at least one exercise this week.

## Regression tests

Every time you fix a bug, **first** write a test that reproduces it (and watch it fail), then fix the code. The bug can never silently return.

## Good tests are…

- **Fast**: you'll run them hundreds of times.
- **Independent**: no test depends on another running first.
- **Readable**: the name says what behavior is expected (`test_empty_cart_total_is_zero`).
- **Deterministic**: same result every run (no real clock, randomness or network without control).

:::takeaways
- `pytest` runs every `test_*` function. Use plain `assert`.
- Test partitions, then edge cases: empty, one, many, boundaries, negatives.
- Black-box tests come from the spec. Glass-box tests cover every branch.
- Write a failing test before fixing a bug (a regression test).
:::

## Check yourself

??? What's the difference between black-box and glass-box testing?
Black-box tests come from the specification only. Glass-box tests are designed by reading the code to cover its paths.

??? Give three edge cases for a function that returns the maximum of a list.
An empty list, a single element, all-negative numbers. Duplicates of the max also count.

??? In TDD, what does "red" mean?
Write a test for new behavior first and see it fail, before writing the code.
