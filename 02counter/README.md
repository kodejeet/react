# 02 · Counter — state, batching, and the updater form

The classic React interview question lives in this folder:

> Why does calling `setCounter(counter + 1)` four times only add one, while
> `setCounter(previous => previous + 1)` four times adds four?

**Deep dive:** [`../docs/01-state.md`](../docs/01-state.md) and
[`../docs/00-react-mental-model.md`](../docs/00-react-mental-model.md)

---

## 30-second revision card

```text
useState -> [currentValue, setter]
currentValue is a SNAPSHOT for this render
setter schedules a new render; it does not change currentValue
React batches updates inside one event handler
value form:   setCounter(counter + 1)   -> reads this render's counter
updater form: setCounter(c => c + 1)    -> receives the latest pending value
```

One-line rule:

> If the next value depends on the previous value, use the updater form.

---

## File map

```text
src/
├── App.jsx     counter state, add/remove/reset, UI
├── App.css     small styles
└── main.jsx    mounts <App /> in StrictMode
```

| Name | Comes from |
| --- | --- |
| `useState` | `react` |
| `createRoot` | `react-dom/client` |
| `App` | `./App.jsx` |
| `./App.css` | local stylesheet |

---

## The mental model: state is a snapshot

```jsx
function App() {
  const [counter, setCounter] = useState(15);
  // counter === 15 for THIS render
}
```

When you click a button, React does not edit the `counter` variable. It:

1. runs the event handler,
2. collects the state updates,
3. schedules a render,
4. calls `App()` again,
5. `useState` returns the new value for that new render.

So inside one event handler, `counter` stays whatever it was when the handler
was created. The handler is a **closure** over that render's value.

---

## Walkthrough: `src/App.jsx`

```jsx
import { useState } from "react";
import "./App.css";
```

- `useState` is a named export from `react`.
- `./App.css` is a side-effect import: it adds styles, it does not export a
  value.

```jsx
const [counter, setCounter] = useState(15);
```

- `counter` is the current value for this render.
- `setCounter` is stable across renders; React gives you the same function.
- `15` is the initial value, used only on the first render.
- If the initial value were expensive, pass a function:
  `useState(() => computeInitial())`. React calls it once.

```jsx
const addValue = () => {
  setCounter((previous) => previous + 1);
  setCounter((previous) => previous + 1);
  setCounter((previous) => previous + 1);
  setCounter((previous) => previous + 1);
};
```

What happens on one click when `counter` is `15`:

| Call | `previous` receives | Returns | Pending value |
| --- | --- | --- | --- |
| 1 | 15 | 16 | 16 |
| 2 | 16 | 17 | 17 |
| 3 | 17 | 18 | 18 |
| 4 | 18 | 19 | 19 |

- All four updates are queued, then applied in order during the next render.
- `previous` is the **latest pending** value, not the value from the render.
- The component renders once, with `19`. It does not render four times.
- The updater must be pure: given the same input, return the same output.
  StrictMode may call it twice in development to check this.

The value form would behave differently:

```jsx
const addValueBroken = () => {
  setCounter(counter + 1); // 15 + 1 = 16
  setCounter(counter + 1); // 15 + 1 = 16
  setCounter(counter + 1); // 15 + 1 = 16
  setCounter(counter + 1); // 15 + 1 = 16
};
```

- Every call reads the same `counter` from this render.
- All four compute `16`.
- React applies them and the result is `16`, i.e. +1 total.
- The fix is the updater form above.

```jsx
const removeValue = () => {
  setCounter((previous) => previous - 1);
};
```

- A single update does not strictly need the updater form:
  `setCounter(counter - 1)` would work here.
- It uses the updater anyway because it is the safe default and it keeps the
  file consistent. The original version used the value form; it worked for one
  click but was the same trap waiting to happen.

```jsx
const reset = () => setCounter(15);
```

- A fixed value does **not** depend on the previous state, so the value form is
  correct.
- `setCounter(15)` when `counter` is already `15` may skip the re-render because
  React compares with `Object.is`.

```jsx
return (
  <>
    <h1>Counter</h1>
    <h2>Counter value: {counter}</h2>

    <button onClick={addValue}>Add value (+4)</button>
    <br />
    <button onClick={removeValue}>Remove value (-1)</button>
    <br />
    <button onClick={reset}>Reset</button>

    <p>footer: {counter}</p>
  </>
);
```

- `<>...</>` is a fragment: it groups siblings without adding a DOM node.
- `onClick={addValue}` passes the function. `onClick={addValue()}` would call it
  during render and pass its return value (`undefined`).
- `{counter}` is a JSX expression. It is evaluated on every render.
- The `<p>` reads the same `counter`; both places update together because they
  come from the same state.

---

## What React actually does with the four calls

```text
click
  |
  v
addValue()
  setCounter(updater1)
  setCounter(updater2)
  setCounter(updater3)
  setCounter(updater4)
  |
  v
React batches them into one render
  |
  v
App() runs again
  counter = 19
  |
  v
commit the changed text nodes
```

Batching is why the screen updates once, not four times. It also means you
cannot read the new value immediately:

```jsx
setCounter((previous) => previous + 1);
console.log(counter); // still the old value from this render
```

If you need the new value for logic, compute it before setting, or use an effect
that depends on `counter`.

---

## Value form vs updater form

| Situation | Form | Example |
| --- | --- | --- |
| Fixed value | value | `setOpen(true)` |
| Reset | value | `setCounter(15)` |
| Next depends on previous | updater | `setCounter(c => c + 1)` |
| Several updates in one handler | updater | four `c => c + 1` |
| Update inside `setTimeout` / promise | updater | `setCount(c => c + 1)` |
| Toggle | updater | `setOn(o => !o)` |

The updater form also avoids **stale closures**:

```jsx
useEffect(() => {
  const id = setInterval(() => {
    setCounter((previous) => previous + 1); // always current
  }, 1000);
  return () => clearInterval(id);
}, []);
```

With `setCounter(counter + 1)` and `[]`, the interval would keep adding 1 to the
`counter` captured at mount, forever.

---

## Gotchas

| Gotcha | What happens | Fix |
| --- | --- | --- |
| `counter = counter + 1` before `setCounter` | no render; state is unchanged | call the setter |
| Four value-form calls | +1 total | updater form |
| Reading `counter` right after `setCounter` | old value | use the next render/effect |
| Calling the handler during render | runs on every render | pass the function |
| Mutating an object/array in state | UI may not update | spread/map/filter |
| `setCounter(15)` when already 15 | React may bail out | expected |
| Expecting one render per setter | one batched render | that is the point |
| StrictMode double-invoking updaters | looks like double work | keep updaters pure |

### StrictMode

In development, `<StrictMode>` intentionally double-invokes component functions,
updaters, and effects to surface impure code. With a pure updater
(`previous => previous + 1`), the visible result is still correct. Do not
“fix” it by removing StrictMode; fix the impurity.

---

## Interview questions

1. Why does `setCounter(counter + 1)` four times only add one?
2. Why does the updater form add four?
3. Does React re-render four times? Why not?
4. When do you use the value form?
5. What is a stale closure, and how does the updater form help?
6. Why is `setCounter(15)` safe without an updater?
7. Why can `setCounter(15)` skip a render when the value is already 15?
8. What does StrictMode do to updaters?
9. Why is `onClick={addValue}` correct and `onClick={addValue()}` wrong?
10. What is a fragment and why use it here?

Answers: [`../docs/01-state.md`](../docs/01-state.md) and
[`../docs/07-interview-questions.md`](../docs/07-interview-questions.md).

---

## Exercises

1. Add a `step` state (1, 5, 10) and make add/remove use it. Which form do you
   need?
2. Clamp the counter at 0. Which form lets you read the latest value inside the
   updater?
3. Add a “+1 after 2 seconds” button with `setTimeout`. Use the updater form
   and explain why.
4. Add a “+1 twice” button using **one** updater call that adds 2.
5. Convert the counter to `useReducer` with `increment`, `decrement`, `reset`,
   and `setStep` actions.
6. Add a `history` array and render the last five values. Keep it immutable.
7. Write the value-form bug in a comment, run it, and record the actual result.
8. Explain, in two sentences, why the two `<p>`/`<h2>` values never disagree.

---

## Run it

```bash
cd 02counter
npm install
npm run dev
```

Click “Add value” once and watch the number go from 15 to 19. Then temporarily
change the four updaters to `setCounter(counter + 1)` and watch it go to 16.
Change it back.
