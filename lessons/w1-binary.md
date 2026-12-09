Everything a computer stores, whether a number, a letter, a photo or this sentence, is ultimately a long row of switches that are either **off (0)** or **on (1)**. One switch is a **bit**. Learning to read bits is the first step to understanding everything else in this course.

## Counting in binary

You already know *decimal* (base 10). In `472`, each position is worth 10 times the one to its right:

| Position value | 100 | 10 | 1 |
|---|---|---|---|
| Digit | 4 | 7 | 2 |

So 472 = 4×100 + 7×10 + 2×1. **Binary (base 2)** works the same way, but each position is worth 2× the one to its right, and the only digits are 0 and 1:

| Position value | 8 | 4 | 2 | 1 |
|---|---|---|---|---|
| Bits | 1 | 1 | 0 | 1 |

`1101` in binary = 8 + 4 + 0 + 1 = **13**.

### Decimal → binary (repeated division)

Divide by 2 and write down the remainders, then read them **bottom to top**. For 13: 13÷2 = 6 r **1**, 6÷2 = 3 r **0**, 3÷2 = 1 r **1**, 1÷2 = 0 r **1** → `1101`.

Another way is to subtract the biggest power of two that fits. 200 = 128 + 64 + 8 → `11001000`.

## Bytes and how big numbers get

A **byte** is 8 bits, so it holds 2⁸ = 256 different values (0–255). With *n* bits you can represent 2ⁿ values. This is why a 32-bit number tops out around 4.29 billion, and why old games had a maximum score of 255.

## Hexadecimal: binary for humans

Long rows of bits are hard to read, so programmers use **hexadecimal (base 16)**, with the digits `0–9` and `A–F` (A=10 … F=15). One hex digit = exactly 4 bits, so one byte = exactly 2 hex digits:

```text
200 = 1100 1000 = C 8 = 0xC8
```

You'll see hex everywhere: colors (`#FF8800` is red=255, green=136, blue=0), memory addresses (`0x7ffe…`) and Git commit IDs.

## Text: ASCII and Unicode

Text is stored as numbers too, using an agreed table. **ASCII** (1960s) mapped 128 characters: `A` = 65, `a` = 97, `0` = 48, space = 32. Try it in Python:

```python
print(ord("A"))   # 65
print(chr(97))    # a
```

ASCII has no `é`, `中` or `😀`. **Unicode** gives every character in every language a number (a *code point*), and **UTF-8** is the most common way to store those numbers as bytes. It uses 1 byte for ASCII characters and up to 4 bytes for others:

```python
print("A".encode("utf-8"))   # b'A'                (1 byte)
print("é".encode("utf-8"))   # b'\xc3\xa9'         (2 bytes)
print("😀".encode("utf-8"))  # b'\xf0\x9f\x98\x80' (4 bytes)
```

:::warn
"Length of a string" and "number of bytes" are not the same thing. `len("😀")` is 1 character but 4 bytes. Many real-world bugs come from mixing these up.
:::

## Why 0.1 + 0.2 != 0.3

```python
>>> 0.1 + 0.2
0.30000000000000004
```

Decimal numbers with a fractional part are stored as **floating point** numbers (the IEEE 754 standard): a binary fraction with limited precision. In decimal, 1/3 = 0.3333… never ends. In binary, 1/10 never ends either, so 0.1 is stored as the *closest possible* value, which is slightly off. Adding two slightly-wrong values gives a slightly-wrong answer.

The practical rules:
- Never compare floats with `==`. Use `abs(a - b) < 1e-9` or `math.isclose(a, b)`.
- Never store money as floats. Use whole cents (integers) or the `decimal` module.

## Images and sound

- An image is a grid of **pixels**. Each pixel is usually 3 bytes: red, green, blue (0–255 each). A 1920×1080 photo = about 6 million bytes before compression.
- Sound is a list of **samples**: air-pressure measurements taken 44,100 times per second for CD audio.

The same bits mean different things depending on how a program **interprets** them. That idea, data + interpretation, comes back again and again in this course.

:::takeaways
- A bit is 0/1. A byte is 8 bits = 256 values. *n* bits = 2ⁿ values.
- Binary and hex are just other ways to write the same numbers. 1 hex digit = 4 bits.
- Text is stored as numbers: Unicode assigns them, UTF-8 encodes them as 1–4 bytes.
- Floats are approximations. Don't compare them with `==`, and don't use them for money.
:::

## Check yourself

??? What is the binary for 37?
`100101`: 32 + 4 + 1.

??? How many different values can 10 bits represent?
2¹⁰ = 1024.

??? What decimal number is 0xFF?
15×16 + 15 = 255, the largest value one byte can hold.

??? Why does `len("héllo")` give 5 but its UTF-8 encoding is 6 bytes?
`é` takes 2 bytes in UTF-8, while every other letter takes 1.
