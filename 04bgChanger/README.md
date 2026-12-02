# 04 · Background changer

One state value, one inline style, eight buttons. The smallest complete
event → state → render loop in the repo.

## What this project teaches

- `useState` holds the current color.
- An event handler calls the setter; React re-renders with the new value.
- Inline styles are objects: `style={{ backgroundColor: color }}`, not a CSS
  string.
- Rendering buttons from a `COLORS` array avoids eight copy-pasted handlers.
- Text color has to contrast with the background. The array stores both.

## Files

| File | Purpose |
| --- | --- |
| `src/App.jsx` | Color state, color buttons, reset |

## Run it

```bash
cd 04bgChanger
npm install
npm run dev
```

## Gotchas

- `background-color` in an object is `backgroundColor` (camelCase).
- `style="background: red"` is wrong in JSX; pass an object.
- The reset button sets the state back to `"olive"`; it does not reload the
  page.
- A full-screen `h-screen` div can cause a scrollbar if the body has default
  margins. Tailwind's preflight normally removes them.

## Exercises

1. Add three more colors, including one light and one dark.
2. Add a text input that accepts any CSS color and applies it.
3. Save the chosen color in `localStorage` and restore it on load.
4. Add keyboard shortcuts (`1`–`8`) with a `useEffect` and a `keydown` listener.
