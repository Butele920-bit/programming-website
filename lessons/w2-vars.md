Time to write real code. Install **Python 3** from python.org (on Windows, tick "Add Python to PATH"). Check it works by typing `python3 --version` (or `python --version`) in your terminal.

## Two ways to run Python

1. **The REPL** (Read–Eval–Print Loop): type `python3` and you get a `>>>` prompt that runs each line immediately. Great for experiments.
2. **A script**: save code in `hello.py` and run `python3 hello.py`. This is how you write real programs.

```python
# hello.py
print("Hello, world!")
```

## Values and types

Every value has a **type**, which decides what you can do with it:

| Type | Examples | Meaning |
|---|---|---|
| `int` | `42`, `-7`, `1_000_000` | Whole numbers, with unlimited size |
| `float` | `3.14`, `-0.5`, `1e9` | Decimal numbers (approximate, see week 1) |
| `str` | `"hi"`, `'Ana'`, `""` | Text |
| `bool` | `True`, `False` | Yes or no |
| `NoneType` | `None` | "No value" |

```python
>>> type(42)
<class 'int'>
>>> type("42")
<class 'str'>
```

`42` and `"42"` are completely different things: one is a number, the other is two characters.

## Operators

```python
7 + 2    # 9
7 - 2    # 5
7 * 2    # 14
7 / 2    # 3.5    true division ALWAYS gives a float
7 // 2   # 3      floor division: round down
7 % 2    # 1      remainder ("modulo")
7 ** 2   # 49     power
-7 // 2  # -4     floor rounds DOWN, not toward zero!
```

`%` is more useful than it looks: `n % 2 == 0` tests whether n is even, and `minutes % 60` gives the minutes left over after removing whole hours.

The order of operations is the same as in math: `**`, then `* / // %`, then `+ -`. Use parentheses whenever it isn't obvious.

## Variables are names, not boxes

```python
age = 20
age = age + 1     # read the right side first: 20 + 1, then rebind "age" to 21
name = "Ana"
```

`=` means **"make this name refer to this value"**. It isn't a math equation. A variable is a *label* attached to an object in memory. Python is **dynamically typed**, so a name can later point to a value of another type. It's legal, but usually confusing.

Naming rules: letters, digits and `_`, not starting with a digit, case-sensitive. Python style is `snake_case`: `total_hours`, not `TotalHours` or `th`.

## Converting between types

```python
int("42")       # 42
float("3.5")    # 3.5
str(42)         # "42"
int(3.99)       # 3   (truncates, does not round)
round(3.99)     # 4
int("hello")    # ValueError: invalid literal for int()
```

## Input and output

`input()` **always returns a string**. This is the number one beginner bug:

```python
age = input("How old are you? ")   # user types 20 → age is "20"
print(age + 1)                     # TypeError: can only concatenate str (not "int") to str
age = int(age)                     # convert first
print(age + 1)                     # 21
```

**f-strings** are the modern way to build text:

```python
hours = 2.456
print(f"You studied {hours:.1f} hours")   # You studied 2.5 hours
print(f"{'Name':<10}|{'Score':>6}")        # alignment: left 10 characters, right 6
```

## Booleans and truthiness

Comparisons produce booleans: `3 < 5` is `True` and `"a" == "A"` is `False`. In conditions, these values count as **false**: `0`, `0.0`, `""`, `[]`, `{}` and `None`. Everything else counts as **true**.

## Validating input: a complete example

```python
text = input("Temperature in °C: ")
try:
    c = float(text)
except ValueError:
    print(f"'{text}' is not a number")
else:
    f = c * 9 / 5 + 32
    print(f"{c:.1f}°C = {f:.1f}°F")
```

You'll study `try` properly in week 3. For now, recognise the pattern: *attempt the conversion, catch the failure, and report it kindly.*

:::takeaways
- Every value has a type. `"42"` is not `42`.
- `/` gives a float. `//` rounds down. `%` gives the remainder.
- `=` binds a name to a value. Read assignments right to left.
- `input()` returns a `str`. Convert it, and handle bad input.
:::

## Check yourself

??? What is `17 // 5` and `17 % 5`?
`3` and `2`, because 17 = 5×3 + 2.

??? What does `print("5" * 3)` output?
`555`. Multiplying a string by an int repeats it.

??? Why does `int("3.5")` fail?
`int()` only parses whole-number text. Use `int(float("3.5"))` or `round(float(...))`.
