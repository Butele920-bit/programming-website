Python hides a lot from you. **C** doesn't. It's a small, old (1972), extremely fast language that sits very close to the hardware. Operating systems, Python itself (CPython), databases and game engines are written in C or its relatives. Learning it, as CS50 does, makes you understand *what your Python code costs*.

## Hello, C

```c
#include <stdio.h>      // gives us printf

int main(void)
{
    printf("hello, world\n");
    return 0;           // 0 = success, reported to the shell
}
```

Compile and run:

```bash
clang -Wall -Wextra -o hello hello.c   # or gcc; -Wall turns on warnings (always use it!)
./hello
echo $?                                # prints main's return value: 0
```

## Compiling: four steps hidden in one command

1. **Preprocessing**: `#include` pastes in header files, and `#define` macros are replaced.
2. **Compiling**: C source → assembly language.
3. **Assembling**: assembly → machine code (an object file).
4. **Linking**: combine your object files with libraries (like the one containing `printf`) into one executable.

Unlike Python, **every change needs a recompile**, and many errors are caught *before* the program runs.

## Types are explicit and fixed

```c
int age = 20;            // usually 4 bytes: about -2.1 billion to +2.1 billion
long big = 5000000000;   // usually 8 bytes
float f = 3.14f;         // 4 bytes, about 7 digits of precision
double d = 3.14159265;   // 8 bytes, about 15 digits
char c = 'A';            // 1 byte, really the number 65
bool ok = true;          // needs #include <stdbool.h>
```

A variable's type can't change, and it decides how many bytes the variable occupies.

:::warn
**Integer overflow**: `int x = 2147483647; x = x + 1;` doesn't give 2147483648. For signed ints this is *undefined behavior*, and in practice it usually wraps to a large negative number. Python ints never overflow, but C ints do, and real-world bugs (like the "Year 2038 problem") come from this.
:::

**Integer division truncates**: `7 / 2` is `3`. Use `7 / 2.0` or a cast, `(double) 7 / 2`, to get 3.5.

## Control flow looks familiar

```c
for (int i = 0; i < 3; i++)
{
    if (i % 2 == 0)
    {
        printf("%i is even\n", i);
    }
    else
    {
        printf("%i is odd\n", i);
    }
}

int n;
do
{
    printf("Positive number: ");
    scanf("%i", &n);          // (CS50 provides a friendlier get_int)
}
while (n < 1);                // do-while: the body always runs at least once
```

Curly braces mark blocks, and indentation is only for humans. Every statement ends with `;`.

## printf format codes

| Code | Type |
|---|---|
| `%i` or `%d` | int |
| `%li` | long |
| `%f` / `%.2f` | float or double (2 decimals) |
| `%c` | char |
| `%s` | string (char *) |
| `%p` | pointer (address) |

## Functions need declared types

```c
#include <stdio.h>

int square(int n);                    // prototype: declares it before main uses it

int main(void)
{
    printf("%i\n", square(7));
}

int square(int n)
{
    return n * n;
}
```

## Luhn's algorithm (for the Credit exercise)

Credit card numbers have a built-in checksum. Starting from the second-to-last digit, double every other digit and add up the *digits* of those products. Then add the digits you didn't double. If the total ends in 0, the number is valid. In C you'll pull digits out with `% 10` and `/ 10` on a `long`. That's good practice for the "numbers are just digits" thinking from week 1.

:::takeaways
- C is compiled: preprocess → compile → assemble → link. Recompile after every change.
- Every variable has a fixed type and size. Ints can overflow.
- `int / int` truncates. Use doubles for real division.
- Always compile with `-Wall` and fix every warning.
:::

## Check yourself

??? What does `printf("%i", 7 / 2);` print?
`3`. Integer division truncates.

??? What does the linker do?
It combines your compiled object files with library code (like printf's) into one executable.

??? Why does `return 0;` matter in main?
It's the exit status the shell sees. 0 means success, and anything else signals an error.
