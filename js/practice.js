/*
 * practice.js: exercises for every topic, checked automatically in the browser.
 * (The syllabus in syllabus.js is unchanged; this file only adds practice.)
 *
 * Types
 *   py, js   Write code. Hidden tests call your functions.
 *   sql      Write a query. It runs on a real SQLite database (via Python in the browser).
 *   html     Write HTML. Checked by looking at the page structure.
 *   css      Write CSS for the given HTML. Checked by measuring the result.
 *   dom      Write JavaScript for the given HTML. Tests click buttons and read the page.
 *   predict  Read code and type exactly what it prints. Trains you to read code (and check AI code!).
 *   short    Type a short answer or a command.
 *
 * tests: [expression, expected, label?]  The expression runs after your code and must equal expected.
 * `check` is hidden helper code that runs before the tests. In Python tests, `_src` is your code as text.
 * Every solution here is run by tools/check-practice.js to prove the answers are right.
 */
const PRACTICE = {
"w1-binary": [
{ type: "py", title: "Decimal to binary, by hand",
  prompt: "Write `to_binary(n)` that returns the binary digits of a whole number `n ≥ 0` as a string, **without** using `bin()` or `format()`. Repeatedly divide by 2 and collect the remainders.",
  starter: String.raw`
def to_binary(n):
    # your code here
    pass
`,
  tests: [["to_binary(0)", "'0'"], ["to_binary(1)", "'1'"], ["to_binary(5)", "'101'"], ["to_binary(10)", "'1010'"], ["to_binary(255)", "'11111111'"], ["to_binary(2026)", "'11111101010'"],
    ["'bin(' not in _src and 'format(' not in _src", "True", "doesn't use bin() or format()"]],
  hints: ["`n % 2` is the last binary digit and `n // 2` removes it.", "The remainders come out last-digit-first, so build the string from the right: `digit + result`.", "Handle `n == 0` separately, or the loop never runs."],
  solution: String.raw`
def to_binary(n):
    if n == 0:
        return "0"
    digits = ""
    while n > 0:
        digits = str(n % 2) + digits
        n //= 2
    return digits
`,
  explain: "Each `n % 2` gives the lowest bit; dividing by 2 shifts the number right by one bit." },
{ type: "predict", lang: "py", title: "Floats, bytes and hex",
  prompt: "What does this print? Type the output exactly, one line per `print`.",
  code: String.raw`
print(0.1 + 0.2 == 0.3)
print(len("héllo".encode("utf-8")))
print(hex(255), int("ff", 16))
`,
  answer: "False\n6\n0xff 255",
  explain: "0.1 and 0.2 can't be stored exactly in binary, so the sum is 0.30000000000000004. In UTF-8, `é` takes 2 bytes, so 5 characters become 6 bytes. 255 is `ff` in hexadecimal." },
],
"w1-cpu": [
{ type: "py", title: "Human-readable sizes",
  prompt: "Write `human_bytes(n)` that turns a number of bytes into text. Below 1024 it returns e.g. `'500 B'`. Otherwise divide by 1024 until the number is below 1024 (or you reach TB) and show one decimal: `'1.5 KB'`, `'1.0 MB'`, `'2.0 GB'`, `'1.0 TB'`.",
  starter: String.raw`
def human_bytes(n):
    pass
`,
  tests: [["human_bytes(500)", "'500 B'"], ["human_bytes(1536)", "'1.5 KB'"], ["human_bytes(1048576)", "'1.0 MB'"], ["human_bytes(3 * 1024**3 // 2)", "'1.5 GB'"], ["human_bytes(1024**4)", "'1.0 TB'"], ["human_bytes(5 * 1024**5)", "'5120.0 TB'"]],
  hints: ["Keep a list of units: `['KB', 'MB', 'GB', 'TB']`.", "Use an f-string with `:.1f` for one decimal place."],
  solution: String.raw`
def human_bytes(n):
    if n < 1024:
        return f"{n} B"
    size = n / 1024
    for unit in ["KB", "MB", "GB", "TB"]:
        if size < 1024 or unit == "TB":
            return f"{size:.1f} {unit}"
        size /= 1024
`,
  explain: "Memory and storage sizes grow by factors of 1024 (2¹⁰). TB is the largest unit, so huge numbers stay in TB." },
{ type: "short", title: "Which program is running?",
  prompt: "In the terminal (macOS or Linux), what command prints a one-time list of **every** running process, from all users?",
  accept: ["^ps\\s+(aux|-ef|-e|-A|ax)$"], answer: "ps aux",
  explain: "`ps aux` (or `ps -ef`) lists every process with its ID, CPU and memory use. `top` shows a live, updating view." },
],
"w1-shell": [
{ type: "short", title: "Count the lines",
  prompt: "Type the command that prints how many lines are in the file `notes.txt`.",
  accept: ["^wc\\s+-l\\s+(<\\s*)?notes\\.txt$", "^cat\\s+notes\\.txt\\s*\\|\\s*wc\\s+-l$", "^wc\\s+--lines\\s+notes\\.txt$"], answer: "wc -l notes.txt",
  explain: "`wc` counts words, lines and bytes. `-l` asks for lines only." },
{ type: "short", title: "Search inside a file",
  prompt: "Type the command that shows every line of `app.log` containing the word `error`, **ignoring upper/lower case**.",
  accept: ["^grep\\s+(-i|--ignore-case)\\s+(error|\"error\"|'error')\\s+app\\.log$", "^grep\\s+(error|\"error\"|'error')\\s+(-i|--ignore-case)\\s+app\\.log$"], answer: "grep -i error app.log",
  explain: "`grep PATTERN FILE` prints matching lines. `-i` makes it case-insensitive. Add `-n` to show line numbers." },
{ type: "predict", lang: "sh", title: "Quotes in the shell",
  prompt: "What does this shell script print?",
  code: String.raw`
x=5
echo "$x apples"
echo '$x apples'
echo "a b  c" | wc -w
`,
  answer: "5 apples\n$x apples\n3",
  explain: "Double quotes expand variables, single quotes don't. `wc -w` counts words: a, b and c." },
],
"w1-git": [
{ type: "short", title: "A new branch",
  prompt: "Type one Git command that **creates** a branch called `feature` and **switches** to it.",
  accept: ["^git\\s+switch\\s+(-c|--create)\\s+feature$", "^git\\s+checkout\\s+-b\\s+feature$"], answer: "git switch -c feature",
  explain: "`git switch -c feature` (newer) and `git checkout -b feature` (older) both create the branch and move you onto it." },
{ type: "short", title: "Unstage a file",
  prompt: "You ran `git add app.js` by mistake. Type the command that removes it from the staging area but **keeps your changes** in the file.",
  accept: ["^git\\s+restore\\s+--staged\\s+app\\.js$", "^git\\s+reset\\s+(HEAD\\s+)?(--\\s+)?app\\.js$"], answer: "git restore --staged app.js",
  explain: "`git restore --staged` moves the file out of the next commit. Your edits stay. (`git reset app.js` does the same.)" },
{ type: "short", title: "Recent history",
  prompt: "Type the command that shows the **last 5 commits**, **one line each**.",
  accept: ["^git\\s+log\\s+(--oneline\\s+(-5|-n\\s*5|--max-count=5)|(-5|-n\\s*5|--max-count=5)\\s+--oneline)$"], answer: "git log --oneline -5",
  explain: "`--oneline` shows the short hash and message. `-5` limits it to five commits." },
],
"w1-editor": [
{ type: "short", title: "Open the folder",
  prompt: "In a terminal inside your project folder, what command opens **the whole folder** in VS Code?",
  accept: ["^code\\s+\\.$", "^code\\s+\\./?$"], answer: "code .",
  explain: "`.` means \"this folder\". If `code` isn't found, run *Shell Command: Install 'code' command in PATH* from VS Code's command palette." },
{ type: "py", title: "Fix the indentation bug",
  prompt: "This function should count the vowels in a word, but it returns too early. Find and fix the bug (it's one line in the wrong place).",
  starter: String.raw`
def count_vowels(word):
    count = 0
    for ch in word.lower():
        if ch in "aeiou":
            count += 1
        return count
`,
  tests: [["count_vowels('banana')", "3"], ["count_vowels('sky')", "0"], ["count_vowels('AEIOU')", "5"], ["count_vowels('')", "0"]],
  hints: ["Where does `return` sit? Inside the loop or after it?", "In Python, indentation decides which block a line belongs to."],
  solution: String.raw`
def count_vowels(word):
    count = 0
    for ch in word.lower():
        if ch in "aeiou":
            count += 1
    return count
`,
  explain: "`return` was indented inside the loop, so the function stopped after the first letter. A good editor highlights the block each line belongs to." },
],
"w2-vars": [
{ type: "py", title: "Temperature and tips",
  prompt: "Write two functions:\n\n- `c_to_f(c)` converts Celsius to Fahrenheit: F = C × 9/5 + 32.\n- `tip(amount, percent)` returns the tip, **rounded to 2 decimals**.",
  starter: String.raw`
def c_to_f(c):
    pass

def tip(amount, percent):
    pass
`,
  tests: [["c_to_f(0)", "32"], ["c_to_f(100)", "212"], ["c_to_f(-40)", "-40"], ["c_to_f(37)", "98.6"], ["c_to_f(36.6)", "97.88000000000001", "c_to_f(36.6) (floating point!)"], ["tip(50, 20)", "10.0"], ["tip(19.99, 15)", "3.0"], ["tip(0, 15)", "0"]],
  hints: ["`round(x, 2)` rounds to two decimals.", "For c_to_f, multiply first: `c * 9 / 5 + 32`."],
  solution: String.raw`
def c_to_f(c):
    return c * 9 / 5 + 32

def tip(amount, percent):
    return round(amount * percent / 100, 2)
`,
  explain: "36.6 × 9 / 5 isn't exact in binary floating point, which is why one test expects 97.88000000000001. Real code keeps full precision and rounds only when *displaying* a number." },
{ type: "predict", lang: "py", title: "Division and types",
  prompt: "What does this print?",
  code: String.raw`
print(7 // 2, 7 % 2, -7 // 2)
print(type(6 / 3).__name__, 6 / 3)
print("3" + "4", 3 + 4, "ab" * 3)
`,
  answer: "3 1 -4\nfloat 2.0\n34 7 ababab",
  explain: "`//` rounds **down** (towards −∞), so −7 // 2 is −4. `/` always gives a float. `+` joins strings and `*` repeats them." },
],
"w2-control": [
{ type: "py", title: "FizzBuzz",
  prompt: "Write `fizzbuzz(n)` that returns a **list of strings** for the numbers 1 to n: `'Fizz'` for multiples of 3, `'Buzz'` for multiples of 5, `'FizzBuzz'` for both, otherwise the number as a string.",
  starter: String.raw`
def fizzbuzz(n):
    result = []
    # your loop here
    return result
`,
  tests: [["fizzbuzz(5)", "['1', '2', 'Fizz', '4', 'Buzz']"], ["fizzbuzz(15)[-1]", "'FizzBuzz'"], ["len(fizzbuzz(100))", "100"], ["fizzbuzz(0)", "[]"], ["fizzbuzz(30).count('FizzBuzz')", "2"]],
  hints: ["Check `i % 15 == 0` (both) **before** checking 3 or 5.", "Use `range(1, n + 1)` to include n."],
  solution: String.raw`
def fizzbuzz(n):
    result = []
    for i in range(1, n + 1):
        if i % 15 == 0:
            result.append("FizzBuzz")
        elif i % 3 == 0:
            result.append("Fizz")
        elif i % 5 == 0:
            result.append("Buzz")
        else:
            result.append(str(i))
    return result
`,
  explain: "The order of the `if` checks matters: the most specific case must come first." },
{ type: "predict", lang: "py", title: "break, continue and else",
  prompt: "What does this print?",
  code: String.raw`
for i in range(5):
    if i == 1:
        continue
    if i == 3:
        break
    print(i)
else:
    print("done")
print("end", i)
`,
  answer: "0\n2\nend 3",
  explain: "`continue` skips 1. `break` stops at 3. A loop's `else` runs only if the loop **wasn't** broken, so \"done\" is never printed. `i` keeps its last value, 3." },
],
"w2-strings": [
{ type: "py", title: "Palindromes",
  prompt: "Write `is_palindrome(s)` that returns `True` if `s` reads the same backwards, **ignoring case and anything that isn't a letter or digit**.",
  starter: String.raw`
def is_palindrome(s):
    pass
`,
  tests: [["is_palindrome('Racecar')", "True"], ["is_palindrome('A man, a plan, a canal: Panama')", "True"], ["is_palindrome('hello')", "False"], ["is_palindrome('')", "True"], ["is_palindrome('No lemon, no melon')", "True"], ["is_palindrome('ab')", "False"]],
  hints: ["Build a cleaned string: keep characters where `ch.isalnum()` is true, lower-cased.", "A string `t` is a palindrome when `t == t[::-1]`."],
  solution: String.raw`
def is_palindrome(s):
    t = "".join(ch.lower() for ch in s if ch.isalnum())
    return t == t[::-1]
`,
  explain: "Clean first, then compare with the reversed string. `[::-1]` is a slice with step −1." },
{ type: "py", title: "Caesar cipher",
  prompt: "Write `caesar(text, shift)` that shifts every letter by `shift` places, wrapping around (z → a), **keeping upper/lower case**, and leaving other characters unchanged. A negative shift decrypts.",
  starter: String.raw`
def caesar(text, shift):
    pass
`,
  tests: [["caesar('abc', 1)", "'bcd'"], ["caesar('xyz', 3)", "'abc'"], ["caesar('Hello, World!', 13)", "'Uryyb, Jbeyq!'"], ["caesar(caesar('Secret', 5), -5)", "'Secret'"], ["caesar('abc', 27)", "'bcd'"]],
  hints: ["`ord('a')` is 97. Turn a letter into 0–25 with `ord(ch) - base`.", "Wrap with `% 26`, then turn back with `chr(... + base)`.", "Use `base = ord('A')` for capitals and `ord('a')` for lowercase."],
  solution: String.raw`
def caesar(text, shift):
    out = []
    for ch in text:
        if ch.isalpha() and ch.isascii():
            base = ord("A") if ch.isupper() else ord("a")
            out.append(chr((ord(ch) - base + shift) % 26 + base))
        else:
            out.append(ch)
    return "".join(out)
`,
  explain: "`%` keeps the result in 0–25, even for negative or large shifts. Building a list and joining it once is faster than adding strings in a loop." },
],
"w2-functions": [
{ type: "predict", lang: "py", title: "Scope",
  prompt: "What does this print?",
  code: String.raw`
x = 10

def f():
    x = 20
    return x

def g():
    global x
    x = 30

print(f(), x)
g()
print(x)
`,
  answer: "20 10\n30",
  explain: "Assigning inside `f` creates a new **local** `x`; the global one stays 10. `global x` in `g` makes the assignment change the global." },
{ type: "py", title: "Defaults and errors",
  prompt: "Write `apply_discount(price, percent=10)` that returns the price after the discount. If `percent` is below 0 or above 100, **raise `ValueError`**.",
  starter: String.raw`
def apply_discount(price, percent=10):
    pass
`,
  tests: [["apply_discount(100)", "90.0"], ["apply_discount(80, 25)", "60.0"], ["apply_discount(50, 0)", "50.0"], ["apply_discount(50, 100)", "0.0"], ["raises(lambda: apply_discount(10, 150), ValueError)", "True", "percent=150 raises ValueError"], ["raises(lambda: apply_discount(10, -5), ValueError)", "True", "percent=-5 raises ValueError"]],
  hints: ["`raise ValueError(\"percent must be 0-100\")` stops the function with an error.", "Check the input **first**, then calculate."],
  solution: String.raw`
def apply_discount(price, percent=10):
    if not 0 <= percent <= 100:
        raise ValueError("percent must be between 0 and 100")
    return price * (1 - percent / 100)
`,
  explain: "Validating arguments at the top of a function (a \"guard clause\") keeps bad data from spreading." },
],
"w2-numeric": [
{ type: "py", title: "Square root by bisection",
  prompt: "Write `bisect_sqrt(x)` that finds √x for any `x ≥ 0` using **bisection search**, accurate to within 0.000001. Don't use `**`, `math.sqrt` or `pow`. (Careful: for 0 < x < 1 the root is **bigger** than x.)",
  starter: String.raw`
def bisect_sqrt(x):
    pass
`,
  tests: [["abs(bisect_sqrt(25) - 5) < 1e-5", "True", "√25 ≈ 5"], ["abs(bisect_sqrt(2) - 1.4142135623) < 1e-5", "True", "√2 ≈ 1.41421"], ["abs(bisect_sqrt(0.25) - 0.5) < 1e-5", "True", "√0.25 ≈ 0.5"], ["abs(bisect_sqrt(0)) < 1e-5", "True", "√0 ≈ 0"], ["abs(bisect_sqrt(1e6) - 1000) < 1e-4", "True", "√1,000,000 ≈ 1000"],
    ["'**' not in _src and 'sqrt' not in _src.replace('def bisect_sqrt', '') and 'pow' not in _src", "True", "doesn't use **, sqrt or pow"]],
  hints: ["Search between `low = 0` and `high = max(1, x)`.", "Guess `mid = (low + high) / 2`. If `mid * mid < x`, the answer is above mid.", "Stop when `high - low` is smaller than 1e-7."],
  solution: String.raw`
def bisect_sqrt(x):
    low, high = 0.0, max(1.0, x)
    while high - low > 1e-7:
        mid = (low + high) / 2
        if mid * mid < x:
            low = mid
        else:
            high = mid
    return (low + high) / 2
`,
  explain: "Each step halves the interval, so it takes about log₂(range ÷ 1e-7) steps: only a few dozen even for large numbers." },
{ type: "predict", lang: "py", title: "Rounding surprises",
  prompt: "What does this print?",
  code: String.raw`
print(round(2.5), round(3.5), round(-0.5))
print(round(0.1 + 0.2, 2), int(2.99), int(-2.99))
`,
  answer: "2 4 0\n0.3 2 -2",
  explain: "Python's `round` uses *banker's rounding*: .5 goes to the nearest **even** number. `int()` simply cuts off the decimals (towards zero)." },
],
"w2-debug": [
{ type: "py", title: "Find the off-by-one",
  prompt: "`average` gives wrong answers. Run it, read the test results, and fix the bug.",
  starter: String.raw`
def average(nums):
    total = 0
    for i in range(1, len(nums)):
        total += nums[i]
    return total / len(nums)
`,
  tests: [["average([1, 2, 3])", "2.0"], ["average([5])", "5.0"], ["average([2, 4])", "3.0"], ["average([-1, 1])", "0.0"]],
  hints: ["Which index does `range(1, len(nums))` start at? Which element is skipped?"],
  solution: String.raw`
def average(nums):
    total = 0
    for n in nums:
        total += n
    return total / len(nums)
`,
  explain: "`range(1, ...)` skipped the first element. Looping over the items directly (`for n in nums`) avoids index mistakes. `sum(nums) / len(nums)` is even simpler." },
{ type: "py", title: "Negative numbers",
  prompt: "`find_max` works for positive numbers but fails for negative ones. Fix it.",
  starter: String.raw`
def find_max(nums):
    best = 0
    for n in nums:
        if n > best:
            best = n
    return best
`,
  tests: [["find_max([1, 5, 2])", "5"], ["find_max([-3, -1, -7])", "-1"], ["find_max([0])", "0"], ["find_max([-5])", "-5"]],
  hints: ["What if every number is smaller than the starting value 0?", "Start with the first element instead: `best = nums[0]`."],
  solution: String.raw`
def find_max(nums):
    best = nums[0]
    for n in nums[1:]:
        if n > best:
            best = n
    return best
`,
  explain: "A starting value of 0 is a hidden assumption that the data is positive. Start from real data (or `float('-inf')`)." },
],
"w3-lists": [
{ type: "predict", lang: "py", title: "Aliasing",
  prompt: "What does this print?",
  code: String.raw`
a = [1, 2, 3]
b = a
c = a[:]
b.append(4)
print(a, c)
grid = [[0] * 2] * 2
grid[0][0] = 9
print(grid)
`,
  answer: "[1, 2, 3, 4] [1, 2, 3]\n[[9, 0], [9, 0]]",
  explain: "`b = a` makes a second name for the **same** list; `a[:]` makes a copy. `[[0]*2]*2` repeats a reference to one inner list, so both rows are the same object." },
{ type: "py", title: "A grid with independent rows",
  prompt: "Write `make_grid(rows, cols, fill)` that returns a list of `rows` lists, each with `cols` copies of `fill`. Changing one row must **not** change the others.",
  starter: String.raw`
def make_grid(rows, cols, fill):
    pass
`,
  check: String.raw`
def _independent():
    g = make_grid(3, 2, 0)
    g[0][0] = 1
    return g[1][0] == 0 and g[2][0] == 0
`,
  tests: [["make_grid(2, 3, 0)", "[[0, 0, 0], [0, 0, 0]]"], ["make_grid(1, 1, 'x')", "[['x']]"], ["make_grid(0, 5, 0)", "[]"], ["_independent()", "True", "rows are independent copies"]],
  hints: ["A list comprehension creates a **new** inner list each time: `[... for _ in range(rows)]`."],
  solution: String.raw`
def make_grid(rows, cols, fill):
    return [[fill] * cols for _ in range(rows)]
`,
  explain: "The comprehension runs `[fill] * cols` once per row, so each row is a separate list." },
],
"w3-dicts": [
{ type: "py", title: "Word frequencies",
  prompt: "Write `word_freq(text)` that returns a dictionary mapping each **lower-case** word to how many times it appears. Split on spaces and remove the punctuation `.,!?` from the ends of words.",
  starter: String.raw`
def word_freq(text):
    pass
`,
  tests: [["word_freq('the cat and the hat')", "{'the': 2, 'cat': 1, 'and': 1, 'hat': 1}"], ["word_freq('Hi! hi, HI.')", "{'hi': 3}"], ["word_freq('')", "{}"], ["word_freq('Is it? It is.')", "{'is': 2, 'it': 2}"]],
  hints: ["`word.strip('.,!?').lower()` cleans one word.", "`counts[w] = counts.get(w, 0) + 1` adds one, starting from 0."],
  solution: String.raw`
def word_freq(text):
    counts = {}
    for word in text.split():
        w = word.strip(".,!?").lower()
        if w:
            counts[w] = counts.get(w, 0) + 1
    return counts
`,
  explain: "`dict.get(key, default)` avoids a KeyError for new words. `collections.Counter` does the same job in one line." },
{ type: "py", title: "Group anagrams",
  prompt: "Write `group_anagrams(words)` that returns a dictionary. The key is the word's letters **sorted** (e.g. `'aet'` for \"eat\"), and the value is the list of words with those letters, in their original order.",
  starter: String.raw`
def group_anagrams(words):
    pass
`,
  tests: [["group_anagrams(['eat', 'tea', 'tan', 'nat', 'bat'])", "{'aet': ['eat', 'tea'], 'ant': ['tan', 'nat'], 'abt': ['bat']}"], ["group_anagrams([])", "{}"], ["group_anagrams(['listen', 'silent', 'enlist'])", "{'eilnst': ['listen', 'silent', 'enlist']}"]],
  hints: ["`''.join(sorted(word))` gives the key.", "`groups.setdefault(key, []).append(word)` creates the list the first time."],
  solution: String.raw`
def group_anagrams(words):
    groups = {}
    for w in words:
        key = "".join(sorted(w))
        groups.setdefault(key, []).append(w)
    return groups
`,
  explain: "Anagrams have the same sorted letters, so the sorted string is a perfect dictionary key: the whole job is one pass, O(n·k log k)." },
],
"w3-recursion": [
{ type: "py", title: "Flatten nested lists",
  prompt: "Write a **recursive** `flatten(items)` that turns a list that may contain lists (at any depth) into one flat list.",
  starter: String.raw`
def flatten(items):
    pass
`,
  tests: [["flatten([1, [2, [3, 4]], 5])", "[1, 2, 3, 4, 5]"], ["flatten([])", "[]"], ["flatten([[[]]])", "[]"], ["flatten([[1], [[2]], [[[3]]]])", "[1, 2, 3]"], ["flatten(['a', ['b']])", "['a', 'b']"]],
  hints: ["For each item: if `isinstance(item, list)`, extend the result with `flatten(item)`; otherwise append it.", "The base case is hidden in the loop: a list with no sub-lists needs no recursion."],
  solution: String.raw`
def flatten(items):
    out = []
    for item in items:
        if isinstance(item, list):
            out.extend(flatten(item))
        else:
            out.append(item)
    return out
`,
  explain: "The structure is recursive (lists inside lists), so the code is too: each call handles one level and trusts the recursive call for the rest." },
{ type: "py", title: "All permutations",
  prompt: "Write a **recursive** `permutations(s)` that returns a list of every ordering of the characters in string `s` (any order is fine). `permutations('')` returns `['']`.",
  starter: String.raw`
def permutations(s):
    pass
`,
  tests: [["sorted(permutations('ab'))", "['ab', 'ba']"], ["sorted(permutations('abc'))", "['abc', 'acb', 'bac', 'bca', 'cab', 'cba']"], ["len(permutations('abcd'))", "24"], ["permutations('')", "['']"], ["'itertools' not in _src", "True", "doesn't use itertools"]],
  hints: ["Pick each character in turn to go first: `s[i]`.", "Then add it in front of every permutation of the rest: `s[:i] + s[i+1:]`."],
  solution: String.raw`
def permutations(s):
    if len(s) <= 1:
        return [s]
    result = []
    for i in range(len(s)):
        for rest in permutations(s[:i] + s[i + 1:]):
            result.append(s[i] + rest)
    return result
`,
  explain: "n characters have n! orderings: n choices for the first, times (n−1)! for the rest. That's the recursion." },
],
"w3-exceptions": [
{ type: "py", title: "A safe converter",
  prompt: "Write `safe_int(value, default=None)` that returns `int(value)`, or `default` if the conversion fails with `ValueError` or `TypeError`. Don't catch every exception, only those two.",
  starter: String.raw`
def safe_int(value, default=None):
    pass
`,
  tests: [["safe_int('42')", "42"], ["safe_int('x')", "None"], ["safe_int(None, 0)", "0"], ["safe_int(' 7 ')", "7"], ["safe_int('3.5', -1)", "-1"], ["'except:' not in _src and 'except Exception' not in _src", "True", "catches only specific errors"]],
  hints: ["`except (ValueError, TypeError):` catches two kinds at once."],
  solution: String.raw`
def safe_int(value, default=None):
    try:
        return int(value)
    except (ValueError, TypeError):
        return default
`,
  explain: "A bare `except:` would also hide real bugs (and even Ctrl+C). Catch only what you expect." },
{ type: "predict", lang: "py", title: "try, except, else, finally",
  prompt: "What does this print?",
  code: String.raw`
def f(x):
    try:
        r = 10 / x
    except ZeroDivisionError:
        print("zero")
        return -1
    else:
        print("ok")
        return r
    finally:
        print("finally")

print(f(2))
print(f(0))
`,
  answer: "ok\nfinally\n5.0\nzero\nfinally\n-1",
  explain: "`else` runs when no exception happened. `finally` always runs, **even after `return`**, before the function actually returns." },
],
"w3-testing": [
{ type: "py", title: "Make the tests pass (TDD)",
  prompt: "Test-driven development: the tests come first. Write `is_leap(year)` so these pass:\n\n- divisible by 4 → leap year,\n- except century years (divisible by 100) → not leap,\n- except every 400 years → leap.",
  starter: String.raw`
def is_leap(year):
    pass
`,
  tests: [["is_leap(2024)", "True"], ["is_leap(2023)", "False"], ["is_leap(1900)", "False"], ["is_leap(2000)", "True"], ["is_leap(2100)", "False"], ["is_leap(4)", "True"]],
  hints: ["Write the rule as one expression: `year % 4 == 0 and (year % 100 != 0 or year % 400 == 0)`."],
  solution: String.raw`
def is_leap(year):
    return year % 4 == 0 and (year % 100 != 0 or year % 400 == 0)
`,
  explain: "The edge cases (1900, 2000, 2100) are exactly the tests that catch a too-simple `year % 4 == 0`." },
{ type: "short", title: "The missing edge case",
  prompt: "`def middle(xs): return xs[len(xs) // 2]` works in every test so far. Type a Python value for `xs` that makes it **crash**.",
  accept: ["^\\[\\s*\\]$", "^\\(\\s*\\)$", "^(''|\"\")$"], answer: "[]",
  explain: "An empty list has no middle: `xs[0]` raises IndexError. Empty inputs are the first edge case to test." },
],
"w4-hof": [
{ type: "py", title: "Your own map, filter and reduce",
  prompt: "Write `my_map(f, items)`, `my_filter(pred, items)` and `my_reduce(f, items, initial)` **without** using the built-in `map`, `filter` or `functools.reduce`. The first two return lists.",
  starter: String.raw`
def my_map(f, items):
    pass

def my_filter(pred, items):
    pass

def my_reduce(f, items, initial):
    pass
`,
  tests: [["my_map(lambda x: x * 2, [1, 2, 3])", "[2, 4, 6]"], ["my_filter(lambda x: x % 2 == 0, range(7))", "[0, 2, 4, 6]"], ["my_reduce(lambda a, b: a + b, [1, 2, 3, 4], 0)", "10"], ["my_reduce(lambda a, b: a * b, [], 1)", "1"], ["my_map(str.upper, ['a', 'b'])", "['A', 'B']"],
    ["'map(' not in _src.replace('my_map(', '') and 'filter(' not in _src.replace('my_filter(', '') and 'functools' not in _src", "True", "doesn't use the built-ins"]],
  hints: ["Each is a `for` loop. reduce keeps a running value: `acc = f(acc, item)`."],
  solution: String.raw`
def my_map(f, items):
    return [f(x) for x in items]

def my_filter(pred, items):
    return [x for x in items if pred(x)]

def my_reduce(f, items, initial):
    acc = initial
    for x in items:
        acc = f(acc, x)
    return acc
`,
  explain: "Functions are values: you pass `f` in and call it like any function. That's all a higher-order function is." },
{ type: "py", title: "compose and sort by key",
  prompt: "Write `compose(f, g)` that returns a **new function** computing `f(g(x))`. Then write `by_last_letter(words)` that returns the words sorted by their **last** letter (use `sorted` with `key=`).",
  starter: String.raw`
def compose(f, g):
    pass

def by_last_letter(words):
    pass
`,
  tests: [["compose(lambda x: x + 1, lambda x: x * 2)(5)", "11"], ["compose(len, str.strip)('  hi  ')", "2"], ["compose(str, abs)(-3)", "'3'"], ["by_last_letter(['bob', 'ann', 'cid'])", "['bob', 'cid', 'ann']"], ["by_last_letter([])", "[]"]],
  hints: ["`return lambda x: f(g(x))`", "`sorted(words, key=lambda w: w[-1])`"],
  solution: String.raw`
def compose(f, g):
    return lambda x: f(g(x))

def by_last_letter(words):
    return sorted(words, key=lambda w: w[-1])
`,
  explain: "`compose` returns a function that *remembers* f and g (a closure). `key=` tells `sorted` what to compare." },
],
"w4-closures": [
{ type: "py", title: "A counter closure",
  prompt: "Write `make_counter(start=0)` that returns a function. Each call to that function returns the next number: `start + 1`, `start + 2`, … Two counters must be independent. Don't use global variables.",
  starter: String.raw`
def make_counter(start=0):
    pass
`,
  check: String.raw`
def _two():
    a, b = make_counter(), make_counter(10)
    return [a(), a(), b(), a()]
`,
  tests: [["_two()", "[1, 2, 11, 3]", "two independent counters"], ["(lambda c: (c(), c(), c()))(make_counter(5))", "(6, 7, 8)"], ["'global' not in _src", "True", "no globals"]],
  hints: ["Inside, define `def step():` and use `nonlocal count` to change the outer variable."],
  solution: String.raw`
def make_counter(start=0):
    count = start
    def step():
        nonlocal count
        count += 1
        return count
    return step
`,
  explain: "`step` keeps a reference to its enclosing `count` even after `make_counter` returned. That's a closure. `nonlocal` lets it rebind that variable." },
{ type: "py", title: "A memoize decorator",
  prompt: "Write a decorator `memoize` that remembers the result for each argument, so the decorated function runs **only once per argument**.",
  starter: String.raw`
def memoize(f):
    pass
`,
  check: String.raw`
_calls = []

@memoize
def _square(n):
    _calls.append(n)
    return n * n

def _run():
    return [_square(4), _square(4), _square(5), len(_calls)]

@memoize
def _fib(n):
    return n if n < 2 else _fib(n - 1) + _fib(n - 2)
`,
  tests: [["_run()", "[16, 16, 25, 2]", "second call with 4 uses the saved result"], ["_fib(80)", "23416728348467685", "fast fib(80)"]],
  hints: ["Create a dictionary `cache = {}` inside `memoize`.", "Return a `wrapper(n)` that checks `if n not in cache:` before calling `f`."],
  solution: String.raw`
def memoize(f):
    cache = {}
    def wrapper(n):
        if n not in cache:
            cache[n] = f(n)
        return cache[n]
    return wrapper
`,
  explain: "Without the cache, fib(80) would need about 10¹⁶ calls. With it, each n is computed once. Python has this built in as `functools.cache`." },
],
"w4-oop": [
{ type: "py", title: "A bank account",
  prompt: "Write a class `Account` with:\n\n- `Account(owner)` starting with balance 0,\n- `deposit(amount)`: raises `ValueError` if amount ≤ 0,\n- `withdraw(amount)`: raises `ValueError` if amount ≤ 0 or more than the balance,\n- a `balance` attribute.",
  starter: String.raw`
class Account:
    def __init__(self, owner):
        pass
`,
  check: String.raw`
def _flow():
    a = Account("Ana")
    a.deposit(100)
    a.withdraw(30)
    return (a.owner, a.balance)
`,
  tests: [["_flow()", "('Ana', 70)"], ["Account('Bo').balance", "0"], ["raises(lambda: Account('x').withdraw(1), ValueError)", "True", "can't withdraw more than the balance"], ["raises(lambda: Account('x').deposit(-5), ValueError)", "True", "negative deposit raises"], ["raises(lambda: Account('x').deposit(0), ValueError)", "True", "zero deposit raises"]],
  hints: ["Store state on `self`: `self.owner = owner`, `self.balance = 0`.", "Check for bad input before changing the balance."],
  solution: String.raw`
class Account:
    def __init__(self, owner):
        self.owner = owner
        self.balance = 0

    def deposit(self, amount):
        if amount <= 0:
            raise ValueError("deposit must be positive")
        self.balance += amount

    def withdraw(self, amount):
        if amount <= 0 or amount > self.balance:
            raise ValueError("invalid withdrawal")
        self.balance -= amount
`,
  explain: "The class protects its own rules (no negative deposits, no overdraft), so the rest of the program can't break them." },
{ type: "predict", lang: "py", title: "Class vs instance attributes",
  prompt: "What does this print?",
  code: String.raw`
class Dog:
    tricks = []
    def __init__(self, name):
        self.name = name
    def add(self, trick):
        self.tricks.append(trick)

a = Dog("Rex")
b = Dog("Fido")
a.add("sit")
print(b.tricks, a.tricks is b.tricks)
`,
  answer: "['sit'] True",
  explain: "`tricks` is defined on the **class**, so every dog shares one list. Create it in `__init__` (`self.tricks = []`) to give each dog its own." },
],
"w4-inheritance": [
{ type: "py", title: "A Fraction class",
  prompt: "Write `Fraction(num, den)` that is always stored in **lowest terms** (use `math.gcd`), supports `+` and `==`, and prints as `1/2`.",
  starter: String.raw`
from math import gcd

class Fraction:
    def __init__(self, num, den):
        pass
`,
  tests: [["repr(Fraction(2, 4))", "'1/2'"], ["repr(Fraction(1, 2) + Fraction(1, 3))", "'5/6'"], ["Fraction(1, 2) == Fraction(3, 6)", "True"], ["Fraction(1, 2) == Fraction(2, 3)", "False"], ["repr(Fraction(1, 4) + Fraction(3, 4))", "'1/1'"], ["str(Fraction(6, 8))", "'3/4'"]],
  hints: ["In `__init__`, divide both by `g = gcd(num, den)`.", "a/b + c/d = (ad + cb) / bd.", "Define `__repr__` to return `f\"{self.num}/{self.den}\"`; `str()` uses it too."],
  solution: String.raw`
from math import gcd

class Fraction:
    def __init__(self, num, den):
        g = gcd(num, den)
        self.num, self.den = num // g, den // g

    def __add__(self, other):
        return Fraction(self.num * other.den + other.num * self.den, self.den * other.den)

    def __eq__(self, other):
        return self.num == other.num and self.den == other.den

    def __repr__(self):
        return f"{self.num}/{self.den}"
`,
  explain: "Dunder methods connect your class to Python's syntax: `a + b` calls `a.__add__(b)`, and `==` calls `__eq__`." },
{ type: "predict", lang: "py", title: "Which method runs?",
  prompt: "What does this print?",
  code: String.raw`
class A:
    def hello(self):
        return "A"
    def greet(self):
        return "I am " + self.hello()

class B(A):
    def hello(self):
        return "B"

print(A().greet(), "/", B().greet())
print(isinstance(B(), A), issubclass(A, B))
`,
  answer: "I am A / I am B\nTrue False",
  explain: "`greet` is inherited, but `self.hello()` looks up the method on the actual object, so a B says \"B\" (polymorphism). Every B is an A, not the other way round." },
],
"w4-iter": [
{ type: "py", title: "An endless prime generator",
  prompt: "Write a generator `primes()` that yields 2, 3, 5, 7, 11, … **forever**.",
  starter: String.raw`
def primes():
    pass
`,
  check: String.raw`
from itertools import islice
`,
  tests: [["list(islice(primes(), 10))", "[2, 3, 5, 7, 11, 13, 17, 19, 23, 29]"], ["list(islice(primes(), 1000))[-1]", "7919", "the 1000th prime"]],
  hints: ["Loop `n = 2, 3, 4, …` with `while True`.", "Keep a list of primes found so far; n is prime if no prime p with p*p ≤ n divides it."],
  solution: String.raw`
def primes():
    found = []
    n = 2
    while True:
        if all(n % p for p in found if p * p <= n):
            found.append(n)
            yield n
        n += 1
`,
  explain: "`yield` pauses the function and hands out one value. The caller decides how many to take, so \"forever\" is fine." },
{ type: "predict", lang: "py", title: "Generators are lazy",
  prompt: "What does this print?",
  code: String.raw`
def gen():
    print("start")
    yield 1
    print("middle")
    yield 2

g = gen()
print("created")
print(next(g))
print(sum(g))
`,
  answer: "created\nstart\n1\nmiddle\n2",
  explain: "Calling `gen()` runs **nothing**. Each `next` runs until the next `yield`. `sum` takes the remaining value(s): just 2." },
],
"w5-c": [
{ type: "predict", lang: "c", title: "Integer division in C",
  prompt: "What does this C program print?",
  code: String.raw`
#include <stdio.h>

int main(void)
{
    int a = 7, b = 2;
    printf("%d %d %.1f\n", a / b, a % b, (float) a / b);
    for (int i = 0; i < 4; i++)
    {
        printf("%d", i * i);
    }
    printf("\n");
}
`,
  answer: "3 1 3.5\n0149",
  explain: "Dividing two `int`s throws away the fraction. Casting one side to `float` first gives 3.5. The loop prints 0, 1, 4 and 9 with no spaces." },
{ type: "py", title: "Luhn's algorithm (from CS50 Credit)",
  prompt: "Write `luhn_valid(number)` for a string of digits. Starting from the **second-to-last** digit, double every other digit and add the *digits* of the products. Add the digits that weren't doubled. The number is valid if the total ends in 0.",
  starter: String.raw`
def luhn_valid(number):
    pass
`,
  tests: [["luhn_valid('4003600000000014')", "True", "Visa test number"], ["luhn_valid('4003600000000015')", "False"], ["luhn_valid('378282246310005')", "True", "Amex test number"], ["luhn_valid('79927398713')", "True"], ["luhn_valid('79927398710')", "False"]],
  hints: ["Reverse the string, then use `enumerate`: odd positions (1, 3, 5…) are doubled.", "For a doubled digit d, the sum of its digits is `d // 10 + d % 10`."],
  solution: String.raw`
def luhn_valid(number):
    total = 0
    for i, ch in enumerate(reversed(number)):
        d = int(ch)
        if i % 2 == 1:
            d *= 2
            d = d // 10 + d % 10
        total += d
    return total % 10 == 0
`,
  explain: "Luhn catches any single mistyped digit and most swaps of two neighbours. That's why card numbers use it." },
{ type: "short", title: "Compile it",
  prompt: "Type the command that compiles `hello.c` into a program named `hello`, using `clang` or `gcc`, **with all common warnings turned on**.",
  accept: ["^(gcc|clang|cc)(?=.*\\s-Wall(\\s|$))(?=.*\\s-o\\s+hello(\\s|$))(?=.*\\shello\\.c(\\s|$)).*$"], answer: "clang -Wall -o hello hello.c",
  explain: "`-Wall` turns on warnings that catch many bugs, `-o hello` names the output file. Then run it with `./hello`." },
],
"w5-arrays": [
{ type: "predict", lang: "c", title: "Strings are char arrays",
  prompt: "What does this C program print?",
  code: String.raw`
#include <stdio.h>
#include <string.h>

int main(void)
{
    char s[] = "HELLO";
    printf("%zu %zu\n", strlen(s), sizeof(s));
    s[1] = 'A';
    printf("%s %c %d\n", s, s[4], s[5]);
}
`,
  answer: "5 6\nHALLO O 0",
  explain: "The array holds 5 letters plus the hidden terminating `'\\0'`, so `sizeof` is 6. `s[5]` is that `'\\0'`, whose number is 0." },
{ type: "py", title: "Substitution cipher",
  prompt: "Write `substitute(key, text)`. `key` is 26 letters: the 1st replaces A, the 2nd replaces B, and so on. Keep upper/lower case and leave non-letters alone. If the key isn't exactly 26 **different letters**, raise `ValueError`.",
  starter: String.raw`
def substitute(key, text):
    pass
`,
  tests: [["substitute('VCHPRZGJNTLSKFBDQWAXEUYMOI', 'hello, world')", "'jrssb, ybwsp'"], ["substitute('VCHPRZGJNTLSKFBDQWAXEUYMOI', 'ABC xyz')", "'VCH moi'"], ["raises(lambda: substitute('ABC', 'x'), ValueError)", "True", "short key raises"], ["raises(lambda: substitute('A' * 26, 'x'), ValueError)", "True", "repeated letters raise"], ["raises(lambda: substitute('1BCDEFGHIJKLMNOPQRSTUVWXYZ', 'x'), ValueError)", "True", "non-letters raise"]],
  hints: ["Validate: `len(key) == 26`, `key.isalpha()`, and `len(set(key.upper())) == 26`.", "For a letter `ch`, its index is `ord(ch.upper()) - ord('A')`."],
  solution: String.raw`
def substitute(key, text):
    if len(key) != 26 or not key.isalpha() or len(set(key.upper())) != 26:
        raise ValueError("key must be 26 different letters")
    out = []
    for ch in text:
        if ch.isascii() and ch.isalpha():
            new = key[ord(ch.upper()) - ord("A")]
            out.append(new.upper() if ch.isupper() else new.lower())
        else:
            out.append(ch)
    return "".join(out)
`,
  explain: "Validating input fully before using it is the main lesson of CS50's Substitution, and of all real programs." },
],
"w5-pointers": [
{ type: "predict", lang: "c", title: "Pass by value vs by pointer",
  prompt: "What does this C program print?",
  code: String.raw`
#include <stdio.h>

void f(int x) { x = 100; }
void g(int *x) { *x = 100; }

int main(void)
{
    int a = 1, b = 1;
    f(a);
    g(&b);
    int arr[] = {10, 20, 30};
    int *p = arr;
    printf("%d %d %d %d\n", a, b, *(p + 2), p[1]);
}
`,
  answer: "1 100 30 20",
  explain: "`f` gets a **copy** of a. `g` gets b's address and writes there. `*(p + 2)` and `p[2]` mean the same: pointer arithmetic moves by whole ints." },
{ type: "predict", lang: "c", title: "A pointer to a pointer",
  prompt: "What does this C program print?",
  code: String.raw`
#include <stdio.h>

int main(void)
{
    int x = 5;
    int *p = &x;
    int **pp = &p;
    **pp = 7;
    *p += 1;
    printf("%d %d\n", x, *p == x);
}
`,
  answer: "8 1",
  explain: "`pp` points to `p`, which points to `x`. `**pp = 7` sets x to 7, then `*p += 1` makes it 8. In C, a true comparison is the number 1." },
],
"w5-malloc": [
{ type: "predict", lang: "c", title: "Growing an array",
  prompt: "What does this C program print? (Ignore the space after the last number.)",
  code: String.raw`
#include <stdio.h>
#include <stdlib.h>

int main(void)
{
    int n = 3;
    int *a = malloc(n * sizeof(int));
    for (int i = 0; i < n; i++) a[i] = i + 1;
    int *bigger = realloc(a, 2 * n * sizeof(int));
    if (bigger == NULL) { free(a); return 1; }
    a = bigger;
    for (int i = n; i < 2 * n; i++) a[i] = a[i - n] * 10;
    for (int i = 0; i < 2 * n; i++) printf("%d ", a[i]);
    printf("\n");
    free(a);
}
`,
  answer: "1 2 3 10 20 30",
  explain: "`realloc` keeps the old contents and adds room. Notice the safe pattern: keep the result in a new pointer, so the old memory isn't lost (leaked) if `realloc` fails." },
{ type: "short", title: "Find the leaks",
  prompt: "Type the command that runs `./speller` under Valgrind with **full** memory-leak details.",
  accept: ["^valgrind\\s+--leak-check=full\\s+\\./speller$", "^valgrind\\s+--leak-check=full\\s+--show-leak-kinds=all\\s+\\./speller$"], answer: "valgrind --leak-check=full ./speller",
  explain: "Valgrind watches every `malloc` and `free`. \"definitely lost\" bytes mean memory you allocated and never freed." },
],
"w5-files": [
{ type: "predict", lang: "c", title: "Structs and ->",
  prompt: "What does this C program print?",
  code: String.raw`
#include <stdio.h>

typedef struct
{
    char name[10];
    int age;
} person;

int main(void)
{
    person p[2] = {{"Ana", 30}, {"Bo", 25}};
    person *q = &p[1];
    q->age++;
    printf("%s %d %s %d\n", p[0].name, p[0].age, p[1].name, p[1].age);
}
`,
  answer: "Ana 30 Bo 26",
  explain: "`q->age` is short for `(*q).age`. q points at p[1], so the change is made inside the array itself." },
{ type: "py", title: "Spot a JPEG (from CS50 Recover)",
  prompt: "A JPEG starts with the bytes `0xff 0xd8 0xff`, then a byte whose first 4 bits are `1110` (0xe0 to 0xef). Write `is_jpeg_start(block)` for a `bytes` object.",
  starter: String.raw`
def is_jpeg_start(block):
    pass
`,
  tests: [["is_jpeg_start(bytes([0xff, 0xd8, 0xff, 0xe0, 1, 2]))", "True"], ["is_jpeg_start(bytes([0xff, 0xd8, 0xff, 0xef]))", "True"], ["is_jpeg_start(bytes([0xff, 0xd8, 0xff, 0xf0]))", "False"], ["is_jpeg_start(bytes([0, 0xd8, 0xff, 0xe1]))", "False"], ["is_jpeg_start(b'\\xff\\xd8')", "False", "too short"]],
  hints: ["Indexing `bytes` gives integers: `block[0] == 0xff`.", "`block[3] & 0xf0` keeps the first 4 bits. Compare it with `0xe0`."],
  solution: String.raw`
def is_jpeg_start(block):
    return (len(block) >= 4 and block[0] == 0xff and block[1] == 0xd8
            and block[2] == 0xff and block[3] & 0xf0 == 0xe0)
`,
  explain: "`& 0xf0` is a *bit mask*: it zeroes the last 4 bits, so 0xe0 to 0xef all become 0xe0." },
],
"w6-bigo": [
{ type: "short", title: "Nested loops",
  prompt: "What is the Big-O running time of this code, in terms of n?\n\n```python\nfor i in range(n):\n    for j in range(i):\n        print(i, j)\n```",
  accept: ["^o\\(\\s*n\\s*(\\^\\s*2|²|\\*\\s*n)\\s*\\)$", "^n\\s*(\\^\\s*2|²|\\*\\s*n)$"], answer: "O(n^2)",
  explain: "The inner loop runs 0 + 1 + … + (n−1) = n(n−1)/2 times. Dropping constants and smaller terms leaves O(n²)." },
{ type: "short", title: "Halving",
  prompt: "What is the Big-O running time of this code?\n\n```python\nwhile n > 1:\n    n = n // 2\n```",
  accept: ["^o\\(\\s*log\\s*(\\(\\s*n\\s*\\)|n|₂\\s*n|2\\s*n|_2\\s*n|_2\\s*\\(\\s*n\\s*\\))\\s*\\)$", "^log\\s*n$"], answer: "O(log n)",
  explain: "Each step halves n, so it takes about log₂ n steps to reach 1. Doubling n adds just one step." },
{ type: "py", title: "Count the steps",
  prompt: "Write `count_halvings(n)` that returns how many times you can halve n (with `//`) before it reaches 1. Then notice how slowly it grows.",
  starter: String.raw`
def count_halvings(n):
    pass
`,
  tests: [["count_halvings(1)", "0"], ["count_halvings(8)", "3"], ["count_halvings(1000)", "9"], ["count_halvings(10**6)", "19"], ["count_halvings(2**60)", "60"]],
  hints: ["A `while n > 1:` loop with a counter."],
  solution: String.raw`
def count_halvings(n):
    steps = 0
    while n > 1:
        n //= 2
        steps += 1
    return steps
`,
  explain: "A million needs only 19 halvings. That's why O(log n) algorithms like binary search are so fast." },
],
"w6-search": [
{ type: "py", title: "Binary search",
  prompt: "Write `binary_search(arr, target)` for a **sorted** list. Return the index of `target`, or `-1` if it's not there. It must be O(log n): no `in`, `index()` or full loops.",
  starter: String.raw`
def binary_search(arr, target):
    pass
`,
  tests: [["binary_search([1, 3, 5, 7, 9], 7)", "3"], ["binary_search([1, 3, 5, 7, 9], 1)", "0"], ["binary_search([1, 3, 5, 7, 9], 9)", "4"], ["binary_search([1, 3, 5, 7, 9], 4)", "-1"], ["binary_search([], 1)", "-1"], ["binary_search(list(range(0, 2000000, 2)), 1234568)", "617284"], ["'.index(' not in _src", "True", "doesn't use index()"]],
  hints: ["Keep `lo, hi = 0, len(arr) - 1` and loop `while lo <= hi`.", "Look at `mid = (lo + hi) // 2`. If `arr[mid] < target`, the answer is to the right: `lo = mid + 1`."],
  solution: String.raw`
def binary_search(arr, target):
    lo, hi = 0, len(arr) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if arr[mid] == target:
            return mid
        if arr[mid] < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return -1
`,
  explain: "The invariant: if the target is anywhere, it's between lo and hi. Each step throws away half of that range." },
{ type: "py", title: "First occurrence",
  prompt: "With duplicates, plain binary search may find *any* copy. Write `first_index(arr, target)` that returns the **leftmost** index of `target` in a sorted list (or -1), still in O(log n).",
  starter: String.raw`
def first_index(arr, target):
    pass
`,
  tests: [["first_index([1, 2, 2, 2, 3], 2)", "1"], ["first_index([2, 2, 2], 2)", "0"], ["first_index([1, 1, 2], 2)", "2"], ["first_index([1, 3], 2)", "-1"], ["first_index([], 5)", "-1"], ["first_index([5] * 1000000 + [6], 6)", "1000000"]],
  hints: ["When you find the target, don't stop: remember the index and keep searching to the **left** (`hi = mid - 1`)."],
  solution: String.raw`
def first_index(arr, target):
    lo, hi = 0, len(arr) - 1
    found = -1
    while lo <= hi:
        mid = (lo + hi) // 2
        if arr[mid] < target:
            lo = mid + 1
        else:
            if arr[mid] == target:
                found = mid
            hi = mid - 1
    return found
`,
  explain: "Same halving, different rule when equal. Python's `bisect.bisect_left` does exactly this." },
],
"w6-sort": [
{ type: "py", title: "Insertion sort",
  prompt: "Write `insertion_sort(items)` that returns a **new** sorted list using insertion sort. Don't use `sorted()` or `.sort()`, and don't change the input list.",
  starter: String.raw`
def insertion_sort(items):
    pass
`,
  check: String.raw`
_orig = [3, 1, 2]
_res = insertion_sort(_orig)
`,
  tests: [["insertion_sort([5, 2, 9, 1, 5, 6])", "[1, 2, 5, 5, 6, 9]"], ["insertion_sort([])", "[]"], ["insertion_sort([1])", "[1]"], ["insertion_sort([3, 2, 1])", "[1, 2, 3]"], ["(_res, _orig)", "([1, 2, 3], [3, 1, 2])", "the input list is unchanged"], ["'sorted(' not in _src and '.sort(' not in _src", "True", "doesn't use sorted() or .sort()"]],
  hints: ["Copy first: `a = list(items)`.", "For each i from 1, take `key = a[i]` and shift bigger elements one place right until key fits."],
  solution: String.raw`
def insertion_sort(items):
    a = list(items)
    for i in range(1, len(a)):
        key = a[i]
        j = i - 1
        while j >= 0 and a[j] > key:
            a[j + 1] = a[j]
            j -= 1
        a[j + 1] = key
    return a
`,
  explain: "Insertion sort is O(n²) in general but O(n) on lists that are already nearly sorted." },
{ type: "py", title: "Merge two sorted lists",
  prompt: "Write `merge(a, b)` that combines two **sorted** lists into one sorted list in O(len(a) + len(b)). This is the heart of merge sort. Don't use `sorted`.",
  starter: String.raw`
def merge(a, b):
    pass
`,
  tests: [["merge([1, 4, 7], [2, 3, 8])", "[1, 2, 3, 4, 7, 8]"], ["merge([], [1, 2])", "[1, 2]"], ["merge([1, 2], [])", "[1, 2]"], ["merge([1, 1], [1])", "[1, 1, 1]"], ["merge([5], [1, 2, 3])", "[1, 2, 3, 5]"], ["'sorted(' not in _src and '.sort(' not in _src", "True", "doesn't use sorted() or .sort()"]],
  hints: ["Use two indexes i and j. Repeatedly take the smaller of `a[i]` and `b[j]`.", "When one list runs out, add the rest of the other: `out += a[i:] + b[j:]`."],
  solution: String.raw`
def merge(a, b):
    i = j = 0
    out = []
    while i < len(a) and j < len(b):
        if a[i] <= b[j]:
            out.append(a[i])
            i += 1
        else:
            out.append(b[j])
            j += 1
    return out + a[i:] + b[j:]
`,
  explain: "Each step moves one item into place, so the merge is linear. Merge sort splits in halves (log n levels) and merges each level in O(n): O(n log n)." },
],
"w6-linked": [
{ type: "py", title: "Balanced brackets",
  prompt: "Write `balanced(s)` that returns `True` if every `(`, `[` and `{` in `s` is closed in the right order. Other characters are ignored. Use a **stack**.",
  starter: String.raw`
def balanced(s):
    pass
`,
  tests: [["balanced('{[()]}')", "True"], ["balanced('([)]')", "False"], ["balanced('((')", "False"], ["balanced('')", "True"], ["balanced('f(a[1]) { return; }')", "True"], ["balanced('())')", "False"]],
  hints: ["Push opening brackets onto a list. On a closing bracket, the top of the stack must be its partner.", "At the end, the stack must be empty."],
  solution: String.raw`
def balanced(s):
    pairs = {")": "(", "]": "[", "}": "{"}
    stack = []
    for ch in s:
        if ch in "([{":
            stack.append(ch)
        elif ch in pairs:
            if not stack or stack.pop() != pairs[ch]:
                return False
    return not stack
`,
  explain: "The most recent unclosed bracket must be closed first: last in, first out. That's exactly a stack." },
{ type: "py", title: "Reverse a linked list",
  prompt: "Using the `Node` class below, write `reverse(head)` that reverses the list **in place** and returns the new head. Don't build a Python list.",
  starter: String.raw`
class Node:
    def __init__(self, value, next=None):
        self.value = value
        self.next = next

def reverse(head):
    pass
`,
  check: String.raw`
def _build(xs):
    head = None
    for x in reversed(xs):
        head = Node(x, head)
    return head

def _items(node):
    out = []
    while node:
        out.append(node.value)
        node = node.next
    return out
`,
  tests: [["_items(reverse(_build([1, 2, 3])))", "[1, 2, 3][::-1]"], ["_items(reverse(_build([7])))", "[7]"], ["reverse(None)", "None"], ["_items(reverse(_build(list(range(10000)))))[0]", "9999"]],
  hints: ["Walk the list with `prev = None` and `cur = head`.", "At each node: remember `nxt = cur.next`, point `cur.next = prev`, then move both forward."],
  solution: String.raw`
class Node:
    def __init__(self, value, next=None):
        self.value = value
        self.next = next

def reverse(head):
    prev = None
    cur = head
    while cur:
        nxt = cur.next
        cur.next = prev
        prev, cur = cur, nxt
    return prev
`,
  explain: "Three pointers, one pass, no extra memory. Drawing boxes and arrows on paper is the best way to get this right." },
],
"w6-hash": [
{ type: "py", title: "Build a hash table",
  prompt: "Write a class `HashTable` with 16 **buckets** (a list of lists). `put(key, value)` stores or overwrites, `get(key)` returns the value or `None`. Use `hash(key) % 16` to pick the bucket. Don't use a `dict`.",
  starter: String.raw`
class HashTable:
    def __init__(self):
        self.buckets = [[] for _ in range(16)]
`,
  check: String.raw`
def _try():
    t = HashTable()
    for i in range(100):
        t.put(f"k{i}", i)
    t.put("k5", "five")
    return [t.get("k0"), t.get("k5"), t.get("k99"), t.get("nope"), len(t.buckets)]
`,
  tests: [["_try()", "[0, 'five', 99, None, 16]"], ["'dict' not in _src and '{}' not in _src", "True", "doesn't use a dict"]],
  hints: ["Each bucket is a list of `[key, value]` pairs.", "In `put`, first look for the key in its bucket and overwrite; if it's not there, append."],
  solution: String.raw`
class HashTable:
    def __init__(self):
        self.buckets = [[] for _ in range(16)]

    def _bucket(self, key):
        return self.buckets[hash(key) % len(self.buckets)]

    def put(self, key, value):
        bucket = self._bucket(key)
        for pair in bucket:
            if pair[0] == key:
                pair[1] = value
                return
        bucket.append([key, value])

    def get(self, key):
        for k, v in self._bucket(key):
            if k == key:
                return v
        return None
`,
  explain: "The hash jumps straight to one small bucket instead of searching everything. With more buckets than items, lookups are O(1) on average." },
{ type: "predict", lang: "py", title: "Dictionaries and sets",
  prompt: "What does this print?",
  code: String.raw`
d = {}
d["a"] = 1
d["b"] = 2
d["a"] = 3
print(d, len(d))
s = {3, 1, 3, 2, 1}
print(len(s), 2 in s, "a" in d, 3 in d)
`,
  answer: "{'a': 3, 'b': 2} 2\n3 True True False",
  explain: "Keys are unique: assigning `d['a']` again overwrites it (and it keeps its original position). Sets drop duplicates. `in` on a dict checks **keys**, not values." },
],
"w7-trees": [
{ type: "py", title: "Binary search tree",
  prompt: "Using `Node`, write `insert(root, value)` (returns the root; ignores duplicates), `inorder(root)` (returns a list), and `height(root)` (an empty tree is 0, a single node is 1).",
  starter: String.raw`
class Node:
    def __init__(self, value):
        self.value = value
        self.left = None
        self.right = None

def insert(root, value):
    pass

def inorder(root):
    pass

def height(root):
    pass
`,
  check: String.raw`
def _tree(xs):
    root = None
    for x in xs:
        root = insert(root, x)
    return root
`,
  tests: [["inorder(_tree([5, 3, 8, 1, 4, 9]))", "[1, 3, 4, 5, 8, 9]"], ["inorder(_tree([2, 2, 1]))", "[1, 2]", "duplicates ignored"], ["height(_tree([5, 3, 8, 1]))", "3"], ["height(None)", "0"], ["height(_tree(list(range(10))))", "10", "sorted input makes a tall tree"], ["inorder(None)", "[]"]],
  hints: ["insert: if root is None, return `Node(value)`. Otherwise go left or right and assign the result back: `root.left = insert(root.left, value)`.", "inorder: left subtree, then the node, then right subtree.", "height: `1 + max(height(left), height(right))`."],
  solution: String.raw`
class Node:
    def __init__(self, value):
        self.value = value
        self.left = None
        self.right = None

def insert(root, value):
    if root is None:
        return Node(value)
    if value < root.value:
        root.left = insert(root.left, value)
    elif value > root.value:
        root.right = insert(root.right, value)
    return root

def inorder(root):
    if root is None:
        return []
    return inorder(root.left) + [root.value] + inorder(root.right)

def height(root):
    if root is None:
        return 0
    return 1 + max(height(root.left), height(root.right))
`,
  explain: "In-order traversal of a BST gives sorted output. Inserting sorted data makes a \"tree\" that is really a linked list (height n), which is why balanced trees exist." },
{ type: "predict", lang: "py", title: "Traversal orders",
  prompt: "What does this print?",
  code: String.raw`
class N:
    def __init__(self, v, l=None, r=None):
        self.v, self.l, self.r = v, l, r

def pre(n):
    return [] if n is None else [n.v] + pre(n.l) + pre(n.r)

def post(n):
    return [] if n is None else post(n.l) + post(n.r) + [n.v]

t = N(4, N(2, N(1), N(3)), N(6))
print(pre(t))
print(post(t))
`,
  answer: "[4, 2, 1, 3, 6]\n[1, 3, 2, 6, 4]",
  explain: "Pre-order visits a node **before** its children; post-order **after** them. Post-order is how you'd delete a tree (children first)." },
],
"w7-heaps": [
{ type: "py", title: "The k largest",
  prompt: "Write `k_largest(nums, k)` that returns the k largest numbers in **descending** order, using the `heapq` module (a min-heap of size k).",
  starter: String.raw`
import heapq

def k_largest(nums, k):
    pass
`,
  tests: [["k_largest([5, 1, 9, 3, 7], 2)", "[9, 7]"], ["k_largest([1, 2, 3], 3)", "[3, 2, 1]"], ["k_largest([4, 4, 1], 2)", "[4, 4]"], ["k_largest([], 3)", "[]"], ["k_largest(list(range(100000)), 3)", "[99999, 99998, 99997]"]],
  hints: ["Push each number onto a heap; when it has more than k items, `heapq.heappop` the smallest.", "At the end, sort what's left in reverse. (`heapq.nlargest` is the one-line version.)"],
  solution: String.raw`
import heapq

def k_largest(nums, k):
    heap = []
    for x in nums:
        heapq.heappush(heap, x)
        if len(heap) > k:
            heapq.heappop(heap)
    return sorted(heap, reverse=True)
`,
  explain: "The heap never holds more than k items, so this is O(n log k), much better than sorting everything when k is small." },
{ type: "py", title: "Sift up",
  prompt: "A min-heap is stored in a list: the children of index i are at 2i+1 and 2i+2. Write `heap_push(heap, x)` that appends x and **sifts it up** (swapping with its parent while it's smaller). Don't use `heapq`.",
  starter: String.raw`
def heap_push(heap, x):
    pass
`,
  check: String.raw`
def _is_heap(h):
    return all(h[(i - 1) // 2] <= h[i] for i in range(1, len(h)))

def _build(xs):
    h = []
    for x in xs:
        heap_push(h, x)
    return h
`,
  tests: [["_build([5, 3, 8, 1])[0]", "1", "smallest is at the top"], ["_is_heap(_build([9, 4, 7, 1, 8, 2, 6, 3]))", "True", "heap property holds"], ["sorted(_build([3, 1, 2]))", "[1, 2, 3]", "nothing is lost"], ["'heapq' not in _src", "True", "doesn't use heapq"]],
  hints: ["The parent of index i is `(i - 1) // 2`.", "Loop while `i > 0` and `heap[parent] > heap[i]`: swap, then move i up to parent."],
  solution: String.raw`
def heap_push(heap, x):
    heap.append(x)
    i = len(heap) - 1
    while i > 0:
        parent = (i - 1) // 2
        if heap[parent] <= heap[i]:
            break
        heap[parent], heap[i] = heap[i], heap[parent]
        i = parent
`,
  explain: "The new item moves up at most the height of the tree, log n levels, so a push is O(log n)." },
],
"w7-graphs": [
{ type: "py", title: "Breadth-first order",
  prompt: "`graph` is a dict: node → list of neighbours. Write `bfs_order(graph, start)` that returns the nodes in the order BFS **visits** them (neighbours in the order listed, each node once).",
  starter: String.raw`
from collections import deque

def bfs_order(graph, start):
    pass
`,
  check: String.raw`
_g = {"A": ["B", "C"], "B": ["D"], "C": ["D", "E"], "D": ["F"], "E": ["F"], "F": []}
`,
  tests: [["bfs_order(_g, 'A')", "['A', 'B', 'C', 'D', 'E', 'F']"], ["bfs_order(_g, 'C')", "['C', 'D', 'E', 'F']"], ["bfs_order({'x': []}, 'x')", "['x']"], ["bfs_order({1: [2], 2: [1]}, 1)", "[1, 2]", "cycles don't loop forever"]],
  hints: ["Use a `deque` as the queue and a `seen` set.", "Mark a node as seen when you **add** it to the queue, not when you take it out."],
  solution: String.raw`
from collections import deque

def bfs_order(graph, start):
    seen = {start}
    queue = deque([start])
    order = []
    while queue:
        node = queue.popleft()
        order.append(node)
        for nb in graph[node]:
            if nb not in seen:
                seen.add(nb)
                queue.append(nb)
    return order
`,
  explain: "BFS explores in rings: everything 1 step away, then 2 steps, and so on. That's why it finds shortest paths in unweighted graphs." },
{ type: "py", title: "Escape the maze",
  prompt: "The maze is a list of strings: `#` is a wall, `.` is open, `S` is the start and `E` the exit. Moves are up, down, left and right. Write `maze_steps(maze)` that returns the **fewest** moves from S to E, or -1 if there's no way out.",
  starter: String.raw`
from collections import deque

def maze_steps(maze):
    pass
`,
  check: String.raw`
_m1 = ["S.#",
       ".##",
       "..E"]
_m2 = ["S#E"]
_m3 = ["S....",
       "####.",
       "E....",
       ".###."]
`,
  tests: [["maze_steps(_m1)", "4"], ["maze_steps(_m2)", "-1"], ["maze_steps(_m3)", "10"], ["maze_steps(['SE'])", "1"]],
  hints: ["Find S first with two loops. Run BFS from it, storing `(row, col, distance)` in the queue.", "Check bounds (`0 <= r < len(maze)`) and walls before visiting a neighbour."],
  solution: String.raw`
from collections import deque

def maze_steps(maze):
    rows, cols = len(maze), len(maze[0])
    start = next((r, c) for r in range(rows) for c in range(cols) if maze[r][c] == "S")
    queue = deque([(start[0], start[1], 0)])
    seen = {start}
    while queue:
        r, c, d = queue.popleft()
        if maze[r][c] == "E":
            return d
        for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            nr, nc = r + dr, c + dc
            if 0 <= nr < rows and 0 <= nc < cols and maze[nr][nc] != "#" and (nr, nc) not in seen:
                seen.add((nr, nc))
                queue.append((nr, nc, d + 1))
    return -1
`,
  explain: "A grid is a graph: each open cell is a node and its 4 neighbours are edges. BFS reaches E first by a shortest route." },
],
"w7-shortest": [
{ type: "py", title: "Dijkstra",
  prompt: "`graph` maps each node to a list of `(neighbour, weight)` pairs (weights ≥ 0). Write `dijkstra(graph, source)` that returns a dict of the shortest distance to every **reachable** node.",
  starter: String.raw`
import heapq

def dijkstra(graph, source):
    pass
`,
  check: String.raw`
_g = {
    "A": [("B", 4), ("C", 1)],
    "B": [("D", 1)],
    "C": [("B", 2), ("D", 5)],
    "D": [],
    "X": [("A", 1)],
}
`,
  tests: [["dijkstra(_g, 'A')", "{'A': 0, 'C': 1, 'B': 3, 'D': 4}"], ["dijkstra(_g, 'D')", "{'D': 0}"], ["dijkstra(_g, 'X')['D']", "5"]],
  hints: ["Keep a heap of `(distance, node)`; start with `(0, source)`.", "Pop the closest node. If you've already finalised it, skip it. Otherwise record its distance and push its neighbours with `d + weight`."],
  solution: String.raw`
import heapq

def dijkstra(graph, source):
    dist = {}
    heap = [(0, source)]
    while heap:
        d, node = heapq.heappop(heap)
        if node in dist:
            continue
        dist[node] = d
        for nb, w in graph[node]:
            if nb not in dist:
                heapq.heappush(heap, (d + w, nb))
    return dist
`,
  explain: "The heap always hands out the closest unfinished node. With non-negative weights, nothing found later can be shorter, so its distance is final." },
{ type: "short", title: "Trace it by hand",
  prompt: "Roads: A→B 7, A→C 2, C→B 3, B→D 1, C→D 8. What is the shortest distance from **A to D**?",
  accept: ["^6$"], answer: "6",
  explain: "A→C (2) → B (2+3 = 5) → D (5+1 = 6). The direct-looking A→C→D costs 10 and A→B→D costs 8." },
],
"w7-dp": [
{ type: "py", title: "Climbing stairs",
  prompt: "You can climb 1 or 2 steps at a time. Write `climb(n)`: the number of different ways to reach step n. (`climb(0)` is 1.) It must handle n = 80 instantly.",
  starter: String.raw`
def climb(n):
    pass
`,
  tests: [["climb(0)", "1"], ["climb(1)", "1"], ["climb(2)", "2"], ["climb(5)", "8"], ["climb(80)", "37889062373143906"]],
  hints: ["To reach step n, your last move came from n−1 or n−2: ways(n) = ways(n−1) + ways(n−2).", "Build up from the bottom with two variables instead of recursion."],
  solution: String.raw`
def climb(n):
    a, b = 1, 1
    for _ in range(n):
        a, b = b, a + b
    return a
`,
  explain: "It's the Fibonacci recurrence. Solving small sub-problems first and reusing them is dynamic programming." },
{ type: "py", title: "Coin change",
  prompt: "Write `min_coins(coins, amount)`: the fewest coins that add up to `amount` (unlimited coins of each value), or -1 if it's impossible.",
  starter: String.raw`
def min_coins(coins, amount):
    pass
`,
  tests: [["min_coins([1, 2, 5], 11)", "3"], ["min_coins([2], 3)", "-1"], ["min_coins([1], 0)", "0"], ["min_coins([1, 3, 4], 6)", "2", "greedy (4+1+1) is wrong here"], ["min_coins([7, 3], 2000)", "288"]],
  hints: ["Make a list `best` of size amount+1, filled with infinity, and `best[0] = 0`.", "For each total t, try every coin c ≤ t: `best[t] = min(best[t], best[t - c] + 1)`."],
  solution: String.raw`
def min_coins(coins, amount):
    INF = float("inf")
    best = [0] + [INF] * amount
    for t in range(1, amount + 1):
        for c in coins:
            if c <= t and best[t - c] + 1 < best[t]:
                best[t] = best[t - c] + 1
    return best[amount] if best[amount] != INF else -1
`,
  explain: "Greedy (always the biggest coin) fails for coins like [1, 3, 4]. DP tries every last coin for every amount: O(amount × coins)." },
{ type: "py", title: "Longest common subsequence",
  prompt: "Write `lcs(a, b)` that returns the **length** of the longest sequence of characters that appears in both strings in the same order (not necessarily next to each other).",
  starter: String.raw`
def lcs(a, b):
    pass
`,
  tests: [["lcs('ABCBDAB', 'BDCABA')", "4"], ["lcs('abc', 'abc')", "3"], ["lcs('abc', 'def')", "0"], ["lcs('', 'abc')", "0"], ["lcs('a' * 300, 'a' * 300)", "300"]],
  hints: ["Use a table `T[i][j]` = LCS of `a[:i]` and `b[:j]`.", "If `a[i-1] == b[j-1]`: `T[i][j] = T[i-1][j-1] + 1`, else the max of the cell above and the cell to the left."],
  solution: String.raw`
def lcs(a, b):
    T = [[0] * (len(b) + 1) for _ in range(len(a) + 1)]
    for i in range(1, len(a) + 1):
        for j in range(1, len(b) + 1):
            if a[i - 1] == b[j - 1]:
                T[i][j] = T[i - 1][j - 1] + 1
            else:
                T[i][j] = max(T[i - 1][j], T[i][j - 1])
    return T[len(a)][len(b)]
`,
  explain: "LCS powers `diff` and Git: the lines two files have in common, in order, are their LCS." },
],
"w8-http": [
{ type: "predict", lang: "js", title: "The parts of a URL",
  prompt: "What does this JavaScript print?",
  code: String.raw`
const u = new URL("https://shop.example.com:8080/items/42?color=red&size=M#reviews");
console.log(u.protocol, u.hostname, u.port);
console.log(u.pathname, u.searchParams.get("size"), u.hash);
`,
  answer: "https: shop.example.com 8080\n/items/42 M #reviews",
  explain: "A URL is scheme, host, port, path, query and fragment. The fragment (`#reviews`) is never sent to the server; this site uses it to choose the page." },
{ type: "short", title: "Status codes",
  prompt: "A `POST /notes` request successfully created a new note. Which HTTP status code should the server answer with? (Just the number.)",
  accept: ["^201(\\s+created)?$"], answer: "201",
  explain: "200 OK is fine for reads, but 201 Created says a new resource exists (often with a `Location` header pointing to it). 4xx means the client made a mistake, 5xx the server." },
{ type: "short", title: "Which method?",
  prompt: "Which HTTP method should a browser use to **fetch** a page, and must never change data on the server?",
  accept: ["^get$"], answer: "GET",
  explain: "GET requests can be cached, bookmarked and repeated safely. Anything that changes data uses POST, PUT, PATCH or DELETE." },
],
"w8-html": [
{ type: "html", title: "A sign-up form",
  prompt: "Write a sign-up `<form>` with an **email** field (`type=\"email\"`), a **password** field, a `<label>` for every field, and a submit `<button>`. The email must be **required**.",
  starter: String.raw`
<form>
  <!-- your fields here -->
</form>
`,
  checks: [["There is a <form>", { sel: "form", min: 1 }], ["An email input", { sel: "form input[type=email]", min: 1 }], ["The email field is required", { sel: "input[type=email][required]", min: 1 }], ["A password input", { sel: "form input[type=password]", min: 1 }], ["Every field has a label", { allLabeled: true }], ["A submit button", { sel: "form button:not([type=button]):not([type=reset]), form input[type=submit]", min: 1 }]],
  solution: String.raw`
<form>
  <label for="email">Email</label>
  <input id="email" name="email" type="email" required>

  <label for="pw">Password</label>
  <input id="pw" name="password" type="password" minlength="8" required>

  <button type="submit">Create account</button>
</form>
`,
  explain: "Labels make fields clickable and readable by screen readers. `type=\"email\"` and `required` give you free validation in the browser (but always validate on the server too)." },
{ type: "html", title: "A semantic page",
  prompt: "Write the skeleton of a page with a `<header>` containing a `<nav>` with **at least 3 links**, a `<main>` with **exactly one** `<h1>` and an image **with alt text**, and a `<footer>`.",
  starter: String.raw`
<!-- your page here -->
`,
  checks: [["A <header>", { sel: "header", min: 1 }], ["A <nav> inside the header with 3+ links", { sel: "header nav a[href]", min: 3 }], ["A <main>", { sel: "main", count: 1 }], ["Exactly one <h1>", { sel: "h1", count: 1 }], ["An image in <main>", { sel: "main img", min: 1 }], ["Every image has alt text", { allAlt: true }], ["A <footer>", { sel: "footer", min: 1 }]],
  solution: String.raw`
<header>
  <nav>
    <a href="/">Home</a>
    <a href="/projects">Projects</a>
    <a href="/about">About</a>
  </nav>
</header>
<main>
  <h1>Hi, I'm learning to code</h1>
  <img src="me.jpg" alt="Me at my desk with a laptop">
  <p>This is my 90-day journey.</p>
</main>
<footer>© 2026</footer>
`,
  explain: "Semantic elements tell browsers, search engines and screen readers what each part *is*, not just how it looks." },
],
"w8-css": [
{ type: "short", title: "Who wins?",
  prompt: "What colour is the text?\n\n```html\n<p id=\"intro\" class=\"lead\">Hi</p>\n```\n\n```css\n#intro { color: red; }\np.lead { color: orange; }\n.lead { color: green; }\np { color: blue; }\n.lead { color: purple; }\n```",
  accept: ["^red$"], answer: "red",
  explain: "Specificity beats order: an id (1,0,0) beats `p.lead` (0,1,1), which beats `.lead` (0,1,0). Order only decides between equal specificities, so the last `.lead` loses to `#intro`." },
{ type: "css", title: "Style a card",
  prompt: "Write CSS so that `.card` has **16px padding**, a **1px solid** border and **8px rounded corners**, and its `h2` is the terracotta colour `#c96442`.",
  html: String.raw`
<div class="card">
  <h2>Week 8</h2>
  <p>HTML and CSS</p>
</div>
`,
  starter: String.raw`
.card {

}
`,
  checks: [["16px padding", { sel: ".card", prop: "padding-top", value: "16px" }], ["16px padding on the left too", { sel: ".card", prop: "padding-left", value: "16px" }], ["1px border", { sel: ".card", prop: "border-top-width", value: "1px" }], ["solid border", { sel: ".card", prop: "border-top-style", value: "solid" }], ["8px rounded corners", { sel: ".card", prop: "border-top-left-radius", value: "8px" }], ["terracotta heading", { sel: ".card h2", prop: "color", value: "rgb(201, 100, 66)" }]],
  solution: String.raw`
.card {
  padding: 16px;
  border: 1px solid #e3e0d5;
  border-radius: 8px;
}
.card h2 {
  color: #c96442;
}
`,
  explain: "`padding` and `border` are shorthands that set all four sides at once. The checks measure the *computed* style, exactly what DevTools shows." },
],
"w8-layout": [
{ type: "css", title: "A Flexbox toolbar",
  prompt: "Make `.bar` a **flex** row with its items pushed to **both ends** (`space-between`), **vertically centred**, with a **12px gap**.",
  html: String.raw`
<div class="bar">
  <strong>Logo</strong>
  <span>Search</span>
  <button>Menu</button>
</div>
`,
  starter: String.raw`
.bar {

}
`,
  checks: [["display: flex", { sel: ".bar", prop: "display", value: "flex" }], ["space-between", { sel: ".bar", prop: "justify-content", value: "space-between" }], ["vertically centred", { sel: ".bar", prop: "align-items", value: "center" }], ["12px gap", { sel: ".bar", prop: "column-gap", value: "12px" }]],
  solution: String.raw`
.bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
}
`,
  explain: "Flexbox lays things out in one direction. `justify-content` works along the row, `align-items` across it." },
{ type: "css", title: "A three-column grid",
  prompt: "Make `.grid` a **grid** with **3 equal columns** and a **16px gap**.",
  html: String.raw`
<div class="grid">
  <div>1</div><div>2</div><div>3</div>
  <div>4</div><div>5</div><div>6</div>
</div>
`,
  starter: String.raw`
.grid {

}
`,
  checks: [["display: grid", { sel: ".grid", prop: "display", value: "grid" }], ["3 equal columns", { sel: ".grid", gridCols: 3 }], ["16px gap between columns", { sel: ".grid", prop: "column-gap", value: "16px" }], ["16px gap between rows", { sel: ".grid", prop: "row-gap", value: "16px" }]],
  solution: String.raw`
.grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
}
`,
  explain: "`1fr` means one share of the free space, so three `1fr` columns are equal. Grid lays things out in two directions at once." },
],
"w8-a11y": [
{ type: "html", title: "Fix the accessibility bugs",
  prompt: "This snippet has 4 accessibility problems: an image without alt text, an input without a label, a clickable `<div>` instead of a real button, and a skipped heading level (h1 → h3). Fix them all.",
  starter: String.raw`
<h1>Contact</h1>
<img src="map.png">
<h3>Send a message</h3>
<input id="msg" type="text">
<div class="btn" onclick="send()">Send</div>
`,
  checks: [["The image has alt text", { allAlt: true }], ["Every field has a label", { allLabeled: true }], ["A real <button> is used", { sel: "button", min: 1 }], ["No clickable <div>", { sel: "div[onclick]", count: 0 }], ["No h3 (use h2 after h1)", { sel: "h3", count: 0 }], ["An h2 exists", { sel: "h2", min: 1 }]],
  solution: String.raw`
<h1>Contact</h1>
<img src="map.png" alt="Map showing our office next to Central Station">
<h2>Send a message</h2>
<label for="msg">Message</label>
<input id="msg" type="text">
<button type="button" onclick="send()">Send</button>
`,
  explain: "A `<div>` can't be reached with the Tab key or pressed with Enter. A `<button>` can, for free. Screen-reader users navigate by headings, so levels shouldn't skip." },
{ type: "short", title: "Name an icon button",
  prompt: "A button contains only an icon: `<button>✕</button>`. Which **attribute** gives it a name (like \"Close\") for screen readers?",
  accept: ["^aria-label$"], answer: "aria-label",
  explain: "`<button aria-label=\"Close\">✕</button>`. Screen readers announce \"Close, button\" instead of a symbol." },
],
"w9-js": [
{ type: "js", title: "Word counts in JavaScript",
  prompt: "Write `wordCount(text)` that returns an **object** mapping each lower-case word to its count. Split on whitespace and ignore empty strings.",
  starter: String.raw`
function wordCount(text) {

}
`,
  tests: [["wordCount('the cat the end')", "({ the: 2, cat: 1, end: 1 })"], ["wordCount('A a A')", "({ a: 3 })"], ["wordCount('')", "({})"], ["wordCount('  spaced   out  ')", "({ spaced: 1, out: 1 })"]],
  hints: ["`text.toLowerCase().split(/\\s+/)` splits on any run of whitespace.", "`counts[w] = (counts[w] || 0) + 1`."],
  solution: String.raw`
function wordCount(text) {
  const counts = {};
  for (const w of text.toLowerCase().split(/\s+/)) {
    if (w) counts[w] = (counts[w] || 0) + 1;
  }
  return counts;
}
`,
  explain: "Same idea as the Python dictionary version. `|| 0` turns `undefined` (a missing key) into 0." },
{ type: "js", title: "Chunk an array",
  prompt: "Write `chunk(arr, size)` that splits an array into groups of `size` (the last group may be smaller). It must not change `arr`.",
  starter: String.raw`
function chunk(arr, size) {

}
`,
  tests: [["chunk([1, 2, 3, 4, 5], 2)", "[[1, 2], [3, 4], [5]]"], ["chunk([1, 2, 3], 3)", "[[1, 2, 3]]"], ["chunk([], 4)", "[]"], ["(() => { const a = [1, 2, 3]; chunk(a, 1); return a; })()", "[1, 2, 3]", "the input is unchanged"]],
  hints: ["Loop `for (let i = 0; i < arr.length; i += size)` and push `arr.slice(i, i + size)`."],
  solution: String.raw`
function chunk(arr, size) {
  const out = [];
  for (let i = 0; i < arr.length; i += size) {
    out.push(arr.slice(i, i + size));
  }
  return out;
}
`,
  explain: "`slice` copies part of an array without changing it; `splice` would change it." },
{ type: "predict", lang: "js", title: "JavaScript surprises",
  prompt: "What does this print? (Arrays are joined with commas here.)",
  code: String.raw`
console.log(0 == "0", 0 === "0", null == undefined);
console.log([1, 2] + [3], typeof null, typeof NaN);
console.log(String([3, 10, 2].sort()), String([3, 10, 2].sort((a, b) => a - b)));
`,
  answer: "true false true\n1,23 object number\n10,2,3 2,3,10",
  explain: "`==` converts types first, `===` doesn't (always use `===`). `+` turns arrays into strings. `sort()` compares as **strings** unless you give it a compare function." },
],
"w9-dom": [
{ type: "dom", title: "A click counter",
  prompt: "When the **+1** button is clicked, increase the number shown in `#count`. The **Reset** button sets it back to 0.",
  html: String.raw`
<p>Clicks: <span id="count">0</span></p>
<button id="inc">+1</button>
<button id="reset">Reset</button>
`,
  starter: String.raw`
const count = document.querySelector("#count");
// your code here
`,
  tests: [["(inc.click(), inc.click(), inc.click(), count.textContent)", "'3'", "three clicks show 3"], ["(reset.click(), count.textContent)", "'0'", "reset shows 0"], ["(inc.click(), count.textContent)", "'1'", "counting starts again"]],
  hints: ["`document.querySelector(\"#inc\").addEventListener(\"click\", () => { ... })`", "Keep the number in a variable and write it with `count.textContent = n`."],
  solution: String.raw`
const count = document.querySelector("#count");
let n = 0;
document.querySelector("#inc").addEventListener("click", () => {
  n++;
  count.textContent = n;
});
document.querySelector("#reset").addEventListener("click", () => {
  n = 0;
  count.textContent = n;
});
`,
  explain: "State lives in a variable, and the page is updated from it. That's the same idea this whole site (and React) is built on." },
{ type: "dom", title: "Add to-dos",
  prompt: "Clicking **Add** appends an `<li>` with the input's text to `#list`, then clears the input. **Ignore** empty or blank input.",
  html: String.raw`
<input id="todo" placeholder="What to do?">
<button id="add">Add</button>
<ul id="list"></ul>
`,
  starter: String.raw`
// your code here
`,
  tests: [["(todo.value = 'Read lesson', add.click(), list.children.length)", "1", "one item added"], ["list.children[0].textContent", "'Read lesson'"], ["todo.value", "''", "input is cleared"], ["(todo.value = '   ', add.click(), list.children.length)", "1", "blank input is ignored"], ["(todo.value = '<b>x</b>', add.click(), list.children[1].textContent)", "'<b>x</b>'", "text is shown as text, not HTML"]],
  hints: ["Create the item with `document.createElement(\"li\")` and set `li.textContent`.", "Never use `innerHTML` with user text: it would run HTML (that's an XSS bug)."],
  solution: String.raw`
const input = document.querySelector("#todo");
const list = document.querySelector("#list");
document.querySelector("#add").addEventListener("click", () => {
  const text = input.value.trim();
  if (!text) return;
  const li = document.createElement("li");
  li.textContent = text;
  list.append(li);
  input.value = "";
});
`,
  explain: "`textContent` treats input as plain text, which is safe. The last test would show bold text if you used `innerHTML`." },
],
"w9-async": [
{ type: "predict", lang: "js", title: "The event loop",
  prompt: "In what order are the letters printed? (One per line.)",
  code: String.raw`
console.log("A");
setTimeout(() => console.log("B"), 0);
Promise.resolve().then(() => console.log("C"));
(async () => {
  console.log("D");
  await null;
  console.log("E");
})();
console.log("F");
`,
  answer: "A\nD\nF\nC\nE\nB",
  explain: "Synchronous code runs first (A, D, F; an async function runs normally until its first `await`). Then all **microtasks** (promise callbacks: C, E), and only then **tasks** like timers (B)." },
{ type: "js", title: "Retry with async/await",
  prompt: "Write `async function retry(fn, times)` that calls the async function `fn()` and returns its result. If it throws, try again, up to `times` attempts in total. If every attempt fails, throw the **last** error.",
  starter: String.raw`
async function retry(fn, times) {

}
`,
  check: String.raw`
function flaky(failures) {
  let calls = 0;
  return async () => {
    calls++;
    if (calls <= failures) throw new Error("fail " + calls);
    return "ok after " + calls;
  };
}
`,
  tests: [["retry(flaky(2), 3)", "'ok after 3'"], ["retry(flaky(0), 1)", "'ok after 1'"], ["retry(flaky(5), 3).catch((e) => e.message)", "'fail 3'", "throws the last error"]],
  hints: ["Use a `for` loop and `try { return await fn(); } catch (e) { last = e; }`.", "After the loop, `throw last;`."],
  solution: String.raw`
async function retry(fn, times) {
  let last;
  for (let i = 0; i < times; i++) {
    try {
      return await fn();
    } catch (e) {
      last = e;
    }
  }
  throw last;
}
`,
  explain: "`return await` inside `try` matters: without `await`, a rejected promise would skip your `catch`." },
],
"w9-fetch": [
{ type: "js", title: "Read JSON safely",
  prompt: "Write `summarize(jsonText)` for weather JSON like `{\"temp\": 12.5, \"wind\": 8}`. Return `\"12.5°C, wind 8 km/h\"`. If the text isn't valid JSON or a field is missing, return `\"No data\"`.",
  starter: String.raw`
function summarize(jsonText) {

}
`,
  tests: [["summarize('{\"temp\": 12.5, \"wind\": 8}')", "'12.5°C, wind 8 km/h'"], ["summarize('{\"temp\": -3, \"wind\": 0}')", "'-3°C, wind 0 km/h'"], ["summarize('not json')", "'No data'"], ["summarize('{\"temp\": 20}')", "'No data'", "missing wind"]],
  hints: ["`JSON.parse` throws on bad input, so wrap it in `try/catch`.", "Check `typeof data.temp === \"number\"` (0 is a valid temperature!)."],
  solution: String.raw`
function summarize(jsonText) {
  try {
    const data = JSON.parse(jsonText);
    if (typeof data.temp !== "number" || typeof data.wind !== "number") return "No data";
    return data.temp + "°C, wind " + data.wind + " km/h";
  } catch {
    return "No data";
  }
}
`,
  explain: "Data from the network can be anything. Parse it inside `try`, then check the shape before you use it." },
{ type: "js", title: "fetch with error handling",
  prompt: "Write `async function getJSON(url, fetchFn)` that calls `fetchFn(url)` (it behaves like `fetch`). If the response isn't OK, throw `new Error(\"HTTP \" + status)`. Otherwise return the parsed JSON. (`fetchFn` is passed in so the tests can fake the network.)",
  starter: String.raw`
async function getJSON(url, fetchFn) {

}
`,
  check: String.raw`
const fake = (status, body) => async (url) => ({ ok: status >= 200 && status < 300, status, json: async () => body, url });
`,
  tests: [["getJSON('/a', fake(200, { n: 1 }))", "({ n: 1 })"], ["getJSON('/a', fake(404, null)).catch((e) => e.message)", "'HTTP 404'"], ["getJSON('/a', fake(500, null)).catch((e) => e.message)", "'HTTP 500'"]],
  hints: ["`const res = await fetchFn(url);`", "`fetch` does NOT throw for 404 or 500. Check `res.ok` yourself."],
  solution: String.raw`
async function getJSON(url, fetchFn) {
  const res = await fetchFn(url);
  if (!res.ok) throw new Error("HTTP " + res.status);
  return res.json();
}
`,
  explain: "The most common fetch bug: forgetting that a 404 still \"succeeds\". Only network failures make fetch reject." },
],
"w9-storage": [
{ type: "js", title: "Save and load to-dos",
  prompt: "Write `save(storage, todos)` and `load(storage)`. They store the array under the key `\"todos\"` as JSON. `load` returns `[]` if nothing is saved **or** the saved text is broken. (`storage` works like `localStorage`.)",
  starter: String.raw`
function save(storage, todos) {

}

function load(storage) {

}
`,
  check: String.raw`
function fakeStorage() {
  const data = {};
  return { getItem: (k) => (k in data ? data[k] : null), setItem: (k, v) => { data[k] = String(v); } };
}
`,
  tests: [["(() => { const s = fakeStorage(); save(s, ['a', 'b']); return load(s); })()", "['a', 'b']", "round trip"], ["load(fakeStorage())", "[]", "nothing saved"], ["(() => { const s = fakeStorage(); s.setItem('todos', '{oops'); return load(s); })()", "[]", "broken data"], ["(() => { const s = fakeStorage(); save(s, [{ t: 1 }]); return s.getItem('todos'); })()", "'[{\"t\":1}]'", "stored as JSON text"]],
  hints: ["localStorage only stores strings: `storage.setItem(\"todos\", JSON.stringify(todos))`.", "In `load`, `JSON.parse(storage.getItem(\"todos\")) || []` inside a try/catch."],
  solution: String.raw`
function save(storage, todos) {
  storage.setItem("todos", JSON.stringify(todos));
}

function load(storage) {
  try {
    return JSON.parse(storage.getItem("todos")) || [];
  } catch {
    return [];
  }
}
`,
  explain: "This site's `load()` in app.js does exactly this. Saved data can be old or corrupted, so loading must never crash." },
{ type: "predict", lang: "js", title: "var vs let in loops",
  prompt: "What does this print?",
  code: String.raw`
const fs = [];
for (var i = 0; i < 3; i++) fs.push(() => i);
const gs = [];
for (let j = 0; j < 3; j++) gs.push(() => j);
console.log(fs.map((f) => f()).join(" "), "|", gs.map((g) => g()).join(" "));
`,
  answer: "3 3 3 | 0 1 2",
  explain: "`var` creates one variable for the whole loop, and every closure sees its final value, 3. `let` creates a fresh `j` for each iteration." },
],
"w10-sql": [
{ type: "sql", db: "movies", ordered: true, title: "Filter and sort",
  prompt: "Tables: `movies(id, title, year, rating)`, `people(id, name, born)` and `stars(movie_id, person_id)`.\n\nList the **title and rating** of movies from **2010 or later** with a rating of **at least 8.0**, highest rating first (ties: by title A→Z).",
  starter: "SELECT title, rating FROM movies;",
  solution: "SELECT title, rating FROM movies WHERE year >= 2010 AND rating >= 8.0 ORDER BY rating DESC, title;",
  hints: ["Combine conditions with `WHERE ... AND ...`.", "`ORDER BY rating DESC, title`"],
  explain: "WHERE filters rows, ORDER BY sorts them. Without ORDER BY, SQL gives no guarantee about row order." },
{ type: "sql", db: "movies", ordered: true, title: "Join three tables",
  prompt: "List the **names** of everyone who starred in **Inception**, alphabetically.",
  starter: "SELECT name FROM people;",
  solution: "SELECT people.name FROM people JOIN stars ON stars.person_id = people.id JOIN movies ON movies.id = stars.movie_id WHERE movies.title = 'Inception' ORDER BY people.name;",
  hints: ["`stars` connects the two: `JOIN stars ON stars.person_id = people.id`.", "Then `JOIN movies ON movies.id = stars.movie_id` and filter by title."],
  explain: "A join table (stars) models a many-to-many relationship: a movie has many stars, and a person stars in many movies." },
{ type: "sql", db: "movies", ordered: true, title: "Group and count",
  prompt: "For each **year**, show the year and the **number of movies**, in year order. Only include years with **2 or more** movies.",
  starter: "SELECT year FROM movies;",
  solution: "SELECT year, COUNT(*) FROM movies GROUP BY year HAVING COUNT(*) >= 2 ORDER BY year;",
  hints: ["`GROUP BY year` makes one row per year; `COUNT(*)` counts rows in each group.", "Filter groups with `HAVING`, not `WHERE`."],
  explain: "WHERE filters rows *before* grouping; HAVING filters groups *after*." },
],
"w10-server": [
{ type: "py", title: "A tiny router",
  prompt: "Web frameworks match paths like `/users/<id>`. Write `match(pattern, path)` that returns a dict of the `<parts>` if the path fits the pattern, or `None` if not.",
  starter: String.raw`
def match(pattern, path):
    pass
`,
  tests: [["match('/users/<id>', '/users/42')", "{'id': '42'}"], ["match('/users/<id>', '/users')", "None"], ["match('/', '/')", "{}"], ["match('/posts/<year>/<slug>', '/posts/2026/hello')", "{'year': '2026', 'slug': 'hello'}"], ["match('/about', '/contact')", "None"], ["match('/users/<id>', '/users/42/edit')", "None"]],
  hints: ["Split both on `/` and compare piece by piece. Different lengths can't match.", "A piece like `<id>` matches anything: store it under the name `id`."],
  solution: String.raw`
def match(pattern, path):
    p_parts = pattern.strip("/").split("/")
    parts = path.strip("/").split("/")
    if len(p_parts) != len(parts):
        return None
    params = {}
    for p, actual in zip(p_parts, parts):
        if p.startswith("<") and p.endswith(">"):
            params[p[1:-1]] = actual
        elif p != actual:
            return None
    return params
`,
  explain: "This is what `@app.route(\"/users/<id>\")` does in Flask before calling your function with `id`." },
{ type: "short", title: "Reading form data",
  prompt: "In Flask, a POST request comes from an HTML form with `<input name=\"email\">`. Which expression gets the email value? (Start with `request`.)",
  accept: ["^request\\.form\\[\\s*(['\"])email\\1\\s*\\]$", "^request\\.form\\.get\\(\\s*(['\"])email\\1\\s*\\)$"], answer: "request.form[\"email\"]",
  explain: "`request.form` holds POSTed form fields and `request.args` holds the `?query=string`. `.get()` returns None instead of raising an error when the field is missing." },
],
"w10-rest": [
{ type: "short", title: "Design the endpoint",
  prompt: "In a REST API for notes, what **method and path** would **delete** the note with id 7? (For example: `GET /notes`.)",
  accept: ["^delete\\s+/notes/7$"], answer: "DELETE /notes/7",
  explain: "REST uses the URL for *which* thing (`/notes/7`) and the method for *what to do* (GET, POST, PUT/PATCH, DELETE)." },
{ type: "py", title: "A notes API, without a server",
  prompt: "Write `handle(method, path, body=None)` for an in-memory notes API. It returns `(status, data)`:\n\n- `GET /notes` → `(200, list of notes)`\n- `POST /notes` with body `{'text': ...}` → `(201, new note)`. Notes look like `{'id': 1, 'text': 'hi'}`, with ids 1, 2, 3, …\n- A POST with no text → `(400, None)`\n- `GET /notes/<id>` → `(200, note)` or `(404, None)`\n- `DELETE /notes/<id>` → `(204, None)` or `(404, None)`",
  starter: String.raw`
notes = []
next_id = 1

def handle(method, path, body=None):
    pass
`,
  check: String.raw`
def _flow():
    out = []
    out.append(handle("POST", "/notes", {"text": "buy milk"}))
    out.append(handle("POST", "/notes", {"text": "call mum"}))
    out.append(handle("GET", "/notes/2"))
    out.append(handle("DELETE", "/notes/1"))
    out.append(handle("GET", "/notes"))
    out.append(handle("GET", "/notes/1"))
    out.append(handle("DELETE", "/notes/9"))
    out.append(handle("POST", "/notes", {}))
    return out
`,
  tests: [["_flow()", "[(201, {'id': 1, 'text': 'buy milk'}), (201, {'id': 2, 'text': 'call mum'}), (200, {'id': 2, 'text': 'call mum'}), (204, None), (200, [{'id': 2, 'text': 'call mum'}]), (404, None), (404, None), (400, None)]", "a full sequence of requests"]],
  hints: ["Use `global next_id` inside the function to increase it.", "Split the path: `parts = path.strip('/').split('/')`. `['notes']` is the collection; `['notes', '7']` is one note.", "Find a note with `next((n for n in notes if n['id'] == id), None)`."],
  solution: String.raw`
notes = []
next_id = 1

def handle(method, path, body=None):
    global next_id
    parts = path.strip("/").split("/")
    if parts == ["notes"]:
        if method == "GET":
            return 200, list(notes)
        if method == "POST":
            if not body or not body.get("text"):
                return 400, None
            note = {"id": next_id, "text": body["text"]}
            next_id += 1
            notes.append(note)
            return 201, note
    if len(parts) == 2 and parts[0] == "notes" and parts[1].isdigit():
        note = next((n for n in notes if n["id"] == int(parts[1])), None)
        if note is None:
            return 404, None
        if method == "GET":
            return 200, note
        if method == "DELETE":
            notes.remove(note)
            return 204, None
    return 404, None
`,
  explain: "A web framework does the HTTP part, but your handler's logic looks just like this: parse, validate, act, and return a status plus data." },
],
"w10-orm": [
{ type: "py", title: "Parameterized queries",
  prompt: "Using Python's `sqlite3`, write `add_note(conn, text)` and `search(conn, word)` (returns a list of texts containing `word`, in id order). The table `notes(id INTEGER PRIMARY KEY, text TEXT)` already exists. **Use `?` placeholders**, never string formatting.",
  starter: String.raw`
import sqlite3

def add_note(conn, text):
    pass

def search(conn, word):
    pass
`,
  check: String.raw`
def _db():
    conn = sqlite3.connect(":memory:")
    conn.execute("CREATE TABLE notes (id INTEGER PRIMARY KEY, text TEXT)")
    for t in ["buy milk", "call mum", "milk the cow", "it's fine"]:
        add_note(conn, t)
    return conn
`,
  tests: [["search(_db(), 'milk')", "['buy milk', 'milk the cow']"], ["search(_db(), 'zebra')", "[]"], ["search(_db(), \"it's\")", "[\"it's fine\"]", "quotes don't break the query"], ["search(_db(), \"x' OR '1'='1\")", "[]", "SQL injection doesn't work"], ["'?' in _src and 'f\"SELECT' not in _src and \"f'SELECT\" not in _src and '%s' not in _src", "True", "uses ? placeholders"]],
  hints: ["`conn.execute(\"INSERT INTO notes (text) VALUES (?)\", (text,))`: note the comma that makes a tuple.", "For search, pass the pattern as a parameter: `\"... WHERE text LIKE ?\", ('%' + word + '%',)`."],
  solution: String.raw`
import sqlite3

def add_note(conn, text):
    conn.execute("INSERT INTO notes (text) VALUES (?)", (text,))
    conn.commit()

def search(conn, word):
    rows = conn.execute(
        "SELECT text FROM notes WHERE text LIKE ? ORDER BY id", ("%" + word + "%",)
    ).fetchall()
    return [r[0] for r in rows]
`,
  explain: "With `?`, the database treats the value as data, never as SQL, so quotes and injection attempts are harmless." },
{ type: "sql", db: "movies", ordered: true, title: "Who has no movies?",
  prompt: "List the **names** of people who have **not** starred in any movie, alphabetically. (Hint: LEFT JOIN.)",
  starter: "SELECT name FROM people;",
  solution: "SELECT people.name FROM people LEFT JOIN stars ON stars.person_id = people.id WHERE stars.person_id IS NULL ORDER BY people.name;",
  hints: ["A LEFT JOIN keeps every person, with NULLs where there's no matching star row.", "Then keep only the rows `WHERE stars.person_id IS NULL`."],
  explain: "LEFT JOIN + IS NULL is the classic way to find rows with no match. (`NOT IN (SELECT ...)` also works.)" },
],
"w10-auth": [
{ type: "py", title: "Hash passwords properly",
  prompt: "Write `hash_password(password, salt)` that returns the **hex** PBKDF2-HMAC-SHA256 hash with **10,000** iterations (`hashlib.pbkdf2_hmac`), and `check_password(password, salt, hashed)` that compares in **constant time** with `hmac.compare_digest`.",
  starter: String.raw`
import hashlib
import hmac

def hash_password(password, salt):
    pass

def check_password(password, salt, hashed):
    pass
`,
  tests: [["hash_password('hunter2', b'salt1234')", "'8f1ac67519c6e63df84d438b4d59c87a2ef32c782abf3ba4ae4eebd5544d1a7a'"], ["check_password('hunter2', b's', hash_password('hunter2', b's'))", "True"], ["check_password('Hunter2', b's', hash_password('hunter2', b's'))", "False"], ["hash_password('pw', b'a') != hash_password('pw', b'b')", "True", "different salts give different hashes"], ["'compare_digest' in _src", "True", "uses constant-time comparison"]],
  hints: ["`hashlib.pbkdf2_hmac(\"sha256\", password.encode(), salt, 10000).hex()`", "`hmac.compare_digest(a, b)` returns True or False."],
  solution: String.raw`
import hashlib
import hmac

def hash_password(password, salt):
    return hashlib.pbkdf2_hmac("sha256", password.encode(), salt, 10000).hex()

def check_password(password, salt, hashed):
    return hmac.compare_digest(hash_password(password, salt), hashed)
`,
  explain: "Never store passwords: store a slow, salted hash. The salt makes identical passwords hash differently. Constant-time comparison avoids leaking information through timing. (Real apps use 600,000+ iterations or bcrypt/argon2.)" },
{ type: "short", title: "Protect the session cookie",
  prompt: "Which cookie attribute stops **JavaScript** on the page from reading a session cookie (so an XSS bug can't steal it)?",
  accept: ["^httponly$"], answer: "HttpOnly",
  explain: "`Set-Cookie: session=...; HttpOnly; Secure; SameSite=Lax`. `Secure` means HTTPS only, and `SameSite` limits cross-site requests (CSRF)." },
],
"w11-react": [
{ type: "predict", lang: "js", title: "Copy, don't mutate",
  prompt: "What does this print?",
  code: String.raw`
const state = { todos: ["a"] };
const next = { ...state, todos: [...state.todos, "b"] };
const same = state;
same.todos.push("c");
console.log(state.todos.join(","), next.todos.join(","));
console.log(state === same, state.todos === next.todos);
`,
  answer: "a,c a,b\ntrue false",
  explain: "`same` is the same object, so pushing changes `state` too. `next` was built from copies. React detects changes by comparing references, which is why you must create new objects instead of mutating." },
{ type: "js", title: "A pure reducer",
  prompt: "Write `reducer(todos, action)` that returns a **new** array and never changes the old one:\n\n- `{ type: \"add\", text }` adds `{ text, done: false }`,\n- `{ type: \"toggle\", index }` flips `done` for that item,\n- `{ type: \"remove\", index }` removes it,\n- anything else returns `todos` unchanged.",
  starter: String.raw`
function reducer(todos, action) {

}
`,
  check: String.raw`
const frozen = Object.freeze([Object.freeze({ text: "a", done: false }), Object.freeze({ text: "b", done: true })]);
`,
  tests: [["reducer([], { type: 'add', text: 'x' })", "[{ text: 'x', done: false }]"], ["reducer(frozen, { type: 'toggle', index: 0 })", "[{ text: 'a', done: true }, { text: 'b', done: true }]", "toggle (on frozen input)"], ["reducer(frozen, { type: 'remove', index: 1 })", "[{ text: 'a', done: false }]", "remove (on frozen input)"], ["reducer(frozen, { type: 'nope' }) === frozen", "true", "unknown action returns the same array"]],
  hints: ["Use `[...todos, item]` to add, `todos.filter((_, i) => i !== action.index)` to remove.", "To toggle: `todos.map((t, i) => i === action.index ? { ...t, done: !t.done } : t)`."],
  solution: String.raw`
function reducer(todos, action) {
  switch (action.type) {
    case "add":
      return [...todos, { text: action.text, done: false }];
    case "toggle":
      return todos.map((t, i) => (i === action.index ? { ...t, done: !t.done } : t));
    case "remove":
      return todos.filter((_, i) => i !== action.index);
    default:
      return todos;
  }
}
`,
  explain: "Frozen objects throw an error if you try to change them (in strict mode), so these tests prove your reducer is pure." },
],
"w11-security": [
{ type: "js", title: "Escape HTML",
  prompt: "Write `escapeHTML(s)` that replaces `&`, `<`, `>`, `\"` and `'` with `&amp;`, `&lt;`, `&gt;`, `&quot;` and `&#39;`, so user text can be put inside HTML safely.",
  starter: String.raw`
function escapeHTML(s) {

}
`,
  tests: [["escapeHTML('<script>alert(1)</script>')", "'&lt;script&gt;alert(1)&lt;/script&gt;'"], ["escapeHTML('Tom & \"Jerry\"')", "'Tom &amp; &quot;Jerry&quot;'"], ["escapeHTML(\"it's\")", "'it&#39;s'"], ["escapeHTML('&lt;')", "'&amp;lt;'", "& is escaped first"], ["escapeHTML('plain')", "'plain'"]],
  hints: ["`s.replace(/[&<>\"']/g, (c) => map[c])` with an object `map`.", "If you chain `.replace` calls instead, do `&` **first**."],
  solution: String.raw`
function escapeHTML(s) {
  const map = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
  return String(s).replace(/[&<>"']/g, (c) => map[c]);
}
`,
  explain: "This is the `esc()` function in this site's app.js. Every bit of user text goes through it before it becomes HTML." },
{ type: "py", title: "Fix the SQL injection",
  prompt: "This login check builds SQL with an f-string. Logging in as `' OR '1'='1' --` works without a password! Rewrite it with **placeholders**.",
  starter: String.raw`
import sqlite3

def login(conn, user, pw_hash):
    q = f"SELECT COUNT(*) FROM users WHERE name = '{user}' AND pw = '{pw_hash}'"
    return conn.execute(q).fetchone()[0] == 1
`,
  check: String.raw`
def _db():
    conn = sqlite3.connect(":memory:")
    conn.execute("CREATE TABLE users (name TEXT, pw TEXT)")
    conn.execute("INSERT INTO users VALUES ('ana', 'h1')")
    return conn
`,
  tests: [["login(_db(), 'ana', 'h1')", "True", "the right password works"], ["login(_db(), 'ana', 'wrong')", "False"], ["login(_db(), \"' OR '1'='1' --\", 'x')", "False", "the injection no longer works"], ["login(_db(), \"o'brien\", 'x')", "False", "a quote in the name doesn't crash"]],
  hints: ["`conn.execute(\"... WHERE name = ? AND pw = ?\", (user, pw_hash))`"],
  solution: String.raw`
import sqlite3

def login(conn, user, pw_hash):
    q = "SELECT COUNT(*) FROM users WHERE name = ? AND pw = ?"
    return conn.execute(q, (user, pw_hash)).fetchone()[0] == 1
`,
  explain: "With the f-string, the input becomes part of the SQL: `'' OR '1'='1' --` makes the WHERE always true and comments out the password check. Placeholders keep data and code apart." },
],
"w11-testing": [
{ type: "py", title: "Make a slug",
  prompt: "Write `slugify(title)` for URLs: lower-case, keep only letters, digits and spaces, turn runs of spaces into single hyphens, and remove hyphens at the ends. The tests describe exactly what's expected.",
  starter: String.raw`
def slugify(title):
    pass
`,
  tests: [["slugify('Hello World')", "'hello-world'"], ["slugify('  Python 3: Tips & Tricks!  ')", "'python-3-tips-tricks'"], ["slugify('Already-slugged')", "'alreadyslugged'", "hyphens are not letters or digits"], ["slugify('!!!')", "''"], ["slugify('a  b')", "'a-b'"]],
  hints: ["Keep characters where `ch.isalnum() or ch == ' '`.", "`'-'.join(cleaned.split())` turns any whitespace runs into single hyphens and drops the ends."],
  solution: String.raw`
def slugify(title):
    cleaned = "".join(ch for ch in title.lower() if ch.isalnum() or ch == " ")
    return "-".join(cleaned.split())
`,
  explain: "Tests are a precise specification. The third test settles a question the description leaves open." },
{ type: "js", title: "Write the test helper",
  prompt: "Write `expectEqual(actual, expected)` that returns `\"pass\"` if the two values are deeply equal (compare with `JSON.stringify`), otherwise `\"fail: expected X, got Y\"` where X and Y are the JSON texts.",
  starter: String.raw`
function expectEqual(actual, expected) {

}
`,
  tests: [["expectEqual(2 + 2, 4)", "'pass'"], ["expectEqual([1, 2], [1, 2])", "'pass'"], ["expectEqual({ a: 1 }, { a: 2 })", "'fail: expected {\"a\":2}, got {\"a\":1}'"], ["expectEqual('4', 4)", "'fail: expected 4, got \"4\"'"]],
  hints: ["`const a = JSON.stringify(actual), e = JSON.stringify(expected);`"],
  solution: String.raw`
function expectEqual(actual, expected) {
  const a = JSON.stringify(actual);
  const e = JSON.stringify(expected);
  return a === e ? "pass" : "fail: expected " + e + ", got " + a;
}
`,
  explain: "Every test framework has a function like this at its core. A good failure message shows both values, which saves minutes of debugging." },
],
"w11-review": [
{ type: "py", title: "Review: the AI's prime checker",
  prompt: "An AI wrote this. It's wrong for some inputs and far too slow for big numbers. Fix both problems.",
  starter: String.raw`
def is_prime(n):
    for i in range(2, n):
        if n % i == 0:
            return False
    return True
`,
  tests: [["is_prime(2)", "True"], ["is_prime(97)", "True"], ["is_prime(1)", "False", "1 is not prime"], ["is_prime(0)", "False"], ["is_prime(-7)", "False"], ["is_prime(91)", "False", "91 = 7 × 13"], ["is_prime(1_000_000_007)", "True", "a large prime, quickly"]],
  hints: ["Numbers below 2 aren't prime.", "You only need to try divisors up to √n: `while i * i <= n`."],
  solution: String.raw`
def is_prime(n):
    if n < 2:
        return False
    i = 2
    while i * i <= n:
        if n % i == 0:
            return False
        i += 1
    return True
`,
  explain: "AI code often works for the obvious examples. Always ask: what about 0, 1, negatives, empty input, huge input?" },
{ type: "py", title: "Review: order matters",
  prompt: "An AI wrote `unique` to remove duplicates. It does, but the tests also require the **original order** (first appearance wins). Fix it, keeping it O(n).",
  starter: String.raw`
def unique(items):
    return list(set(items))
`,
  tests: [["unique([3, 1, 3, 2, 1])", "[3, 1, 2]"], ["unique(['b', 'a', 'b'])", "['b', 'a']"], ["unique([])", "[]"], ["len(unique(list(range(100000)) * 2))", "100000"]],
  hints: ["Keep a `seen` set for fast lookups and an output list for order.", "`dict.fromkeys(items)` also keeps the first occurrence, in order."],
  solution: String.raw`
def unique(items):
    seen = set()
    out = []
    for x in items:
        if x not in seen:
            seen.add(x)
            out.append(x)
    return out
`,
  explain: "Sets have no order. Code that 'works' can still break a requirement that only the tests (or a careful review) reveal." },
{ type: "predict", lang: "py", title: "Review: the mutable default",
  prompt: "An AI wrote this helper. What does it print?",
  code: String.raw`
def add_item(item, basket=[]):
    basket.append(item)
    return basket

print(add_item("apple"))
print(add_item("pear"))
print(add_item("fig", []))
`,
  answer: "['apple']\n['apple', 'pear']\n['fig']",
  explain: "The default `[]` is created **once**, when the function is defined, and shared by every call. Use `basket=None` and create the list inside. A classic bug in AI-written Python." },
],
"w11-deploy": [
{ type: "short", title: "Keep secrets out of Git",
  prompt: "What is the name of the file that lists files Git must **never** commit (such as `.env`)?",
  accept: ["^\\.gitignore$"], answer: ".gitignore",
  explain: "Add `.env` to `.gitignore` *before* the first commit. If a secret was ever pushed, treat it as leaked and rotate (replace) it." },
{ type: "py", title: "Read config from the environment",
  prompt: "Write `load_config(env)` where `env` is a dict like `os.environ`. Return a dict with:\n\n- `database_url`: from `DATABASE_URL` (**required**: raise `KeyError` if missing),\n- `port`: `int(PORT)`, default **8000**,\n- `debug`: `True` only if `DEBUG` is `'1'` or `'true'` (any case), otherwise `False`.",
  starter: String.raw`
def load_config(env):
    pass
`,
  tests: [["load_config({'DATABASE_URL': 'sqlite:///a.db'})", "{'database_url': 'sqlite:///a.db', 'port': 8000, 'debug': False}"], ["load_config({'DATABASE_URL': 'x', 'PORT': '5000', 'DEBUG': 'TRUE'})['port']", "5000"], ["load_config({'DATABASE_URL': 'x', 'DEBUG': 'True'})['debug']", "True"], ["load_config({'DATABASE_URL': 'x', 'DEBUG': 'no'})['debug']", "False"], ["raises(lambda: load_config({}), KeyError)", "True", "missing DATABASE_URL raises KeyError"]],
  hints: ["`env[\"DATABASE_URL\"]` raises KeyError for you.", "`env.get(\"DEBUG\", \"\").lower() in (\"1\", \"true\")`"],
  solution: String.raw`
def load_config(env):
    return {
        "database_url": env["DATABASE_URL"],
        "port": int(env.get("PORT", 8000)),
        "debug": env.get("DEBUG", "").lower() in ("1", "true"),
    }
`,
  explain: "Config comes from the environment so the same code runs on your laptop and on the server, and secrets never live in the code." },
],
"w12-plan": [
{ type: "sql", db: "empty", check: "SELECT name, type, \"notnull\", pk FROM pragma_table_info('notes') ORDER BY cid", ordered: true, title: "Design a table",
  prompt: "Write a `CREATE TABLE` statement for `notes` with exactly these columns, in this order:\n\n- `id`: INTEGER PRIMARY KEY\n- `title`: TEXT, NOT NULL\n- `body`: TEXT\n- `created`: TEXT, NOT NULL",
  starter: "CREATE TABLE notes (\n  id INTEGER PRIMARY KEY\n);",
  solution: "CREATE TABLE notes (\n  id INTEGER PRIMARY KEY,\n  title TEXT NOT NULL,\n  body TEXT,\n  created TEXT NOT NULL\n);",
  hints: ["Columns are separated by commas: `title TEXT NOT NULL,`."],
  explain: "The check reads SQLite's own description of your table (`pragma_table_info`): each column's name, type, whether it's NOT NULL, and whether it's the primary key." },
{ type: "short", title: "Plan the API",
  prompt: "Your spec needs a route that **lists all notes**. What method and path? (e.g. `DELETE /notes/7`)",
  accept: ["^get\\s+/notes/?$"], answer: "GET /notes",
  explain: "List = GET on the collection. Writing every route down like this before coding is most of a good spec." },
],
"w12-build": [
{ type: "py", title: "Pagination",
  prompt: "Write `paginate(items, page, per_page=10)` that returns a dict: `items` (that page's slice), `page`, `pages` (total number of pages, at least 1) and `has_next`. Pages start at 1. A page out of range gives an empty `items`.",
  starter: String.raw`
def paginate(items, page, per_page=10):
    pass
`,
  tests: [["paginate(list(range(25)), 1)", "{'items': list(range(10)), 'page': 1, 'pages': 3, 'has_next': True}"], ["paginate(list(range(25)), 3)['items']", "[20, 21, 22, 23, 24]"], ["paginate(list(range(25)), 3)['has_next']", "False"], ["paginate([], 1)", "{'items': [], 'page': 1, 'pages': 1, 'has_next': False}"], ["paginate(list(range(5)), 9)['items']", "[]"], ["paginate(list(range(20)), 2, per_page=10)['pages']", "2"]],
  hints: ["`start = (page - 1) * per_page`, then slice `items[start:start + per_page]`.", "Pages: `max(1, (len(items) + per_page - 1) // per_page)` (rounding up)."],
  solution: String.raw`
def paginate(items, page, per_page=10):
    pages = max(1, (len(items) + per_page - 1) // per_page)
    start = (page - 1) * per_page
    return {
        "items": items[start:start + per_page],
        "page": page,
        "pages": pages,
        "has_next": page < pages,
    }
`,
  explain: "Ceiling division `(a + b - 1) // b` rounds up without floats: 25 items at 10 per page need 3 pages." },
{ type: "js", title: "Validate a sign-up",
  prompt: "Write `validate({ email, password })` that returns an **array of error messages** (empty if valid):\n\n- `\"Email is required\"` if email is empty; otherwise `\"Email is invalid\"` if it doesn't look like `something@something.something`,\n- `\"Password must be at least 8 characters\"`,\n- `\"Password needs a number\"` if it has no digit.",
  starter: String.raw`
function validate({ email, password }) {
  const errors = [];

  return errors;
}
`,
  tests: [["validate({ email: 'a@b.co', password: 'secret123' })", "[]"], ["validate({ email: '', password: 'secret123' })", "['Email is required']"], ["validate({ email: 'nope', password: 'secret123' })", "['Email is invalid']"], ["validate({ email: 'a@b.co', password: 'short1' })", "['Password must be at least 8 characters']"], ["validate({ email: 'a@b.co', password: 'longenough' })", "['Password needs a number']"], ["validate({ email: '', password: 'x' })", "['Email is required', 'Password must be at least 8 characters', 'Password needs a number']"]],
  hints: ["A simple email pattern: `/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/`.", "`/\\d/.test(password)` checks for a digit."],
  solution: String.raw`
function validate({ email, password }) {
  const errors = [];
  if (!email) errors.push("Email is required");
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.push("Email is invalid");
  if (password.length < 8) errors.push("Password must be at least 8 characters");
  if (!/\d/.test(password)) errors.push("Password needs a number");
  return errors;
}
`,
  explain: "Return *all* the problems at once, so the user can fix everything in one go. Run the same checks on the server: browser checks are only a convenience." },
],
"w12-ai": [
{ type: "py", title: "Fix the AI's average",
  prompt: "An AI wrote `average_rating(reviews)`. Each review is a dict with a `'stars'` value that may be **missing** or **None**. Ignore those. If there are no valid ratings, return `None`. Round to 1 decimal.",
  starter: String.raw`
def average_rating(reviews):
    total = sum(r["stars"] for r in reviews)
    return round(total / len(reviews), 1)
`,
  tests: [["average_rating([{'stars': 4}, {'stars': 5}])", "4.5"], ["average_rating([{'stars': 4}, {'stars': None}, {}])", "4.0", "missing and None are ignored"], ["average_rating([])", "None", "no reviews"], ["average_rating([{'stars': None}])", "None"], ["average_rating([{'stars': 1}, {'stars': 2}, {'stars': 2}])", "1.7"]],
  hints: ["Collect valid values first: `[r.get('stars') for r in reviews if r.get('stars') is not None]`.", "Check for an empty list before dividing."],
  solution: String.raw`
def average_rating(reviews):
    stars = [r.get("stars") for r in reviews if r.get("stars") is not None]
    if not stars:
        return None
    return round(sum(stars) / len(stars), 1)
`,
  explain: "The original crashes on missing keys (KeyError), on None (TypeError) and on an empty list (ZeroDivisionError). AI often writes for the happy path only." },
{ type: "predict", lang: "py", title: "Spot the edge case",
  prompt: "An AI wrote `last_n` to return the last n items. What does this print?",
  code: String.raw`
def last_n(items, n):
    return items[-n:]

print(last_n([1, 2, 3, 4], 2))
print(last_n([1, 2, 3, 4], 0))
print(last_n([1, 2], 5))
`,
  answer: "[3, 4]\n[1, 2, 3, 4]\n[1, 2]",
  explain: "`-0` is just `0`, so `items[-0:]` is the **whole** list: a bug when n = 0. A safe version: `items[len(items) - n:] if n > 0 else []`." },
],
"w12-polish": [
{ type: "js", title: "Only safe links",
  prompt: "Users can add a link to their profile. Write `isSafeUrl(text)` that returns `true` only for valid **http:** or **https:** URLs. Anything else (`javascript:`, `data:`, broken text) is `false`.",
  starter: String.raw`
function isSafeUrl(text) {

}
`,
  tests: [["isSafeUrl('https://example.com/a?b=1')", "true"], ["isSafeUrl('http://localhost:3000')", "true"], ["isSafeUrl('javascript:alert(1)')", "false"], ["isSafeUrl('JaVaScRiPt:alert(1)')", "false", "mixed case"], ["isSafeUrl('data:text/html,<b>x</b>')", "false"], ["isSafeUrl('not a url')", "false"]],
  hints: ["`new URL(text)` throws for invalid URLs, so use try/catch.", "Then check `url.protocol === \"http:\" || url.protocol === \"https:\"`."],
  solution: String.raw`
function isSafeUrl(text) {
  try {
    const url = new URL(text);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}
`,
  explain: "An allow-list (only http/https) is safer than a block-list (trying to catch every bad scheme). The URL parser handles tricks like mixed case for you." },
{ type: "short", title: "Lighthouse",
  prompt: "Which Lighthouse category checks things like **alt text, colour contrast and form labels**?",
  accept: ["^accessibility$", "^a11y$"], answer: "Accessibility",
  explain: "Lighthouse has four categories: Performance, Accessibility, Best Practices and SEO. Aim for 90+ in each." },
],
"w12-ship": [
{ type: "short", title: "First push",
  prompt: "Type the command that pushes your local `main` branch to `origin` for the first time **and sets it as the upstream**, so plain `git push` works afterwards.",
  accept: ["^git\\s+push\\s+(-u|--set-upstream)\\s+origin\\s+main$"], answer: "git push -u origin main",
  explain: "`-u` remembers that local main tracks origin/main." },
{ type: "py", title: "Your 90-day retrospective",
  prompt: "Write `summary(log)` for a list of entries like `{'date': '2026-01-03', 'hours': 2.5}` (dates as `YYYY-MM-DD`, maybe several per day, in any order). Return `{'hours': total, 'days': number of different days, 'best_streak': longest run of consecutive days}`.",
  starter: String.raw`
from datetime import date, timedelta

def summary(log):
    pass
`,
  tests: [["summary([{'date': '2026-01-01', 'hours': 2}, {'date': '2026-01-02', 'hours': 1.5}, {'date': '2026-01-02', 'hours': 1}, {'date': '2026-01-05', 'hours': 3}])", "{'hours': 7.5, 'days': 3, 'best_streak': 2}"], ["summary([])", "{'hours': 0, 'days': 0, 'best_streak': 0}"], ["summary([{'date': '2026-02-28', 'hours': 1}, {'date': '2026-03-01', 'hours': 1}, {'date': '2026-02-27', 'hours': 1}])", "{'hours': 3, 'days': 3, 'best_streak': 3}", "across a month end"]],
  hints: ["`date.fromisoformat(s)` turns text into a date; `d2 - d1 == timedelta(days=1)` checks for consecutive days.", "Sort the unique dates first."],
  solution: String.raw`
from datetime import date, timedelta

def summary(log):
    days = sorted({date.fromisoformat(e["date"]) for e in log})
    best = run = 0
    prev = None
    for d in days:
        run = run + 1 if prev and d - prev == timedelta(days=1) else 1
        best = max(best, run)
        prev = d
    return {"hours": sum(e["hours"] for e in log), "days": len(days), "best_streak": best}
`,
  explain: "This is the same streak logic as `longestStreak()` in this site's app.js, now in Python. Real dates handle month ends for you." },
],
};

// Sample databases for the SQL exercises.
const PRACTICE_DB = {
  empty: "",
  movies: `
CREATE TABLE movies (id INTEGER PRIMARY KEY, title TEXT, year INTEGER, rating REAL);
CREATE TABLE people (id INTEGER PRIMARY KEY, name TEXT, born INTEGER);
CREATE TABLE stars (movie_id INTEGER, person_id INTEGER);
INSERT INTO movies VALUES
  (1, 'Inception', 2010, 8.8), (2, 'Interstellar', 2014, 8.7), (3, 'The Social Network', 2010, 7.8),
  (4, 'Arrival', 2016, 7.9), (5, 'Parasite', 2019, 8.5), (6, 'Spirited Away', 2001, 8.6),
  (7, 'The Matrix', 1999, 8.7), (8, 'Her', 2013, 8.0), (9, 'Dune', 2021, 8.0), (10, 'Amélie', 2001, 8.3);
INSERT INTO people VALUES
  (1, 'Leonardo DiCaprio', 1974), (2, 'Elliot Page', 1987), (3, 'Tom Hardy', 1977), (4, 'Matthew McConaughey', 1969),
  (5, 'Anne Hathaway', 1982), (6, 'Jesse Eisenberg', 1983), (7, 'Amy Adams', 1974), (8, 'Song Kang-ho', 1967),
  (9, 'Keanu Reeves', 1964), (10, 'Joaquin Phoenix', 1974), (11, 'Timothée Chalamet', 1995), (12, 'Zendaya', 1996),
  (13, 'Audrey Tautou', 1976), (14, 'Margot Robbie', 1990), (15, 'Ada Lovelace', 1815);
INSERT INTO stars VALUES
  (1, 1), (1, 2), (1, 3), (2, 4), (2, 5), (3, 6), (4, 7), (5, 8), (7, 9), (8, 10), (8, 7), (9, 11), (9, 12), (10, 13);
`,
};

// Tidy the code samples: drop the first newline and trailing spaces left by the layout above.
for (const items of Object.values(PRACTICE)) {
  for (const x of items) {
    for (const k of ["starter", "solution", "code", "check", "html"]) {
      if (typeof x[k] === "string") x[k] = x[k].replace(/^\n/, "").replace(/\s+$/, "") + "\n";
    }
  }
}
if (typeof module !== "undefined") module.exports = { PRACTICE, PRACTICE_DB };
