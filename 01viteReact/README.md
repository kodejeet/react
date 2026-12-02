# 01b · Vite + JSX

Same first-component lesson, but on Vite instead of Create React App. Vite is
the default choice for new React projects: faster dev server, no eject, and
`@vitejs/plugin-react` handles JSX and Fast Refresh.

## What this project teaches

- JSX is an expression: `{username}` evaluates JavaScript.
- JSX comments are `{/* ... */}`; a `//` comment renders as text.
- File extensions: Vite resolves `.jsx`, and JSX must live in a `.jsx` file
  (or a file configured for JSX).
- Fast Refresh updates the component without losing state.

## Files

| File | Purpose |
| --- | --- |
| `src/App.jsx` | The lesson component |
| `src/test.jsx` | A child component |
| `src/main.jsx` | `createRoot(...).render(<App />)` |
| `vite.config.js` | React plugin |

## Run it

```bash
cd 01viteReact
npm install
npm run dev
```

Other scripts: `npm run build`, `npm run preview`, `npm run lint`.

## Gotchas

- `npm start` is the CRA script. On Vite the dev script is `npm run dev`.
- Importing `./test` without an extension works, but being explicit
  (`./test.jsx`) makes the file obvious in a diff.
- A JSX comment outside an element (for example directly inside a fragment) is
  fine; a bare `//` is not.

## Exercises

1. Add a `const today = new Date().toLocaleDateString()` and render it.
2. Extract the `<h1>` into its own component with a `title` prop.
3. Add a second child component and group both with a fragment.
