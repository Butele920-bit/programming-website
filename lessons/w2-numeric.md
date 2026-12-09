How do you compute √2 when your computer only knows `+ - * /`? This lesson (based on MIT 6.100L) introduces three general **problem-solving strategies**. They're your first real *algorithms*, and you'll recognise them throughout your career.

## 1. Exhaustive enumeration (guess and check)

Try every candidate until one works.

```python
def cube_root_exact(x):
    """Return the integer cube root of a non-negative int x, or None."""
    for guess in range(x + 1):
        if guess ** 3 == x:
            return guess
        if guess ** 3 > x:
            return None
    return None
```

It is simple and correct, but it only works when the answer is in a small, finite set of candidates. It is also slow: for x = 1,000,000 it tries up to 100 guesses, and the number of guesses grows with x.

## 2. Approximation with steps

√2 isn't a whole number, so step forward in tiny increments until you're *close enough*:

```python
def sqrt_approx(x, epsilon=0.01):
    step = epsilon ** 2
    guess, steps = 0.0, 0
    while abs(guess ** 2 - x) >= epsilon and guess <= x:
        guess += step
        steps += 1
    return guess, steps

print(sqrt_approx(25))   # about (4.999…, ~50,000 steps)
```

**"Close enough"** (within ε, epsilon) is the key idea of numerical computing, because floats are approximate anyway. The step size is a trade-off: smaller steps are more accurate but take many more iterations, and if the step is too large you can jump right over the answer.

## 3. Bisection search: halve the problem each time

If the answer lies between `low` and `high`, guess the **middle**. If the guess is too big, the answer is in the lower half. If it's too small, it's in the upper half. Each step **throws away half** of the remaining range.

```python
def sqrt_bisect(x, epsilon=1e-6):
    low, high = 0.0, max(1.0, x)      # max handles x < 1 (sqrt(0.25) = 0.5 > 0.25)
    guess = (low + high) / 2
    steps = 0
    while abs(guess ** 2 - x) >= epsilon:
        if guess ** 2 < x:
            low = guess
        else:
            high = guess
        guess = (low + high) / 2
        steps += 1
    return guess, steps

print(sqrt_bisect(25))   # (5.000000…, about 30 steps)
```

That's about 30 steps instead of 50,000. Bisection needs about log₂(range / precision) steps, which grows very slowly. Doubling the range adds just **one** extra step. This is your first taste of **logarithmic** algorithms (week 6's binary search uses the same idea).

:::warn
Bisection only works when the problem has an **ordering**: you must be able to tell "too big" from "too small". The guessing game from the loops lesson is the same algorithm.
:::

## 4. Newton–Raphson: use calculus to jump

For finding a root of a polynomial *p*, Newton showed that if `guess` is close, then `guess - p(guess)/p'(guess)` is even closer. For √x, p(g) = g² − x and p'(g) = 2g:

```python
def sqrt_newton(x, epsilon=1e-6):
    guess = x / 2 if x > 1 else 1.0
    steps = 0
    while abs(guess * guess - x) >= epsilon:
        guess = guess - (guess * guess - x) / (2 * guess)
        steps += 1
    return guess, steps

print(sqrt_newton(25))   # (5.0000…, about 5 steps)
```

Newton's method roughly *doubles the number of correct digits* each step, so it usually beats bisection. It needs the derivative, though, and with a bad starting guess it can fail.

## Comparing the three

| Method | Steps for √25 (ε≈1e-6) | Requirements |
|---|---|---|
| Small-step approximation | ~millions (ε small) | None, but slow |
| Bisection | ~30 | An ordering (too big / too small) |
| Newton–Raphson | ~5 | A derivative and a good starting guess |

The lesson goes beyond square roots: **the algorithm you choose matters far more than how fast your computer is.**

:::takeaways
- Exhaustive enumeration is correct but slow. It only works for finite candidate sets.
- With floats, aim for "within epsilon", not exact equality.
- Bisection halves the search space each step: about log₂(n) steps.
- Newton's method converges extremely fast when it applies.
:::

## Check yourself

??? Roughly how many bisection steps does it take to find a number between 1 and 1,000,000?
About 20, since 2²⁰ ≈ 1,000,000.

??? Why use `high = max(1.0, x)` for square roots?
For 0 < x < 1, the square root is larger than x, so a range of [0, x] would not contain the answer.

??? Why can't you use `while guess ** 2 != x`?
Floating-point results are rarely exact, so the loop might never stop. Compare against epsilon instead.
