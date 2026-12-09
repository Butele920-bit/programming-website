Two programs can both be correct while one takes a second and the other takes a year. **Algorithm analysis** lets you predict which, *before* running anything, by counting how the number of steps grows as the input size *n* grows. This lesson follows MIT 6.006's approach.

## Why not just time it?

Timing depends on your computer, your language, other running programs, and the particular input. We want a statement that's true everywhere: **"if the input doubles, how much more work happens?"**

## Counting steps

```python
def total(xs):
    s = 0              # 1 step
    for x in xs:       # n iterations
        s += x         #   1 step each
    return s           # 1 step
```

That's about n + 2 steps. For large n the constant parts don't matter, and neither do constant *factors* (3n and n grow the same way). So we say total is **O(n)**: linear.

## Big-O, Big-Θ, Big-Ω

- **O(f(n))**, an *upper bound*: grows **no faster** than f(n), up to a constant factor, for large n.
- **Ω(f(n))**, a *lower bound*: grows **at least** as fast as f(n).
- **Θ(f(n))**, a *tight bound*: both at once.

In everyday talk, people say "O" when they mean Θ. When asked for complexity, give the tightest bound you can.

The rules for simplifying:
1. Drop constant factors: 5n² → n².
2. Keep only the fastest-growing term: n² + 100n + 7 → n².
3. Logarithm bases don't matter: log₂ n and log₁₀ n differ only by a constant factor.

## The common classes, slowest-growing first

| Big-O | Name | Example | n = 1,000,000 |
|---|---|---|---|
| O(1) | constant | dict lookup, list index | 1 |
| O(log n) | logarithmic | binary search | ~20 |
| O(n) | linear | loop over a list | 10⁶ |
| O(n log n) | linearithmic | merge sort, `sorted()` | ~2×10⁷ |
| O(n²) | quadratic | nested loop over the same list | 10¹² (hours) |
| O(2ⁿ) | exponential | all subsets, naive `fib` | impossible |
| O(n!) | factorial | all permutations | impossible |

A modern computer does roughly 10⁸–10⁹ simple steps per second. Use that to sanity-check: an O(n²) algorithm on a million items will not finish in time.

## Reading complexity from code

```python
for i in range(n):          # O(n)
    for j in range(n):      #   × O(n)  → O(n²)
        ...

for i in range(n): ...      # O(n)
for j in range(n): ...      # + O(n)    → O(n). Sequential steps ADD

i = n
while i > 1:                # halves each time → O(log n)
    i //= 2

for i in range(n):
    for j in range(i):      # 0 + 1 + … + (n−1) = n(n−1)/2 → still O(n²)
        ...
```

## Hidden costs in Python

Some one-liners are loops in disguise:

| Operation | Cost |
|---|---|
| `x in list` | O(n) |
| `x in set` / `x in dict` | O(1) average |
| `list.append(x)` | O(1) amortized |
| `list.insert(0, x)` / `list.pop(0)` | O(n), because every item shifts |
| `s[a:b]` slicing | O(b − a), because it copies |
| `s1 + s2` string concat | O(len(s1) + len(s2)) |
| `sorted(xs)` | O(n log n) |

So this innocent-looking code is O(n²):

```python
result = []
for x in xs:
    if x not in result:      # O(n) check inside an O(n) loop
        result.append(x)
```

With a `seen = set()` it becomes O(n).

## Best, worst and average case

Linear search for x in a list: the **best** case is O(1) (it's first), the **worst** is O(n) (it's last or missing), and the **average** is about n/2, which is still O(n). Unless told otherwise, analyse the **worst case**: it's a guarantee.

## Amortized analysis

Some operations are usually cheap but occasionally expensive. Appending to a dynamic array (week 5) costs O(n) when it resizes, but resizes double the capacity, so over n appends the total copying is about 1 + 2 + 4 + … + n < 2n. Averaged over all appends, that's **O(1) amortized**. Amortized is a guarantee about a *sequence* of operations, not about a single one.

## Space complexity

Memory counts too. `sorted(xs)` uses O(n) extra space, and `xs.sort()` sorts in place. Recursive functions use O(depth) stack space.

:::takeaways
- Big-O describes how work grows with n, ignoring constants and smaller terms.
- Nested loops multiply. Sequential steps add. Halving gives log n.
- Know the hidden costs: `in` on a list is O(n), on a set it's O(1).
- Analyse the worst case. Amortized means averaged over a sequence of operations.
:::

## Check yourself

??? What is the complexity of `for i in range(n): for j in range(10): ...`?
O(n). The inner loop runs a constant 10 times.

??? Simplify O(3n² + n log n + 500).
O(n²).

??? Why is `xs.pop(0)` slow on a big list, and what's the fix?
Every remaining item shifts left, making it O(n). Use `collections.deque`, whose popleft() is O(1).
