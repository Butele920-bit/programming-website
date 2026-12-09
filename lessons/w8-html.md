**HTML** (HyperText Markup Language) describes the **structure and meaning** of a page's content: "this is a heading", "this is a list", "this is a form". It is not a programming language, and it says nothing about appearance. That's CSS's job, next lesson.

## The skeleton of every page

```html
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Ana's Portfolio</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <h1>Hello, I'm Ana</h1>
    <p>I'm learning to code.</p>
    <script src="app.js"></script>
  </body>
</html>
```

- `<head>` holds information *about* the page (title, character encoding, links to CSS). `<body>` holds what's shown.
- The **viewport meta tag** makes the page work properly on phones. Never forget it.

## Elements, tags, attributes

```html
<a href="https://github.com/ana" target="_blank">My GitHub</a>
```

- `<a>` is the opening tag, `</a>` the closing tag, and everything together is an **element**.
- `href` and `target` are **attributes**: extra information about the element.
- Some elements are **void** (they have no closing tag): `<img>`, `<br>`, `<input>`, `<meta>`, `<link>`.
- Elements **nest** inside each other and form a tree, the **DOM** (Document Object Model), which you'll control with JavaScript in week 9.

## Text and structure

```html
<h1>Main title</h1> … <h6>smallest</h6>   <!-- one h1 per page; don't skip levels -->
<p>A paragraph with <strong>important</strong> and <em>emphasized</em> text.</p>
<ul><li>unordered item</li></ul>
<ol><li>numbered item</li></ol>
<a href="/about">relative link</a>
<img src="me.jpg" alt="Ana smiling at her laptop">
<!-- a comment -->
```

The `alt` text describes an image for screen readers, and it's shown if the image fails to load. Every meaningful image needs one. A purely decorative image gets `alt=""`.

## Semantic HTML: use the element that *means* the thing

Bad ("div soup"):

```html
<div class="header"><div class="nav">…</div></div>
<div class="main"><div class="post">…</div></div>
```

Good:

```html
<header>
  <nav>
    <ul><li><a href="/">Home</a></li><li><a href="/projects">Projects</a></li></ul>
  </nav>
</header>
<main>
  <article>
    <h2>My first program</h2>
    <p>…</p>
  </article>
  <aside>Related links</aside>
</main>
<footer>© 2026 Ana</footer>
```

Semantic tags help **screen readers** (blind users can jump straight to `<nav>` or `<main>`), **search engines**, and **you** when you reread the code. Use `<button>` for actions and `<a>` for navigation, never a `<div>` with a click handler.

## Tables, for tabular data only

```html
<table>
  <thead><tr><th>Week</th><th>Topic</th></tr></thead>
  <tbody><tr><td>1</td><td>Shell & Git</td></tr></tbody>
</table>
```

## Forms: how users send data

```html
<form action="/signup" method="post">
  <label for="email">Email</label>
  <input id="email" name="email" type="email" required>

  <label for="pw">Password</label>
  <input id="pw" name="password" type="password" minlength="8" required>

  <label for="level">Experience</label>
  <select id="level" name="level">
    <option value="new">Brand new</option>
    <option value="some">Some coding</option>
  </select>

  <label><input type="checkbox" name="news"> Send me news</label>

  <button type="submit">Create account</button>
</form>
```

- Every input needs a **`<label>`**, connected with `for` = the input's `id` (or by wrapping the input). Clicking the label then focuses the input, and screen readers announce it.
- **`name`** is the key the server receives (`email=ana%40x.com&password=…`).
- **Types** (`email`, `number`, `date`, `url`, `tel`) give the right phone keyboard and free validation.
- Validation attributes: `required`, `minlength`, `maxlength`, `min`, `max`, `pattern`.
- With `method="get"`, data goes into the URL's query string. With `post`, it goes in the request body. Use POST for anything that changes data or is private.

:::warn
Browser validation is a convenience for users, not security. Anyone can send any request with curl. **Always validate again on the server** (week 10).
:::

## Validate your HTML

Paste your page into validator.w3.org. Unclosed tags and duplicate ids cause strange CSS and JS bugs later.

:::takeaways
- HTML = structure and meaning. CSS = looks. JS = behavior.
- Use semantic elements: header, nav, main, article, footer, button.
- Every image gets alt text, and every input gets a label.
- Forms send name=value pairs. Browser validation helps users but isn't security.
:::

## Check yourself

??? What does the `name` attribute on an input do?
It becomes the key for that field's value in the data sent to the server.

??? Why use `<button>` instead of a clickable `<div>`?
Buttons are keyboard-focusable, announced by screen readers and activated with Enter or Space by default.

??? What's the difference between method="get" and method="post"?
GET puts the data in the URL's query string, for reading or searching. POST puts it in the request body, for changing data or sending private data.
