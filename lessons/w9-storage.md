Your JavaScript is growing beyond one file. This lesson covers how to split code into **modules**, how to save data in the browser with **localStorage**, and two deeper language features you've been using without knowing it: **`this`** and **prototypes**. Closures (week 4) work exactly the same in JS.

## ES modules

```javascript
// math.js
export function add(a, b) { return a + b; }
export const PI = 3.14159;
export default function square(x) { return x * x; }
```

```javascript
// app.js
import square, { add, PI } from "./math.js";
console.log(add(2, 3), square(4), PI);
```

```html
<script type="module" src="app.js"></script>
```

- Each module has its **own scope**: nothing leaks into the global scope unless it's exported.
- Modules load only over `http://`, not from `file://`. Use VS Code's Live Server or `python3 -m http.server`.
- npm packages and frameworks (week 11) are all built on modules.

This site deliberately uses plain `<script>` files instead of modules, so it works when you double-click `index.html`. That's a trade-off worth noticing.

## localStorage

```javascript
localStorage.setItem("theme", "light");
localStorage.getItem("theme");          // "light"
localStorage.removeItem("theme");

// It only stores STRINGS, so use JSON for objects:
const state = { streak: 3, topics: ["w1-git"] };
localStorage.setItem("app", JSON.stringify(state));
const loaded = JSON.parse(localStorage.getItem("app") || "{}");
```

- It's per-origin, keeps data across visits, and holds about 5 MB.
- It's **synchronous** and stores strings only.
- It isn't secure (any script on the page can read it) and it isn't shared between devices.
- It can throw an error (in private mode, or when full), so wrap it in try/catch.

Open this site's `js/app.js`: `load()` and `save()` are ten lines that do exactly this, under the key `codeJourney.v1`. The `.v1` lets a future version detect and migrate old data formats.

`sessionStorage` has the same API but is cleared when the tab closes. **IndexedDB** stores large and structured data asynchronously.

## Closures in JS

```js
function makeCounter() {
  let count = 0;                       // private, just like the Python version in week 4
  return {
    increment: () => ++count,
    get: () => count,
  };
}
const c = makeCounter();
c.increment(); c.increment();
console.log(c.get());                  // 2
```

The `let` in a `for` loop creates a **new binding per iteration**, so the week 4 late-binding trap doesn't happen with `let` (it does with `var`):

```js
const fns = [];
for (let i = 0; i < 3; i++) fns.push(() => i);
console.log(fns.map(f => f()));        // [0, 1, 2]
```

## this: decided by *how* a function is called

```js
const user = {
  name: "Ana",
  hello() { return `Hi, I'm ${this.name}`; },
  later() { return [1].map(() => this.name); },   // arrow functions keep the outer this
};
console.log(user.hello());     // this = user
const f = user.hello;
try { console.log(f()); } catch (e) { console.log("lost this:", e.message); }
console.log(user.later());
```

| Call style | `this` is |
|---|---|
| `obj.method()` | `obj` |
| `fn()` plain call | `undefined` (in strict mode and modules) |
| `new Cls()` | the new object |
| arrow function | whatever `this` was where it was **defined** |
| `fn.call(x)` / `fn.bind(x)` | `x` |

The classic bug is passing `obj.method` as a callback (`setTimeout(obj.method)`), which loses `this`. Fix it with an arrow, `() => obj.method()`, or with `obj.method.bind(obj)`.

## Prototypes: how JS objects inherit

Every object has a hidden link to a **prototype** object. If a property isn't found on the object, JS looks it up on the prototype, then on *its* prototype, and so on. That's the same lookup idea as Python's instance → class → parent.

```js
const animal = { speak() { return `${this.name} makes a sound`; } };
const dog = Object.create(animal);   // dog's prototype is animal
dog.name = "Rex";
console.log(dog.speak());            // found on the prototype
console.log(Object.getPrototypeOf(dog) === animal);
```

`class` syntax (week 9's first lesson) is a friendlier way of writing prototypes: methods live on `ClassName.prototype` and are shared by all instances.

## Your exercise: read this website's code

Open `js/app.js` and find:
1. `state`, `load()` and `save()`: localStorage plus JSON.
2. `esc()`: XSS protection.
3. `route()` and the `hashchange` listener: single-page navigation.
4. The single `click` listener with `data-action`: event delegation.
5. `renderHome()`: state → HTML.

Explain each one in your log in your own words. When you can, you understand front-end architecture.

:::takeaways
- `export` and `import` with `<script type="module">`. Each module has its own scope.
- localStorage stores strings per origin: use JSON, try/catch, and version your keys.
- `let` gives a fresh binding per loop iteration. Closures work just as in Python.
- `this` depends on the call site, and arrow functions inherit it. Prototypes are JS's inheritance chain.
:::

## Check yourself

??? Why do ES modules fail when you open index.html by double-clicking it?
Browsers only load modules over http(s), not from file:// URLs.

??? What does localStorage return for a key that doesn't exist?
`null`, which is why `JSON.parse(localStorage.getItem(k) || "{}")` is a common pattern.

??? Why does `setTimeout(user.hello, 0)` lose `this`?
The function is called later as a plain function, not as `user.hello()`, so `this` isn't the user.
