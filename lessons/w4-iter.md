How does `for` actually work? Why can you loop over a list, a string, a file and a dict? The answer is the **iterator protocol**. **Generators** use it to produce values **lazily**, one at a time, which lets you handle infinite sequences and files bigger than your RAM.

## Iterables and iterators

- An **iterable** is anything you can loop over: list, str, dict, file, range.
- An **iterator** is an object that produces the *next* value each time you call `next()` on it, and raises `StopIteration` when it's finished.

```python
nums = [10, 20]
it = iter(nums)    # get an iterator from the iterable
next(it)           # 10
next(it)           # 20
next(it)           # StopIteration
```

A `for` loop is just this, automated:

```python
for x in nums:
    print(x)
# is roughly:
it = iter(nums)
while True:
    try:
        x = next(it)
    except StopIteration:
        break
    print(x)
```

## Making your own iterable class

```python
class Countdown:
    def __init__(self, start):
        self.start = start
    def __iter__(self):
        n = self.start
        while n > 0:
            yield n          # this makes __iter__ a generator (see below)
            n -= 1

for x in Countdown(3):
    print(x)     # 3 2 1
```

## Generators: functions that pause

A function containing `yield` becomes a **generator function**. Calling it doesn't run the body. It returns a generator object. Each `next()` runs the body until the next `yield`, hands out that value, and **pauses**, keeping all its local variables intact.

```python
def squares(n):
    for i in range(n):
        print(f"(computing {i})")
        yield i * i

g = squares(3)      # nothing printed yet!
next(g)             # (computing 0) → 0
next(g)             # (computing 1) → 1
list(g)             # (computing 2) → [4]
```

## Lazy evaluation: why it matters

```python
sum([x * x for x in range(10_000_000)])   # builds a 10-million-item list in memory first
sum(x * x for x in range(10_000_000))     # generator expression: one value at a time, tiny memory
```

`range` itself is lazy, which is why `range(10**12)` is instant.

### Infinite sequences

```python
def naturals():
    n = 1
    while True:          # infinite, and that's fine, because it's lazy
        yield n
        n += 1

def primes():
    found = []
    for n in naturals():
        if n > 1 and all(n % p for p in found if p * p <= n):
            found.append(n)
            yield n

from itertools import islice
list(islice(primes(), 10))   # [2, 3, 5, 7, 11, 13, 17, 19, 23, 29]
```

### Huge files

```python
def error_lines(path):
    with open(path) as f:
        for line in f:                 # files are lazy iterators over lines
            if "ERROR" in line:
                yield line.rstrip()

for line in error_lines("server.log"):   # works on a 50 GB log with ~no memory
    print(line)
```

## Pipelines of generators

```python
lines   = (l.strip() for l in open("data.txt"))
numbers = (int(l) for l in lines if l.isdigit())
big     = (n for n in numbers if n > 1000)
print(sum(big))
```

Each stage pulls one item at a time from the previous one, just like Unix pipes in week 1.

## Gotcha: iterators are used up

```python
g = (x for x in range(3))
list(g)    # [0, 1, 2]
list(g)    # []   (already exhausted!)
```

A list can be looped over many times. An iterator or generator only once.

## The itertools toolbox

`itertools` has `count`, `cycle`, `islice`, `chain`, `zip_longest`, `product`, `permutations`, `combinations` and `groupby`. Look them up before writing your own.

:::takeaways
- `for` calls `iter()` once, then `next()` until StopIteration.
- `yield` turns a function into a generator that pauses and resumes.
- Generators are lazy: constant memory, infinite sequences, huge files.
- Iterators can be used only once.
:::

## Check yourself

??? What does calling a generator function return?
A generator object. The body doesn't start running until `next()` is called.

??? Why does `sum(x*x for x in range(10**8))` use little memory?
The generator expression yields one value at a time, so no list of 10⁸ items is ever built.

??? What's printed by `g = (c for c in "ab"); print(list(g), list(g))`?
`['a', 'b'] []`. The generator is exhausted after the first list().
