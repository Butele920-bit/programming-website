**Recursion** is when a function calls itself to solve a smaller version of the same problem. It's one of the most powerful ideas in computer science: trees, graphs, sorting, parsing and dynamic programming (weeks 6–7) are all naturally recursive.

## The two parts every recursive function needs

1. **Base case**: a version of the problem so small that you answer it directly.
2. **Recursive case**: break the problem into a smaller instance, call yourself on it, and combine the result.

```python
def factorial(n):
    """n! = n × (n-1) × ... × 1"""
    if n <= 1:                       # base case
        return 1
    return n * factorial(n - 1)      # recursive case: smaller problem
```

## Trust the recursion ("the leap of faith")

Don't trace every call in your head. Instead, **assume** `factorial(n - 1)` works correctly, then ask: *"If I had (n−1)!, how would I get n!?"* Multiply by n. If the base case is right and each call makes progress toward it, the whole thing is correct. This is mathematical **induction** in code form.

## What actually happens: the call stack

```text
factorial(4)
 └ 4 * factorial(3)
        └ 3 * factorial(2)
               └ 2 * factorial(1)
                      └ returns 1
               returns 2 * 1 = 2
        returns 3 * 2 = 6
 returns 4 * 6 = 24
```

Each call gets its own **frame** on the call stack, holding its own `n`. Frames pile up until the base case, then unwind. Forget the base case and you get `RecursionError: maximum recursion depth exceeded`. Python stops at about 1000 frames.

## Recursion on sequences

```python
def total(xs):
    if not xs:                    # empty list
        return 0
    return xs[0] + total(xs[1:])  # first + sum of the rest

def reverse(s):
    if len(s) <= 1:
        return s
    return reverse(s[1:]) + s[0]
```

## Tree recursion: multiple recursive calls

```python
def fib(n):
    if n < 2:
        return n
    return fib(n - 1) + fib(n - 2)
```

This is beautiful but **terribly slow**. `fib(5)` calls `fib(3)` twice, `fib(2)` three times, and so on. The number of calls grows roughly like 1.6ⁿ: `fib(40)` makes over 300 million calls.

## Memoization: remember answers

```python
def fib(n, memo={}):          # (shared dict used intentionally as a cache)
    if n < 2:
        return n
    if n not in memo:
        memo[n] = fib(n - 1, memo) + fib(n - 2, memo)
    return memo[n]

from functools import lru_cache
@lru_cache(maxsize=None)      # the built-in way
def fib2(n):
    return n if n < 2 else fib2(n - 1) + fib2(n - 2)
```

Now each `fib(k)` is computed once, so `fib(100)` is instant. This "recursion + cache" idea **is** dynamic programming, which you'll master in week 7.

## Generating all possibilities: permutations

```python
def permutations(s):
    if len(s) <= 1:
        return [s]
    result = []
    for i, ch in enumerate(s):
        rest = s[:i] + s[i+1:]            # everything except ch
        for p in permutations(rest):      # trust it!
            result.append(ch + p)
    return result

permutations("abc")   # ['abc', 'acb', 'bac', 'bca', 'cab', 'cba']
```

The recursive idea: *a permutation is any first character followed by a permutation of the rest.* A string of length n has n! permutations, so this explodes quickly. That's unavoidable when you must list them all.

## Towers of Hanoi

Move n disks from peg A to peg C, using B, never placing a larger disk on a smaller one. The recursive insight is to move the top n−1 disks out of the way, move the biggest disk, then move the n−1 disks back on top:

```python
def hanoi(n, src="A", dst="C", via="B"):
    if n == 0:
        return
    hanoi(n - 1, src, via, dst)
    print(f"move disk {n} from {src} to {dst}")
    hanoi(n - 1, via, dst, src)
```

It takes 2ⁿ − 1 moves. A loop-based solution is far harder to write. Recursion makes it three lines.

## Recursion vs loops

Anything recursive can be written with loops (and a stack), and vice versa. Use recursion when the problem has a **self-similar structure** (trees, nested data, divide-and-conquer). Use loops for simple repetition. In Python, very deep recursion (over ~1000 levels) needs a loop instead.

:::takeaways
- Base case + recursive case that moves toward the base case.
- Trust the recursive call: assume it works for smaller inputs.
- Each call has its own frame on the call stack.
- Tree recursion can be exponential. Memoization fixes repeated work.
:::

## Check yourself

??? What happens if `factorial` has no base case?
It recurses forever until Python raises `RecursionError` (stack overflow).

??? How many moves does Hanoi take for 10 disks?
2¹⁰ − 1 = 1023.

??? Why is plain recursive `fib` slow?
It recomputes the same subproblems over and over, so the number of calls grows exponentially.
