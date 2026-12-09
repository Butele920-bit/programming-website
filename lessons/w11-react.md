In week 9 you built a to-do app with the **state → render** pattern by hand. **React** is a library that makes that pattern the whole programming model: you describe what the UI should look like for the current state, and React works out the minimal DOM changes. It's the most widely used front-end library, and the ideas transfer to Vue, Svelte and others.

## Setup

```bash
npm create vite@latest my-todo -- --template react
cd my-todo
npm install
npm run dev            # http://localhost:5173
```

**npm** is JavaScript's package manager (like pip). **Vite** is the dev server and build tool. `package.json` lists your dependencies, and `node_modules/` holds them. Never commit `node_modules/`: put it in `.gitignore`.

## Components and JSX

```javascript
// src/App.jsx
function Greeting({ name }) {                 // a component is a function that returns UI
  return <h1>Hello, {name}!</h1>;             // JSX: HTML-like syntax inside JS
}

export default function App() {
  return (
    <main>
      <Greeting name="Ana" />
      <Greeting name="Ben" />
    </main>
  );
}
```

- Component names start with a **Capital letter**.
- `{ }` in JSX holds any JavaScript expression, and it's **escaped automatically** (XSS-safe, like Jinja).
- Use `className` instead of `class`, and `htmlFor` instead of `for`.
- A component returns one root element (or a fragment, `<>…</>`).

## Props: data flows down

**Props** are the component's arguments (`{ name }` above). They're **read-only**: a component never modifies its props. Data flows **down** from parent to child.

## State: data that changes

```javascript
import { useState } from "react";

function Counter() {
  const [count, setCount] = useState(0);     // [current value, setter]
  return (
    <button onClick={() => setCount(count + 1)}>
      Clicked {count} times
    </button>
  );
}
```

Calling `setCount` tells React "the state changed, so call this component function again and update the DOM to match". You **never** touch the DOM directly.

:::warn
Never mutate state in place: `todos.push(x)` won't trigger a re-render. Create a **new** array or object: `setTodos([...todos, x])`. React spots changes by comparing references, which is aliasing from week 3 yet again.
:::

## Lists and keys

```javascript
<ul>
  {todos.map((t) => (
    <li key={t.id}>{t.text}</li>            // key: a stable, unique id per item
  ))}
</ul>
```

`key` lets React track which item is which between renders. Don't use the array index if items can be reordered or deleted.

## Forms (controlled inputs)

```javascript
function TodoApp() {
  const [todos, setTodos] = useState([]);
  const [text, setText] = useState("");

  function handleSubmit(e) {
    e.preventDefault();
    if (!text.trim()) return;
    setTodos([...todos, { id: crypto.randomUUID(), text, done: false }]);
    setText("");
  }

  function toggle(id) {
    setTodos(todos.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
  }

  return (
    <form onSubmit={handleSubmit}>
      <input value={text} onChange={(e) => setText(e.target.value)} />
      <button>Add</button>
      <ul>
        {todos.map((t) => (
          <li key={t.id} onClick={() => toggle(t.id)} className={t.done ? "done" : ""}>{t.text}</li>
        ))}
      </ul>
    </form>
  );
}
```

The input's value comes **from state**, and typing updates the state. That's a *controlled input*, which gives you one source of truth.

## useEffect: syncing with the outside world

```javascript
import { useEffect } from "react";

useEffect(() => {
  localStorage.setItem("todos", JSON.stringify(todos));   // runs after render when todos changes
}, [todos]);                                               // the dependency array

useEffect(() => {
  let cancelled = false;
  fetch("/api/notes").then((r) => r.json()).then((data) => { if (!cancelled) setNotes(data); });
  return () => { cancelled = true; };                      // cleanup: when the component unmounts or before re-running
}, []);                                                    // [] = only after the first render
```

Use effects for **side effects**: fetching, timers, subscriptions and storage. Don't use them to compute values you could calculate during render.

## Lifting state up

When two components need the same data, move the state to their **closest common parent** and pass it down as props, along with callback functions for changing it. Data flows down, and events flow up.

## Thinking in React (from react.dev)

1. Break the UI into a component hierarchy.
2. Build a static version with props only.
3. Find the **minimal** state. Anything you can compute from other data isn't state.
4. Decide which component owns each piece of state.
5. Add the inverse data flow: callbacks that update the state.

## Compare it with your week 9 app

Write down in your log what got **easier** (no manual DOM updates, reusable components) and what got **harder** (tooling, the build step, abstraction). Knowing the trade-offs is what makes you an engineer, not just a framework user.

:::takeaways
- Components are functions that return JSX. Props go down and are read-only.
- `useState` plus its setter triggers a re-render. Never mutate state: create new arrays and objects.
- Lists need stable `key`s. Inputs are controlled by state.
- `useEffect` is for side effects. Lift shared state up to the common parent.
:::

## Check yourself

??? Why doesn't `todos.push(item); setTodos(todos)` re-render?
It's the same array reference, so React sees no change. Use `setTodos([...todos, item])`.

??? What are props, and can a component change its own props?
The inputs passed from its parent. No, they're read-only.

??? What does an empty dependency array `[]` in useEffect mean?
Run the effect once, after the first render (and run its cleanup when the component unmounts).
