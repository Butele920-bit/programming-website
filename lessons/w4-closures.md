How does `add3 = make_adder(3)` remember the 3 after `make_adder` has returned? The answer, **environments and closures**, is one of the deepest ideas in programming languages. CS61A teaches it with **environment diagrams**, and so will we.

## Environments and frames

An **environment** is a chain of **frames**. A frame is a table of names → values. Every function call creates a new frame, whose **parent** is the frame where the function was **defined** (not where it was called).

```python
def make_adder(n):
    def adder(x):
        return x + n
    return adder

add3 = make_adder(3)
add3(10)
```

The environment diagram:

```text
Global frame                     
  make_adder → func make_adder(n) [parent=Global]
  add3       → func adder(x)      [parent=f1]

f1: make_adder [parent=Global]    ← still alive, because adder points to it
  n     → 3
  adder → func adder(x) [parent=f1]
  Return value → adder

f2: adder [parent=f1]
  x → 10
  Return value → 13
```

When `adder` runs and looks up `n`, it isn't in f2, so Python checks f2's parent, **f1**, and finds `n = 3`. Because `adder` keeps a reference to f1, that frame stays alive. A function plus the environment it remembers is a **closure**.

:::tip
Python Tutor (pythontutor.com) draws exactly these diagrams. Paste the code and step through it.
:::

## nonlocal: changing an enclosing variable

```python
def make_counter():
    count = 0
    def counter():
        nonlocal count      # without this, count += 1 would raise UnboundLocalError
        count += 1
        return count
    return counter

c1 = make_counter()
c1(); c1()     # 1, 2
c2 = make_counter()
c2()           # 1   (each call to make_counter gets its own frame and its own count)
```

Assigning to a name inside a function makes it **local** by default. `nonlocal` says "I mean the variable from the enclosing function". The counter's state is private: no code outside can touch `count`. This is **encapsulation without classes**.

## The late-binding trap

```python
funcs = [lambda: i for i in range(3)]
[f() for f in funcs]          # [2, 2, 2]   not [0, 1, 2]!
```

All three lambdas share the same `i` from the same frame, and they look it up when *called*, by which time `i` is 2. Fix it by binding the current value as a default:

```python
funcs = [lambda i=i: i for i in range(3)]   # [0, 1, 2]
```

## Decorators: functions that wrap functions

A **decorator** takes a function and returns an enhanced version of it.

```py
import time
from functools import wraps

def timer(func):
    @wraps(func)                       # keep the original name and docstring
    def wrapper(*args, **kwargs):
        start = time.perf_counter()
        result = func(*args, **kwargs)
        print(f"{func.__name__} took {time.perf_counter() - start:.4f}s")
        return result
    return wrapper

@timer
def slow_sum(n):
    return sum(range(n))

slow_sum(10_000_000)    # prints something like: slow_sum took 0.15s
```

`@timer` above `def slow_sum` is just shorthand for `slow_sum = timer(slow_sum)`.

`*args, **kwargs` means "accept any positional and keyword arguments", so the wrapper can wrap any function.

### A memoize decorator

```python
def memoize(func):
    cache = {}                         # lives in the closure
    @wraps(func)
    def wrapper(*args):
        if args not in cache:
            cache[args] = func(*args)
        return cache[args]
    return wrapper

@memoize
def fib(n):
    return n if n < 2 else fib(n - 1) + fib(n - 2)

fib(200)   # instant
```

The recursive calls inside `fib` go through the decorated name, so they hit the cache too.

You'll meet decorators in real frameworks: `@app.route("/")` in Flask (week 10) and `@pytest.mark.parametrize` in testing.

:::takeaways
- Each call creates a frame. A function's parent frame is where it was *defined*.
- A closure is a function plus the environment it remembers.
- `nonlocal` lets an inner function rebind an enclosing variable.
- A decorator is a higher-order function: `@d` means `f = d(f)`.
:::

## Check yourself

??? Why does each `make_counter()` call produce an independent counter?
Each call creates a new frame with its own `count`, and each returned counter closes over its own frame.

??? What does `@timer` above a def do, exactly?
It replaces the function with `timer(original_function)`, the wrapper.

??? Why does `[lambda: i for i in range(3)]` give 2, 2, 2?
The lambdas look up `i` when they're called, not when they're created, and by then the loop has finished with `i = 2`.
