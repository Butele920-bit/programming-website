A **list** is an ordered, changeable collection: the workhorse data structure of Python. Lists are powerful, but they hide one of the most important ideas in programming: **mutability and aliasing**. If you misunderstand it, you'll write bugs that look impossible.

## Lists basics

```python
nums = [3, 1, 4, 1, 5]
nums[0]          # 3
nums[-1]         # 5
nums[1:3]        # [1, 4]   slicing works just like strings
len(nums)        # 5
nums.append(9)   # [3, 1, 4, 1, 5, 9]      add to end
nums.insert(0, 7)# [7, 3, 1, 4, 1, 5, 9]   add at index
nums.pop()       # removes and returns 9
nums.remove(1)   # removes the FIRST 1
nums.sort()      # sorts IN PLACE, returns None
sorted(nums)     # returns a NEW sorted list
4 in nums        # True
nums.index(4)    # position of first 4
```

Unlike strings, lists are **mutable**: `nums[0] = 100` works and changes the list itself.

:::warn
`nums = nums.sort()` sets `nums` to `None`! Methods that mutate (sort, append, reverse) return `None`. Use `nums.sort()` alone, or `nums = sorted(nums)`.
:::

## Tuples: immutable lists

```python
point = (3, 4)
x, y = point          # "unpacking"
point[0] = 10         # TypeError: tuples can't change
def min_max(xs):
    return min(xs), max(xs)    # returns a tuple
lo, hi = min_max([5, 2, 8])
a, b = b, a           # swap using tuple packing/unpacking
```

Use tuples for fixed groups of values (coordinates, RGB colors, return values) and lists for collections that grow or change.

## The big idea: names point to objects

```python
a = [1, 2, 3]
b = a            # b is NOT a copy. b and a are two names for the SAME list
b.append(4)
print(a)         # [1, 2, 3, 4]   surprise!
```

Draw it like this:

```text
a ──┐
    ├──▶ [1, 2, 3, 4]      one list object in memory
b ──┘
```

This is **aliasing**: two names, one object. With immutable values (ints, strings, tuples) aliasing never matters, because nothing can change in place. With mutable values (lists, dicts, sets) it matters a lot.

`is` checks "same object" and `==` checks "equal value":

```python
a = [1, 2]; b = [1, 2]; c = a
a == b    # True  (same contents)
a is b    # False (two different objects)
a is c    # True  (aliases)
```

## Cloning (copying)

```python
b = a[:]          # slice copy
b = list(a)       # also a copy
b = a.copy()      # also a copy
```

These are **shallow** copies: a new outer list, but the *items* are shared. For lists of lists, use `copy.deepcopy(a)`.

## The famous grid bug

```python
grid = [[0] * 3] * 3
grid[0][0] = 1
print(grid)   # [[1, 0, 0], [1, 0, 0], [1, 0, 0]]   all three rows changed!
```

`[row] * 3` puts the **same row object** in the list three times. Fix it by creating a new row each time:

```python
grid = [[0] * 3 for _ in range(3)]
```

## Mutating while iterating: don't

```python
nums = [1, 2, 2, 3]
for n in nums:
    if n == 2:
        nums.remove(n)     # skips elements! Result: [1, 2, 3]
```

Removing shifts later items left, so the loop skips one. Instead, build a new list:

```python
nums = [n for n in nums if n != 2]
```

## List comprehensions

A compact way to build lists:

```python
squares = [x * x for x in range(10)]
evens   = [x for x in range(20) if x % 2 == 0]
words   = [w.lower() for w in text.split() if len(w) > 3]
pairs   = [(i, j) for i in range(3) for j in range(3) if i != j]
```

Read it as: *"give me `expression` for each `x` in `sequence` (if `condition`)"*. If a comprehension gets hard to read, use a normal loop.

## Functions receive aliases too

```python
def add_item(lst):
    lst.append("new")     # mutates the caller's list!

my = []
add_item(my)
print(my)                 # ['new']
```

Python passes **references to objects**. A function can mutate a mutable argument, but *rebinding* the parameter (`lst = [...]`) doesn't affect the caller. Document clearly whether your function mutates its input.

:::tip
Paste any of these examples into **Python Tutor** (pythontutor.com). It draws the arrows from names to objects, step by step. It's the best way to *see* aliasing.
:::

:::takeaways
- Lists are mutable, tuples are not.
- `b = a` creates an alias, not a copy. Use `a[:]`, `list(a)` or `copy.deepcopy`.
- `==` compares values. `is` checks whether two names refer to the same object.
- Don't mutate a list while looping over it. Build a new one instead.
- Mutating methods return `None`.
:::

## Check yourself

??? After `a = [1]; b = a; b = b + [2]`, what is `a`?
`[1]`. `b + [2]` creates a NEW list and rebinds `b`, so `a` is untouched. (`b += [2]` would mutate the shared list instead!)

??? Why does `[[0]*3]*3` create linked rows?
The outer `* 3` repeats a reference to the same inner list object three times.

??? What does `[x*2 for x in range(5) if x % 2]` produce?
`[2, 6]`: only the odd x values (1 and 3) are kept, then doubled.
