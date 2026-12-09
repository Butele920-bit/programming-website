Code on your laptop helps nobody. **Deployment** puts your app on a server that's reachable on the internet, safely and repeatably. Small apps can do this for free today.

## Three kinds of deployment

| What you built | Where it can go | Examples |
|---|---|---|
| **Static site** (HTML, CSS, JS only, like this website) | a static host or CDN | GitHub Pages, Netlify, Cloudflare Pages, Vercel |
| **Front end + API** (React + Flask/Express) | a static host + an app host | Vercel or Netlify for the front, Render, Railway or Fly.io for the API |
| **Server-rendered app** (Flask + Jinja + DB) | an app host with a database | Render, Railway, Fly.io, PythonAnywhere |

## Deploying a static site with GitHub Pages

1. Push your repo to GitHub.
2. Go to **Settings → Pages** → Source: *Deploy from a branch* → choose `main` and `/ (root)`.
3. After about a minute your site is live at `https://<username>.github.io/<repo>/` with HTTPS.

This website deploys exactly like this. Try it with your repository!

## Deploying a Flask app (Render-style)

```text
requirements.txt     flask
                     gunicorn            ← a production web server
Procfile / start cmd gunicorn app:app
```

- `flask run` is a **development** server. In production use **gunicorn** (Python) or `node server.js` behind the host's proxy.
- Bind to the port the host gives you: `PORT` from the environment.
- Use a managed **PostgreSQL** database instead of a SQLite file on most hosts, because their disks are often *ephemeral*: they're wiped on every deploy.

## Environment variables and configuration

The same code runs in development, testing and production with different **configuration**:

```python
import os
SECRET_KEY = os.environ["SECRET_KEY"]                 # required: crash early if it's missing
DATABASE_URL = os.environ.get("DATABASE_URL", "sqlite:///dev.db")
DEBUG = os.environ.get("FLASK_DEBUG") == "1"
```

Locally, put them in a `.env` file (loaded with `python-dotenv`) that is **listed in `.gitignore`**. In production, set them in the host's dashboard. Commit a `.env.example` with fake values so others know which variables are needed.

## The deployment checklist

- [ ] Debug mode **off**. Generic error pages.
- [ ] Secrets in environment variables, not in Git.
- [ ] HTTPS (hosts provide it automatically).
- [ ] Production server (gunicorn), not `flask run`.
- [ ] Database migrations run on deploy.
- [ ] `requirements.txt` or `package-lock.json` committed so builds are reproducible.
- [ ] Logs are visible in the host's dashboard. You know where to look when something breaks.
- [ ] A health check route (`/health` returns 200).

## Logs and monitoring

When a deployed app fails, you can't attach a debugger. You read **logs**:

```python
import logging
logging.basicConfig(level=logging.INFO)
log = logging.getLogger(__name__)
log.info("user %s created note %s", user_id, note_id)
log.exception("payment failed")           # inside except: includes the traceback
```

Never log passwords, tokens or full card numbers.

## Domains and DNS

Buy a domain (about $10 a year), then add DNS records at your registrar pointing to your host: a **CNAME** record (`www` → `yourapp.onrender.com`) or an **A** record (pointing to an IP). Your host then issues the HTTPS certificate automatically. That's week 8's DNS, now in practice.

## Continuous deployment

Combine week 11's CI with deployment: on every push to `main`, the tests run, and only if they pass does the host deploy the new version. Small, frequent, tested deploys are much safer than big, rare ones.

## Shell automation (from the Missing Semester)

Put repetitive steps in scripts or a **Makefile**:

```makefile
test:
	pytest -q
run:
	flask --app app run --debug
deploy: test
	git push origin main
```

`make deploy` now refuses to push if the tests fail.

:::takeaways
- Static sites go on GitHub Pages or Netlify. Apps go on Render, Railway or Fly with a managed database.
- Configure with environment variables, keep `.env` out of Git and commit `.env.example`.
- Production means: debug off, gunicorn, HTTPS, logs and a health check.
- Automate it: CI tests, then deploy.
:::

## Check yourself

??? Why not use SQLite on many free app hosts?
Their filesystems are often ephemeral, so the database file would be wiped on every deploy or restart.

??? What's the purpose of a `.env.example` file?
It documents which environment variables the app needs, with fake values, and it's safe to commit.

??? Why should you avoid `flask run` in production?
It's a development server, not built for performance, security or concurrency. Use gunicorn or similar.
