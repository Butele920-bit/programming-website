Stack memory disappears when a function returns, and arrays have a fixed size. To create data that **outlives a function** or whose **size is only known at runtime**, you ask for memory from the **heap**. In C you must also give it back. Forgetting to is the classic C bug.

## malloc and free

```c
#include <stdlib.h>

int *nums = malloc(5 * sizeof(int));   // ask for room for 5 ints (20 bytes)
if (nums == NULL)                      // malloc returns NULL if it fails
{
    return 1;
}
for (int i = 0; i < 5; i++)
{
    nums[i] = i * i;                   // use it like an array
}
free(nums);                            // give it back exactly once
nums = NULL;                           // good habit: no dangling pointer
```

- `malloc(n)` returns the address of **n bytes** of uninitialized memory (it holds garbage values until you write to it). Use `calloc` for zeroed memory.
- **Every `malloc` must have exactly one matching `free`.**

## The four classic memory bugs

| Bug | What happens |
|---|---|
| **Memory leak**: malloc without free | The program's memory use grows until it's killed. Servers that run for weeks die this way. |
| **Use after free**: using memory after `free` | Garbage data, crashes, or security holes |
| **Double free**: calling `free` twice | Corrupts the heap, which may crash later in an unrelated place |
| **Buffer overflow**: writing past the end | Overwrites other data. The #1 historical security hole |

Plus **uninitialized reads**: using a value before it was set, which gives garbage.

## Copying a string correctly

```c
#include <string.h>

char *s = "hi";
char *t = malloc(strlen(s) + 1);   // +1 for the '\0'!
if (t == NULL) return 1;
strcpy(t, s);                      // copy the bytes, including '\0'
t[0] = toupper(t[0]);              // changing t doesn't affect s now
printf("%s %s\n", s, t);           // hi Hi
free(t);
```

Forgetting the `+ 1` is a classic off-by-one buffer overflow.

## A dynamic array that grows

Python lists grow automatically. Here's how that works underneath:

```c
typedef struct
{
    int *data;
    int size;       // items stored
    int capacity;   // room allocated
} IntList;

int push(IntList *list, int value)
{
    if (list->size == list->capacity)
    {
        int new_cap = list->capacity == 0 ? 4 : list->capacity * 2;   // DOUBLE it
        int *bigger = realloc(list->data, new_cap * sizeof(int));
        if (bigger == NULL)
        {
            return 0;        // the old data is still valid; report failure
        }
        list->data = bigger;
        list->capacity = new_cap;
    }
    list->data[list->size++] = value;
    return 1;
}
```

`list->size` is shorthand for `(*list).size`.

Why **double** instead of growing by 1? Copying everything on every push would make n pushes take O(n²) time. Doubling means copies happen rarely: n pushes cost O(n) in total, which is **amortized O(1)** per push. That's exactly what Python's `list.append` does. You'll prove this in week 6.

## Valgrind: your memory detective

```bash
clang -g -Wall -o list list.c
valgrind --leak-check=full ./list
```

Valgrind runs your program and reports every invalid read or write, use of uninitialized memory, and each leaked block, along with the line that allocated it. Your goal is the line:

```text
All heap blocks were freed -- no leaks are possible
```

On macOS, use `leaks --atExit -- ./list` or compile with `-fsanitize=address` (AddressSanitizer works on both macOS and Linux).

## Why Python doesn't make you do this

Python uses **garbage collection**: every object keeps a count of how many names refer to it, and when that count drops to zero the memory is freed automatically. It's convenient and safe, but it adds overhead. That's one reason C is faster and Python is easier.

:::takeaways
- malloc gives heap memory. Check it for NULL, and free it exactly once.
- Leaks, use-after-free, double free and overflows are the classic bugs.
- Allocate `strlen(s) + 1` bytes for a string copy.
- Grow dynamic arrays by doubling for amortized O(1) appends.
- Run Valgrind (or `-fsanitize=address`) on every C program.
:::

## Check yourself

??? Why must you allocate `strlen(s) + 1` bytes to copy s?
strlen doesn't count the '\0' terminator, which also needs a byte.

??? What's a memory leak, and why does it matter for servers?
Memory that was allocated but never freed. Long-running programs keep growing until they run out of memory.

??? Why does doubling capacity make appends amortized O(1)?
Copying happens only at sizes 4, 8, 16…, and the total copying is about 2n for n appends, so the average cost per append is constant.
