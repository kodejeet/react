# 01 · First component (Create React App)

The smallest possible React app. No state, no effects, no router. The point is
the two rules people get wrong on day one.

## What this project teaches

- A component is a function that returns JSX.
- Component names must be **Capitalized**. `<Test />` is a component;
  `<test />` is an unknown HTML tag, so React renders nothing useful.
- A component returns **one root node**. A fragment `<>...</>` groups siblings
  without adding a wrapper `<div>` to the DOM.
- `{expression}` inside JSX evaluates JavaScript.
- `React.StrictMode` is a development-only wrapper that double-invokes some
  functions to surface impure code.

## Files

| File | Purpose |
| --- | --- |
| `src/App.js` | The lesson: imports and renders `<Test />` |
| `src/Test.js` | A second component |
| `src/index.js` | Mounts `<App />` into `#root` |

## Run it

```bash
cd 01react
npm install
npm start
```

This is the only project here bootstrapped with Create React App
(`react-scripts`). The rest use Vite.

## Gotchas

- Lowercase JSX tags are treated as host elements. The original version used
  `<test />`, which silently rendered nothing.
- `// comment` inside JSX becomes visible text. Use `{/* comment */}`.
- A component that returns two sibling elements without a fragment fails to
  compile.

## Exercises

1. Pass a `name` prop to `<Test />` and render it.
2. Render a list of three names with `.map()` and a stable `key`.
3. Delete the fragment and see the exact error. Put it back.
