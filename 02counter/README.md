# 02 · Counter — state and batching

The classic React interview question lives in this folder: why does calling
`setCounter(counter + 1)` four times only add one?

## What this project teaches

- `useState` returns the current value and a setter.
- **Batching**: React groups updates inside one event handler into a single
  re-render.
- **Value form vs updater form**:
  - `setCounter(counter + 1)` reads `counter` from the current render. Four
    calls all see the same value, so the result is `counter + 1`.
  - `setCounter(previous => previous + 1)` receives the latest pending value,
    so four calls compose and the result is `counter + 4`.
- Prefer the updater form whenever the next state depends on the previous
  state.
- `StrictMode` in development can call updater functions twice to detect
  impurity. The visible result stays correct because updaters must be pure.

## Files

| File | Purpose |
| --- | --- |
| `src/App.jsx` | Counter with add (+4), remove (-1), reset |
| `src/main.jsx` | Mounts the app |

## Run it

```bash
cd 02counter
npm install
npm run dev
```

## Gotchas

- The original `removeValue` used `setCounter(counter - 1)`. That works for a
  single call, but it is the same stale-value trap. It now uses an updater.
- Do not put `counter = counter + 1` before `setCounter`; mutating a variable
  does not schedule a render.
- A setter with the same value (`Object.is`) can skip the re-render.

## Exercises

1. Add a `step` state and make add/remove use it.
2. Clamp the counter at 0. Which form do you need for that?
3. Add a “+1 twice” button using one updater call inside a `setTimeout`.
4. Explain why `setCounter(counter + 1)` twice inside one handler is not +2.
