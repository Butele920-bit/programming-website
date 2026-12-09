JavaScript runs on a **single thread**: it does one thing at a time. Yet web pages fetch data, wait for timers and respond to clicks all at once without freezing. The secret is the **event loop** and **asynchronous** code. This is the hardest JS topic, and the most important one.

## Why async?

A network request can take 2 seconds. If JS waited (*blocked*) for it, the whole page would freeze: no scrolling, no clicks. Instead JS says "start this, **call me back** when it's done", and keeps going.

## The event loop

```text
 Call stack (runs one function at a time)
      ▲
      │ when the stack is EMPTY, take the next task
 ┌────┴──────────────┐    ┌────────────────────────┐
 │ Microtask queue   │ ◀─ │ promise callbacks      │  ← all of these run first
 ├───────────────────┤    ├────────────────────────┤
 │ Task queue        │ ◀─ │ setTimeout, clicks, IO │
 └───────────────────┘    └────────────────────────┘
          ▲ the browser or Node does the waiting (timers, network) outside JS
```

The rules:
1. Run the current code until the call stack is empty.
2. Run **all** microtasks (promise callbacks).
3. Take **one** task (a timer or an event), run it, then go back to step 2.

```js
console.log("1: start");
setTimeout(() => console.log("4: timeout"), 0);
Promise.resolve().then(() => console.log("3: promise"));
console.log("2: end");
```

The order is 1, 2, 3, 4. A `setTimeout(…, 0)` doesn't run immediately: it waits for the stack to be empty *and* for all the microtasks to finish.

## Callbacks: the original style

```javascript
setTimeout(() => console.log("later"), 1000);
button.addEventListener("click", handleClick);
```

Nesting callbacks inside callbacks ("callback hell") quickly becomes unreadable, which is why promises were invented.

## Promises

A **Promise** is an object representing a value that **will exist later**. It's in one of three states: *pending*, *fulfilled* (it has a value) or *rejected* (it has an error).

```js
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

wait(300)
  .then(() => { console.log("waited 300ms"); return 42; })
  .then((x) => console.log("got", x))
  .catch((err) => console.log("failed:", err.message))
  .finally(() => console.log("done either way"));
```

Each `.then` returns a new promise, so they **chain** in a flat line instead of nesting.

## async / await: promises that read like normal code

```js
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

async function makeTea() {
  console.log("boiling water…");
  await wait(300);                     // pauses THIS function only, not the page
  console.log("steeping…");
  await wait(300);
  return "tea is ready";
}

makeTea().then(console.log);
console.log("(meanwhile, other code keeps running)");
```

- An `async` function **always returns a promise**.
- `await` pauses the function until the promise settles. The rest of the program keeps going.
- Errors use normal `try`/`catch`:

```js
async function risky() {
  try {
    await Promise.reject(new Error("network down"));
  } catch (e) {
    console.log("handled:", e.message);
  }
}
risky();
```

## Sequential vs parallel

```js
const wait = (ms, v) => new Promise((r) => setTimeout(() => r(v), ms));

async function demo() {
  let t = Date.now();
  const a = await wait(300, "A");      // 300ms
  const b = await wait(300, "B");      // + 300ms = 600ms. Sequential: slow!
  console.log(a, b, Date.now() - t, "ms sequential");

  t = Date.now();
  const [c, d] = await Promise.all([wait(300, "C"), wait(300, "D")]);  // both at once: ~300ms
  console.log(c, d, Date.now() - t, "ms parallel");
}
demo();
```

If the operations don't depend on each other, start them together with `Promise.all`. If any of them fails, `Promise.all` rejects. Use `Promise.allSettled` to get every result, successes and failures.

## Common mistakes

```javascript
// 1. Forgetting await: you get a Promise object, not the data
const data = fetchUser();          // Promise { <pending> }
// 2. await inside forEach doesn't wait. Use for…of instead
for (const id of ids) { await save(id); }
// 3. A missing catch: unhandled rejections fail silently or crash Node
```

:::takeaways
- JS is single-threaded. The event loop runs callbacks when the stack is empty.
- Microtasks (promises) run before tasks (timers and events).
- A Promise is a future value. `async`/`await` makes promise code readable.
- Use `Promise.all` for independent work, and always handle errors.
:::

## Check yourself

??? What's printed, in order: `setTimeout(()=>log("A"),0); Promise.resolve().then(()=>log("B")); log("C")`?
C, B, A. Synchronous code first, then microtasks (the promise), then tasks (the timeout).

??? What does an async function return?
Always a Promise, which resolves to the value you `return` or rejects with what you `throw`.

??? Two independent fetches each take 1 second. How long do they take with two awaits in a row, and with Promise.all?
About 2 seconds sequentially, about 1 second in parallel.
