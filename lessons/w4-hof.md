In Python, **functions are values**, just like numbers and strings. You can store them in variables, pass them to other functions, and return them from functions. A function that takes or returns another function is a **higher-order function**. This is the central idea of Berkeley's CS61A: build abstractions by combining functions.

## Functions as arguments

Here are three functions with the same *shape*:

```python
def sum_naturals(n):
    total, k = 0, 1
    while k <= n:
        total, k = total + k, k + 1
    return total

def sum_squares(n):
    total, k = 0, 1
    while k <= n:
        total, k = total + k * k, k + 1
    return total

def sum_cubes(n):
    total, k = 0, 1
    while k <= n:
        total, k = total + k ** 3, k + 1
    return total
```

Only one thing differs: *what* is added for each k. So we pull that out into a parameter:

```python
def summation(n, term):
    total, k = 0, 1
    while k <= n:
        total, k = total + term(k), k + 1
    return total

def identity(x): return x
def square(x): return x * x

summation(5, identity)   # 15
summation(5, square)     # 55
```

This is the essence of abstraction: **find the repeated pattern and give it a name**.

## lambda: small anonymous functions

```python
summation(5, lambda k: k ** 3)    # 225
square = lambda x: x * x          # works, but prefer def for named functions
```

`lambda params: expression` creates a function with no name. It can only contain a **single expression**, with no statements.

## map, filter, reduce

```python
nums = [1, 2, 3, 4, 5]
list(map(lambda x: x * 10, nums))          # [10, 20, 30, 40, 50]
list(filter(lambda x: x % 2 == 0, nums))   # [2, 4]

from functools import reduce
reduce(lambda acc, x: acc + x, nums, 0)    # 15
```

- **map**: apply a function to each item.
- **filter**: keep the items where the function returns true.
- **reduce**: combine all items into one value with a two-argument function.

In Python, comprehensions are usually clearer than map/filter (`[x * 10 for x in nums]`). Knowing the concepts matters, though: JavaScript's `.map()`, `.filter()` and `.reduce()` (week 9) and React (week 11) use them everywhere.

## sorted and max with key functions

```python
words = ["banana", "Kiwi", "apple"]
sorted(words, key=str.lower)                 # case-insensitive sort
sorted(words, key=len)                       # by length
students = [("ana", 91), ("ben", 78)]
max(students, key=lambda s: s[1])            # ('ana', 91)
```

The `key` parameter is a higher-order function you'll use every week.

## Functions that return functions

```python
def make_adder(n):
    def adder(x):
        return x + n
    return adder

add3 = make_adder(3)
add3(10)                 # 13
make_adder(5)(1)         # 6
```

`make_adder` is a **function factory**. The returned `adder` remembers `n` even after `make_adder` has finished. That memory is called a **closure** (next lesson).

## Composition

```python
def compose(f, g):
    """Return a function h such that h(x) == f(g(x))."""
    return lambda x: f(g(x))

shout = compose(str.upper, str.strip)
shout("  hi  ")     # 'HI'
```

## Currying

Turning a function of two arguments into a chain of one-argument functions:

```python
def curry2(f):
    return lambda x: lambda y: f(x, y)

from operator import add
curry2(add)(3)(4)     # 7
```

You'll rarely write curried Python, but the idea, partially applying arguments, shows up as `functools.partial` and throughout functional programming.

:::takeaways
- Functions are values: pass them, return them, store them.
- Abstract repeated *shapes* of code by turning the part that differs into a function parameter.
- map, filter and reduce are fundamental patterns. Comprehensions are the Pythonic form.
- Functions can create and return new functions (factories).
:::

## Check yourself

??? What does `list(map(len, ["hi", "hello"]))` return?
`[2, 5]`.

??? What is the difference between `f` and `f()`?
`f` is the function object itself. `f()` calls it and gives its return value.

??? Write `my_filter(pred, xs)` as a one-line comprehension.
`return [x for x in xs if pred(x)]`
