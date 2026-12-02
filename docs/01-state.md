# 01 — State

State is the part of a component that changes over time. Most React bugs are
state bugs: stale values, shared state, duplicated state, or state stored in the
wrong place.

## 1. State is a snapshot, not a variable

```jsx
const [count, setCount] = useState(0);
```

`count` is the value **for this render**. Calling `setCount` does not change
`count` in the current function. It schedules a new render; in that new render,
`count` has the new value.

```jsx
function handleClick() {
  setCount(count + 1);
  console.log(count); // still the old value
}
```

## 2. Batching

React batches state updates inside one event handler into one re-render.

```jsx
function add() {
  setCount(count + 1);
  setCount(count + 1);
  setCount(count + 1);
  // count was 0 in this render, so all three read 0.
  // result: 1, not 3
}
```

With updater functions:

```jsx
function add() {
  setCount((previous) => previous + 1);
  setCount((previous) => previous + 1);
  setCount((previous) => previous + 1);
  // result: 3
}
```

**Rule:** if the next value depends on the previous value, use the updater
form. It also avoids stale closures inside timers and async callbacks.

```jsx
setTimeout(() => {
  setCount((previous) => previous + 1); // safe
}, 1000);
```

## 3. State updates are immutable

Do not mutate objects or arrays in state:

```jsx
// wrong
todos.push(newTodo);
setTodos(todos);

// right
setTodos((previous) => [...previous, newTodo]);
```

Why? React compares references. If you mutate the same array and pass it back,
the reference is unchanged, so React may skip the update. Immutable updates also
make time-travel debugging and memoization possible.

Common patterns:

```jsx
// add
setItems((items) => [...items, item]);

// remove
setItems((items) => items.filter((item) => item.id !== id));

// update one
setItems((items) =>
  items.map((item) => (item.id === id ? { ...item, done: true } : item))
);

// update a nested object
setUser((user) => ({ ...user, address: { ...user.address, city: "Pune" } }));
```

## 4. Derived state should not be state

If a value can be computed from existing state or props, compute it during
render:

```jsx
// wrong: two sources of truth
const [items, setItems] = useState([]);
const [count, setCount] = useState(0);

// right
const [items, setItems] = useState([]);
const count = items.length;
```

More examples:

```jsx
const total = items.reduce((sum, item) => sum + item.price, 0);
const visible = todos.filter((todo) => todo.done === filter);
const isValid = email.includes("@") && password.length >= 8;
```

Only store something in state if it changes independently of other state.

## 5. Where should state live?

| Scope | Tool | Example |
| --- | --- | --- |
| One component | `useState` | input draft, open/closed modal |
| Parent + a few children | lift state + props | counter and its buttons |
| Many distant components | context | theme, current user |
| Large app / complex updates | Redux Toolkit | todo list, server cache |
| Server data | React Router loader / TanStack Query / thunk | users, rates |

Start local. Lift only when two components need the same value. Move to context
when prop drilling becomes painful. Move to Redux when you need predictable
updates, DevTools, middleware, or a large team convention.

## 6. State shape

Prefer a flat, normalized shape:

```js
// harder to update
{
  users: [
    { id: 1, name: "Ada", posts: [{ id: 10, title: "..." }] }
  ];
}

// easier
{
  users: { 1: { id: 1, name: "Ada" } },
  posts: { 10: { id: 10, userId: 1, title: "..." } },
  userIds: [1],
  postIds: [10]
}
```

Redux Toolkit's `createEntityAdapter` gives you the second shape.

## 7. Controlled inputs

```jsx
const [email, setEmail] = useState("");

<input
  value={email}
  onChange={(event) => setEmail(event.target.value)}
/>;
```

- `value` comes from state.
- `onChange` writes state.
- The input cannot drift from state.
- A range input gives a **string**; convert with `Number(...)`.

Uncontrolled input:

```jsx
const ref = useRef(null);
<input ref={ref} defaultValue="hello" />;
// ref.current.value
```

## 8. `useState` vs `useReducer`

Use `useState` when the next state is simple:

```jsx
setOpen(true);
setText(event.target.value);
```

Use `useReducer` when:

- several fields change together,
- the next state depends on the previous in complex ways,
- you want action names in DevTools,
- you want the update logic testable outside the component.

```jsx
function reducer(state, action) {
  switch (action.type) {
    case "add":
      return { ...state, todos: [...state.todos, action.todo] };
    case "remove":
      return { ...state, todos: state.todos.filter((t) => t.id !== action.id) };
    default:
      return state;
  }
}

const [state, dispatch] = useReducer(reducer, { todos: [] });
dispatch({ type: "add", todo });
```

Redux is `useReducer` at app scale, plus a store, middleware, and DevTools.

## 9. State in this repo

### `02counter/src/App.jsx`

- `counter` is the only state.
- `addValue` uses four updater calls → +4.
- `removeValue` uses an updater → safe.
- `reset` uses a value → fine because it does not depend on previous state.

### `05passwordGenerator/src/App.jsx`

Four independent state values:

```js
length; // number
numberAllowed; // boolean
charAllowed; // boolean
password; // string, derived from the other three by an effect
```

`password` is technically derived, but it is stored because generating it is a
side effect (randomness) and the user can also regenerate it manually.

### `10todoContextLocal/src/App.jsx`

The list is the source of truth. Every action returns a new array:

```js
add: (previous) => [newTodo, ...previous];
update: (previous) => previous.map(...);
delete: (previous) => previous.filter(...);
toggle: (previous) => previous.map(...);
```

The provider owns it because `TodoForm` and `TodoItem` are distant children.

### `reduxToolkitTodo`

State lives in the store:

```js
state.todos; // array
state.users; // entity state
```

Components read with `useSelector` and write with `dispatch`.

## 10. Common state bugs

| Bug | Symptom | Fix |
| --- | --- | --- |
| Stale closure | timer/async handler uses old value | updater function or ref |
| Mutating state | UI does not update | spread/map/filter |
| Duplicated state | values disagree | derive one from the other |
| State too high | every keystroke re-renders the app | keep draft state local |
| State too low | siblings cannot share | lift to parent |
| Index as key | wrong row keeps old input state | stable id |
| `setState` in render | infinite loop | move to handler/effect |
| Object in dependency array | effect runs every render | depend on primitives or memoize |

## Checkpoint questions

1. Why is `setCount(count + 1)` four times only +1?
2. When do you need the updater form?
3. Why is mutating an array in state dangerous?
4. What state is derived and should not be stored?
5. Where should state live: local, parent, context, Redux?
6. What is a controlled input?
7. When would you use `useReducer`?
8. Why is the array index a bad key?
9. What is a stale closure?
10. How does Redux state differ from `useState`?
