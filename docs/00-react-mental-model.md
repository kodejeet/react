# 00 — The React mental model

This file is the map. Every other topic is a detail on top of it.

## 1. How to read any React file

Open a component file and read it in this order:

1. **Imports** — where do the names come from?
   - `react` gives hooks: `useState`, `useEffect`, ...
   - `react-dom/client` gives `createRoot`.
   - `react-redux` gives `Provider`, `useSelector`, `useDispatch`.
   - `react-router-dom` gives `Link`, `Route`, `Outlet`, `useParams`, ...
   - local imports (`./`, `../`) are files in this repo.
2. **Module-level constants** — data and helpers outside the component. They are
   created once, not on every render.
3. **The component function** — its parameters are **props**.
4. **Hooks at the top** — `useState`, `useEffect`, `useContext`, ...
5. **Event handlers** — functions that run later, after a click/submit.
6. **The return** — JSX, which becomes the UI for this render.
7. **Exports** — what other files can import.

Example:

```jsx
import { useState } from "react";          // 1. import
import { addTodo } from "./todoSlice.js";  // 1. local import

const LIMIT = 10;                          // 2. module constant

function Form() {                          // 3. component
  const [text, setText] = useState("");    // 4. hook
  const dispatch = useDispatch();          // 4. hook

  function submit(event) {                 // 5. handler
    event.preventDefault();
    dispatch(addTodo(text));
  }

  return <form onSubmit={submit}>...</form>; // 6. JSX
}

export default Form;                       // 7. export
```

## 2. JSX is a function call

This:

```jsx
const element = <h1 className="title">Hello {name}</h1>;
```

is transformed into something like:

```js
const element = jsx("h1", { className: "title", children: ["Hello ", name] });
```

The result is a **plain object** describing what you want on screen:

```js
{
  type: "h1",
  props: { className: "title", children: ["Hello ", name] }
}
```

That is why `customReact/customReact.js` can render React-like elements with
about 150 lines: JSX is just a convenient syntax for objects.

**Interview point:** JSX is not HTML and it is not a template language. It is
syntax sugar for `createElement`/`jsx` calls.

## 3. Component vs element vs instance

| Term | Meaning | Example |
| --- | --- | --- |
| Component | A function that returns elements | `function Card() { ... }` |
| Element | The object returned by JSX | `<Card />` → `{ type: Card, props: {} }` |
| Instance | React's internal state for a mounted component | created when React renders `<Card />` |

You write components. React creates elements. React keeps instances/fibers
internally.

## 4. Render is a function of props and state

```text
UI = f(props, state)
```

A render is a **snapshot**:

- `props` are fixed for that render.
- `state` is fixed for that render.
- Event handlers created in that render close over that snapshot.

This is why this is wrong:

```jsx
function Counter() {
  const [count, setCount] = useState(0);

  function addTwice() {
    setCount(count + 1); // count is 0 in this render
    setCount(count + 1); // still 0, so the result is 1
  }
}
```

Use the updater form:

```jsx
function addTwice() {
  setCount((previous) => previous + 1);
  setCount((previous) => previous + 1); // 2
}
```

The updater receives the **latest pending value**, not the value from the
render.

## 5. Props vs state

| Props | State |
| --- | --- |
| Passed in from the parent | Owned by the component |
| Read-only inside the child | Changed with a setter |
| A parent re-render can change them | A setter schedules a re-render |
| Used to make a component reusable | Used for data that changes over time |

If two components need the same changing value, **lift** it to their closest
common parent and pass it down. If many distant components need it, consider
context or Redux.

## 6. The render/commit cycle

1. Something happens: initial mount, `setState`, `dispatch`, parent re-render.
2. React calls your component functions.
3. React builds a new element tree.
4. React compares it with the previous tree (**reconciliation**).
5. React commits only the necessary DOM changes.

Your component function must be **pure during render**:

- no `fetch`
- no `localStorage.setItem`
- no `console.log` as a side effect
- no mutating props or module-level data

Side effects belong in event handlers or `useEffect`.

## 7. Keys

When you render a list:

```jsx
items.map((item) => <Row key={item.id} item={item} />);
```

The key tells React which row is which across renders. Without a stable key,
React may reuse the wrong DOM node/state when the list reorders.

- Good: database id, UUID.
- Bad: array index when items can be inserted, removed, or reordered.
- Never: `Math.random()` — it changes every render.

## 8. Controlled vs uncontrolled inputs

Controlled:

```jsx
const [text, setText] = useState("");
<input value={text} onChange={(event) => setText(event.target.value)} />;
```

React state is the source of truth.

Uncontrolled:

```jsx
const inputRef = useRef(null);
<input ref={inputRef} defaultValue="hello" />;
// read later: inputRef.current.value
```

The DOM is the source of truth. Use uncontrolled inputs for simple forms or
file inputs; use controlled inputs when you need validation, formatting, or to
disable a button based on the value.

## 9. StrictMode

`<StrictMode>` is development-only. It intentionally double-invokes some
functions (components, state updaters, effects) to help you find impure code.
It does not change production behaviour.

If an effect fires twice in development, that is usually StrictMode checking
your cleanup. Write the cleanup correctly instead of removing StrictMode.

## 10. A file/import map for this repo

```text
index.html
  -> src/main.jsx
       -> createRoot(...).render(<App />)
       -> <Provider store={store}>       (Redux projects)
       -> <App />
            -> components
                 -> hooks
                 -> context / store / router
```

Read imports top-down. If a name is confusing, find where it is exported:

- `useState` → `react`
- `Provider`, `useSelector`, `useDispatch` → `react-redux`
- `createSlice`, `configureStore`, `nanoid` → `@reduxjs/toolkit`
- `createBrowserRouter`, `Route`, `Outlet`, `useParams` → `react-router-dom`
- `./store.js`, `../features/...` → a file in this repo

## Checkpoint questions

1. What does JSX compile to?
2. What is the difference between a component and an element?
3. Why is `setCount(count + 1)` twice not +2?
4. When does a component re-render?
5. Why does `key` matter?
6. What is the difference between props and state?
7. Why must render be pure?
8. What does StrictMode do?
9. Controlled vs uncontrolled input?
10. Where does `useSelector` get the store from?
