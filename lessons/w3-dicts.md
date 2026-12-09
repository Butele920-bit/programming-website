A **dictionary** (`dict`) maps **keys** to **values**, like a real dictionary maps words to definitions. Lookups are extremely fast no matter how big the dictionary gets. That speed comes from **hashing**, which you'll implement yourself in week 6.

## Dictionary basics

```python
ages = {"ana": 20, "ben": 25}
ages["ana"]              # 20
ages["cleo"] = 31        # add or update
"ben" in ages            # True   (checks KEYS)
del ages["ben"]
ages.get("zoe")          # None instead of KeyError
ages.get("zoe", 0)       # 0      (default)
len(ages)                # 2

for name in ages:                 # loops over keys
    print(name)
for name, age in ages.items():    # keys and values
    print(f"{name} is {age}")
list(ages.keys()); list(ages.values())
```

Since Python 3.7, dictionaries keep **insertion order**.

## Keys must be immutable (hashable)

Keys can be strings, numbers or tuples, but **not lists or dicts**. Why? A dict stores each key at a location computed from `hash(key)`. If the key could change, its hash would change too and the dict couldn't find it any more.

```python
d = {(1, 2): "point"}    # OK, a tuple
d = {[1, 2]: "point"}    # TypeError: unhashable type: 'list'
```

## How it's so fast (intuition)

Imagine 1,000 numbered boxes. To store `"ana"`, compute `hash("ana") % 1000` and you get, say, 417. Put it in box 417. To find `"ana"` later, compute the same number and look straight in box 417. You don't search at all. On average that's **constant time, O(1)**, whether the dict holds 10 items or 10 million. A list, by contrast, must check items one by one: **O(n)**.

```python
# Slow: O(n) per check. For 100k words that's billions of steps.
if word in big_list: ...
# Fast: O(1) per check
if word in big_set: ...
```

## Patterns you'll use constantly

**Counting:**

```python
counts = {}
for w in words:
    counts[w] = counts.get(w, 0) + 1

from collections import Counter     # the built-in shortcut
Counter(words).most_common(3)       # [('the', 120), ('a', 80), ...]
```

**Grouping** (e.g. anagrams):

```python
groups = {}
for w in ["listen", "silent", "enlist", "google"]:
    key = "".join(sorted(w))          # 'eilnst' is the same for all anagrams
    groups.setdefault(key, []).append(w)
# {'eilnst': ['listen', 'silent', 'enlist'], 'eggloo': ['google']}
```

**Caching (memoization)**, which you'll need in the recursion lesson:

```python
cache = {}
def slow_square(n):
    if n not in cache:
        cache[n] = n * n          # pretend this is expensive
    return cache[n]
```

**Inverting** a mapping:

```python
by_age = {age: name for name, age in ages.items()}   # dict comprehension
```

## Sets: collections of unique items

```python
a = {1, 2, 3}
b = {3, 4}
a | b     # {1, 2, 3, 4}  union
a & b     # {3}           intersection
a - b     # {1, 2}        difference
set([1, 1, 2])            # {1, 2}   remove duplicates
empty = set()             # NOT {} (that's an empty dict)
```

Sets have dict-like O(1) membership checks and are unordered.

## Choosing a data structure

| Need | Use |
|---|---|
| Ordered items, by position | `list` |
| Fixed group that shouldn't change | `tuple` |
| Look up a value by a key | `dict` |
| "Have I seen this?" or removing duplicates | `set` |

Choosing well is often the difference between code that takes 1 second and code that takes 1 hour.

:::takeaways
- Dicts map hashable keys to values, with O(1) average lookup.
- `.get(key, default)` avoids KeyError. `.items()` gives key-value pairs.
- Counting, grouping and caching are the three classic dict patterns.
- Sets give fast membership checks and set math.
:::

## Check yourself

??? Why can't a list be a dictionary key?
Lists are mutable, so their hash could change. Dicts need keys whose hash stays fixed.

??? What does `{}` create: an empty set or an empty dict?
An empty dict. Use `set()` for an empty set.

??? For 1 million membership checks against 100k words, which is faster, a list or a set, and roughly why?
A set. Each check is O(1) instead of scanning up to 100k items.
