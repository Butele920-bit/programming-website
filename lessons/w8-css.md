**CSS** (Cascading Style Sheets) controls how HTML looks: colors, fonts, spacing and layout. CSS is easy to start and hard to master. The hard parts are the **cascade**, **specificity** and the **box model**, so this lesson focuses on them.

## Rules

```css
/* selector { property: value; } */
h1 {
  color: #1f1e1d;
  font-size: 2rem;
}
```

Link it from HTML with `<link rel="stylesheet" href="style.css">` in the `<head>`.

## Selectors

```css
p            { }   /* every <p>                    (type selector)       */
.card        { }   /* class="card"                 (class)               */
#signup      { }   /* id="signup" (avoid for styling)                     */
nav a        { }   /* an <a> anywhere inside <nav>  (descendant)          */
ul > li      { }   /* an <li> that's a direct child of <ul>                */
a:hover      { }   /* pseudo-class: a state                               */
li:first-child, li:nth-child(odd) { }
input[type="email"] { }   /* attribute selector                         */
p::first-line { }  /* pseudo-element                                      */
```

Style with **classes**. They're reusable and have low specificity.

## The cascade: which rule wins?

When several rules set the same property on the same element, the browser decides in this order:

1. **Importance**: `!important` beats everything. Avoid it, because it starts wars.
2. **Specificity**: the more specific selector wins.
3. **Source order**: if specificity is equal, the rule that comes **later** wins.

### Calculating specificity

Count (IDs, classes/attributes/pseudo-classes, elements):

| Selector | Specificity |
|---|---|
| `p` | (0, 0, 1) |
| `.intro` | (0, 1, 0) |
| `p.intro` | (0, 1, 1) |
| `nav .menu a:hover` | (0, 2, 2) |
| `#hero` | (1, 0, 0) |
| `style="…"` attribute | beats them all |

Compare from left to right: a single ID beats any number of classes.

```css
#main p { color: red; }       /* (1,0,1) */
.article p { color: blue; }   /* (0,1,1) */
/* <div id="main" class="article"><p> is RED, even though blue comes later */
```

## Inheritance

Some properties (`color`, `font-family`, `font-size`, `line-height`) are **inherited** by children. Set them once on `body`. Others (`margin`, `border`, `background`) are not inherited.

## The box model

Every element is a rectangular box:

```text
┌──────────── margin (transparent, outside) ────────────┐
│  ┌──────────── border ──────────────────────────────┐ │
│  │  ┌──────────── padding (inside, gets the bg) ──┐ │ │
│  │  │                content                      │ │ │
│  │  └─────────────────────────────────────────────┘ │ │
│  └──────────────────────────────────────────────────┘ │
└───────────────────────────────────────────────────────┘
```

By default, `width` sets only the **content** width, so padding and border are added on top. Almost everyone puts this at the top of every stylesheet:

```css
*, *::before, *::after { box-sizing: border-box; }   /* width now includes padding and border */
```

Vertical margins between blocks **collapse**: if one block has `margin-bottom: 20px` and the next has `margin-top: 30px`, the gap is 30px, not 50px.

## display

- `block`: starts on a new line and fills the available width (`div`, `p`, `h1`).
- `inline`: flows inside text, and width and height don't apply (`a`, `span`, `strong`).
- `inline-block`: flows inline, but respects width and height.
- `none`: removed from the page entirely.
- `flex` and `grid`: the modern layout systems (next lesson).

## Units

| Unit | Relative to | Use for |
|---|---|---|
| `px` | the screen (CSS pixels) | borders, small fixed details |
| `rem` | the root font size (usually 16px) | font sizes and spacing, which respects user settings |
| `em` | the current element's font size | padding that scales with the text |
| `%` | the parent | widths |
| `vw` / `vh` | 1% of the viewport width / height | full-screen sections |
| `ch` | the width of "0" | line length: `max-width: 70ch` for readable text |

## Colors and typography

```css
:root {                          /* CSS variables ("custom properties") */
  --accent: #c96442;
  --ink: #1f1e1d;
}
body {
  font-family: "Source Serif 4", Georgia, serif;   /* fallbacks! */
  line-height: 1.6;              /* unitless: scales with the font size */
  color: var(--ink);
}
a { color: var(--accent); }
```

Colors can be written as `#rrggbb` (hex, from week 1!), `rgb(201 100 66)` or `hsl(15 55% 52%)`. Check **contrast**: body text needs a ratio of at least 4.5:1 against its background (WCAG).

:::tip
This website's `css/style.css` puts its whole palette in variables at the top. Change `--accent` and the entire site changes color. Try it!
:::

:::takeaways
- The cascade decides conflicts: importance, then specificity (IDs > classes > elements), then source order.
- Use classes for styling, and avoid IDs and `!important`.
- Box model: content + padding + border + margin. Use `box-sizing: border-box`.
- Use rem for sizes, ch for text width, and variables for your palette.
:::

## Check yourself

??? Which wins: `.nav a` or `a.link` (both on the same element), if `a.link` comes later?
Both are (0,1,1), so the tie goes to source order: `a.link` wins.

??? A div has width 200px, padding 20px and border 5px, with the default box-sizing. How wide is it on screen?
250px: 200 + 2×20 + 2×5. With border-box it would be 200px.

??? Why is `rem` better than `px` for font sizes?
It scales with the user's browser font-size setting, which matters for accessibility.
