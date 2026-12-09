Your API loses everything on restart because the data lives in a Python dict. Time to connect a real database. This lesson covers **SQLite from Python**, the single most important security rule in back-end code (**parameterized queries**), and **migrations**.

## SQLite from Python

```python
import sqlite3

def get_db():
    conn = sqlite3.connect("notes.db")
    conn.row_factory = sqlite3.Row       # rows behave like dicts: row["title"]
    conn.execute("PRAGMA foreign_keys = ON")
    return conn

with get_db() as db:                      # commits on success, rolls back on error
    db.execute("""
        CREATE TABLE IF NOT EXISTS notes (
            id         INTEGER PRIMARY KEY,
            title      TEXT NOT NULL CHECK (length(title) <= 200),
            body       TEXT NOT NULL DEFAULT '',
            created_at TEXT NOT NULL DEFAULT (datetime('now'))
        )
    """)
```

SQLite is a file. There's no server to install, which makes it perfect for learning and small apps. PostgreSQL is the usual choice in production, and the SQL is almost the same.

## The #1 rule: parameterized queries

**Never build SQL by gluing strings together.**

```python
# DANGEROUS: SQL injection
title = request.args["title"]
db.execute(f"SELECT * FROM notes WHERE title = '{title}'")
```

If a user sends the title `' OR '1'='1`, the query becomes:

```sql
SELECT * FROM notes WHERE title = '' OR '1'='1'
```

That returns **every** row. With `'; DROP TABLE notes; --` it can destroy data. SQL injection has caused some of the largest data breaches in history.

**Safe:** use placeholders and pass the values separately:

```python
db.execute("SELECT * FROM notes WHERE title = ?", (title,))         # sqlite3 uses ?
db.execute("INSERT INTO notes (title, body) VALUES (?, ?)", (title, body))
```

The database receives the SQL and the data **separately**, so data can never be interpreted as code. Note the comma in `(title,)`: it makes a one-item tuple (week 3).

:::warn
Placeholders work only for **values**, not for table or column names. If you must sort by a user-chosen column, check it against an allow-list: `if sort not in {"title", "created_at"}: abort(400)`.
:::

## The notes API, now persistent

```python
@app.get("/api/notes")
def list_notes():
    page = max(1, request.args.get("page", 1, type=int))
    with get_db() as db:
        rows = db.execute(
            "SELECT id, title, body, created_at FROM notes ORDER BY id DESC LIMIT 20 OFFSET ?",
            ((page - 1) * 20,),
        ).fetchall()
    return [dict(r) for r in rows]

@app.post("/api/notes")
def create_note():
    data = request.get_json(silent=True) or {}
    title = str(data.get("title", "")).strip()
    if not title:
        return {"error": "title is required"}, 400
    with get_db() as db:
        cur = db.execute("INSERT INTO notes (title, body) VALUES (?, ?)",
                         (title, str(data.get("body", ""))))
        row = db.execute("SELECT * FROM notes WHERE id = ?", (cur.lastrowid,)).fetchone()
    return dict(row), 201
```

## ORMs: objects instead of SQL

An **ORM** (Object-Relational Mapper), like SQLAlchemy, Django's ORM or Prisma, maps tables to classes:

```python
# SQLAlchemy style
class Note(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(200), nullable=False)

note = Note(title="Day 71")
db.session.add(note)
db.session.commit()
Note.query.filter_by(title="Day 71").first()
```

**Pros**: less boilerplate, parameterization by default, database portability.
**Cons**: it hides the SQL, which leads to the **N+1 query problem**: loading 100 notes, then running one query per note for its author, makes 101 queries where one JOIN would do.

Learn SQL first (which you have), then use an ORM knowing what it generates. Most ORMs can log their SQL. Turn that on.

## Migrations: changing the schema safely

Your schema will change ("add a `tags` column"). You can't just drop and recreate the table in production, because the users' data is in it. A **migration** is a versioned script that moves the schema forward:

```sql
-- migrations/002_add_pinned.sql
ALTER TABLE notes ADD COLUMN pinned INTEGER NOT NULL DEFAULT 0;
```

Tools like Alembic (SQLAlchemy) and Django migrations track which migrations have run, and they're committed to Git so every environment gets the same schema. (This website does a tiny version of this when it merges old saved data with new fields.)

## Connection hygiene

- Open a connection per request (or use a pool) and always close it, with `with`.
- Keep transactions short.
- Never store the database file inside the folder you serve publicly.

:::takeaways
- SQLite: `sqlite3.connect`, `execute`, `fetchall`, and `with` for transactions.
- **Always** use placeholders (`?`) for values. String-built SQL leads to injection.
- Use allow-lists for identifiers (column names) that can't be parameterized.
- ORMs are convenient, but watch for N+1 queries. Use migrations for schema changes.
:::

## Check yourself

??? Why does a parameterized query prevent SQL injection?
The values are sent separately from the SQL text, so they're always treated as data, never as SQL code.

??? Can you write `ORDER BY ?` with a placeholder for the column name?
No. Placeholders are for values only. Validate column names against an allow-list.

??? What's the N+1 query problem?
Fetching N rows with one query, then running one extra query per row (N more) instead of a single JOIN.
