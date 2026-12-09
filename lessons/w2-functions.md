A **function** is a named, reusable piece of code. Functions are the main tool for managing complexity: you **decompose** a big problem into small pieces, then use each piece without thinking about its insides. MIT calls this *abstraction*: you only need to know *what* a function does (its specification), not *how* it does it.

## Defining and calling

```python
def area(width, height):
    """Return the area of a rectangle with the given width and height."""
    return width * height

result = area(3, 4)   # 12
```

- `width` and `height` are **parameters**: names inside the function.
- `3` and `4` are **arguments**: the actual values passed in.
- The text in triple quotes is the **docstring**: the function's documentation. Read it with `help(area)`.

## return vs print

This difference confuses almost every beginner:

```python
def add_print(a, b):
    print(a + b)        # shows the value on screen, then returns None

def add_return(a, b):
    return a + b        # hands the value back to the caller

x = add_print(2, 3)     # screen shows 5, but x is None
y = add_return(2, 3)    # screen shows nothing, and y is 5
```

Functions should usually **return** values and let the caller decide whether to print them. `return` also **ends** the function immediately.

## Default and keyword arguments

```python
def greet(name, greeting="Hello"):
    return f"{greeting}, {name}!"

greet("Ana")                         # 'Hello, Ana!'
greet("Ana", "Hi")                   # 'Hi, Ana!'
greet(greeting="Yo", name="Ana")     # keyword arguments can go in any order
```

:::warn
Never use a mutable default such as `def add(item, items=[])`. The same list is shared by **every** call. Use `items=None` and then `if items is None: items = []` inside the function.
:::

## Scope: where names live

Each function call gets its **own local namespace**. Names created inside a function don't exist outside it:

```python
x = 10              # global
def f():
    x = 99          # a NEW local x; the global x is untouched
    y = 1
    return x
f()
print(x)            # 10
print(y)            # NameError: y only existed inside f
```

Python looks names up in this order: **L**ocal → **E**nclosing → **G**lobal → **B**uilt-in (*LEGB*). A function can *read* global names, but assigning to a name inside it creates a local. Avoid relying on globals. Pass values in as arguments and return results out.

## Specifications

A good docstring is a contract:

```python
def find_root(x, power, epsilon):
    """
    Assumes x and epsilon are floats with epsilon > 0, and power is an int >= 1.
    Returns y such that y**power is within epsilon of x.
    If no such y exists (e.g. an even root of a negative number), returns None.
    """
```

- **Assumptions** (preconditions): what the caller must guarantee.
- **Guarantees** (postconditions): what the function promises in return.

Writing the specification *before* the code forces you to think clearly, and it is exactly what you'll check when reviewing AI-generated code: *does the code really keep its promise for every allowed input?*

## Decomposition in practice

Instead of one 80-line guessing game, write:

```python
def get_int(prompt, low, high): ...        # keep asking until the input is valid
def make_guess(low, high): ...             # return the midpoint
def ask_feedback(guess): ...               # return 'h', 'l' or 'c'
def play(): ...                            # uses the three functions above
if __name__ == "__main__":
    play()
```

Each function is small enough to test on its own. The `if __name__ == "__main__":` line means "only run `play()` when this file is run directly, not when it is imported".

## Functions are values

```python
def square(x): return x * x
f = square          # no parentheses: f is the function itself
f(5)                # 25
```

This idea grows into *higher-order functions* in week 4.

:::takeaways
- Functions let you decompose problems and hide details (abstraction).
- `return` gives a value back. `print` only displays it.
- Each call has its own local scope (LEGB lookup).
- Write the docstring or specification first, then the code.
:::

## Check yourself

??? What does a function return if it has no `return` statement?
`None`.

??? What's the difference between a parameter and an argument?
A parameter is the name in the function definition. An argument is the actual value passed when calling it.

??? Why is `def f(items=[])` dangerous?
The default list is created once and shared between calls, so changes from one call show up in the next.
