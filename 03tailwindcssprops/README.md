# 03 · Tailwind and props

A presentational `Card` component rendered from an array. This is the first
project where data flows *into* a component.

## What this project teaches

- **Props are read-only.** A child receives data; it never mutates it.
- Destructuring with defaults: `function Card({ username, role = "guest" })`.
- `key` must be stable and unique among siblings. Use an id, not the array
  index, when the list can reorder.
- Render functions stay pure: no `console.log`, `fetch`, or `setState` in the
  component body.
- Tailwind v4 setup is two lines:
  - `vite.config.js`: `tailwindcss()` from `@tailwindcss/vite`
  - `src/index.css`: `@import "tailwindcss";`

## Files

| File | Purpose |
| --- | --- |
| `src/App.jsx` | Data array → `.map()` → `<Card />` |
| `src/components/Card.jsx` | Presentational component |
| `src/assets/kodejeet.jpg` | Image imported as a module |

## Run it

```bash
cd 03tailwindcssprops
npm install
npm run dev
```

## Gotchas

- Missing `key` produces a warning and subtle bugs when the list changes.
- Tailwind classes must be complete strings. `` `text-${color}-500` `` is not
  detected by the scanner; write full class names or use inline styles.
- The original `Card` logged during render. That runs on every render and is a
  side effect; move logs into event handlers or effects.

## Exercises

1. Add a fourth person and a `verified` boolean prop.
2. Render a fallback role when `role` is missing (the default already does it).
3. Move the card list into a `CardList` component.
4. Add a button inside `Card` that calls an `onSelect` prop.
