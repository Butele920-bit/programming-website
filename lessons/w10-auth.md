**Authentication** answers "who are you?" **Authorization** answers "what are you allowed to do?" Getting these wrong is how accounts get stolen, so this lesson is about doing them *correctly* rather than cleverly.

## Rule 1: never store passwords, store hashes

If your database leaks (assume it will one day), the passwords must not be readable.

- **Plain text**: catastrophic.
- **Encrypted**: if the key leaks, everything leaks.
- **Fast hashes (MD5, SHA-256)**: attackers can test billions of guesses per second on GPUs.
- **Slow, salted password hashes**: **bcrypt**, **scrypt** or **argon2**. This is the correct choice.

```python
from werkzeug.security import generate_password_hash, check_password_hash   # ships with Flask

hashed = generate_password_hash("correct horse battery staple")
# 'scrypt:32768:8:1$k9V2…$1f4e…'   (algorithm, parameters, salt and hash in one string)

check_password_hash(hashed, "correct horse battery staple")   # True
check_password_hash(hashed, "wrong")                          # False
```

- A **hash** is one-way: you can't turn it back into the password. You check a login by hashing the attempt and comparing the results.
- A **salt** is random data added per user, so two users with the same password get different hashes and precomputed "rainbow tables" are useless.
- **Slow** on purpose: about 100 ms per check is unnoticeable for a login, but crippling for an attacker trying billions of guesses.

## Registration and login in Flask

```python
from flask import session, redirect, request, render_template
import os

app.secret_key = os.environ["SECRET_KEY"]     # signs the session cookie. Never commit it to Git!

@app.post("/register")
def register():
    username = request.form.get("username", "").strip()
    password = request.form.get("password", "")
    if not username or len(password) < 12:
        return render_template("register.html", error="Username and a 12+ character password required"), 400
    try:
        with get_db() as db:
            db.execute("INSERT INTO users (username, hash) VALUES (?, ?)",
                       (username, generate_password_hash(password)))
    except sqlite3.IntegrityError:            # UNIQUE constraint on username
        return render_template("register.html", error="Username taken"), 400
    return redirect("/login")

@app.post("/login")
def login():
    with get_db() as db:
        user = db.execute("SELECT id, hash FROM users WHERE username = ?",
                          (request.form.get("username", ""),)).fetchone()
    if user is None or not check_password_hash(user["hash"], request.form.get("password", "")):
        return render_template("login.html", error="Invalid username or password"), 401
    session.clear()
    session["user_id"] = user["id"]
    return redirect("/")

@app.post("/logout")
def logout():
    session.clear()
    return redirect("/")
```

Notice the **same error message** whether the username or the password is wrong. A different message would tell attackers which usernames exist.

## Sessions: staying logged in

HTTP is stateless (week 8), so after login the server gives the browser a **session cookie**. The browser sends it with every request, and the server uses it to know who you are.

Cookie flags you should set:
- `HttpOnly`: JavaScript can't read the cookie, so XSS can't steal the session.
- `Secure`: it's only sent over HTTPS.
- `SameSite=Lax`: it's not sent on most cross-site requests, which blocks most CSRF (week 11).

## Authorization: protecting routes

```python
from functools import wraps

def login_required(f):                    # a decorator, as in week 4
    @wraps(f)
    def wrapper(*args, **kwargs):
        if "user_id" not in session:
            return redirect("/login")
        return f(*args, **kwargs)
    return wrapper

@app.get("/notes/<int:note_id>")
@login_required
def show_note(note_id):
    with get_db() as db:
        note = db.execute("SELECT * FROM notes WHERE id = ? AND user_id = ?",   # ← ownership check!
                          (note_id, session["user_id"])).fetchone()
    if note is None:
        abort(404)
    return render_template("note.html", note=note)
```

The `AND user_id = ?` is critical. Without it, a logged-in user could read *anyone's* note just by changing the number in the URL. This is called **IDOR** (Insecure Direct Object Reference), and it's one of the most common real-world vulnerabilities. Being logged in is not the same as being allowed.

## Sessions vs JWT

| | Server sessions | JWT (JSON Web Token) |
|---|---|---|
| Where the state lives | the server (or a signed cookie) | inside the token, signed |
| Logging out or revoking | easy: delete the session | hard: the token stays valid until it expires |
| Typical use | traditional web apps | APIs for mobile apps and third parties |

For your own website, **use sessions with cookies**. JWTs are often misused (for example, stored in localStorage, where any XSS can steal them).

## More protections

- **Rate limit** login attempts (for example, 5 per minute per IP and per account).
- Offer **2FA** with an authenticator app.
- Use **password managers and passkeys**: encourage long passwords, and don't impose weird composition rules.
- Secrets (`SECRET_KEY`, API keys) go in **environment variables**, not in code.

:::takeaways
- Store slow, salted hashes (bcrypt, scrypt, argon2), never passwords.
- Use the same error for a wrong username or password. Rate-limit logins.
- Session cookies: HttpOnly, Secure, SameSite.
- Authorize every request: check that the resource belongs to the current user (IDOR).
:::

## Check yourself

??? Why is SHA-256 a bad choice for password hashing?
It's designed to be fast, so attackers can try billions of guesses per second. Password hashes should be deliberately slow and salted.

??? What does a salt protect against?
Precomputed rainbow tables, and identical passwords producing identical hashes.

??? A user changes `/notes/5` to `/notes/6` and sees someone else's note. What's the bug called, and how do you fix it?
IDOR. Check ownership in the query: `WHERE id = ? AND user_id = ?`.
