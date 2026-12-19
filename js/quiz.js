/*
 * quiz.js: multiple-choice questions, 4 per topic, used by the lesson quizzes and the exams.
 * Format: [question (Markdown), [correct answer, wrong, wrong, wrong], why]
 * The FIRST option is always the right one here; the site shuffles them before showing.
 */
const QUIZ = {
"w1-binary": [
  ["How many different values can one byte (8 bits) represent?", ["256", "255", "8", "1024"], "2⁸ = 256 values: 0 to 255."],
  ["What is binary `1011` in decimal?", ["11", "13", "9", "1011"], "8 + 0 + 2 + 1 = 11."],
  ["Why does `0.1 + 0.2 == 0.3` give `False` in Python?", ["0.1 and 0.2 can't be stored exactly in binary floating point", "Python rounds every float to one decimal", "`==` can't compare floats at all", "0.3 is too small to store"], "Like 1/3 in decimal, 0.1 has an infinitely repeating binary expansion, so it's stored approximately."],
  ["In UTF-8, how many bytes does the plain English letter `A` take?", ["1", "2", "4", "It depends on the font"], "UTF-8 stores ASCII characters in 1 byte; other characters take 2–4 bytes."],
],
"w1-cpu": [
  ["Which is the fastest place for a running program to keep data?", ["CPU registers", "RAM", "An SSD", "A hard disk"], "Registers sit inside the CPU. Speed drops (and size grows) going to cache, RAM, then storage."],
  ["What happens to the contents of RAM when the computer loses power?", ["They are lost", "They are copied to the SSD automatically", "They stay until the next restart", "They are compressed"], "RAM is volatile: it needs power to keep data. Files survive because they are on storage."],
  ["What is a *process*?", ["A running instance of a program, with its own memory", "A file containing machine code", "A single CPU instruction", "The operating system's settings"], "The program is the file; a process is the program running, which the OS gives its own memory and schedules on the CPU."],
  ["What does the operating system's scheduler do?", ["Decides which process runs on the CPU and when", "Compiles programs", "Stores files on disk", "Translates Python into C"], "Switching between processes many times per second is what makes them seem to run at the same time."],
],
"w1-shell": [
  ["What does `cd ..` do?", ["Moves to the parent folder", "Lists hidden files", "Deletes the current folder", "Goes to your home folder"], "`..` always means the folder above the current one."],
  ["What does the `|` (pipe) in `cat log.txt | grep error` do?", ["Sends the output of the first command into the second", "Runs both commands at the same time on different files", "Saves the output to a file named grep", "Means 'or'"], "Pipes connect small programs together; this is the core idea of the Unix shell."],
  ["What's the difference between `>` and `>>`?", ["`>` overwrites a file, `>>` appends to it", "`>` appends, `>>` overwrites", "`>>` redirects errors only", "There's no difference"], "`echo hi > f.txt` replaces f.txt's contents; `>>` adds to the end."],
  ["Why is `rm -rf` dangerous?", ["It deletes folders and their contents without asking, and there is no trash to undo it", "It formats the whole disk", "It only works as root", "It sends files to the cloud"], "-r is recursive, -f is force. Double-check the path before pressing Enter."],
],
"w1-git": [
  ["What does `git add` do?", ["Puts changes into the staging area for the next commit", "Uploads the files to GitHub", "Creates a new repository", "Saves a commit"], "add stages, commit records, push uploads."],
  ["What does `git push` do?", ["Sends your local commits to a remote such as GitHub", "Saves your changes as a new commit", "Downloads others' commits", "Deletes the remote branch"], "Commits are local until you push them."],
  ["You and a teammate changed the same line on different branches. What happens when you merge?", ["A merge conflict that you resolve by editing the file", "Git keeps the newest change automatically", "Git deletes both changes", "The merge is impossible"], "Git marks the conflict with <<<<<<< ======= >>>>>>> and you choose the final version."],
  ["What is a commit?", ["A saved snapshot of the project with a message and an author", "A copy of the repository on GitHub", "A branch name", "A file that lists ignored files"], "Each commit records the whole project state and points to its parent commit(s)."],
],
"w1-editor": [
  ["What is the main benefit of using the debugger instead of `print`?", ["You can pause the program and inspect every variable step by step", "It makes the code run faster", "It fixes bugs automatically", "It works without running the code"], "Breakpoints let you stop at a line and look at the whole state."],
  ["In VS Code, what does the Command Palette (Ctrl/Cmd+Shift+P) do?", ["Lets you search for and run any command by name", "Changes the colour theme only", "Opens a terminal", "Commits your code"], "If you know what you want but not where the menu is, the palette finds it."],
  ["What is a linter?", ["A tool that reads your code and warns about likely mistakes and style problems", "A program that runs your tests", "A tool that removes comments", "A compiler for Python"], "Linters (like Ruff or ESLint) catch bugs before you even run the code."],
  ["Why use keyboard shortcuts while coding?", ["They keep your hands on the keyboard, which is faster and keeps you focused", "The mouse can't select code", "Shortcuts make the code run faster", "Editors require them"], "A few shortcuts (save, search, multi-cursor, go to file) pay back hours."],
],
"w2-vars": [
  ["What is the type of `3 / 1` in Python 3?", ["float", "int", "str", "bool"], "`/` always returns a float (3.0). Use `//` for integer division."],
  ["What does `\"5\" + \"5\"` give?", ["`\"55\"`", "`10`", "`\"10\"`", "An error"], "+ on strings joins (concatenates) them."],
  ["After `x = 5` then `y = x` then `x = 7`, what is `y`?", ["5", "7", "12", "An error"], "`y = x` copies the current value 5 into y; changing x later doesn't affect y (ints are immutable)."],
  ["What does `int(\"3.7\")` do?", ["Raises a ValueError", "Returns 3", "Returns 4", "Returns 3.7"], "int() can't parse a decimal string. Use `int(float(\"3.7\"))` to get 3."],
],
"w2-control": [
  ["How many times does `for i in range(2, 10, 3):` run?", ["3 (i = 2, 5, 8)", "8", "4", "2"], "range(start, stop, step) stops *before* 10: 2, 5, 8."],
  ["When does a `while` loop stop?", ["When its condition becomes false (or `break` runs)", "After 100 runs", "When it reaches the end of the file", "Only when an error happens"], "If the condition never becomes false, you have an infinite loop."],
  ["What is printed by `print(5 > 3 and 2 > 4 or True)`?", ["True", "False", "None", "An error"], "`and` binds tighter: (True and False) or True → True."],
  ["What does `break` do inside a nested loop?", ["Exits only the innermost loop", "Exits all loops", "Exits the function", "Skips to the next iteration"], "To leave several loops at once, put them in a function and `return`."],
],
"w2-strings": [
  ["What is `\"hello\"[1:3]`?", ["`\"el\"`", "`\"ell\"`", "`\"he\"`", "`\"hel\"`"], "Slices include the start index and stop *before* the end index: characters 1 and 2."],
  ["What happens with `s = \"cat\"; s[0] = \"b\"`?", ["TypeError: strings are immutable", "s becomes \"bat\"", "s becomes \"bcat\"", "Nothing"], "Build a new string instead: `\"b\" + s[1:]`."],
  ["What does `\"a,b,,c\".split(\",\")` return?", ["`['a', 'b', '', 'c']`", "`['a', 'b', 'c']`", "`['a,b,,c']`", "`'abc'`"], "Two commas in a row produce an empty string between them."],
  ["Why is `\"\".join(parts)` better than `s += part` in a long loop?", ["join builds the result once; += can copy the growing string again and again", "+= doesn't work on strings", "join sorts the parts", "There is no difference"], "Repeated += can be O(n²) for large inputs."],
],
"w2-functions": [
  ["What does a function return if it has no `return` statement?", ["None", "0", "An empty string", "The last value computed"], "Python functions return None by default."],
  ["What is a function's *docstring* for?", ["Explaining what the function does, readable with help()", "Making it run faster", "Declaring the argument types the interpreter enforces", "Commenting out code"], "The string right after `def` becomes `f.__doc__`."],
  ["Which is the best reason to split code into small functions?", ["Each piece can be understood, tested and reused on its own", "Programs with more functions run faster", "Python limits functions to 20 lines", "It hides the code from other programmers"], "Decomposition is how big programs stay manageable."],
  ["In `def f(a, b=2): return a * b`, what is `f(5)`?", ["10", "5", "7", "An error"], "b takes its default value 2."],
],
"w2-numeric": [
  ["Bisection search halves the interval each step. About how many steps to get from a range of 1,000,000 down to 1?", ["About 20", "About 1,000", "About 500,000", "About 6"], "2²⁰ ≈ 1,000,000, so ≈ 20 halvings."],
  ["What must be true for bisection search to work?", ["The answer is inside the starting range and you can tell which half it's in", "The function must be a straight line", "The numbers must be integers", "The range must be smaller than 100"], "Bisection needs an ordering: each guess tells you 'too low' or 'too high'."],
  ["How should you compare two floats for 'equality'?", ["Check that `abs(a - b)` is smaller than a small tolerance", "Use `==`", "Convert both to strings", "Use `is`"], "`math.isclose(a, b)` does this for you."],
  ["Why is Newton's method usually faster than bisection for square roots?", ["Each step roughly doubles the number of correct digits", "It uses integers only", "It doesn't need a starting guess", "It skips the multiplication"], "Bisection gains one bit per step; Newton converges quadratically near the root."],
],
"w2-debug": [
  ["What is the most important first step when you find a bug?", ["Reproduce it reliably with a small input", "Rewrite the whole function", "Add try/except around everything", "Ask for a new computer"], "If you can trigger it on demand, you can test every theory quickly."],
  ["What is a *breakpoint*?", ["A marked line where the debugger pauses the program", "A line that crashes the program", "The point where a loop ends", "A comment that disables code"], "From there you can inspect variables and step line by line."],
  ["What does 'rubber duck debugging' mean?", ["Explaining your code line by line out loud, which often reveals the bug", "Testing with random inputs", "Deleting code until the bug disappears", "Using a special debugger"], "Saying exactly what each line does forces you to notice what it *actually* does."],
  ["A traceback's last line says `IndexError: list index out of range`. Where should you look first?", ["The line number shown just above it, in your own code", "The first line of the file", "Python's installation", "The imports"], "Read tracebacks from the bottom up: the error, then where it happened."],
],
"w3-lists": [
  ["What is the difference between a list and a tuple?", ["Lists can be changed; tuples can't", "Tuples are faster to change", "Lists can only hold numbers", "Tuples can't be indexed"], "Use tuples for fixed groups of values (like coordinates); they can also be dict keys."],
  ["After `a = [1, 2]; b = a; b.append(3)`, what is `a`?", ["`[1, 2, 3]`", "`[1, 2]`", "`[3]`", "An error"], "b and a name the same list object."],
  ["How do you make a shallow copy of a list `a`?", ["`a[:]` or `a.copy()` or `list(a)`", "`b = a`", "`a * 1` only", "`copy a`"], "Shallow: the new list holds the same inner objects."],
  ["What is the time cost of `x in my_list` for a list of n items?", ["O(n)", "O(1)", "O(log n)", "O(n²)"], "A list must be scanned. Use a set for fast membership tests."],
],
"w3-dicts": [
  ["Which of these can NOT be a dictionary key?", ["A list", "A string", "A tuple of numbers", "An integer"], "Keys must be hashable (immutable). A list can change, so its hash would change."],
  ["What does `d.get(\"k\", 0)` do if \"k\" isn't in `d`?", ["Returns 0", "Raises KeyError", "Adds \"k\" with value 0", "Returns None"], "get never raises; it returns the default (None if you don't give one)."],
  ["What is the average time to look up a key in a dict?", ["O(1)", "O(n)", "O(log n)", "O(n log n)"], "Hashing jumps straight to where the key is stored."],
  ["What does `{1, 2, 3} & {2, 3, 4}` give?", ["`{2, 3}`", "`{1, 2, 3, 4}`", "`{1, 4}`", "`True`"], "& is intersection, | is union, - is difference."],
],
"w3-recursion": [
  ["What does every correct recursive function need?", ["A base case that stops the recursion", "A global variable", "A loop", "At least two parameters"], "Without a base case you get RecursionError."],
  ["Why is naive recursive Fibonacci slow?", ["It recomputes the same values over and over", "Recursion is always slow in Python", "It uses floats", "It has no base case"], "fib(n) calls fib(n−2) twice, fib(n−3) three times… The work grows exponentially. Memoization fixes it."],
  ["How many moves does Towers of Hanoi need for 4 disks?", ["15", "8", "16", "12"], "2ⁿ − 1 = 15."],
  ["What is the 'recursive leap of faith'?", ["Trust that the recursive call solves the smaller problem, and only make sure your step is correct", "Assuming the function never fails", "Using recursion without testing", "Making every function recursive"], "You don't trace every level: you check the base case and one step."],
],
"w3-exceptions": [
  ["When does the `else` block of a try statement run?", ["When the try block raised no exception", "Always", "When an exception was caught", "Only after finally"], "Put code that should run only on success in else."],
  ["Why is `except:` (catching everything) usually a bad idea?", ["It hides real bugs and even catches Ctrl+C", "It is a syntax error", "It's slower", "It only catches ValueError"], "Catch the specific exceptions you expect."],
  ["What does `raise ValueError(\"bad\")` do?", ["Stops normal flow and signals an error that callers can catch", "Prints \"bad\" and continues", "Returns the string \"bad\"", "Exits Python immediately"], "Exceptions travel up the call stack until something catches them."],
  ["What is `assert` for?", ["Checking an assumption during development; it raises AssertionError if false", "Validating user input in production", "Catching exceptions", "Declaring types"], "Assertions can be turned off (python -O), so don't use them for input validation."],
],
"w3-testing": [
  ["How does pytest find tests?", ["Functions whose names start with `test_` in files named `test_*.py`", "Every function in the project", "Functions with a @test comment", "Only code inside main()"], "Name things that way and run `pytest`."],
  ["Which input is an *edge case* for a function that averages a list?", ["An empty list", "`[1, 2, 3]`", "`[10, 20]`", "`[5, 5, 5]`"], "Empty, one item, huge, negative and duplicate inputs are where bugs hide."],
  ["What is a *regression* test?", ["A test that ensures a fixed bug never comes back", "A test of statistical regression", "A test that runs slowly", "A test of old Python versions"], "When you fix a bug, first write a test that fails because of it."],
  ["In test-driven development (TDD), what comes first?", ["A failing test", "The finished function", "The documentation", "Deployment"], "Red (failing test) → green (make it pass) → refactor."],
],
"w4-hof": [
  ["What is a higher-order function?", ["A function that takes or returns another function", "A function with more than 3 arguments", "A built-in function", "A function inside a class"], "map, filter, sorted(key=…) and decorators are all higher-order."],
  ["What does `list(map(lambda x: x * 2, [1, 2, 3]))` give?", ["`[2, 4, 6]`", "`[1, 2, 3, 1, 2, 3]`", "`6`", "`[2]`"], "map applies the function to every item."],
  ["What does `sorted(words, key=len)` sort by?", ["The length of each word", "Alphabetical order", "Reverse order", "The number of vowels"], "key= says which value to compare."],
  ["What is a lambda?", ["A small anonymous function written as an expression", "A kind of loop", "A Python module", "A type of variable"], "`lambda x: x + 1` is the same as a def that returns x + 1."],
],
"w4-closures": [
  ["What is a closure?", ["A function that remembers variables from the scope where it was created", "A function that closes files", "The end of a class definition", "A function with no arguments"], "That's how `make_counter()` keeps its count between calls."],
  ["What does the `nonlocal` keyword do?", ["Lets an inner function assign to a variable of the enclosing function", "Makes a variable global", "Deletes a variable", "Declares a constant"], "Without it, assigning would create a new local variable."],
  ["What does a decorator `@d` above `def f` do?", ["Replaces f with d(f)", "Calls f immediately", "Makes f a method", "Comments out f"], "It's shorthand for `f = d(f)`."],
  ["Why do well-written decorators use `functools.wraps`?", ["To keep the original function's name and docstring", "To make them faster", "To allow recursion", "It's required by Python"], "Otherwise every decorated function would be called 'wrapper'."],
],
"w4-oop": [
  ["What is `self` in a method?", ["The object the method was called on", "The class itself", "A global variable", "A keyword that must be first in the file"], "`a.deposit(5)` calls `Account.deposit(a, 5)`; self is a."],
  ["What does `__init__` do?", ["Sets up a new object's starting state", "Deletes an object", "Prints the object", "Compares two objects"], "It runs automatically when you call the class: `Account(\"Ana\")`."],
  ["What is *encapsulation*?", ["Keeping an object's data and the rules for changing it together, behind methods", "Copying objects", "Inheriting from many classes", "Putting all code in one file"], "The class guards its invariants, like 'balance never goes negative'."],
  ["Class attributes vs instance attributes: which is shared by all objects?", ["Class attributes", "Instance attributes", "Both", "Neither"], "Define per-object data in __init__ with `self.x = …`."],
],
"w4-inheritance": [
  ["What does `super().__init__(...)` do in a subclass?", ["Runs the parent class's initializer", "Creates a second object", "Deletes the parent", "Calls itself recursively"], "So the parent can set up its part of the object."],
  ["Which method makes `print(obj)` show something readable?", ["`__str__` (or `__repr__`)", "`__print__`", "`__init__`", "`__show__`"], "repr is for developers; str for users. print uses str, falling back to repr."],
  ["What is polymorphism?", ["Different classes responding to the same method call in their own way", "A class with many attributes", "Copying a class", "Using many modules"], "`shape.area()` works whether shape is a Circle or a Square."],
  ["When is *composition* ('has a') better than inheritance ('is a')?", ["When one object uses another but isn't a special kind of it", "Always", "Never", "Only in C"], "A Car has an Engine; it isn't an Engine."],
],
"w4-iter": [
  ["What does `yield` do?", ["Produces a value and pauses the function until the next value is requested", "Ends the function", "Returns a list", "Raises an exception"], "That's what makes a function a generator."],
  ["What is the main advantage of a generator over building a list?", ["It produces items one at a time, so it uses little memory", "It's always faster", "It can be indexed", "It sorts automatically"], "You can process a 10 GB file line by line."],
  ["What happens when you call `next()` on an exhausted iterator?", ["StopIteration is raised", "It starts again", "It returns None", "It returns the last value again"], "for loops catch StopIteration for you."],
  ["What's the difference between `[x*x for x in r]` and `(x*x for x in r)`?", ["The first builds a list now; the second is a lazy generator", "No difference", "The second is a tuple", "The first is lazy"], "Parentheses make a generator expression."],
],
"w5-c": [
  ["Why must C code be compiled before it runs?", ["The CPU only runs machine code; the compiler translates C into it", "To check the spelling", "To make the file smaller", "Because C is interpreted"], "clang turns source code into an executable for one kind of CPU."],
  ["In C, what is `7 / 2`?", ["3", "3.5", "4", "An error"], "Dividing two ints gives an int; the fraction is dropped."],
  ["What does `int x;` contain before you assign it (inside a function)?", ["An unpredictable garbage value", "0", "NULL", "An error"], "Local variables aren't initialized in C. Always initialize."],
  ["Which line correctly prints an int `n` in C?", ["`printf(\"%i\\n\", n);`", "`printf(n);`", "`print(\"%i\", n)`", "`printf(\"%s\\n\", n);`"], "%i (or %d) for ints, %f for floats, %s for strings, %c for chars."],
],
"w5-arrays": [
  ["How does C know where a string ends?", ["A `'\\0'` (zero) character marks the end", "C stores the length before the string", "Strings end at the first space", "The compiler remembers it"], "That's why `char s[6]` can hold only 5 visible characters."],
  ["What happens if you write past the end of an array in C?", ["Undefined behaviour: it may corrupt memory, crash, or seem to work", "A clear IndexError", "The array grows", "Nothing ever happens"], "C doesn't check bounds. This is the root of many security bugs."],
  ["What does `argc` contain in `int main(int argc, string argv[])`?", ["The number of command-line words, including the program name", "The number of characters in argv", "Always 1", "The program's exit code"], "`./caesar 13` gives argc = 2."],
  ["In C, what is `'A' + 1`?", ["66 (the character 'B')", "\"A1\"", "An error", "'A'"], "chars are small integers (ASCII codes)."],
],
"w5-pointers": [
  ["What does `&x` give you?", ["The memory address of x", "The value of x", "x times 2", "A copy of x"], "& is 'address of'."],
  ["If `p` is an `int *`, what does `*p` mean?", ["The int stored at the address in p", "The address of p", "p multiplied by something", "A new pointer"], "* dereferences: 'go to that address'."],
  ["Why can't `void swap(int a, int b)` swap the caller's variables?", ["It receives copies; it needs their addresses to change the originals", "C has no swap", "ints can't be changed", "Functions can't take two arguments"], "C passes arguments by value."],
  ["What is a NULL pointer?", ["A pointer that points to no valid memory (address 0)", "A pointer to the number 0", "An uninitialized pointer", "A pointer to a string"], "Dereferencing NULL crashes the program (segmentation fault)."],
],
"w5-malloc": [
  ["What must you do with memory from `malloc`?", ["`free` it when you're done", "Nothing: C frees it automatically", "Set it to NULL only", "Return it from main"], "Forgetting causes leaks; Valgrind finds them."],
  ["What does `malloc` return if it can't allocate memory?", ["NULL", "0 bytes", "It crashes immediately", "A pointer to the stack"], "Always check: `if (p == NULL) return 1;`"],
  ["Stack vs heap: where do local variables live?", ["The stack", "The heap", "The disk", "The CPU registers only"], "Stack memory disappears when the function returns; heap memory lives until freed."],
  ["What is a 'use after free' bug?", ["Using memory after it was freed: it may now belong to something else", "Calling free twice on purpose", "Using malloc in a loop", "Freeing NULL"], "It's undefined behaviour and a common security hole."],
],
"w5-files": [
  ["What does `fopen` return if the file can't be opened?", ["NULL", "An empty file", "-1", "It crashes"], "Always check the result before reading."],
  ["What is a `struct`?", ["A custom type that groups several named values", "A kind of loop", "A file format", "A pointer to a function"], "`typedef struct { char *name; int age; } person;`"],
  ["`p->age` is shorthand for…", ["`(*p).age`", "`*p.age`", "`p.age`", "`&p.age`"], "Follow the pointer, then pick the field."],
  ["Why read a file in fixed-size blocks (like 512 bytes) with `fread`?", ["It's efficient and matches how the data is stored", "C can only read 512 bytes in total", "To avoid using variables", "Text files require it"], "CS50 Recover reads the card image one 512-byte block at a time."],
],
"w6-bigo": [
  ["What is the Big-O of looking up `arr[i]` in an array?", ["O(1)", "O(n)", "O(log n)", "O(i)"], "The address is computed directly: start + i × size."],
  ["Two nested loops, each over n items. What's the Big-O?", ["O(n²)", "O(2n)", "O(n)", "O(log n)"], "n iterations × n iterations."],
  ["Which grows fastest as n becomes large?", ["O(2ⁿ)", "O(n³)", "O(n log n)", "O(n²)"], "Exponential beats any polynomial."],
  ["Why do we drop constants, e.g. O(3n) → O(n)?", ["Big-O describes how time grows, not the exact time", "Constants are always 1", "To make the math easier only", "Computers ignore constants"], "Doubling n doubles both 3n and n; the growth rate is the same."],
],
"w6-search": [
  ["What does binary search require?", ["Sorted data", "Unique values", "An array of numbers only", "A linked list"], "Each comparison tells you which half to keep only if the data is ordered."],
  ["How many comparisons does binary search need, at most, for 1,000,000 items?", ["About 20", "About 1,000", "About 500,000", "1,000,000"], "log₂(1,000,000) ≈ 20."],
  ["What is a *loop invariant* in binary search?", ["If the target exists, it's always between lo and hi", "lo is always 0", "mid never changes", "The array gets smaller in memory"], "Stating the invariant is how you get the off-by-one details right."],
  ["When is linear search the better choice?", ["Small or unsorted data that you search only once", "Huge sorted arrays", "Never", "When you need O(log n)"], "Sorting first costs O(n log n), more than one linear scan."],
],
"w6-sort": [
  ["What is the worst-case Big-O of merge sort?", ["O(n log n)", "O(n²)", "O(n)", "O(log n)"], "log n levels of splitting, O(n) work to merge each level."],
  ["What is quicksort's worst case, and when does it happen?", ["O(n²), when the pivots are always the smallest or largest items", "O(n log n), always", "O(n), on sorted input", "O(log n), on random input"], "Random pivots make that worst case very unlikely."],
  ["Which simple sort is fast (nearly O(n)) on data that's already almost sorted?", ["Insertion sort", "Selection sort", "Merge sort", "Random sort"], "Each item moves only a short way."],
  ["What does a *stable* sort guarantee?", ["Items that compare equal keep their original order", "It never crashes", "It uses O(1) memory", "It's always O(n log n)"], "Python's sorted() is stable, so you can sort by several keys in turn."],
],
"w6-linked": [
  ["What is the Big-O of inserting at the front of a linked list?", ["O(1)", "O(n)", "O(log n)", "O(n²)"], "Make a new node and point it at the old head."],
  ["What is a disadvantage of a linked list compared to an array?", ["No O(1) access by index", "It can't grow", "It can only hold numbers", "It uses less memory"], "To reach item i you must follow i pointers."],
  ["A stack is…", ["Last in, first out (LIFO)", "First in, first out (FIFO)", "Sorted", "Random access"], "Like a stack of plates. Undo history and function calls use stacks."],
  ["A queue is…", ["First in, first out (FIFO)", "Last in, first out (LIFO)", "Always sorted", "A kind of tree"], "Like a line at a shop. BFS uses a queue."],
],
"w6-hash": [
  ["What is a hash *collision*?", ["Two different keys hash to the same bucket", "Two equal keys", "A crash in the hash function", "A full hash table"], "Handled with chaining (a list per bucket) or probing."],
  ["What makes a good hash function?", ["It's fast and spreads keys evenly across buckets", "It always returns 0", "It returns random numbers each time", "It sorts the keys"], "Same input must always give the same hash."],
  ["What happens to lookups if every key lands in the same bucket?", ["They degrade to O(n)", "They stay O(1)", "They become O(log n)", "The table crashes"], "That's why the spread matters."],
  ["Why do hash tables resize (grow) as they fill up?", ["To keep buckets short, so lookups stay O(1) on average", "To save memory", "To sort the keys", "Because the hash function changes daily"], "The load factor (items ÷ buckets) is kept low."],
],
"w7-trees": [
  ["In a binary search tree, where are values smaller than a node?", ["In its left subtree", "In its right subtree", "Anywhere", "In the parent"], "Left smaller, right larger: so in-order traversal is sorted."],
  ["What is the search time in a balanced BST with n nodes?", ["O(log n)", "O(n)", "O(1)", "O(n²)"], "Each step goes down one level; a balanced tree has about log₂ n levels."],
  ["What happens if you insert already-sorted values into a plain BST?", ["It becomes a long chain, so operations are O(n)", "It stays balanced", "It sorts them again", "It refuses duplicates"], "Self-balancing trees (AVL, red-black) prevent this."],
  ["Which traversal visits a BST's values in sorted order?", ["In-order", "Pre-order", "Post-order", "Level-order"], "Left, node, right."],
],
"w7-heaps": [
  ["In a min-heap, where is the smallest item?", ["At the root (index 0)", "At the last position", "In the middle", "Anywhere"], "That's why getting the minimum is O(1)."],
  ["What is the cost of inserting into a heap?", ["O(log n)", "O(1)", "O(n)", "O(n log n)"], "The new item bubbles up at most the height of the tree."],
  ["In the array form of a heap, what are the children of index i?", ["2i + 1 and 2i + 2", "i + 1 and i + 2", "i × 2 and i × 3", "i − 1 and i + 1"], "No pointers needed: the tree is implicit in the array."],
  ["Which real-world task is a priority queue (heap) perfect for?", ["Always processing the most urgent task next", "Storing a sorted phone book", "Undo history", "Looking up words by key"], "Schedulers and Dijkstra's algorithm use heaps."],
],
"w7-graphs": [
  ["Which search finds the shortest path (fewest edges) in an unweighted graph?", ["BFS", "DFS", "Binary search", "Bubble sort"], "BFS explores in rings of increasing distance."],
  ["Why do BFS and DFS keep a 'visited' set?", ["To avoid looping forever on cycles", "To sort the nodes", "To count edges", "It's optional decoration"], "Without it, A→B→A→B… never ends."],
  ["Which data structure does BFS use?", ["A queue", "A stack", "A heap", "A hash table only"], "DFS uses a stack (or recursion)."],
  ["What is an adjacency list?", ["For each node, a list of its neighbours", "A table of all distances", "A sorted list of nodes", "A list of edges' weights only"], "Usually a dict: node → list of neighbours."],
],
"w7-shortest": [
  ["What does Dijkstra's algorithm require of edge weights?", ["They must not be negative", "They must be integers", "They must be equal", "They must be less than 100"], "With negative edges, a 'finished' node could later get a shorter path. Use Bellman-Ford instead."],
  ["Which data structure makes Dijkstra efficient?", ["A priority queue (min-heap)", "A stack", "A plain list scanned each time", "A set only"], "It hands out the closest unfinished node quickly."],
  ["Dijkstra with a binary heap runs in about…", ["O((V + E) log V)", "O(V!)", "O(1)", "O(E²)"], "Each edge may push to the heap, and each heap operation is log V."],
  ["If all edges have weight 1, which simpler algorithm also gives shortest paths?", ["BFS", "DFS", "Merge sort", "Binary search"], "Equal weights make distance = number of edges."],
],
"w7-dp": [
  ["What two properties make a problem a good fit for dynamic programming?", ["Overlapping sub-problems and optimal substructure", "Sorted input and unique values", "Recursion and global variables", "Small input and integers only"], "The same small problems repeat, and the best answer is built from best sub-answers."],
  ["What is memoization?", ["Caching results of function calls so each is computed once", "Writing notes in the code", "Storing data in a file", "Sorting before solving"], "Top-down DP: recursion plus a cache."],
  ["Why does greedy fail for coin change with coins [1, 3, 4] and amount 6?", ["It picks 4+1+1 (3 coins) but 3+3 (2 coins) is better", "It can't make 6 at all", "It's too slow", "It gives 6 coins"], "DP tries every option for every amount."],
  ["What is 'bottom-up' DP?", ["Filling a table from the smallest sub-problems upward, without recursion", "Starting from the biggest problem", "Reading the code from the bottom", "Sorting in descending order"], "Often uses less memory than recursion."],
],
"w8-http": [
  ["What does DNS do?", ["Translates a domain name into an IP address", "Encrypts web pages", "Stores your cookies", "Speeds up the CPU"], "example.com → 93.184.215.14, then the browser connects to that address."],
  ["What does HTTP status 404 mean?", ["Not Found", "Server error", "OK", "Forbidden"], "4xx: the client asked for something wrong. 5xx: the server failed."],
  ["What does the S in HTTPS add?", ["Encryption and proof of the server's identity (TLS)", "Speed", "Search engine support", "Static pages only"], "Without it, anyone on the network can read and change the traffic."],
  ["Is HTTP stateful or stateless?", ["Stateless: each request stands alone; cookies add state", "Stateful", "It depends on the browser", "Only HTTPS is stateless"], "That's why logins need cookies or tokens."],
],
"w8-html": [
  ["What is the purpose of the `alt` attribute on `<img>`?", ["A text description for screen readers and when the image fails to load", "The image's title in bold", "The file size", "An alternative image URL"], "Use alt=\"\" for purely decorative images."],
  ["How many `<h1>` elements should a page usually have?", ["One", "None", "One per paragraph", "As many as you like, for big text"], "h1 is the page's main heading; then h2, h3 in order."],
  ["Why use `<button>` instead of a `<div>` with a click handler?", ["Buttons work with the keyboard and screen readers for free", "divs can't be styled", "buttons are faster", "divs can't have text"], "Semantic HTML gives you accessibility built in."],
  ["What does `<label for=\"email\">` connect to?", ["The input whose id is \"email\"", "The input whose name is \"email\"", "Any input on the page", "An email link"], "Clicking the label focuses the input, and screen readers read it."],
],
"w8-css": [
  ["Which selector is most specific?", ["`#main`", "`.card p`", "`div p`", "`*`"], "ids outrank classes, which outrank element names."],
  ["What does `box-sizing: border-box` change?", ["Width includes padding and border", "Width includes margin", "Boxes get rounded corners", "Boxes can't overflow"], "It makes sizes much easier to reason about."],
  ["Two rules with equal specificity set `color`. Which wins?", ["The one that comes later in the CSS", "The first one", "Neither: they mix", "The shorter one"], "Order is the final tie-breaker in the cascade."],
  ["What does the `rem` unit mean?", ["A multiple of the root element's font size", "Pixels", "Percent of the parent", "Viewport width"], "1rem is usually 16px, and it respects the user's font-size setting."],
],
"w8-layout": [
  ["What does `display: flex` mainly lay out?", ["Items along one direction (a row or a column)", "A two-dimensional grid of rows and columns", "Text into columns like a newspaper", "Absolute positions"], "For two dimensions, use Grid."],
  ["In a flex row, which property aligns items vertically?", ["`align-items`", "`justify-content`", "`vertical-align`", "`text-align`"], "justify = along the main axis, align = across it."],
  ["What does `grid-template-columns: repeat(3, 1fr)` create?", ["Three equal-width columns", "Three rows", "One column three times wider", "A 3px border"], "fr = a fraction of the free space."],
  ["What is a media query for?", ["Applying different CSS at different screen sizes", "Loading videos", "Querying a database", "Playing sounds"], "`@media (max-width: 600px) { … }` is the base of responsive design."],
],
"w8-a11y": [
  ["What contrast ratio does WCAG AA require for normal text?", ["At least 4.5 : 1", "At least 2 : 1", "At least 10 : 1", "Any ratio"], "Low contrast makes text hard to read for many people."],
  ["What does `aria-label` do?", ["Gives an element an accessible name for screen readers", "Changes the visual label", "Adds a tooltip on hover", "Validates a form"], "Use it when there's no visible text, like an icon button."],
  ["Why is a visible focus outline important?", ["Keyboard users need to see where they are on the page", "It's only decoration", "It makes pages load faster", "Search engines need it"], "Never use `outline: none` without a replacement."],
  ["What's the *first* rule of ARIA?", ["Use a native HTML element if one exists instead of ARIA", "Add ARIA to every element", "Use ARIA instead of HTML", "ARIA is only for images"], "A real `<button>` beats `<div role=\"button\">`."],
],
"w9-js": [
  ["What's the difference between `==` and `===` in JavaScript?", ["`===` doesn't convert types before comparing", "There is none", "`==` is faster and safer", "`===` compares only numbers"], "`0 == \"0\"` is true; `0 === \"0\"` is false. Use ===."],
  ["Which declaration can't be reassigned?", ["`const`", "`let`", "`var`", "`function`"], "const objects can still be modified inside, though."],
  ["What is `typeof null`?", ["\"object\"", "\"null\"", "\"undefined\"", "\"number\""], "A historical bug in JavaScript that can never be fixed."],
  ["What does `[10, 2, 3].sort()` return?", ["`[10, 2, 3]`", "`[2, 3, 10]`", "`[3, 2, 10]`", "An error"], "By default sort compares as strings: \"10\" < \"2\". Use `.sort((a, b) => a - b)`."],
],
"w9-dom": [
  ["What does `document.querySelector(\".item\")` return?", ["The first element with class \"item\"", "All elements with class item", "A string", "The item's text"], "Use querySelectorAll for all matches."],
  ["Why is `el.textContent = userInput` safer than `el.innerHTML = userInput`?", ["textContent shows it as text; innerHTML would run any HTML in it (XSS)", "textContent is shorter", "innerHTML doesn't work", "There's no difference"], "Never put untrusted text into innerHTML."],
  ["What is event delegation?", ["One listener on a parent handles events from many children, thanks to bubbling", "Giving each button its own listener", "Passing events to the server", "Delaying events with setTimeout"], "This site uses one click listener for all its buttons."],
  ["What does `event.preventDefault()` do on a form's submit event?", ["Stops the browser's default action (reloading the page)", "Stops other listeners", "Deletes the form", "Submits the form twice"], "Then your JavaScript handles the data."],
],
"w9-async": [
  ["What does `await` do inside an async function?", ["Pauses that function until the promise settles, without blocking the page", "Blocks the whole browser", "Makes code synchronous everywhere", "Cancels the promise"], "Other code keeps running meanwhile."],
  ["Which runs first after the current code finishes: a resolved promise's `.then` or a `setTimeout(…, 0)`?", ["The promise's `.then` (a microtask)", "The setTimeout", "They run at the same time", "It's random"], "All microtasks run before the next task."],
  ["How do you handle errors with async/await?", ["`try { await … } catch (e) { … }`", "Errors can't happen", "Use `.then` only", "With an if statement"], "A rejected promise becomes a thrown exception at the await."],
  ["What does `Promise.all([a, b])` do?", ["Waits for all of them, and rejects if any rejects", "Runs them one after another", "Returns the fastest one", "Ignores errors"], "Use it to run independent requests in parallel."],
],
"w9-fetch": [
  ["Does `fetch` reject (throw) for a 404 response?", ["No: you must check `response.ok`", "Yes, always", "Only for 500", "Only in Safari"], "fetch only rejects on network failure."],
  ["What does `await response.json()` do?", ["Reads the body and parses it as JSON", "Sends JSON to the server", "Checks the status code", "Converts the response to text only"], "It returns a promise because the body may still be downloading."],
  ["What is CORS?", ["A browser rule controlling which websites may read responses from another origin", "A JSON format", "A kind of server", "A CSS feature"], "The server must allow other origins with Access-Control-Allow-Origin headers."],
  ["What should a page show while data is loading?", ["A loading state, then the data or a clear error message", "Nothing", "An alert", "The raw JSON"], "Every fetch has three states: loading, success, error."],
],
"w9-storage": [
  ["What can localStorage store?", ["Only strings (use JSON for objects)", "Any JavaScript object", "Files only", "Up to 1 GB of images"], "JSON.stringify to save, JSON.parse to load."],
  ["Who can read a site's localStorage?", ["Any JavaScript running on that same origin", "Only the server", "Nobody, it's encrypted", "Any website"], "So never store secrets there; an XSS bug could read them."],
  ["What does `export` do in a JavaScript module?", ["Makes a value available to other files that `import` it", "Uploads the file", "Prints the value", "Deletes the variable"], "Modules keep each file's variables private by default."],
  ["Does localStorage survive closing the browser?", ["Yes, until the site or the user clears it", "No, it's cleared on close", "Only for one hour", "Only on mobile"], "sessionStorage is the one that's cleared when the tab closes."],
],
"w10-sql": [
  ["Which clause filters rows *before* grouping?", ["WHERE", "HAVING", "ORDER BY", "LIMIT"], "HAVING filters groups after GROUP BY."],
  ["What does a `JOIN … ON a.id = b.a_id` do?", ["Combines rows from two tables where the condition matches", "Adds the tables' row counts", "Copies one table into the other", "Sorts both tables"], "That's how relational data is reconnected."],
  ["What is a primary key?", ["A column that uniquely identifies each row", "The first column", "A password for the table", "An index on every column"], "Often an auto-increasing `id`."],
  ["What does `SELECT COUNT(*) FROM movies WHERE year = 2010` return?", ["The number of movies from 2010", "All 2010 movies", "The first 2010 movie", "The sum of the years"], "Aggregate functions: COUNT, SUM, AVG, MIN, MAX."],
],
"w10-server": [
  ["What does a web server do with each request?", ["Matches the path to a handler, runs it, and sends back a response", "Stores it in the browser", "Forwards it to DNS", "Compiles it"], "Request in → code runs → response out."],
  ["Which method should a form that changes data use?", ["POST", "GET", "HEAD", "OPTIONS"], "GET requests must be safe to repeat and can be cached or prefetched."],
  ["Where should you validate form data?", ["On the server (browser checks are only a convenience)", "Only in the browser", "Nowhere", "Only in the database"], "Anyone can send any request with curl."],
  ["What is a template (e.g. Jinja)?", ["HTML with placeholders that the server fills with data", "A CSS framework", "A database table", "A JavaScript library"], "Templates escape values by default, which prevents XSS."],
],
"w10-rest": [
  ["In REST, which method usually *updates* an existing resource?", ["PUT or PATCH", "GET", "POST only", "DELETE"], "PUT replaces it; PATCH changes part of it."],
  ["What is a good URL for one specific note?", ["`/notes/42`", "`/getNote?id=42&action=read`", "`/notes/get/42/now`", "`/42`"], "Nouns in the path; the method says what to do."],
  ["What does 'idempotent' mean for an HTTP method?", ["Doing it twice has the same effect as doing it once", "It's fast", "It needs no body", "It can't fail"], "GET, PUT and DELETE are idempotent; POST is not."],
  ["What status should an API return when the request body is invalid?", ["400 Bad Request (or 422)", "200 OK", "500 Internal Server Error", "301 Moved"], "4xx tells the client to fix the request."],
],
"w10-orm": [
  ["Why use parameterized queries (`?` placeholders)?", ["They keep data separate from SQL, preventing SQL injection", "They're required by SQLite", "They make queries shorter", "They cache results"], "Never build SQL by gluing strings together."],
  ["What is an ORM?", ["A library that maps database rows to objects in your code", "A kind of database", "A query language", "A server framework"], "SQLAlchemy and Prisma are ORMs. You still need to know the SQL they generate."],
  ["What is a database migration?", ["A versioned script that changes the database schema", "Moving the database to another country", "Copying data to a spreadsheet", "Deleting old rows"], "Migrations keep every copy of the database in the same shape."],
  ["What is the 'N+1 query' problem?", ["Running one query per item in a loop instead of one query for all of them", "A query with N+1 columns", "Off-by-one in LIMIT", "A missing primary key"], "Use a JOIN or IN (…) to fetch everything at once."],
],
"w10-auth": [
  ["How should passwords be stored?", ["As slow, salted hashes (e.g. bcrypt, argon2, PBKDF2)", "In plain text", "Encrypted with a key in the code", "As MD5 hashes"], "Even the site's owners shouldn't be able to read them."],
  ["What is a *salt*?", ["Random data added to each password before hashing", "A secret key for the whole site", "A cookie name", "A type of encryption"], "It makes identical passwords hash differently and defeats precomputed tables."],
  ["What does the `HttpOnly` cookie flag do?", ["Stops JavaScript from reading the cookie", "Makes the cookie work only over HTTP", "Deletes the cookie on close", "Encrypts the cookie"], "So an XSS bug can't steal the session."],
  ["Authentication vs authorization:", ["Authentication = who you are; authorization = what you're allowed to do", "They are the same", "Authorization = who you are", "Authentication = what you can do"], "Logging in is authentication; checking you may edit a note is authorization."],
],
"w11-react": [
  ["In React, what should you do instead of changing state directly?", ["Create a new value and pass it to the state setter", "Change the object and call render()", "Edit the DOM directly", "Reload the page"], "React compares references to know what changed."],
  ["What are *props*?", ["Inputs passed from a parent component to a child", "Global variables", "CSS properties", "Database fields"], "Props flow down; events flow up."],
  ["What does the `key` prop on list items help React with?", ["Telling items apart between renders", "Encrypting the list", "Sorting the list", "Styling the list"], "Use a stable id, not the array index."],
  ["What is the core idea of React (and of this site's app.js)?", ["The UI is a function of state: change state, then re-render", "Write HTML in JavaScript strings", "Avoid functions", "Store everything in the DOM"], "Data first, view derived from it."],
],
"w11-security": [
  ["What is XSS (cross-site scripting)?", ["Attacker-controlled text gets run as code in other users' browsers", "Stealing a server's password file", "A very slow website", "A CSS bug"], "Escape output and avoid innerHTML with untrusted data."],
  ["What is SQL injection?", ["User input changes the structure of a SQL query", "A slow SQL query", "Too many rows", "A database crash"], "Placeholders prevent it."],
  ["What does CSRF trick a logged-in user's browser into doing?", ["Sending a request to your site that the user didn't intend", "Showing a fake login page", "Downloading a virus", "Reading cookies"], "SameSite cookies and CSRF tokens defend against it."],
  ["Where should API keys and passwords for your server live?", ["In environment variables or a secret manager, never in Git", "In the JavaScript sent to the browser", "In a public README", "In the HTML"], "If a secret was committed, rotate it."],
],
"w11-testing": [
  ["What does a *unit* test check?", ["One small piece (like a function) in isolation", "The whole app through a browser", "Only the database", "Performance only"], "Fast, many of them, run on every change."],
  ["What does an *end-to-end* test do?", ["Drives the real app like a user would, through the browser", "Tests one function", "Checks spelling", "Measures speed only"], "Slower, so fewer of them, covering the critical paths (like login)."],
  ["What is a mock?", ["A fake replacement for a slow or external dependency in tests", "A failing test", "A copy of production", "A code review comment"], "Like the fake fetch in the week 9 practice."],
  ["Why run tests automatically (CI) on every push?", ["Bugs are caught before they reach users, and nobody has to remember to run them", "It makes the code shorter", "GitHub requires it", "To use more servers"], "GitHub Actions can run your tests on every commit."],
],
"w11-review": [
  ["An AI wrote a function that works on your one example. What's the best next step?", ["Test edge cases: empty, huge, negative, None, duplicates", "Ship it", "Ask the AI if it's correct", "Delete the tests"], "AI code often handles only the happy path."],
  ["What's wrong with `def add(item, items=[]):`?", ["The default list is shared between all calls", "Nothing", "Lists can't be default values", "It's a syntax error"], "Use `items=None` and create the list inside."],
  ["When reviewing code, what should you check first?", ["That it does what it's supposed to (correctness) and handles errors", "The variable names' length", "The number of comments", "That it's short"], "Then security, then clarity, then performance."],
  ["An AI-generated answer calls a library function you've never heard of. What do you do?", ["Check the official documentation: AI sometimes invents functions", "Trust it", "Rename it", "Remove the import"], "'Hallucinated' APIs are a common AI mistake."],
],
"w11-deploy": [
  ["What is an environment variable used for in deployment?", ["Configuration and secrets that differ between your laptop and the server", "Storing user data", "Making the code run faster", "Styling"], "The same code, configured differently."],
  ["Why should you never commit a `.env` file?", ["It contains secrets that anyone who can see the repo could steal", "Git can't store it", "It's too big", "It breaks the build"], "Add it to .gitignore before the first commit."],
  ["What does HTTPS need on your domain?", ["A TLS certificate (often free, from Let's Encrypt)", "A faster server", "A database", "A paid domain only"], "Most hosts set this up automatically."],
  ["What does 'it works on my machine' usually point to?", ["Differences in environment: versions, config or missing dependencies", "A broken computer", "A bug in Git", "A slow network"], "Pin versions and configure through the environment."],
],
"w12-plan": [
  ["What is an MVP?", ["The smallest version that is actually useful, shipped first", "The most valuable programmer", "A complete product", "A design mockup"], "Ship small, then improve."],
  ["Why write a one-page spec before coding?", ["To decide what to build (pages, data, routes) before spending time building it", "It's required by GitHub", "To make the project longer", "To avoid testing"], "Changing a sentence is cheaper than changing code."],
  ["Which belongs in a data model?", ["Tables, their columns, and how they relate", "Button colours", "Font sizes", "Deployment passwords"], "Get the data right and the rest follows."],
  ["What's a good way to split a big project?", ["Into small tasks that each end in something you can test or show", "One huge task", "By alphabetical order", "Whatever is easiest first, then stop"], "Small, finished steps keep momentum."],
],
"w12-build": [
  ["How often should you commit while building?", ["Small commits, each one a working step with a clear message", "Once at the end", "Never on weekends", "Only when everything is perfect"], "Small commits are easy to review and to undo."],
  ["What does pagination solve?", ["Showing large lists a page at a time instead of all at once", "Spelling mistakes", "Slow CSS", "Login problems"], "LIMIT and OFFSET in SQL."],
  ["Where must input validation happen?", ["On the server, always (and in the browser too, for convenience)", "Only in the browser", "Only in the database", "Nowhere if the UI is good"], "Never trust the client."],
  ["What is 'scope creep'?", ["Adding more and more features so the project never ships", "A CSS bug", "A memory leak", "Slow queries"], "Write ideas down for version 2 instead."],
],
"w12-ai": [
  ["What should you do before keeping an AI-written function?", ["Understand every line, and write a test for it", "Nothing, if it runs", "Add more comments only", "Rename the variables"], "If you can't explain it, you can't maintain it."],
  ["An AI suggests building SQL with an f-string. What do you do?", ["Rewrite it with parameterized queries", "Accept it", "Add more f-strings", "Ask it to make the query shorter"], "AI reproduces insecure patterns it has seen."],
  ["What is an AI 'hallucination' in code?", ["Confidently using functions, options or facts that don't exist", "A slow response", "A syntax highlight", "A compiler warning"], "Check the documentation."],
  ["What's a good way to use AI while learning?", ["Try first, then ask it to explain or review, and verify what it says", "Let it write everything", "Never use it", "Copy answers without reading"], "You learn by doing the thinking."],
],
"w12-polish": [
  ["What does Lighthouse measure?", ["Performance, accessibility, best practices and SEO", "Only download speed", "Code style", "Database size"], "Built into Chrome DevTools."],
  ["Which change usually improves page load speed most?", ["Smaller images in modern formats, sized correctly", "More fonts", "More JavaScript libraries", "Longer pages"], "Images are often most of a page's bytes."],
  ["Why allow-list URL schemes (only http/https) for user links?", ["`javascript:` links would run code when clicked", "Other schemes are slower", "Browsers require it", "To save space"], "Allow-lists are safer than block-lists."],
  ["What is a 'security header' like Content-Security-Policy for?", ["Limiting what scripts and resources the page may load, which reduces XSS damage", "Making the site load faster", "SEO", "Styling"], "Defence in depth: assume a bug will slip through."],
],
"w12-ship": [
  ["What should a project's README contain?", ["What it is, how to run it, and how to use it (with a link or screenshot)", "Only the license", "Passwords", "Nothing"], "It's the front page of your project."],
  ["What is a retrospective?", ["Looking back at what went well, what didn't, and what to change next time", "Rolling back a deploy", "An old version", "A bug report"], "Write yours in the daily log."],
  ["After launch, how do you find out about errors users hit?", ["Logging and error monitoring", "Waiting for emails", "Guessing", "Running the tests again"], "You can't fix what you can't see."],
  ["What does `git push -u origin main` set up?", ["Your local main branch tracks origin/main, so `git push` works alone", "A new repository", "A pull request", "A deploy"], "-u = --set-upstream."],
],
};

/*
 * QUIZ_REVIEW: "spot the bug in AI-written code" questions (same format, first answer right).
 * Every one was checked by actually running the code (Python, JavaScript, bash, C with
 * AddressSanitizer, SQLite or a browser) and confirming it misbehaves exactly as the answer says.
 * They are added to the end of each topic's questions, so they appear in lesson quizzes and exams.
 */
const QUIZ_REVIEW = {
"w1-binary": [
  ["🤖 **AI-written code.** It never prints anything. Why?\n\n```python\ntotal = 0\nfor _ in range(10):\n    total += 0.1\nif total == 1.0:\n    print(\"Reached one!\")\n```",
    ["0.1 can't be stored exactly in binary, so the sum is 0.9999999999999999, not 1.0","`range(10)` stops at 9, so only 9 additions happen","`total` must start as a float: `total = 0.0`","`==` can't compare floats in Python"],
    "Floats are binary fractions, and the tiny errors add up. Compare with `math.isclose(total, 1.0)`, or count in whole numbers."],
],
"w1-shell": [
  ["🤖 **AI-written code.** The folder `My Photos` has `.tmp` files, but this fails with *No such file or directory*. What's wrong?\n\n```sh\nfolder=\"My Photos\"\nrm $folder/*.tmp\n```",
    ["`$folder` isn't in quotes, so the shell splits it into two words: `My` and `Photos/*.tmp`","`rm` can only delete one file at a time","Variables must be written `${folder}` with braces","`*.tmp` only works in the current folder"],
    "Always quote variables: `rm \"$folder\"/*.tmp`. Keep the `*` outside the quotes so it still expands."],
],
"w2-control": [
  ["🤖 **AI-written code.** It should print 3, 2, 1, Liftoff! What does it actually print?\n\n```python\ndef countdown(n):\n    for i in range(n, 0):\n        print(i)\n    print(\"Liftoff!\")\n\ncountdown(3)\n```",
    ["Only `Liftoff!`: `range(3, 0)` is empty because the step is +1 by default","3, 2, 1, 0, Liftoff!","0, 1, 2, Liftoff!","Nothing: it raises a ValueError"],
    "Counting down needs a negative step: `range(n, 0, -1)`."],
],
"w2-strings": [
  ["🤖 **AI-written code.** What does it print?\n\n```python\ndef shout(words):\n    for w in words:\n        w = w.upper()\n    return words\n\nprint(shout([\"hi\", \"there\"]))\n```",
    ["`['hi', 'there']`: assigning to `w` changes only the loop variable, not the list","`['HI', 'THERE']`","`HI THERE`","A TypeError, because strings are immutable"],
    "Build a new list instead: `return [w.upper() for w in words]`."],
],
"w2-functions": [
  ["🤖 **AI-written code.** What does it print, and why?\n\n```python\ndef average(nums):\n    total = 0\n    for n in nums:\n        total += n\n        return total / len(nums)\n\nprint(average([2, 4, 6]))\n```",
    ["0.6666666666666666, because `return` is inside the loop and runs after the first number","4.0: it's correct","12: it forgets to divide","An IndentationError"],
    "In Python, indentation is logic. `return` belongs after the loop, one level further out."],
],
"w3-lists": [
  ["🤖 **AI-written code.** What does it print?\n\n```python\ndef remove_negatives(nums):\n    for x in nums:\n        if x < 0:\n            nums.remove(x)\n    return nums\n\nprint(remove_negatives([-1, -2, 3]))\n```",
    ["`[-2, 3]`: removing items while looping over the same list makes the loop skip the next one","`[3]`: it works","A RuntimeError","`[-1, -2, 3]`: `remove` doesn't change the list"],
    "Never change a list while looping over it. Build a new one: `[x for x in nums if x >= 0]`."],
],
"w3-recursion": [
  ["🤖 **AI-written code.** Which call breaks it?\n\n```python\ndef total(xs):\n    if len(xs) == 1:\n        return xs[0]\n    return xs[0] + total(xs[1:])\n```",
    ["`total([])`: an empty list never reaches the base case, so `xs[0]` raises IndexError","`total([5])`","`total([1, 2, 3])`: it returns 5","`total([0, 0])`: the zeros end the recursion early"],
    "Make the smallest possible input the base case: `if not xs: return 0`. Then empty lists work too."],
],
"w3-exceptions": [
  ["🤖 **AI-written code.** If `settings.txt` doesn't exist, which error is reported last?\n\n```python\ntry:\n    f = open(\"settings.txt\")\n    text = f.read()\nfinally:\n    f.close()\n```",
    ["`NameError`: `f` was never assigned, so `f.close()` fails and buries the real problem","Only `FileNotFoundError`, which is clear and correct","No error: `finally` swallows it","`EOFError`"],
    "Use `with open(\"settings.txt\") as f:`. It only closes a file that was actually opened."],
],
"w3-testing": [
  ["🤖 **AI-written code.** What's wrong with this test?\n\n```python\ndef test_sort_numbers():\n    data = [3, 1, 2]\n    assert my_sort(data) == my_sort([3, 1, 2])\n```",
    ["It compares `my_sort` with itself, so it passes even if `my_sort` is completely wrong","Nothing: it's a good test","Tests can't call functions with lists","It should `print` the result instead of using `assert`"],
    "A test needs an independent expected value: `assert my_sort([3, 1, 2]) == [1, 2, 3]`. AI-written tests often make this mistake."],
],
"w4-closures": [
  ["🤖 **AI-written code.** The AI expected `10`. What is printed?\n\n```python\nadders = [lambda x: x + i for i in range(3)]\nprint(adders[0](10))\n```",
    ["`12`: each lambda looks up `i` when it's called, and by then `i` is 2","`10`","`13`","A NameError, because `i` no longer exists"],
    "Capture the value now with a default argument: `lambda x, i=i: x + i`."],
],
"w4-oop": [
  ["🤖 **AI-written code.** What does it print?\n\n```python\nclass Cart:\n    items = []\n\n    def add(self, item):\n        self.items.append(item)\n\na = Cart()\nb = Cart()\na.add(\"apple\")\nprint(b.items)\n```",
    ["`['apple']`: `items` belongs to the class, so every cart shares one list","`[]`","An AttributeError: `b` has no items","`None`"],
    "Give each object its own list in `__init__`: `self.items = []`."],
],
"w4-iter": [
  ["🤖 **AI-written code.** The first `print` shows 14. What happens on the second?\n\n```python\nsquares = (x * x for x in range(4))\nprint(sum(squares))\nprint(max(squares))\n```",
    ["A ValueError: the generator is already used up, so `max` gets nothing","It prints 9","It prints 14 again","It prints 0"],
    "A generator can be read only once. Use a list (`[x * x for x in range(4)]`) if you need it twice."],
],
"w5-arrays": [
  ["🤖 **AI-written code.** What's the bug?\n\n```c\nint scores[5];\nfor (int i = 0; i <= 5; i++) {\n    scores[i] = 0;\n}\n```",
    ["`i <= 5` writes `scores[5]`, one past the end of the array","Arrays in C start at 1, so `scores[0]` doesn't exist","`int i` can't be declared inside the `for`","Nothing: C checks array bounds for you"],
    "The valid indexes are 0 to 4, so loop with `i < 5`. C doesn't check bounds, so this silently overwrites other memory; `-fsanitize=address` catches it."],
],
"w5-pointers": [
  ["🤖 **AI-written code.** What's the bug?\n\n```c\nchar *greeting(void) {\n    char msg[] = \"hello\";\n    return msg;\n}\n```",
    ["It returns the address of a local array, which stops existing when the function returns","C functions can't return strings at all","`msg` must be declared as `char msg[5]`","Nothing: arrays are copied when they're returned"],
    "Return a string literal (`return \"hello\";`), use `malloc`, or let the caller pass a buffer. gcc warns: *function returns address of local variable*."],
],
"w5-malloc": [
  ["🤖 **AI-written code.** What's the bug?\n\n```c\nchar *copy_text(const char *s) {\n    char *copy = malloc(strlen(s));\n    strcpy(copy, s);\n    return copy;\n}\n```",
    ["It allocates one byte too few: `strlen` doesn't count the closing `'\\0'` that `strcpy` writes","`malloc` must be cast to `(char *)` or it fails","`strcpy` copies only the first character","It should return `&copy`"],
    "Allocate `strlen(s) + 1` bytes (or use `strdup(s)`). Writing one byte past the block is a heap overflow."],
],
"w6-bigo": [
  ["🤖 **AI-written code.** It always gives the right answer. What would you flag in a code review?\n\n```python\ndef has_duplicates(xs):\n    seen = []\n    for x in xs:\n        if x in seen:\n            return True\n        seen.append(x)\n    return False\n```",
    ["It's O(n²): `x in seen` scans the whole list every time; a set makes it O(n)","It's O(n log n) because of the `in` check","It returns True for lists without duplicates","Lists can't hold numbers and strings together"],
    "Membership in a list is O(n); in a set it's O(1) on average. Use `seen = set()` and `seen.add(x)`."],
],
"w6-search": [
  ["🤖 **AI-written code.** What happens with `find([1, 2], 2)`?\n\n```python\ndef find(xs, target):\n    lo, hi = 0, len(xs) - 1\n    while lo < hi:\n        mid = (lo + hi) // 2\n        if xs[mid] < target:\n            lo = mid\n        else:\n            hi = mid\n    return lo if xs and xs[lo] == target else -1\n```",
    ["It loops forever: `lo = mid` keeps `lo` at 0, so the range never shrinks","It returns 1","It returns -1","An IndexError"],
    "If the middle is too small, skip past it: `lo = mid + 1`. Every step must make the range smaller."],
],
"w7-trees": [
  ["🤖 **AI-written code.** Starting from an empty tree, the AI runs `root = insert(root, v)` for 5, 3 and 8. What does the tree contain?\n\n```python\ndef insert(node, value):\n    if node is None:\n        return Node(value)\n    if value < node.value:\n        insert(node.left, value)\n    else:\n        insert(node.right, value)\n    return node\n```",
    ["Only 5: the new nodes are created, but what `insert` returns is thrown away","5, with children 3 and 8","Only 8","Nothing: it raises AttributeError on `None.value`"],
    "Attach the result: `node.left = insert(node.left, value)`, and the same for `right`."],
],
"w7-graphs": [
  ["🤖 **AI-written code.** What happens?\n\n```python\nfrom collections import deque\n\ndef reachable(graph, start):\n    queue, found = deque([start]), []\n    while queue:\n        node = queue.popleft()\n        found.append(node)\n        queue.extend(graph[node])\n    return found\n\nprint(reachable({\"a\": [\"b\"], \"b\": [\"a\"]}, \"a\"))\n```",
    ["It never finishes: with no `visited` set it keeps going round the cycle a → b → a","It prints `['a', 'b']`","It prints `['a']`","A KeyError"],
    "Keep a `visited` set and only queue nodes you haven't seen. Real graphs (web links, roads, friends) are full of cycles."],
],
"w7-dp": [
  ["🤖 **AI-written code.** The AI says this is memoized and fast. Is it?\n\n```python\ndef fib(n, memo={}):\n    if n < 2:\n        return n\n    if n in memo:\n        return memo[n]\n    return fib(n - 1, memo) + fib(n - 2, memo)\n```",
    ["No: it reads from `memo` but never stores into it, so it's still exponential","Yes: it's O(n)","No, because `memo={}` is emptied on every call","No: it gives the wrong answer for n = 2"],
    "Store before returning: `memo[n] = fib(n - 1, memo) + fib(n - 2, memo)`, then `return memo[n]`. (And the default `memo={}` is *shared* between calls, a separate surprise.)"],
],
"w8-html": [
  ["🤖 **AI-written code.** What's wrong with this form field?\n\n```html\n<label>Email</label>\n<input type=\"email\" id=\"email\">\n```",
    ["The label isn't connected to the input, so screen readers don't announce it and clicking it does nothing","`type=\"email\"` isn't valid HTML","Inputs must come before their labels","`<label>` needs a closing slash: `<label/>`"],
    "Connect them: `<label for=\"email\">Email</label>`, or put the input inside the label."],
],
"w8-css": [
  ["🤖 **AI-written code.** The parent is 300px wide. Why does `.sidebar` stick out of it?\n\n```css\n.sidebar {\n  width: 100%;\n  padding: 20px;\n  border: 2px solid gray;\n}\n```",
    ["By default `width` doesn't include padding and border, so the box is 300 + 44 = 344px wide","`border` can't be combined with `padding`","`100%` means the whole screen, not the parent","`px` and `%` can't be mixed in one rule"],
    "Add `box-sizing: border-box;` (most sites set it on `*`), and the width then includes padding and border."],
],
"w9-js": [
  ["🤖 **AI-written code.** What does it print?\n\n```js\nconst prices = [10, 9, 100];\nprices.sort();\nconsole.log(prices);\n```",
    ["`[ 10, 100, 9 ]`: `sort()` compares items as strings by default","`[ 9, 10, 100 ]`","`[ 100, 10, 9 ]`","A TypeError: numbers can't be sorted"],
    "Give `sort` a compare function: `prices.sort((a, b) => a - b)`."],
],
"w9-dom": [
  ["🤖 **AI-written code.** There are 3 buttons. What does clicking the first one print?\n\n```js\nfor (var i = 0; i < buttons.length; i++) {\n  buttons[i].addEventListener(\"click\", () => {\n    console.log(\"You clicked button\", i);\n  });\n}\n```",
    ["`You clicked button 3`: every handler shares one `var i`, which is 3 once the loop ends","`You clicked button 0`","`You clicked button 1`","`You clicked button undefined`"],
    "Use `let i`: `let` creates a fresh `i` for every pass of the loop."],
],
"w9-async": [
  ["🤖 **AI-written code.** What does `await loadAll([url1, url2, url3])` give?\n\n```js\nasync function loadAll(urls) {\n  const results = [];\n  urls.forEach(async (url) => {\n    const res = await fetch(url);\n    results.push(await res.json());\n  });\n  return results;\n}\n```",
    ["An empty array: `forEach` doesn't wait for async callbacks, so the function returns before any fetch finishes","All 3 results, in order","All 3 results, in random order","A rejected promise"],
    "Wait for all of them: `return Promise.all(urls.map(async (url) => (await fetch(url)).json()));`"],
],
"w10-sql": [
  ["🤖 **AI-written code.** There are 3 users. What does `find_user(\"' OR '1'='1\")` return?\n\n```python\ndef find_user(name):\n    sql = f\"SELECT * FROM users WHERE name = '{name}'\"\n    return db.execute(sql).fetchall()\n```",
    ["All 3 users: the input became part of the SQL (SQL injection)","No users","An error, because of the quotes","Only a user literally named `' OR '1'='1`"],
    "Never build SQL with f-strings or `+`. Use placeholders: `db.execute(\"SELECT * FROM users WHERE name = ?\", (name,))`."],
  ["🤖 **AI-written code.** The AI wanted the number of orders *per customer*. What does SQLite return?\n\n```sql\nSELECT customer, COUNT(*)\nFROM orders;\n```",
    ["One row: the total number of orders, next to one arbitrary customer","One row per customer, with their count","An error: GROUP BY is missing","No rows"],
    "Add `GROUP BY customer`. Stricter databases such as PostgreSQL reject the query outright; SQLite quietly returns something misleading."],
],
"w10-auth": [
  ["🤖 **AI-written code.** What's the main security problem?\n\n```python\nimport hashlib\n\ndef store_password(password):\n    return hashlib.sha256(password.encode()).hexdigest()\n```",
    ["No salt and a fast hash: equal passwords get equal hashes, and attackers can test billions of guesses per second","SHA-256 can be reversed to get the password back","`hexdigest()` stores the password in plain text","Nothing: SHA-256 is the right tool for passwords"],
    "Use a slow, salted password hash (`hashlib.pbkdf2_hmac`, bcrypt or argon2) with a random salt per user."],
],
"w11-security": [
  ["🤖 **AI-written code.** `comment` was typed by another user. What's the risk?\n\n```js\nconst box = document.querySelector(\"#comments\");\nbox.innerHTML += \"<p>\" + comment + \"</p>\";\n```",
    ["Cross-site scripting (XSS): a comment like `<img src=x onerror=...>` runs code in every reader's browser","None: `innerHTML` escapes HTML automatically","The comment appears twice","It only breaks in old browsers"],
    "Insert user text as text: create the `<p>`, set its `textContent`, then `append` it."],
],
"w11-testing": [
  ["🤖 **AI-written code.** Why does this test always pass?\n\n```python\ndef test_parse_price():\n    parse_price(\"$4.99\") == 4.99\n```",
    ["There's no `assert`: the comparison is worked out and thrown away","Because 4.99 is a float","Because test names must start with `check_`","It doesn't: it always fails"],
    "Write `assert parse_price(\"$4.99\") == 4.99`. Good habit: break the code on purpose once and watch the test fail."],
],
"w11-review": [
  ["🤖 **AI-written code.** With 30 items, what's wrong with `get_page(items, 0)`?\n\n```python\ndef get_page(items, page, size=10):\n    start = page * size\n    return items[start:start + size - 1]\n```",
    ["It returns 9 items, not 10: a slice already excludes its end, so `- 1` loses one item per page","It returns 11 items","Page 0 is empty, because pages start at 1","Nothing"],
    "Slice ends are exclusive: `items[start:start + size]`. Off-by-one errors are among the most common bugs in AI-written code."],
],
"w12-ai": [
  ["🤖 **AI-written code.** What happens when `load_config('{\"debug\": true}')` runs?\n\n```python\nimport json\n\ndef load_config(text):\n    return json.parse(text)\n```",
    ["An AttributeError: Python's `json` has no `parse` (that's JavaScript's `JSON.parse`); the AI invented it","It works like `json.loads`","It returns the text unchanged","A SyntaxError as soon as the file loads"],
    "AI tools mix up languages and invent functions that sound right. Check the docs or run it: the Python function is `json.loads`."],
],
"w12-ship": [
  ["🤖 **AI-written code.** What's the problem?\n\n```js\n// main.js, sent to every visitor's browser\nconst STRIPE_SECRET_KEY = \"sk_live_51Hx...\";\n\nfetch(\"https://api.stripe.com/v1/charges\", {\n  method: \"POST\",\n  headers: { Authorization: \"Bearer \" + STRIPE_SECRET_KEY },\n});\n```",
    ["The secret key is in code every visitor downloads, so anyone can read it and use your account","Stripe needs `XMLHttpRequest`, not `fetch`","Keys must be written in capital letters","Nothing, as long as the file is minified"],
    "Secrets live only on the server, in environment variables. The browser calls *your* server, and your server calls Stripe."],
],
};
for (const [id, qs] of Object.entries(QUIZ_REVIEW)) QUIZ[id] = [...(QUIZ[id] || []), ...qs];

if (typeof module !== "undefined") module.exports = { QUIZ, QUIZ_REVIEW };
