# customReact — build the renderer yourself

React feels magical until you write the 150 lines that turn a JSX-shaped object
into DOM nodes. That is what this folder does.

## What this project teaches

- `createElement(type, props, ...children)` returns a plain object:
  `{ type, props }`.
- A **function component** is just a function of props. The renderer calls it
  and renders the returned element.
- A **host element** (`"div"`, `"a"`, ...) becomes `document.createElement`.
- Text children become text nodes, never `innerHTML`. This is why React escapes
  content by default.
- Props are applied in three groups:
  - event handlers (`onClick` → `addEventListener("click", ...)`)
  - DOM properties (`value`, `checked`, `style`)
  - attributes (`href`, `class`, `for`, ...)
- `Fragment` is a marker that renders its children without a wrapper.
- `render` in this toy clears the container and rebuilds. Real React
  **reconciles** (diffs) instead. That diff is the hard part.

## Files

| File | Purpose |
| --- | --- |
| `customReact.js` | `createElement`, `render`, `Fragment` (browser + node) |
| `react.js` | Browser demo: components, nested children, events |
| `index.html` | Loads the renderer and the demo directly, no build step |
| `demo.js` | Node demo/test with a tiny fake DOM |

## Run it

Browser:

```bash
# open customReact/index.html in a browser, or:
npx serve customReact
```

Node (no install, no browser):

```bash
node customReact/demo.js
```

Expected: six `ok` lines, a printed tree, and `6 checks passed.`

## How the node test fakes a browser

`demo.js` implements only what the renderer touches:

- `document.createElement(tag)`
- `document.createTextNode(text)`
- `appendChild`
- `setAttribute`
- `addEventListener` / `dispatchEvent`
- a `textContent` getter/setter

That is enough to assert structure, text, attributes, styles, events, and that
text children are not interpreted as HTML.

## Gotchas

- This renderer does not diff. Calling `render` again replaces the whole tree
  and loses input focus. Real React keeps a fiber tree and patches it.
- No hooks. `useState` needs a place to store state between renders and a way
  to schedule a re-render; that is the next step after this toy.
- No keys. Keys only matter when you diff a list.
- `customReact.js` uses a UMD wrapper so the same file works with
  `require(...)` in Node and a `<script>` tag in the browser.

## Exercises

1. Add `createElement` support for `dangerouslySetInnerHTML` and explain why it
   is dangerous.
2. Add a `replaceChild`-based diff for a single element (same type → update
   props, different type → replace).
3. Add a `useState`-like `setState` on a component instance and re-render.
4. Add keyed list diffing.
5. Add `removeEventListener` on unmount.
