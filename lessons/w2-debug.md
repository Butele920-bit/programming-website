Every programmer writes bugs. Good programmers aren't the ones who never write bugs: they're the ones who **find them quickly and systematically**. Debugging is a scientific method: observe, form a hypothesis, test it, repeat.

## Read the traceback, from the bottom up

```text
Traceback (most recent call last):
  File "game.py", line 14, in <module>
    play()
  File "game.py", line 9, in play
    total = total + guess
TypeError: unsupported operand type(s) for +: 'int' and 'str'
```

1. **The last line** says what went wrong: a `TypeError`, adding an int and a str.
2. **The line above it** says where: line 9, inside `play`.
3. The lines further up show **how you got there**, which is the call stack.

So `guess` is a string. Hypothesis: someone forgot to call `int()` on the result of `input()`.

## Common errors and what they usually mean

| Error | Usual cause |
|---|---|
| `SyntaxError` | Typo: a missing `:`, an unclosed bracket or quote |
| `IndentationError` | Tabs and spaces mixed, or an `if` or `def` with no indented body |
| `NameError` | A misspelled variable, or a variable used before it was assigned or outside its scope |
| `TypeError` | Wrong type: `"3" + 1`, or calling a function with the wrong number of arguments |
| `ValueError` | Right type, bad value: `int("abc")` |
| `IndexError` | List or string index out of range, often an off-by-one |
| `KeyError` | A dictionary key that doesn't exist |
| `ZeroDivisionError` | Division by zero, often from an empty input |
| `AttributeError` | Calling a method the object doesn't have (`None.split()`) |

The worst bugs raise **no error at all**: the program runs and gives the *wrong answer*. Only tests and careful checking catch those.

## Technique 1: print debugging, done right

```python
print(f"DEBUG play(): guess={guess!r} total={total!r}")
```

`!r` shows the *representation*, so you can see that `'5'` (a str) isn't `5` (an int). Print **inputs and outputs** of the suspicious function, and remove the prints once you're done.

## Technique 2: the debugger

From the editor lesson: set a breakpoint, press F5, then **step** through the code while watching the variables. Use it when you don't know *where* things go wrong. You can watch every value change instead of guessing where to put prints. You can also add `breakpoint()` in your code to pause there when run from the terminal.

## Technique 3: binary search for bugs

If a 200-line program gives a wrong answer, check the values at line 100. If they're right, the bug is below line 100. If they're wrong, it's above. Halve again. That's bisection from the previous lesson, applied to finding bugs. The same idea works on history with `git bisect`: find the first commit that broke things.

## Technique 4: make it small

Cut the failing case down to the **smallest input that still fails**. Does it fail on a list of 2 items? 1 item? 0 items? Small cases expose edge-case bugs such as empty input, a single element, negative numbers or duplicates.

## Technique 5: rubber-duck debugging

Explain your code line by line, out loud, to a rubber duck (or a friend, or your daily log). You will often hear yourself say "…and then this adds the guess, which is a string, oh."

## assert: catch bugs early

```python
def average(nums):
    assert len(nums) > 0, "average() needs at least one number"
    return sum(nums) / len(nums)
```

An `assert` stops the program immediately, with a clear message, when an assumption is broken. A clear message at the real cause is much better than a confusing failure 50 lines later.

## A debugging checklist

1. Can I reproduce the bug reliably?
2. What exactly did I expect, and what actually happened?
3. What's the smallest input that shows it?
4. What do I believe is true at line N? Check it.
5. Change **one thing** at a time, and re-run.
6. Once it's fixed: write a test so this bug can never come back silently.

:::takeaways
- Read tracebacks from the bottom: the error type, then the line, then how you got there.
- Use prints with `!r`, the debugger, and bisection, not random changes.
- Shrink failing inputs. Edge cases hide bugs.
- Wrong answers with no error are the most dangerous. Test your code.
:::

## Check yourself

??? `my_list[len(my_list)]` raises what error, and why?
`IndexError`. Valid indexes go from 0 to len − 1.

??? What does `{guess!r}` add compared to `{guess}` in an f-string?
It shows the repr, so strings appear with quotes and you can tell `'5'` from `5`.

??? A program worked yesterday and is broken today after 30 commits. How do you find the bad commit quickly?
`git bisect`: a binary search through the commits, about 5 checks for 30 commits.
