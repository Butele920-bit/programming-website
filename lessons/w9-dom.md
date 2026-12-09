The **DOM** (Document Object Model) is the browser's live, in-memory **tree of objects** built from your HTML. JavaScript reads and changes this tree, and the browser immediately redraws the page. That's how every interactive website works, including this one.

## Finding elements

```javascript
const title = document.querySelector("h1");            // the first match (a CSS selector!)
const items = document.querySelectorAll(".todo li");   // all matches (a NodeList)
const form  = document.querySelector("#new-todo");
```

`querySelector` takes the same selectors as CSS (week 8).

## Reading and changing elements

```javascript
title.textContent = "My Tasks";           // set the text (safe)
title.classList.add("highlight");         // add, remove, toggle and contains classes
title.style.color = "tomato";             // inline style (prefer classes)
input.value;                              // what the user typed in an input
link.setAttribute("href", "/about");
el.hidden = true;                         // hide it
```

## Creating and removing elements

```javascript
const li = document.createElement("li");
li.textContent = "Learn the DOM";
document.querySelector("ul").append(li);  // add to the page
li.remove();                              // take it off the page
```

:::warn
`el.innerHTML = userText` parses the text as **HTML**. If a user types `<img src=x onerror=alert(1)>`, that script runs. This is **XSS** (cross-site scripting, week 11). Use `textContent` for user data, or escape it first. This site's `app.js` has an `esc()` function for exactly this, because it builds HTML strings.
:::

## Events

```javascript
const button = document.querySelector("#add");
button.addEventListener("click", (event) => {
  console.log("clicked!", event.target);
});
```

Common events: `click`, `input` (every keystroke), `change`, `submit`, `keydown`, `scroll`, `load`, and `DOMContentLoaded`.

### Forms: preventDefault

```javascript
form.addEventListener("submit", (event) => {
  event.preventDefault();                 // stop the browser from reloading the page
  const text = form.querySelector("input").value.trim();
  if (!text) return;
  addTodo(text);
  form.reset();
});
```

## Bubbling and event delegation

Events **bubble**: a click on an `<li>` also fires on its `<ul>`, then on `<body>`, and so on up the tree. So instead of attaching a listener to every item (including items that don't exist yet), attach **one** listener to the parent:

```javascript
list.addEventListener("click", (event) => {
  const btn = event.target.closest("button.delete");   // which delete button, if any?
  if (!btn) return;
  btn.closest("li").remove();
});
```

That's **event delegation**. This site uses it: search `app.js` for `data-action`, and one listener handles every button.

## The pattern that scales: state → render

Beginners change the DOM piece by piece everywhere ("find this element, change it"), and it gets messy fast. A better pattern is to keep your data in one **state** variable, write a single `render()` that rebuilds the view from state, and after any change, update the state and call `render()`.

```javascript
let todos = JSON.parse(localStorage.getItem("todos") || "[]");

function render() {
  const ul = document.querySelector("#list");
  ul.replaceChildren();                                   // clear it
  for (const [i, t] of todos.entries()) {
    const li = document.createElement("li");
    li.textContent = t.text;
    li.classList.toggle("done", t.done);
    li.dataset.index = i;                                 // becomes data-index="…"
    ul.append(li);
  }
}

function save() { localStorage.setItem("todos", JSON.stringify(todos)); }

document.querySelector("#list").addEventListener("click", (e) => {
  const li = e.target.closest("li");
  if (!li) return;
  todos[li.dataset.index].done = !todos[li.dataset.index].done;
  save();
  render();
});

render();
```

This is the core idea behind React (week 11), and it's exactly how this site's `app.js` is built.

## Where to put your script

```html
<script src="app.js" defer></script>   <!-- in the <head>: runs after the HTML is parsed -->
```

Or put `<script>` at the end of `<body>`. Otherwise `querySelector` runs before the elements exist and returns `null`, which leads to "Cannot read properties of null".

## Debugging DOM code

- **Console** errors show the file and line.
- `console.log(element)` and then click to see it highlighted on the page.
- Elements panel → right-click → **Break on → subtree modifications**.
- Put `debugger;` in your code, and execution pauses there while DevTools is open.

:::takeaways
- The DOM is a live tree. querySelector finds elements, and textContent and classList change them.
- addEventListener with preventDefault on forms. Delegate events to parents.
- Never put user text into innerHTML without escaping it (XSS).
- Keep state in variables, render from state, and save with localStorage.
:::

## Check yourself

??? Why use event delegation for a to-do list?
One listener on the list handles clicks for every item, including items added later.

??? What does `event.preventDefault()` do in a submit handler?
It stops the browser's default action of sending the form and reloading the page.

??? Why can `document.querySelector("#list")` return null?
The script ran before that element was parsed (use `defer`), or the selector is wrong.
