Every byte of memory has an **address**, a number like `0x7ffd5c3a`. A **pointer** is a variable that stores an address. Pointers are why C is powerful, and why it's famous for crashes. Once you understand them, Python's references, aliasing and "pass by object reference" will all make sense.

## & and *

```c
int n = 50;
int *p = &n;      // p is a "pointer to int" and holds the ADDRESS of n

printf("%i\n", n);    // 50
printf("%p\n", &n);   // 0x7ffd5c3a (some address)
printf("%p\n", p);    // the same address
printf("%i\n", *p);   // 50: *p means "go to the address in p" (dereference)

*p = 99;              // change the value AT that address
printf("%i\n", n);    // 99!
```

- `&x` means "the address of x".
- `*p` means "the value at address p" (in an expression). In a declaration, `int *p` means "p is a pointer to int".

```text
   n (at 0x123)           p (at 0x456)
  ┌──────┐               ┌──────────┐
  │  99  │ ◀──────────── │  0x123   │
  └──────┘               └──────────┘
```

A pointer is usually 8 bytes on a 64-bit system, whatever type it points to.

## Why swap(int a, int b) can't work

```c
void swap(int a, int b)      // receives COPIES of the values
{
    int tmp = a;
    a = b;
    b = tmp;                 // only the copies are swapped
}
```

C passes arguments **by value**: the function gets its own copies, in its own stack frame, and they vanish when it returns. The fix is to pass **addresses**:

```c
void swap(int *a, int *b)
{
    int tmp = *a;
    *a = *b;
    *b = tmp;
}

int x = 1, y = 2;
swap(&x, &y);     // now x == 2 and y == 1
```

This is also how `scanf("%i", &n)` writes into your variable.

## Strings are really char *

```c
char *s = "HI!";
```

`s` just holds the address of the first character, `'H'`. That's why `s == t` compares addresses: two different strings with identical letters live at different addresses. And that's why copying a string requires copying the bytes:

```c
char *t = s;          // NOT a copy: t and s point to the same bytes (aliasing!)
```

Sound familiar? It's exactly what `b = a` does with Python lists. Python variables are, under the hood, pointers to objects.

## Pointer arithmetic

```c
char *s = "HI!";
printf("%c\n", *s);        // H
printf("%c\n", *(s + 1));  // I
printf("%c\n", *(s + 2));  // !
```

`s[i]` is literally shorthand for `*(s + i)`. When you add 1 to an `int *`, the address moves forward by `sizeof(int)` (4 bytes), so it lands on the next int.

## Stack vs heap

A running program's memory is split into regions:

```text
┌──────────────┐ high addresses
│    stack     │  local variables and function frames; grows ↓; freed automatically on return
│      ↓       │
│              │
│      ↑       │
│    heap      │  memory you request with malloc; grows ↑; YOU must free it
├──────────────┤
│ globals/data │
│ machine code │
└──────────────┘ low addresses
```

- **Stack**: fast and automatic, but small (a few MB), and the memory disappears when the function returns. Never return a pointer to a local variable!
- **Heap**: large and lives until you `free` it. That's the next lesson.

Infinite recursion fills the stack until it hits the heap: a **stack overflow**.

## NULL

`NULL` is the address 0, meaning "points to nothing". Dereferencing NULL crashes the program (a segmentation fault). Always check pointers that might be NULL, especially values returned by `malloc` and `fopen`.

:::takeaways
- `&x` gives x's address. `*p` follows an address to its value.
- C passes copies. To let a function change your variable, pass its address.
- `char *` is a string. `s[i]` is `*(s + i)`.
- Stack memory is automatic and short-lived. Heap memory is manual and long-lived.
:::

## Check yourself

??? After `int a = 5; int *p = &a; *p = *p + 1;`, what is a?
6.

??? Why can't a function return the address of its own local variable?
The local lives in the function's stack frame, which is reclaimed when the function returns, so the pointer would be left dangling.

??? What does `s == t` compare when both are `char *`?
Their addresses, not the characters.
