Modern web apps are front ends that talk to **APIs**: servers that return **data** (usually JSON) instead of HTML pages. The browser's `fetch` function makes those requests. Combined with async/await, it's how your apps will load weather, save notes and log users in.

## JSON

**JSON** (JavaScript Object Notation) is a text format for data that every language understands:

```js
const text = '{"name": "Ana", "skills": ["python", "js"], "active": true, "age": 20}';
const obj = JSON.parse(text);          // text → object
console.log(obj.skills[1]);            // js
console.log(JSON.stringify({ a: 1, b: [2, 3] }));        // object → text
console.log(JSON.stringify({ a: 1 }, null, 2));          // pretty-printed
```

JSON rules: keys **must** be in double quotes, there are no trailing commas, no comments and no functions. Its values are strings, numbers, booleans, null, arrays and objects. Python's `json` module does the same job: `json.loads` and `json.dumps`.

## fetch basics

```javascript
async function getWeather(lat, lon) {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m`;
  const response = await fetch(url);          // 1. wait for the headers
  if (!response.ok) {                         // 2. check the status!
    throw new Error(`HTTP ${response.status}`);
  }
  const data = await response.json();         // 3. wait for the body and parse it
  return data.current.temperature_2m;
}
```

:::warn
`fetch` only rejects on **network failure**. A 404 or 500 response is still "successful" as far as fetch is concerned. **Always check `response.ok`** (true for status 200–299).
:::

## Sending data (POST)

```javascript
const response = await fetch("/api/notes", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ title: "Day 42", text: "Learned fetch" }),
});
const created = await response.json();   // the server usually returns the new object
```

## Every request has three states, and your UI needs all three

```javascript
async function showWeather() {
  const out = document.querySelector("#weather");
  out.textContent = "Loading…";                        // 1. loading
  try {
    const t = await getWeather(6.52, 3.37);
    out.textContent = `It's ${t}°C right now.`;         // 2. success
  } catch (err) {
    out.textContent = "Couldn't load the weather. Try again.";  // 3. error
    console.error(err);
  }
}
```

Apps that only handle the "success" state look broken the first time the Wi-Fi drops. Also consider the **empty** state ("No notes yet") and disable the button while loading, so the user can't send the request twice.

## Query strings, safely

```javascript
const params = new URLSearchParams({ q: "café & tea", page: 2 });
fetch(`/search?${params}`);    // q=caf%C3%A9+%26+tea&page=2  (special characters are encoded)
```

Never glue user input into URLs by hand. Characters like `&`, `#` and spaces break them.

## CORS: the error everyone meets

```text
Access to fetch at 'https://api.other.com' from origin 'http://localhost:5500'
has been blocked by CORS policy
```

Browsers apply the **same-origin policy**: a page may only read responses from its own origin (scheme + host + port) unless the *other server* explicitly allows it with an `Access-Control-Allow-Origin` header. It's a browser security feature that stops evil.com reading your bank's API using your cookies.

- You **can't** fix CORS in your front-end code. The **server** must send the header.
- Options: use APIs that allow CORS (open-meteo does), use your own back end as a proxy (week 10), or, in development, run both on the same origin.

## API keys

Many APIs need a key. **A key in front-end JS is public.** Anyone can read it in DevTools. Keep secret keys on your server (week 10) and have the browser call your server instead.

## Debugging requests

DevTools → **Network** → click a request. You can see the URL, method, status, request and response headers, the payload you sent and the response body. When something fails, look there first, before changing any code.

:::takeaways
- JSON: `JSON.parse` and `JSON.stringify`. Keys in double quotes.
- `await fetch()`, check `response.ok`, then `await response.json()`.
- Handle the loading, success, error and empty states.
- CORS is enforced by the browser and fixed by the server. Secret keys never go in front-end code.
:::

## Check yourself

??? Does `fetch` reject on a 404 response?
No. It resolves with `response.ok === false`, and you must check it yourself.

??? Why are there two awaits in `await (await fetch(url)).json()`?
The first waits for the response headers, and the second waits for the body to download and parse.

??? A CORS error appears. Can you fix it by changing your fetch call?
No. The server must allow your origin, or you route the request through your own server.
