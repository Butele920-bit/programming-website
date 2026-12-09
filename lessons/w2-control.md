So far, programs run top to bottom, once. **Control flow** lets them make decisions (branching) and repeat work (loops). With just these two ideas you can, in principle, compute anything that is computable.

## if / elif / else

```python
score = int(input("Score: "))
if score >= 90:
    grade = "A"
elif score >= 80:
    grade = "B"
elif score >= 70:
    grade = "C"
else:
    grade = "F"
print(grade)
```

- Python uses **indentation** (4 spaces) to mark which lines belong to a block. It isn't decoration. Wrong indentation means wrong logic or an error.
- Conditions are checked **in order**, and only the first true branch runs. That's why `>= 80` doesn't also need `< 90`.

### Combining conditions

`and`, `or`, `not`:

```python
if age >= 18 and has_ticket:
    ...
if not (0 <= x <= 100):   # Python allows chained comparisons
    print("out of range")
```

`and`/`or` **short-circuit**: in `a and b`, if `a` is false then `b` is never evaluated. This lets you write `if items and items[0] == "x":` safely.

## while loops: repeat until a condition is false

```python
n = 10
while n > 0:
    print(n)
    n -= 1          # without this line the loop never ends!
print("Liftoff")
```

Use `while` when you **don't know in advance** how many repetitions you need, for example "keep asking until the input is valid":

```python
while True:
    text = input("Enter a positive number: ")
    if text.isdigit() and int(text) > 0:
        break           # leave the loop immediately
    print("Try again.")
```

## for loops: repeat for each item

```python
for letter in "code":
    print(letter)

for i in range(5):          # 0, 1, 2, 3, 4
    print(i)

for i in range(2, 11, 2):   # 2, 4, 6, 8, 10   (start, stop, step)
    print(i)
```

`range(stop)` **excludes** `stop`. That's why `range(5)` has exactly 5 numbers. Use `for` when you're looping over a known collection or a known count.

- `break` exits the loop.
- `continue` skips to the next iteration.

## Nested loops

```python
for row in range(1, 4):
    for col in range(1, 4):
        print(f"{row * col:3}", end="")
    print()   # newline after each row
```

Output:

```text
  1  2  3
  2  4  6
  3  6  9
```

The inner loop runs **completely** for each iteration of the outer loop: 3 × 3 = 9 prints. Nested loops multiply work, which you'll analyse with Big-O in week 6.

## Thinking tool: trace by hand

Before you run a loop, predict it. Write a table with one row per iteration and one column per variable:

| iteration | n | printed |
|---|---|---|
| 1 | 10 | 10 |
| 2 | 9 | 9 |
| … | … | … |

Tracing is how you find **off-by-one errors**, the most common loop bug ("did it run 9 times or 10?").

## FizzBuzz, the classic first test

Print 1 to 100, but print `Fizz` for multiples of 3, `Buzz` for multiples of 5, and `FizzBuzz` for multiples of both. The trap is the *order* of the checks. Think about why `n % 15` (or `n % 3 == 0 and n % 5 == 0`) must be checked **first**.

:::tip
For the guessing game exercise, the computer should keep a range `low..high`, guess the middle, and shrink the range based on your "higher/lower" answer. That's **bisection**. It finds any number from 1 to 1000 in at most 10 guesses, because 2¹⁰ = 1024.
:::

:::takeaways
- Indentation defines blocks. Conditions are tested top to bottom.
- `while` = repeat until a condition fails. `for` = repeat over a sequence.
- `range(a, b)` includes `a` and excludes `b`.
- Trace loops by hand to catch off-by-one errors.
:::

## Check yourself

??? How many times does `for i in range(3, 10, 3)` run?
3 times: i = 3, 6, 9.

??? What's wrong with `while x != 10: x += 3` when x starts at 0?
x goes 0, 3, 6, 9, 12… and never equals 10, so it's an infinite loop. Use `x < 10`.

??? In FizzBuzz, what goes wrong if you check `n % 3 == 0` first?
15 prints `Fizz` and the `FizzBuzz` branch is never reached.
