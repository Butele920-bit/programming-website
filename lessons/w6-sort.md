Sorting is the most studied problem in computer science, because so many other things become easy once data is sorted: binary search, finding duplicates, medians and merging. Here are four algorithms that teach four different ways of thinking.

## Selection sort: find the minimum, repeatedly

```python
def selection_sort(xs):
    xs = xs[:]                          # don't mutate the caller's list
    n = len(xs)
    for i in range(n):
        m = i
        for j in range(i + 1, n):       # find the smallest item in the unsorted part
            if xs[j] < xs[m]:
                m = j
        xs[i], xs[m] = xs[m], xs[i]     # move it to the front of the unsorted part
    return xs
```

It always makes n(n−1)/2 comparisons, so it's **Θ(n²)** even on already-sorted input. It makes very few swaps, though (at most n).

## Insertion sort: build a sorted prefix

Like sorting playing cards in your hand: take the next card and slide it left until it's in place.

```python
def insertion_sort(xs):
    xs = xs[:]
    for i in range(1, len(xs)):
        key = xs[i]
        j = i - 1
        while j >= 0 and xs[j] > key:   # shift larger items right
            xs[j + 1] = xs[j]
            j -= 1
        xs[j + 1] = key
    return xs
```

The worst case is O(n²) (reverse-sorted input), but the best case is **O(n)** (already sorted). It's excellent for small or nearly-sorted lists, which is why real libraries use it for small pieces.

## Merge sort: divide and conquer

1. **Divide**: split the list into two halves.
2. **Conquer**: sort each half *recursively*.
3. **Combine**: **merge** the two sorted halves.

```python
def merge_sort(xs):
    if len(xs) <= 1:
        return xs
    mid = len(xs) // 2
    left = merge_sort(xs[:mid])
    right = merge_sort(xs[mid:])
    return merge(left, right)

def merge(a, b):
    out, i, j = [], 0, 0
    while i < len(a) and j < len(b):
        if a[i] <= b[j]:               # <= keeps equal items in order (stable)
            out.append(a[i]); i += 1
        else:
            out.append(b[j]); j += 1
    out.extend(a[i:])                  # one of these is empty
    out.extend(b[j:])
    return out
```

**Why O(n log n)?** Halving gives log₂ n levels of recursion, and each level merges a total of n items:

```text
level 0:  [8 items]                     n work
level 1:  [4] [4]                       n work
level 2:  [2] [2] [2] [2]               n work
level 3:  [1]×8                         log₂8 = 3 levels → n·log n total
```

It's guaranteed O(n log n) in every case and **stable**, but it needs O(n) extra memory.

## Quicksort: partition around a pivot

Pick a **pivot**, then put smaller items on its left and larger ones on its right. The pivot is now in its final place. Recurse on both sides.

```python
import random

def quick_sort(xs):
    if len(xs) <= 1:
        return xs
    pivot = random.choice(xs)
    less    = [x for x in xs if x < pivot]
    equal   = [x for x in xs if x == pivot]
    greater = [x for x in xs if x > pivot]
    return quick_sort(less) + equal + quick_sort(greater)
```

(Real quicksort partitions *in place* with no extra lists. This version shows the idea.)

The **average** is O(n log n) and very fast in practice. The **worst case** is O(n²), when the pivot is always the smallest or largest item (for example, picking the first item of an already-sorted list). Choosing the pivot at random makes the worst case extremely unlikely.

## Comparison

| Algorithm | Best | Average | Worst | Extra space | Stable |
|---|---|---|---|---|---|
| Selection | n² | n² | n² | O(1) | no |
| Insertion | **n** | n² | n² | O(1) | yes |
| Merge | n log n | n log n | n log n | O(n) | yes |
| Quick | n log n | n log n | n² | O(log n) | no (in place) |

**Stable** means equal items keep their original order. That matters when you sort by one key after another (for example, sort by name, then stably by grade).

Python's `sorted()` uses **Timsort**, a hybrid of merge sort and insertion sort that's O(n) on already-sorted runs. In real code, always use the built-in.

## Can we beat n log n?

Not with comparisons. There are n! possible orderings, each comparison gives one yes/no answer, so you need at least log₂(n!) ≈ n log n comparisons. Algorithms that **don't compare**, like counting sort and radix sort, can be O(n) for special data such as small integers.

:::takeaways
- Selection and insertion sort are O(n²). Insertion sort is O(n) on nearly-sorted data.
- Merge sort: split, sort the halves, merge. Always O(n log n) and stable.
- Quicksort: partition around a pivot. Fast on average, with an O(n²) worst case. Randomize the pivot.
- Comparison sorts can't beat O(n log n). In real code, use `sorted()`.
:::

## Check yourself

??? Which algorithm is fastest on an already-sorted list: selection, insertion or merge?
Insertion sort, at O(n). Its inner loop never runs.

??? Why does merge sort take O(n log n)?
There are log n levels of halving, and merging at each level touches all n items.

??? What makes quicksort hit O(n²)?
Bad pivots (always the min or max) give lopsided partitions of size n−1 and 0.
