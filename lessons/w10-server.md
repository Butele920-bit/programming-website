Until now your pages were **static** files. A **web server** program generates responses on the fly: it reads the request, runs your code (checking logins, querying the database) and returns HTML or JSON. We'll use **Flask** (Python), the framework CS50 uses. Express (JavaScript) has nearly the same concepts.

## Hello, Flask

```bash
python3 -m venv .venv            # a virtual environment: dependencies for this project only
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install flask
```

```python
# app.py
from flask import Flask

app = Flask(__name__)

@app.route("/")                  # a decorator (week 4!) that maps a URL to a function
def index():
    return "<h1>Hello from Flask</h1>"
```

```bash
flask run --debug                # visit http://127.0.0.1:5000
```

`--debug` reloads when you save a file and shows detailed errors. **Never use it in production.**

## Routes and parameters

```python
@app.route("/hello/<name>")
def hello(name):
    return f"Hello, {name}"               # /hello/Ana → Hello, Ana

@app.route("/square/<int:n>")
def square(n):
    return {"n": n, "square": n * n}      # returning a dict sends JSON automatically
```

Query strings and form data:

```python
from flask import request

@app.route("/search")
def search():
    q = request.args.get("q", "")         # /search?q=python
    return f"You searched for {q}"
```

## Templates: HTML with placeholders (Jinja)

```text
templates/
  layout.html
  index.html
```

```html
<!-- templates/layout.html -->
<!DOCTYPE html>
<html lang="en">
<head><title>{% block title %}My App{% endblock %}</title></head>
<body>
  <nav><a href="/">Home</a></nav>
  <main>{% block main %}{% endblock %}</main>
</body>
</html>
```

```html
<!-- templates/index.html -->
{% extends "layout.html" %}
{% block main %}
  <h1>Hello, {{ name }}</h1>
  <ul>
  {% for task in tasks %}
    <li>{{ task }}</li>
  {% endfor %}
  </ul>
{% endblock %}
```

```python
from flask import render_template

@app.route("/")
def index():
    return render_template("index.html", name="Ana", tasks=["Learn Flask", "Build API"])
```

`{{ … }}` inserts a value, **automatically HTML-escaped** (XSS protection for free). `{% … %}` is logic. The layout gives every page the same structure: DRY again.

## Handling a form (GET and POST)

```python
from flask import redirect

tasks = []    # in memory: lost on restart (the database fixes this, two lessons on)

@app.route("/add", methods=["GET", "POST"])
def add():
    if request.method == "POST":
        task = request.form.get("task", "").strip()
        if not task:
            return render_template("add.html", error="Task can't be empty"), 400
        tasks.append(task)
        return redirect("/")              # Post/Redirect/Get: refreshing won't re-submit
    return render_template("add.html")
```

**Post/Redirect/Get**: after a successful POST, redirect. Otherwise a browser refresh resubmits the form and you get a duplicate order.

## Static files

Put CSS, JS and images in `static/` and link to them with `{{ url_for('static', filename='style.css') }}`.

## The request lifecycle

```text
browser ──HTTP request──▶ Flask: match the route → run your function → build the response ──▶ browser
                                     │
                                     └── may read the session, query the DB or call other APIs
```

Each request is independent (HTTP is stateless, week 8). Anything that should persist goes in the **database** or the **session**.

## Express, for comparison

```javascript
import express from "express";
const app = express();
app.use(express.json());                       // middleware: parse JSON bodies

app.get("/hello/:name", (req, res) => {
  res.send(`Hello, ${req.params.name}`);
});

app.listen(3000);
```

The same ideas: routes, request, response, middleware. Learn one framework deeply and the others will feel familiar.

## Project structure

```text
myapp/
  app.py
  templates/
  static/
  requirements.txt      ← pip freeze > requirements.txt
  .gitignore            ← .venv/, __pycache__/, .env
```

:::takeaways
- A server maps routes (URL + method) to functions that return responses.
- Jinja templates: `{{ value }}` (auto-escaped) and `{% logic %}`, with layouts for shared structure.
- Read input from `request.args` (query) and `request.form` (POST). Validate it on the server.
- Post/Redirect/Get. Use a virtual environment and requirements.txt.
:::

## Check yourself

??? Why redirect after a successful form POST?
So refreshing the page doesn't resubmit the form and create duplicates (the Post/Redirect/Get pattern).

??? Does `{{ user_input }}` in a Jinja template risk XSS?
Not by default. Jinja escapes it. Using `|safe` or `Markup` on user input removes that protection.

??? Where does `request.args` get its data from? And `request.form`?
`args` comes from the URL's query string. `form` comes from the body of a form POST.
