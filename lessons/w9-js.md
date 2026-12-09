**JavaScript (JS)** is the programming language of the web. It runs in every browser, and with Node.js it runs on servers too. You already know how to program, so this lesson focuses on **how JS differs from Python** and on its famous traps.

:::tip
Code blocks marked **js** have a **Run** button. Click it to run the code right here and see the `console.log` output, or click **Edit** to change it in the Playground.
:::

## Variables: const and let

```js
const name = "Ana";     // can't be reassigned. Use this by default
let count = 0;          // can be reassigned
count += 1;
// var is the old way. It has confusing scoping rules, so avoid it.
console.log(name, count);
```

`const` stops you *reassigning the name*, but the object it points to can still change: `const xs = []; xs.push(1)` is fine. (That's aliasing from week 3 again.)

## Types

```js
console.log(typeof 42, typeof 3.5);        // number number  (just one number type)
console.log(typeof "hi", typeof true);     // string boolean
console.log(typeof undefined, typeof null);// undefined object  (a historic bug!)
console.log(typeof [1, 2], typeof {a: 1}); // object object
console.log(Array.isArray([1, 2]));        // true: the right way to check for an array
console.log(0.1 + 0.2);                    // 0.30000000000000004 (week 1!)
console.log(7 / 2, Math.floor(7 / 2));     // 3.5 3
```

JS has two "nothing" values: `undefined` (never assigned) and `null` (deliberately empty).

## == vs === : always use ===

```js
console.log(0 == "0", 0 === "0");      // true false
console.log("" == 0, null == undefined); // true true
console.log([] == false);              // true (!)
```

`==` converts types before comparing (*coercion*), with bizarre results. `===` compares without conversion. **Always use `===` and `!==`.**

Truthiness is similar to Python, but `[]` and `{}` count as **true** in JS. The falsy values are `false`, `0`, `""`, `null`, `undefined` and `NaN`.

## Strings and template literals

```js
const user = "Ana", hours = 2.5;
console.log(`${user} studied ${hours * 60} minutes`);  // backticks, like f-strings
console.log("hello".toUpperCase(), "a,b".split(","), "  x ".trim());
console.log("banana".includes("nan"), "banana".slice(1, 3));
```

## Functions: three ways

```js
function add(a, b) { return a + b; }        // declaration
const mul = function (a, b) { return a * b; };
const sub = (a, b) => a - b;                 // arrow function: implicit return
const square = x => x * x;
console.log(add(2, 3), mul(2, 3), sub(5, 1), square(4));

function greet(name = "friend") { return `Hi, ${name}`; }  // default parameter
console.log(greet(), greet("Ben"));
```

Calling a function with missing arguments doesn't raise an error. They're just `undefined`.

## Arrays

```js
const nums = [3, 1, 4, 1, 5];
nums.push(9);                                  // append
console.log(nums.length, nums.at(-1));         // 6 9
console.log(nums.map(n => n * 2));             // [6,2,8,2,10,18]
console.log(nums.filter(n => n > 2));          // [3,4,5,9]
console.log(nums.reduce((sum, n) => sum + n, 0)); // 23
console.log(nums.includes(4), nums.indexOf(4));   // true 2
console.log([...nums].sort((a, b) => a - b));     // numeric sort: [1,1,3,4,5,9]
for (const n of nums) { /* of = values (like Python's for … in) */ }
```

:::warn
`[10, 9, 1].sort()` gives `[1, 10, 9]`. The default sort compares items **as strings**! Always pass a compare function for numbers: `(a, b) => a - b`.
:::

## Objects: JS's dictionaries

```js
const student = { name: "Ana", age: 20, skills: ["python"] };
console.log(student.name, student["age"]);
student.city = "Lagos";                       // add a key
console.log(Object.keys(student));            // ['name','age','skills','city']
for (const [k, v] of Object.entries(student)) console.log(k, v);
console.log(student.grade?.value);            // undefined, not an error (optional chaining)
console.log(student.nickname ?? "none");      // ?? gives a default for null or undefined
```

## Destructuring and spread

```js
const point = { x: 3, y: 4 };
const { x, y } = point;                 // pull fields out into variables
const [first, ...rest] = [10, 20, 30];  // first=10, rest=[20,30]
const moved = { ...point, x: 10 };      // copy and override: {x:10, y:4}
const all = [...rest, 40];              // copy arrays
console.log(x, y, first, rest, moved, all);
```

Spread copies are **shallow**, just like `list(a)` in Python.

## Classes

```js
class Account {
  #balance = 0;                       // # means truly private
  constructor(owner) { this.owner = owner; }
  deposit(n) {
    if (n <= 0) throw new Error("must be positive");
    this.#balance += n;
    return this.#balance;
  }
  get balance() { return this.#balance; }
}
const a = new Account("Ana");
a.deposit(50);
console.log(a.owner, a.balance);
try { a.deposit(-1); } catch (e) { console.log("Error:", e.message); }
```

`this` is like Python's `self`, but implicit. Exceptions use `throw` and `try`/`catch`/`finally`.

:::takeaways
- Use `const` by default and `let` when you must reassign. Never use `var`.
- Always use `===`. Remember that `[]` and `{}` are truthy.
- Arrow functions, template literals, map/filter/reduce, destructuring and spread are everyday modern JS.
- Sort numbers with `(a, b) => a - b`.
:::

## Check yourself

??? What does `"5" + 3` give in JS? And `"5" - 3`?
`"53"` (+ joins strings) and `2` (− converts to numbers). Coercion is why you should be explicit: `Number("5") + 3`.

??? Can you push to an array declared with `const`?
Yes. const prevents reassigning the variable, not changing the array it points to.

??? What does `[1, 2, 3].map(x => x * x).filter(x => x > 1)` return?
`[4, 9]`.
