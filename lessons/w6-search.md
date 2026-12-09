Searching is the simplest algorithm problem, and binary search is the first algorithm where a clever idea gives an **exponential** speedup. It's also famous for off-by-one bugs: a 2006 Google blog post showed that the binary search in Java's standard library had been broken for nearly a decade.

## Linear search: O(n)

```python
def linear_search(xs, target):
    for i, x in enumerate(xs):
        if x == target:
            return i
    return -1
```

It works on any list, sorted or not. In the worst case it checks every item.

## Binary search: O(log n), sorted data only

If the list is **sorted**, look at the middle item. If it's too small, the target can only be in the right half. If it's too big, only the left half. Each comparison throws away half of what's left. That's bisection from week 2.

```python
def binary_search(xs, target):
    lo, hi = 0, len(xs) - 1          # search the inclusive range [lo, hi]
    while lo <= hi:
        mid = (lo + hi) // 2
        if xs[mid] == target:
            return mid
        elif xs[mid] < target:
            lo = mid + 1             # target is right of mid
        else:
            hi = mid - 1             # target is left of mid
    return -1
```

A sorted list of 1 billion items needs at most **30** comparisons.

## The loop invariant: how to get it right every time

An **invariant** is a statement that is true before and after every loop iteration. Here it's:

> If the target is in the list, it is somewhere in `xs[lo..hi]` (inclusive).

- At the start, lo = 0 and hi = n − 1 cover everything, so it's true.
- If `xs[mid] < target`, everything at or left of mid is too small, so `lo = mid + 1` keeps it true.
- The loop ends when `lo > hi`: the range is empty, so the target isn't there.

Decide your invariant **first** (inclusive `[lo, hi]` or half-open `[lo, hi)`), then make every line agree with it. Most binary search bugs come from mixing the two conventions.

:::warn
Classic bugs: `while lo < hi` with an inclusive range (misses the last candidate), and `lo = mid` instead of `mid + 1` (an infinite loop when lo and hi are next to each other). Test with lists of length 0, 1 and 2, and with targets before the first item, after the last, and missing.
:::

## Recursive version

```python
def bsearch(xs, target, lo=0, hi=None):
    if hi is None:
        hi = len(xs) - 1
    if lo > hi:
        return -1                       # base case: empty range
    mid = (lo + hi) // 2
    if xs[mid] == target:
        return mid
    if xs[mid] < target:
        return bsearch(xs, target, mid + 1, hi)
    return bsearch(xs, target, lo, mid - 1)
```

Pass indexes, **not slices**. `xs[mid+1:]` copies half the list on every call, which makes it O(n) overall.

## Variants: first occurrence and insert position

With duplicates, "find any match" isn't always enough. Find the **leftmost** position where `xs[i] >= target` (the *lower bound*):

```python
def lower_bound(xs, target):
    lo, hi = 0, len(xs)          # half-open [lo, hi): the answer can be len(xs)
    while lo < hi:
        mid = (lo + hi) // 2
        if xs[mid] < target:
            lo = mid + 1
        else:
            hi = mid             # mid might be the answer, so keep it
    return lo
```

That one function answers several questions:
- **First occurrence**: `i = lower_bound(xs, t)`, then check `i < len(xs) and xs[i] == t`.
- **Insert position** that keeps the list sorted: just `lower_bound(xs, t)`.
- **Count of t**: `lower_bound(xs, t + 1) - lower_bound(xs, t)` for integers.

Python's `bisect` module (`bisect_left`, `bisect_right`, `insort`) implements these. Use it in real code, but write your own until you can do it without errors.

## Binary search on answers

Bisection works on any **monotonic** yes/no question, not just lists: "What is the smallest speed at which I can finish in H hours?" or "What is the first bad Git commit?" If "yes" for x implies "yes" for every larger x, you can binary search over x.

:::takeaways
- Linear search is O(n) and works on anything. Binary search is O(log n) and needs sorted data.
- Choose an invariant (inclusive or half-open) and keep every line consistent with it.
- Recurse with indexes, not slices.
- lower_bound gives first occurrence, insert position and counts. Python has `bisect`.
:::

## Check yourself

??? At most how many comparisons does binary search need for 1,000,000 sorted items?
About 20, since 2²⁰ ≈ 10⁶.

??? Why must the list be sorted?
Discarding half of the list only works if all smaller items are on one side of mid and all larger ones on the other.

??? What does `lower_bound([1, 3, 3, 7], 3)` return? And for target 4?
1 (the first 3). For 4 it returns 3, the position where 4 would be inserted.
