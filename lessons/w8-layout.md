For decades, CSS layout meant hacks with floats and tables. Today there are two purpose-built systems: **Flexbox** for laying things out in **one direction** (a row or a column), and **Grid** for **two dimensions** (rows and columns together). Together with media queries they handle every layout you'll need.

## Flexbox: one dimension

```css
.toolbar {
  display: flex;               /* children become flex items in a row */
  gap: 1rem;                   /* space between items */
  justify-content: space-between;  /* along the main axis (horizontal) */
  align-items: center;         /* along the cross axis (vertical) */
  flex-wrap: wrap;             /* allow wrapping onto new lines */
}
```

```text
justify-content:  flex-start | center | flex-end | space-between | space-around | space-evenly
align-items:      stretch | flex-start | center | flex-end | baseline
flex-direction:   row (default) | column
```

With `flex-direction: column` the axes swap, so `justify-content` becomes vertical.

### Sizing flex items

```css
.sidebar { flex: 0 0 250px; }   /* don't grow, don't shrink, start at 250px */
.content { flex: 1; }           /* take all the remaining space */
```

`flex: grow shrink basis`. `flex: 1` on several items shares the space equally.

Classic uses: navigation bars, centering one thing (`display:flex; justify-content:center; align-items:center`), button rows, and cards in a row.

## Grid: two dimensions

```css
.page {
  display: grid;
  grid-template-columns: 250px 1fr;     /* fixed sidebar + flexible content */
  grid-template-rows: auto 1fr auto;    /* header, main, footer */
  gap: 1.5rem;
  min-height: 100vh;
}
```

`fr` means a fraction of the remaining space: `1fr 2fr` splits it one-third and two-thirds.

### Named areas: draw your layout

```css
.page {
  display: grid;
  grid-template-columns: 1fr 3fr;
  grid-template-areas:
    "header header"
    "nav    main"
    "footer footer";
}
header { grid-area: header; }
nav    { grid-area: nav; }
main   { grid-area: main; }
footer { grid-area: footer; }
```

### The responsive card grid (memorize this)

```css
.cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1rem;
}
```

This fits as many columns of at least 250px as there's room for, then stretches them to fill the row. It gives 4 columns on a desktop and 1 on a phone, **without any media query**.

## Which one?

- Items in a line whose size comes from their content (nav links, tags, buttons): **Flexbox**.
- A page skeleton or a gallery with aligned rows and columns: **Grid**.
- They nest: a Grid page with Flexbox inside its cards is normal.

## Responsive design and media queries

More than half of web traffic is on phones. Design **mobile-first**: write the styles for small screens, then add layout for wider screens.

```css
.page { display: block; }                    /* phone: everything stacked */

@media (min-width: 768px) {                  /* tablet and up */
  .page { display: grid; grid-template-columns: 1fr 3fr; }
}

@media (min-width: 1200px) {                 /* desktop */
  .page { max-width: 1200px; margin: 0 auto; }
}
```

Responsive habits:
- `img { max-width: 100%; height: auto; }` so images never overflow.
- Use `max-width` instead of a fixed `width`.
- Make tap targets at least 44×44px.
- `font-size: clamp(1.5rem, 4vw, 3rem)` scales headings smoothly between a minimum and a maximum.
- Test in DevTools' device mode (Ctrl+Shift+M), and on a real phone.

## position (for special cases)

- `relative`: offset from its normal place, and it becomes the anchor for absolutely positioned children.
- `absolute`: removed from the flow and placed relative to the nearest positioned ancestor (badges, overlays).
- `fixed`: stuck to the screen (a chat button).
- `sticky`: scrolls normally until it reaches a threshold, then sticks. This site's header uses `position: sticky; top: 0`.

Don't use `position` for general layout. Use Flexbox or Grid.

:::tip
Play **Flexbox Froggy** and **Grid Garden** (linked below). Twenty minutes each, and the properties will stick forever.
:::

:::takeaways
- Flexbox = one direction. Use justify-content (main axis) and align-items (cross axis).
- Grid = rows and columns. `fr` units, named areas, and `repeat(auto-fit, minmax(…))`.
- Mobile-first: base styles for phones, then `min-width` media queries.
- Reserve `position` for overlays and sticky elements, not page layout.
:::

## Check yourself

??? How do you perfectly center a single child inside a box?
`display: flex; justify-content: center; align-items: center;` on the parent (or `display: grid; place-items: center;`).

??? What does `grid-template-columns: 1fr 2fr` do in a 900px-wide container with no gap?
It makes two columns, 300px and 600px.

??? Why write mobile-first CSS?
The simple stacked layout is the base, and complexity is only added where there's space. That usually means less CSS and better phone performance.
