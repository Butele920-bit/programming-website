Text processing is everywhere: user input, files, web pages, data. Python strings are **sequences of characters** with a huge toolbox of methods.

## Indexing and slicing

```python
s = "PYTHON"
#    012345      positive indexes
#   -654321      negative indexes (count from the end)
s[0]      # 'P'
s[-1]     # 'N'   last character
s[1:4]    # 'YTH' start included, stop excluded
s[:2]     # 'PY'
s[3:]     # 'HON'
s[::2]    # 'PTO' every 2nd character
s[::-1]   # 'NOHTYP' reversed
len(s)    # 6
s[6]      # IndexError: valid indexes are 0..5
```

Slicing never raises an error. `s[2:100]` just gives you what exists.

## Strings are immutable

```python
s = "cat"
s[0] = "b"        # TypeError: 'str' object does not support item assignment
s = "b" + s[1:]   # create a NEW string and rebind the name → "bat"
```

Every string "change" actually creates a new string. Building a big string with `+=` in a loop is therefore slow. Collect the pieces in a list and use `"".join(parts)`.

## Essential methods

```python
"  Hello  ".strip()             # 'Hello'
"Hello".lower()                 # 'hello'
"a,b,c".split(",")              # ['a', 'b', 'c']
" ".join(["a", "b", "c"])       # 'a b c'
"banana".replace("a", "o")      # 'bonono'
"banana".find("an")             # 1    (-1 if not found)
"banana".count("a")             # 3
"hello".startswith("he")        # True
"42".isdigit()                  # True
"an" in "banana"                # True
```

Methods return **new** strings. `name.lower()` alone does nothing useful. You need `name = name.lower()`.

## Looping over strings

```python
for ch in "hello":
    print(ch)

for i, ch in enumerate("hello"):   # index and character together
    print(i, ch)
```

## Characters are numbers (remember week 1)

`ord("a")` → 97 and `chr(97)` → `'a'`. This is the key to the **Caesar cipher**: shift each letter forward by *k*, wrapping z back to a.

```python
def shift_letter(ch, k):
    if not ch.isalpha():
        return ch                    # leave spaces and punctuation alone
    base = ord("a") if ch.islower() else ord("A")
    return chr((ord(ch) - base + k) % 26 + base)
```

Why `% 26`? Letters are numbered 0–25 after subtracting `base`. Adding *k* might go past 25, and `% 26` wraps it around. This "subtract base, do math, mod, add base" pattern appears in many algorithms.

**Cracking** a Caesar cipher: there are only 26 possible keys, so try them all (*brute force*) and pick the one whose output contains the most common English words.

## Counting word frequency

```python
text = "the cat and the hat"
counts = {}
for word in text.lower().split():
    counts[word] = counts.get(word, 0) + 1
print(counts)   # {'the': 2, 'cat': 1, 'and': 1, 'hat': 1}
```

This uses a **dictionary**, which you'll study properly next week. Real text also needs punctuation stripped: `word.strip(".,!?;:\"'")`.

## Palindromes

```python
def is_palindrome(s):
    cleaned = "".join(ch.lower() for ch in s if ch.isalnum())
    return cleaned == cleaned[::-1]

is_palindrome("A man, a plan, a canal: Panama")   # True
```

:::takeaways
- Index with `s[i]`, slice with `s[start:stop:step]`. Stop is excluded.
- Strings are immutable. Methods return new strings.
- `split` turns text into a list. `join` turns a list back into text.
- Characters are numbers: `ord` and `chr` plus `%` give you ciphers.
:::

## Check yourself

??? What is `"programming"[3:7]`?
`'gram'`: indexes 3, 4, 5, 6.

??? Why doesn't `name.upper()` on its own line change `name`?
Strings are immutable. `upper()` returns a new string, which you must assign: `name = name.upper()`.

??? What does `"-".join("abc")` return?
`'a-b-c'`. A string is a sequence, so join puts the separator between its characters.
