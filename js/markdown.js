/*
 * markdown.js: a tiny Markdown → HTML converter, written by hand so you can read it.
 *
 * Supports: # headings, paragraphs, **bold**, *italic*, `code`, [links](https://…),
 * - lists, 1. lists, > quotes, ``` code blocks, | tables |, --- rules, plus two
 * extras used by the lessons:
 *   :::tip ... :::     → a highlighted box (tip, warn, takeaways)
 *   ??? Question       → a click-to-reveal question; the next lines are the answer
 *
 * Security: ALL text is HTML-escaped before formatting, so lesson text can never inject scripts.
 */
(function (root) {
  const BOX_TITLES = { tip: "Tip", warn: "Watch out", takeaways: "Key takeaways", note: "Note" };

  function esc(s) {
    return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  // Turn a heading into an id like "counting-in-binary" (used for the table of contents).
  function slug(text) {
    return text.toLowerCase().replace(/<[^>]+>/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  }

  // Inline formatting inside one line of text.
  function inline(text) {
    const codes = [];
    let s = esc(text).replace(/`([^`]+)`/g, (_, c) => {
      codes.push(c);                       // protect code spans from other rules
      return `\u0000${codes.length - 1}\u0000`;
    });
    s = s
      .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
      .replace(/(^|[\s(])\*(?!\s)(.+?)\*(?=[\s.,;:!?)]|$)/g, "$1<em>$2</em>")
      .replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
    return s.replace(/\u0000(\d+)\u0000/g, (_, i) => `<code>${codes[i]}</code>`);
  }

  // Is this line the start of a block that should end a paragraph?
  const BLOCK_START = /^(#{1,4} |```|:::|\?\?\? |> |\s*[-*] |\s*\d+\. |\||---+\s*$)/;

  function render(md) {
    const lines = md.replace(/\r/g, "").split("\n");
    const out = [];
    let i = 0;

    while (i < lines.length) {
      const line = lines[i];

      if (/^```/.test(line)) {                       // fenced code block
        const lang = line.slice(3).trim();
        const buf = [];
        i++;
        while (i < lines.length && !/^```/.test(lines[i])) buf.push(lines[i++]);
        i++;                                         // skip closing ```
        out.push(`<pre data-lang="${esc(lang)}"><code>${esc(buf.join("\n"))}</code></pre>`);
        continue;
      }

      if (/^:::\s*\w+/.test(line)) {                 // :::kind ... ::: box
        const kind = line.replace(/^:::\s*/, "").trim();
        const buf = [];
        i++;
        while (i < lines.length && !/^:::\s*$/.test(lines[i])) buf.push(lines[i++]);
        i++;
        const title = BOX_TITLES[kind] || kind;
        out.push(`<div class="box ${esc(kind)}"><div class="box-title">${esc(title)}</div>${render(buf.join("\n"))}</div>`);
        continue;
      }

      if (/^\?\?\? /.test(line)) {                   // ??? question + answer lines
        const q = line.slice(4);
        const buf = [];
        i++;
        while (i < lines.length && lines[i].trim() !== "") buf.push(lines[i++]);
        out.push(`<details class="qa"><summary>${inline(q)}</summary><div>${render(buf.join("\n"))}</div></details>`);
        continue;
      }

      const h = line.match(/^(#{1,4}) (.*)$/);       // headings
      if (h) {
        const level = h[1].length;
        const html = inline(h[2]);
        out.push(`<h${level} id="${slug(h[2])}">${html}</h${level}>`);
        i++;
        continue;
      }

      if (/^---+\s*$/.test(line)) { out.push("<hr>"); i++; continue; }

      if (/^> /.test(line)) {                        // blockquote
        const buf = [];
        while (i < lines.length && /^> ?/.test(lines[i])) buf.push(lines[i++].replace(/^> ?/, ""));
        out.push(`<blockquote>${render(buf.join("\n"))}</blockquote>`);
        continue;
      }

      if (/^\s*([-*]|\d+\.) /.test(line)) {          // lists (ordered or not)
        const ordered = /^\s*\d+\. /.test(line);
        const items = [];
        while (i < lines.length && /^\s*([-*]|\d+\.) /.test(lines[i])) {
          let item = lines[i++].replace(/^\s*([-*]|\d+\.) /, "");
          // indented continuation lines belong to the same item
          while (i < lines.length && /^\s{2,}\S/.test(lines[i]) && !/^\s*([-*]|\d+\.) /.test(lines[i])) item += " " + lines[i++].trim();
          items.push(`<li>${inline(item)}</li>`);
        }
        const tag = ordered ? "ol" : "ul";
        out.push(`<${tag}>${items.join("")}</${tag}>`);
        continue;
      }

      if (/^\|/.test(line)) {                        // table
        const rows = [];
        while (i < lines.length && /^\|/.test(lines[i])) rows.push(lines[i++]);
        const cells = (r) => r.replace(/^\||\|\s*$/g, "").split("|").map((c) => c.trim());
        const head = cells(rows[0]);
        const body = rows.slice(2).map(cells);       // rows[1] is the |---| separator
        out.push(`<div class="table-wrap"><table><thead><tr>${head.map((c) => `<th>${inline(c)}</th>`).join("")}</tr></thead>` +
          `<tbody>${body.map((r) => `<tr>${r.map((c) => `<td>${inline(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`);
        continue;
      }

      if (line.trim() === "") { i++; continue; }

      const buf = [line];                            // paragraph
      i++;
      while (i < lines.length && lines[i].trim() !== "" && !BLOCK_START.test(lines[i])) buf.push(lines[i++]);
      out.push(`<p>${inline(buf.join(" "))}</p>`);
    }
    return out.join("\n");
  }

  root.renderMarkdown = render;
  if (typeof module !== "undefined") module.exports = { render };
})(typeof window !== "undefined" ? window : globalThis);
