A **REST API** exposes your data as **resources** at URLs, which clients manipulate with HTTP methods. Your front end (week 9's fetch), mobile apps and other servers all talk to the back end this way. Good API design makes clients simple and bugs rare.

## Resources and URLs

Use **nouns, not verbs**, and plural collection names:

| Method | URL | Meaning | Success status |
|---|---|---|---|
| GET | `/api/notes` | list notes | 200 |
| POST | `/api/notes` | create a note | **201** Created |
| GET | `/api/notes/42` | get note 42 | 200 (404 if missing) |
| PUT | `/api/notes/42` | replace note 42 | 200 |
| PATCH | `/api/notes/42` | partially update it | 200 |
| DELETE | `/api/notes/42` | delete it | **204** No Content |

Bad: `POST /api/createNote` or `GET /api/deleteNote?id=42`. GET must never change data: browsers, crawlers and caches assume it's safe to repeat.

Nested resources: `GET /api/users/7/notes`. Filtering, sorting and paging go in query parameters: `GET /api/notes?tag=sql&sort=-created&page=2`.

## A complete CRUD API in Flask (in memory)

```python
from flask import Flask, request, jsonify, abort

app = Flask(__name__)
notes = {}
next_id = 1

@app.get("/api/notes")
def list_notes():
    return jsonify(list(notes.values()))

@app.post("/api/notes")
def create_note():
    global next_id
    data = request.get_json(silent=True) or {}
    title = str(data.get("title", "")).strip()
    if not title:
        return {"error": "title is required"}, 400        # validate on the SERVER
    note = {"id": next_id, "title": title, "body": str(data.get("body", ""))}
    notes[next_id] = note
    next_id += 1
    return note, 201

@app.get("/api/notes/<int:note_id>")
def get_note(note_id):
    if note_id not in notes:
        abort(404)
    return notes[note_id]

@app.patch("/api/notes/<int:note_id>")
def update_note(note_id):
    if note_id not in notes:
        abort(404)
    data = request.get_json(silent=True) or {}
    for field in ("title", "body"):                       # allow-list the editable fields
        if field in data:
            notes[note_id][field] = str(data[field])
    return notes[note_id]

@app.delete("/api/notes/<int:note_id>")
def delete_note(note_id):
    notes.pop(note_id, None)
    return "", 204
```

## Test it with curl

```bash
curl -i http://127.0.0.1:5000/api/notes
curl -i -X POST http://127.0.0.1:5000/api/notes \
     -H "Content-Type: application/json" \
     -d '{"title": "Day 70", "body": "Built an API"}'
curl -i -X PATCH http://127.0.0.1:5000/api/notes/1 -H "Content-Type: application/json" -d '{"body": "Updated"}'
curl -i -X DELETE http://127.0.0.1:5000/api/notes/1
curl -i http://127.0.0.1:5000/api/notes/1          # → 404
```

`-i` shows the status line and headers. Check that the **status codes** are right, not just the bodies.

## Design rules that prevent bugs

1. **Consistent errors**: always the same shape, such as `{"error": "message", "field": "title"}`, with the right 4xx or 5xx status.
2. **Validate everything** from the client: types, lengths, required fields and allowed values. The client can't be trusted (anyone can use curl).
3. **Allow-list writable fields.** Never write the request body straight into the database, or a client could set `"is_admin": true` (a *mass assignment* bug).
4. **Paginate lists.** `GET /api/notes` must not return a million rows.
5. **Idempotency**: PUT and DELETE can be safely retried. For POST, clients may send an idempotency key to avoid duplicates.
6. **Version the API** when you make breaking changes: `/api/v1/…`.

## Designing on paper first

Before coding, write down:
- the **resources** and their fields (note: id, title, body, created_at),
- the **endpoints** (the table above),
- for each endpoint, the **request body**, the **response** and the **possible errors**.

This document is your API's **contract**. Front-end and back-end developers (or you and an AI) can work against it in parallel. Real teams describe it formally with **OpenAPI**.

:::takeaways
- Resources are nouns in URLs, and actions are HTTP methods. GET never changes data.
- Use the correct status codes: 200, 201, 204, 400, 401, 403, 404, 500.
- Validate and allow-list input on the server. Use a consistent error format. Paginate.
- Design the contract first, then implement and test it with curl.
:::

## Check yourself

??? What status should a successful POST that creates a note return?
201 Created, usually with the new note in the body.

??? Why is `GET /api/notes/42/delete` a bad design?
GET must be safe. Crawlers, prefetchers or a browser could trigger it and delete data. Use `DELETE /api/notes/42`.

??? What is a mass-assignment vulnerability?
Saving client-provided fields directly, so attackers can set fields they shouldn't, like is_admin.
