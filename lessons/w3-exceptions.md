Real programs meet real problems: missing files, bad user input, network failures. **Exceptions** are Python's way of signalling "something went wrong here", and handling them well is what separates toy scripts from robust software.

## What an exception is

When Python can't continue, it **raises** an exception object. If nobody **catches** it, the program stops and prints a traceback.

```python
int("abc")        # ValueError
[1, 2][5]         # IndexError
{"a": 1}["b"]     # KeyError
open("nope.txt")  # FileNotFoundError
10 / 0            # ZeroDivisionError
```

## try / except / else / finally

```python
try:
    f = open("scores.csv")
    data = f.read()
except FileNotFoundError:
    print("scores.csv is missing, starting with no scores")
    data = ""
except PermissionError as e:
    print(f"Can't read the file: {e}")
    raise                       # re-raise: we can't fix this here
else:
    print("Loaded OK")          # runs only if NO exception happened
finally:
    print("Done trying")        # ALWAYS runs (good for cleanup)
```

Rules of thumb:
- Catch **specific** exceptions. A bare `except:` also catches typos (`NameError`) and Ctrl+C, so it hides bugs.
- Keep the `try` block **small**: only the lines that can actually fail.
- Only catch what you can **handle**. If you can't do anything sensible, let it propagate.

## with: automatic cleanup

```python
with open("scores.csv") as f:      # the file is closed automatically, even on errors
    for line in f:
        print(line.strip())
```

Always use `with` for files (and later for database connections and locks).

## Raising your own exceptions

```python
def withdraw(balance, amount):
    if amount <= 0:
        raise ValueError(f"amount must be positive, got {amount}")
    if amount > balance:
        raise ValueError("insufficient funds")
    return balance - amount
```

Raising at the point where something is wrong, with a clear message, is much better than returning a strange value like `-1` that the caller might forget to check.

### Custom exception classes

```python
class InsufficientFunds(Exception):
    pass

try:
    raise InsufficientFunds("need 50 more")
except InsufficientFunds as e:
    print("Sorry:", e)
```

(You'll understand `class` properly in week 4.)

## Exceptions as control flow: "easier to ask forgiveness"

Python style often prefers **trying and handling failure** (EAFP) over **checking everything first** (LBYL, "look before you leap"):

```python
# LBYL
if key in d:
    value = d[key]
else:
    value = default

# EAFP
try:
    value = d[key]
except KeyError:
    value = default
```

Both are fine. EAFP avoids race conditions. For example, a file can disappear between your check and the moment you open it.

## Assertions vs exceptions

- `assert` is for **programmer mistakes**: things that should never happen if the code is correct. (Assertions can be disabled with `python -O`, so never use them to validate user input.)
- Exceptions are for **expected problems** in the outside world, like bad input or missing files.

## Example: a robust CSV reader

```python
def read_scores(path):
    """Return {name: score}. Skips bad rows, reporting them. Raises nothing for bad rows."""
    scores, bad = {}, 0
    try:
        with open(path, encoding="utf-8") as f:
            for lineno, line in enumerate(f, start=1):
                parts = line.strip().split(",")
                if len(parts) != 2:
                    bad += 1
                    continue
                name, raw = parts
                try:
                    scores[name] = int(raw)
                except ValueError:
                    print(f"line {lineno}: score {raw!r} is not a number")
                    bad += 1
    except FileNotFoundError:
        print(f"{path} not found")
    return scores
```

Each kind of failure is handled where it's understood, and the function documents what it does with bad data.

:::takeaways
- Catch specific exceptions, in small try blocks, only when you can handle them.
- `else` runs on success. `finally` always runs. `with` closes resources for you.
- Raise exceptions with clear messages instead of returning magic error values.
- `assert` is for your own bugs. Exceptions are for the outside world.
:::

## Check yourself

??? Why is a bare `except:` dangerous?
It catches everything, including bugs like NameError and the user pressing Ctrl+C, which hides real problems.

??? When does the `else` block of a try statement run?
Only when the try block finished without raising an exception.

??? Should you validate user input with `assert`?
No. Assertions can be turned off, and they're meant for programmer errors. Raise or handle exceptions instead.
