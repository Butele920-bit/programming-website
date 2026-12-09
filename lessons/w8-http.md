Before writing web pages, understand how one gets from a server to your screen. Every website, API and app you'll build in weeks 8–12 rests on these few protocols.

## What happens when you type a URL

Take `https://example.com/blog?page=2`:

| Part | Meaning |
|---|---|
| `https` | the protocol (HTTP over an encrypted TLS connection) |
| `example.com` | the host (domain name) |
| `/blog` | the path (which resource) |
| `?page=2` | the query string (parameters) |

1. **DNS** (the internet's phone book) turns `example.com` into an **IP address**, such as `93.184.215.14`. The answer is cached at several levels: your browser, your OS, your router and your ISP.
2. **TCP** opens a reliable connection to that IP on **port 443** (HTTPS), or port 80 for plain HTTP. TCP splits data into packets, numbers them, resends lost ones and puts them back in order.
3. **TLS** handshake: the server proves its identity with a **certificate**, and the two sides agree on encryption keys. This is the padlock in the address bar.
4. The browser sends an **HTTP request**, and the server sends back an **HTTP response**.
5. The browser parses the HTML, requests the CSS, JS and images it references (more requests!), builds the page and paints the pixels.

## Layers (simplified)

```text
Application   HTTP, DNS            "what we're saying"
Transport     TCP (reliable), UDP (fast, no guarantees)
Internet      IP: addressing and routing packets between networks
Link          Wi-Fi, Ethernet, fibre
```

Each layer only talks to the layers directly above and below it: abstraction again.

## An HTTP request

```http
GET /blog?page=2 HTTP/1.1
Host: example.com
User-Agent: Mozilla/5.0 …
Accept: text/html
Cookie: session=abc123
```

This is plain text. The first line is the **method**, **path** and **version**. Then come **headers** (`Name: value`), a blank line, and an optional **body**.

## An HTTP response

```http
HTTP/1.1 200 OK
Content-Type: text/html; charset=utf-8
Content-Length: 1256
Cache-Control: max-age=3600
Set-Cookie: session=abc123; HttpOnly; Secure

<!DOCTYPE html>
<html>…
```

## Methods

| Method | Meaning | Has a body? | Safe to repeat? |
|---|---|---|---|
| GET | read a resource | no | yes |
| POST | create, or submit data | yes | no |
| PUT | replace a resource | yes | yes (idempotent) |
| PATCH | partially update | yes | usually not |
| DELETE | remove | rarely | yes (idempotent) |

## Status codes: memorize the families

| Range | Meaning | Common ones |
|---|---|---|
| 1xx | informational | |
| **2xx** | success | 200 OK, 201 Created, 204 No Content |
| **3xx** | redirect | 301 Moved Permanently, 302 Found, 304 Not Modified |
| **4xx** | *the client's* mistake | 400 Bad Request, 401 Unauthorized (not logged in), 403 Forbidden, 404 Not Found, 429 Too Many Requests |
| **5xx** | *the server's* mistake | 500 Internal Server Error, 502 Bad Gateway, 503 Service Unavailable |

## HTTP is stateless, so cookies add memory

Each request stands alone: the server doesn't remember you between requests. **Cookies** fix this. The server sends `Set-Cookie`, and the browser sends that cookie back with every later request to the same site. Login sessions work this way (week 10).

## HTTPS: why it matters

Without TLS, anyone on the path (public Wi-Fi, your ISP) can read and modify traffic, including passwords. HTTPS gives you:
- **Confidentiality**: the traffic is encrypted.
- **Integrity**: it can't be altered without detection.
- **Authentication**: the certificate proves you're talking to the real `example.com`.

Every site you deploy must use HTTPS. Hosts like GitHub Pages provide it for free.

## Try it with curl

```bash
curl -v https://example.com        # -v shows the request and response headers
curl -I https://github.com         # headers only (a HEAD request)
curl -L http://github.com          # follow redirects (notice the 301 to https)
```

Lines starting with `>` are what you sent, and lines with `<` are what came back. Also open your browser's **DevTools → Network** tab and reload any page. You'll see every request, its status code, its headers and its timing.

:::takeaways
- DNS → IP address, TCP connection, TLS handshake, HTTP request and response.
- A request is a method, path, headers and an optional body. A response is a status, headers and a body.
- 2xx success, 3xx redirect, 4xx client error, 5xx server error.
- HTTP is stateless. Cookies carry sessions. Always use HTTPS.
:::

## Check yourself

??? What does DNS do?
It translates a domain name like example.com into an IP address.

??? A logged-out user requests a private page. Which status fits best, 401 or 403?
401 Unauthorized, meaning "please authenticate". 403 means "you're authenticated but not allowed".

??? Why is GET "safe" but POST isn't?
GET should only read data, so repeating it changes nothing. POST creates or changes data, so repeating it can, for example, submit an order twice.
