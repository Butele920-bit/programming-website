In Python, a list grows as needed, knows its own length and stops you going out of bounds. A C **array** does none of that. It's just a block of identical values sitting next to each other in memory. That simplicity is why C is fast, and why it's dangerous.

## Arrays

```c
int scores[3];          // room for exactly 3 ints, side by side (3 × 4 = 12 bytes)
scores[0] = 72;
scores[1] = 73;
scores[2] = 33;

int primes[] = {2, 3, 5, 7};   // size inferred: 4

int total = 0;
for (int i = 0; i < 4; i++)
{
    total += primes[i];
}
```

```text
address:  0x100  0x104  0x108  0x10C
value:      2      3      5      7
```

To find `primes[i]`, the CPU computes `start + i × 4`. That's instant for any i, which is why arrays have **O(1) indexing**.

- The size is **fixed** when the array is created.
- An array **doesn't know its length**. You must keep track of it yourself (and pass it to functions).
- **No bounds checking**: `primes[10]` reads whatever happens to be in memory there. It might "work", give garbage, or crash with a *segmentation fault*.

:::warn
Writing past the end of an array is a **buffer overflow**, historically the most exploited security bug in software. Python, Java and JavaScript check bounds for you. In C, you are the bounds check.
:::

## Passing arrays to functions

```c
float average(int length, int array[])
{
    int sum = 0;
    for (int i = 0; i < length; i++)
    {
        sum += array[i];
    }
    return sum / (float) length;
}
```

The function receives the array's *address*, not a copy, so changes inside affect the caller's array (like mutable lists in Python).

## Strings are arrays of chars

C has no real string type. A string is an array of `char` ending with a special **null terminator** `'\0'` (the byte 0):

```c
char name[] = "HI!";
```

```text
index:   0    1    2    3
value:  'H'  'I'  '!'  '\0'
```

`"HI!"` takes **4** bytes. Every string function (`strlen`, `printf("%s")`) walks the bytes until it hits `\0`. If that terminator is missing, it keeps reading into other memory.

```c
#include <string.h>
#include <ctype.h>

char s[] = "Hello";
int n = strlen(s);                 // 5, the count before '\0'
for (int i = 0; i < n; i++)        // call strlen ONCE, not in the loop condition
{
    printf("%c", toupper(s[i]));
}
```

Because chars are numbers, the Caesar formula from week 2 works directly in C:

```c
char shifted = (c - 'a' + key) % 26 + 'a';
```

## Comparing strings: not with ==

```c
if (s == t)            // compares ADDRESSES, almost always wrong
if (strcmp(s, t) == 0) // compares contents character by character, correct
```

You'll see exactly why in the next lesson.

## Command-line arguments

```c
int main(int argc, char *argv[])
{
    if (argc != 2)
    {
        printf("Usage: ./caesar key\n");
        return 1;               // a non-zero exit code means an error
    }
    int key = atoi(argv[1]);    // argv[0] is the program name
    ...
}
```

Running `./caesar 13` gives `argc` = 2, `argv[0]` = "./caesar" and `argv[1]` = "13".

## Validating input properly

For the Substitution exercise, check that the key has exactly 26 characters, that all of them are letters, and that there are **no duplicates**. A `bool seen[26]` array indexed by `toupper(c) - 'A'` checks duplicates in O(n). That's a tiny hash table, which you'll generalize in week 6.

:::takeaways
- An array is a fixed-size block of side-by-side values with O(1) indexing.
- C arrays don't know their length and don't check bounds.
- Strings are char arrays ending in `'\0'`. "HI!" takes 4 bytes.
- Compare strings with `strcmp`, never `==`.
:::

## Check yourself

??? How many bytes does `char word[] = "cat";` use?
4: 'c', 'a', 't' and the '\0' terminator.

??? What does `argc` equal for `./prog a b`?
3. The program name counts as argv[0].

??? Why is `for (int i = 0; i < strlen(s); i++)` inefficient?
strlen walks the whole string every time the condition is checked, making the loop O(n²).
