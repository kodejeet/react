# 05 · Password generator

The first project that combines four hooks. It also contains the best
off-by-one bug in the repo.

## What this project teaches

- `useState` for options (`length`, `numberAllowed`, `charAllowed`, `password`).
- `useRef` to reach the input DOM node for select/copy.
- `useCallback` to keep `passwordGenerator` stable while its dependencies
  change.
- `useEffect` to regenerate whenever the callback changes.
- Controlled checkboxes: `checked={value}` plus `onChange`, not
  `defaultChecked`.
- Range inputs always give you a **string**; convert with `Number(...)`.

## Bugs fixed from the first version

| Bug | Why it matters |
| --- | --- |
| `Math.random() * str.length + 1` | Can return `str.length`, which is out of range. The correct range is `[0, length)`. |
| `setLength(event.target.value)` | Stored a string; `index < length` and arithmetic become surprising. |
| `defaultChecked` | The checkbox UI and state drift apart. |
| `setSelectionRange(0, 25)` | Assumed a fixed password length. |

## Files

| File | Purpose |
| --- | --- |
| `src/App.jsx` | All four hooks and the UI |

## Run it

```bash
cd 05passwordGenerator
npm install
npm run dev
```

## Gotchas

- `useEffect` depends on `passwordGenerator`, which depends on the options.
  That chain is what makes regeneration automatic.
- Clipboard access may require a secure context (`https` or `localhost`) and a
  user gesture.
- `Math.floor(Math.random() * n)` is the standard integer helper. Never add 1.

## Exercises

1. Guarantee at least one number and one symbol when those options are on.
2. Add a strength meter based on length and character classes.
3. Add a “copy” confirmation message that disappears after two seconds.
4. Make the generator use `crypto.getRandomValues` instead of `Math.random`.
