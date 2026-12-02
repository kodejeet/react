# 09 · Theme switcher

Context, an effect, `localStorage`, and Tailwind's `dark:` variant in one small
app.

## What this project teaches

- The theme is one string: `"light"` or `"dark"`.
- Put the class on `<html>` (`document.documentElement`), not `<body>`. Tailwind's
  `dark:` variant and the page background both key off the root element.
- `useEffect` syncs React state to the DOM and to `localStorage`.
- Initialize state lazily with `useState(getInitialTheme)`. Passing the function
  (not calling it) means it runs once.
- Start from the OS preference with
  `matchMedia("(prefers-color-scheme: dark)")`.
- Remove the old class before adding the new one, otherwise classes pile up.

## Files

| File | Purpose |
| --- | --- |
| `src/contexts/theme.js` | Context, provider alias, `useTheme()` |
| `src/App.jsx` | Theme state, persistence, root class |
| `src/components/ThemeBtn.jsx` | Controlled toggle |
| `src/components/Card.jsx` | Consumes `dark:` classes |

## Run it

```bash
cd 09themeSwitcher
npm install
npm run dev
```

## Gotchas

- Reading `localStorage` during render is fine on the client, but it breaks
  server rendering. Guard with `typeof window`.
- A first paint can flash the wrong theme. Production apps add a tiny inline
  script in `index.html` that sets the class before React loads.
- `matchMedia` can change while the app is open; listen for `change` if you want
  to follow the OS live.
- The toggle's `checked` must come from `themeMode`, not from local state.

## Exercises

1. Follow OS changes live with a `change` listener and cleanup.
2. Add a third option: “system”.
3. Move the persistence into a `useLocalStorage` hook.
4. Add an inline script to `index.html` to remove the first-paint flash.
