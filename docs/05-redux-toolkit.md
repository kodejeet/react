# 05 — Redux Toolkit, from zero

This is the long one. Read it with `reduxToolkitTodo/src` open beside you.

Redux is not magic. It is four ideas:

1. One object holds the state (**store**).
2. You describe changes with plain objects (**actions**).
3. A pure function computes the next state (**reducer**).
4. Components read state and send actions (**selectors** and **dispatch**).

Redux Toolkit (RTK) is the official package that removes the old boilerplate.

---

## 1. Why Redux exists

Imagine five distant components need the same todo list:

```text
Header        -> shows count
Sidebar       -> shows filters
TodoList      -> shows items
TodoForm      -> adds items
Stats         -> shows completed count
```

With `useState`, the state must live in their closest common parent, and every
component in between needs props. That is prop drilling.

With context, you can share it, but you still write the update logic and you
have no DevTools/middleware.

Redux gives you:

- one predictable place for shared state,
- actions you can log and replay,
- DevTools time travel,
- middleware for async/logging,
- a convention that scales across a team.

**Do not use Redux for everything.** A dropdown’s open state belongs in
`useState`. Use Redux when the state is shared, long-lived, and updated from
many places.

---

## 2. Vocabulary (the words that confuse people)

| Word | Plain English | In this repo |
| --- | --- | --- |
| **Store** | The object that holds all state | `src/app/store.js` |
| **State** | The data inside the store | `{ todos, users }` |
| **Action** | A plain object describing “what happened” | `{ type: "todo/addTodo", payload: "x" }` |
| **Action creator** | A function that returns an action | `addTodo("x")` |
| **Reducer** | `(state, action) => nextState` | `todoSlice.reducer` |
| **Slice** | One feature’s state + reducers + actions | `todoSlice`, `usersSlice` |
| **Dispatch** | Send an action to the store | `dispatch(addTodo("x"))` |
| **Selector** | Read a piece of state | `state => state.todos` |
| **Thunk** | A function dispatched instead of an object, used for async | `fetchUsers()` |
| **Middleware** | Code that runs around dispatch | thunk, logger, DevTools |
| **Immer** | Library that lets you “mutate” a draft safely | inside `createSlice` |
| **Provider** | React component that gives the store to the tree | `<Provider store={store}>` |
| **`useSelector`** | Read state and subscribe to changes | `useSelector(selectTodos)` |
| **`useDispatch`** | Get the dispatch function | `const dispatch = useDispatch()` |
| **Entity adapter** | Helper for normalized lists (`ids` + `entities`) | `usersAdapter` |

### The one sentence to memorize

> An action goes to the store; the store calls the reducer with the old state
> and the action; the reducer returns the new state; subscribers re-run their
> selectors.

---

## 3. The data flow

```text
User clicks "Add"
        |
        v
dispatch(addTodo("buy milk"))
        |
        v
action = { type: "todo/addTodo", payload: "buy milk" }
        |
        v
store calls todoReducer(state.todos, action)
        |
        v
Immer produces a new array
        |
        v
store saves the new state and notifies subscribers
        |
        v
useSelector(selectTodos) re-runs
        |
        v
the selected array changed -> <Todos /> re-renders
```

### Why a reducer must be pure

A reducer must not:

- fetch,
- write to localStorage,
- mutate its arguments,
- call `Math.random()` / `Date.now()`.

Given the same state and action, it must return the same result. That is what
makes DevTools time travel and testing possible.

`createSlice` lets you write `state.push(...)` because Immer gives you a **draft**
and records the mutation. It still produces a new immutable state.

---

## 4. File map: where everything comes from

```text
reduxToolkitTodo/
├── src/
│   ├── main.jsx                         Provider + store
│   ├── App.jsx                          layout only
│   ├── app/
│   │   └── store.js                     configureStore
│   ├── features/
│   │   ├── todo/
│   │   │   └── todoSlice.js             createSlice + todo actions
│   │   └── users/
│   │       └── usersSlice.js            createAsyncThunk + entity adapter
│   └── components/
│       ├── AddTodo.jsx                  useDispatch(addTodo)
│       ├── Todos.jsx                    useSelector(selectTodos)
│       └── Users.jsx                    useSelector(selectAllUsers)
└── package.json                         @reduxjs/toolkit, react-redux
```

Import map:

| Name | Comes from |
| --- | --- |
| `configureStore`, `createSlice`, `createAsyncThunk`, `createEntityAdapter`, `nanoid` | `@reduxjs/toolkit` |
| `Provider`, `useSelector`, `useDispatch` | `react-redux` |
| `store` | `./app/store.js` |
| `addTodo`, `removeTodo`, `selectTodos` | `./features/todo/todoSlice.js` |
| `fetchUsers`, `selectAllUsers`, ... | `./features/users/usersSlice.js` |

---

## 5. `src/main.jsx` line by line

```jsx
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Provider } from "react-redux";
import "./index.css";
import App from "./App.jsx";
import { store } from "./app/store.js";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <Provider store={store}>
      <App />
    </Provider>
  </StrictMode>
);
```

- `Provider` comes from `react-redux`, not `react`.
- It puts the store on React context.
- `useSelector` and `useDispatch` look up that context.
- Without `<Provider>`, you get:
  `could not find react-redux context value; please ensure the component is wrapped in a <Provider>`.
- `store` is imported from `app/store.js`. It is created once at module load.

---

## 6. `src/app/store.js` line by line

```js
import { configureStore } from "@reduxjs/toolkit";
import todoReducer from "../features/todo/todoSlice.js";
import usersReducer from "../features/users/usersSlice.js";

export const store = configureStore({
  reducer: {
    todos: todoReducer,
    users: usersReducer,
  },
});
```

- `configureStore` creates the store.
- Passing an object is shorthand for `combineReducers`:

```js
combineReducers({
  todos: todoReducer,
  users: usersReducer,
});
```

- Each key becomes a top-level property of the state:

```js
{
  todos: [ { id, text }, ... ],
  users: {
    ids: [1, 2, 3],
    entities: { 1: { id: 1, name: "..." }, ... },
    status: "idle",
    error: null,
  },
}
```

- `configureStore` adds thunk middleware and DevTools by default.
- It also adds development checks for accidental mutation and non-serializable
  values.

**Why `todos` is an array:** `todoSlice.reducer` returns an array. The key
`todos` is chosen in `store.js`. The slice itself does not know its key.

---

## 7. `todoSlice.js` line by line

```js
import { createSlice, nanoid } from "@reduxjs/toolkit";

const initialState = [
  { id: nanoid(), text: "Hello World" },
];
```

- `createSlice` builds actions + reducer.
- `nanoid` generates a unique id.
- `initialState` is the state **for this slice**, an array of todo objects.

```js
export const todoSlice = createSlice({
  name: "todo",
  initialState,
  reducers: {
    addTodo: (state, action) => {
      const text = String(action.payload ?? "").trim();
      if (!text) return;
      state.push({ id: nanoid(), text });
    },
    removeTodo: (state, action) => {
      return state.filter((todo) => todo.id !== action.payload);
    },
  },
});
```

What `createSlice` generates:

| Generated thing | Value |
| --- | --- |
| `todoSlice.name` | `"todo"` |
| `todoSlice.actions.addTodo` | `(payload) => ({ type: "todo/addTodo", payload })` |
| `todoSlice.actions.removeTodo` | `(payload) => ({ type: "todo/removeTodo", payload })` |
| `todoSlice.reducer` | `(state, action) => nextState` |

Line by line:

- `name: "todo"` prefixes every action type. Two slices can both have `add`
  without colliding: `todo/add` vs `users/add`.
- `addTodo(state, action)`:
  - `state` is an Immer draft of the array.
  - `action.payload` is what you passed to `addTodo(...)`.
  - `state.push(...)` mutates the draft. Immer turns it into a new array.
  - `return` with no value leaves the draft unchanged for blank input.
- `removeTodo(state, action)`:
  - `state.filter(...)` returns a new array.
  - Returning it replaces the draft.
  - `action.payload` is the id.

```js
export const { addTodo, removeTodo } = todoSlice.actions;
export const selectTodos = (state) => state.todos;
export default todoSlice.reducer;
```

- Destructuring gives you the action creators.
- `selectTodos` is a selector. It reads the slice from the root state.
- The default export is the reducer that `store.js` imports.

### Why `state.todos` and not `state.todo.todos`?

Because `store.js` mounts the reducer at the key `todos`:

```js
reducer: { todos: todoReducer }
```

The slice’s internal state is the array. The key is chosen by the store.

---

## 8. `usersSlice.js` line by line

This file shows async + normalized data.

```js
import {
  createAsyncThunk,
  createEntityAdapter,
  createSlice,
} from "@reduxjs/toolkit";
```

- `createAsyncThunk` creates a thunk with pending/fulfilled/rejected actions.
- `createEntityAdapter` manages a normalized list.
- `createSlice` creates the reducer.

### 8.1 The thunk

```js
export const fetchUsers = createAsyncThunk(
  "users/fetchUsers",
  async (_, { rejectWithValue }) => {
    try {
      const response = await fetch("https://jsonplaceholder.typicode.com/users");

      if (!response.ok) {
        throw new Error(`Request failed with status ${response.status}`);
      }

      return response.json();
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);
```

- `"users/fetchUsers"` is the action type prefix.
- The payload creator receives `(arg, thunkAPI)`.
  - `_` means “we do not need an argument”.
  - `rejectWithValue` lets us return a clean error payload.
- `return response.json()` becomes `action.payload` on success.
- `rejectWithValue(message)` becomes `action.payload` on failure.
- `createAsyncThunk` generates:
  - `fetchUsers.pending`
  - `fetchUsers.fulfilled`
  - `fetchUsers.rejected`
  - `fetchUsers()` → a thunk function

### 8.2 The adapter

```js
export const usersAdapter = createEntityAdapter({
  sortComparer: (a, b) => a.name.localeCompare(b.name),
});

const initialState = usersAdapter.getInitialState({
  status: "idle",
  error: null,
});
```

`getInitialState()` returns:

```js
{
  ids: [],
  entities: {},
  status: "idle",
  error: null,
}
```

Why normalize?

```js
// array
users.find((user) => user.id === id); // O(n)

// normalized
state.users.entities[id]; // O(1)
```

The adapter also gives you `addOne`, `upsertOne`, `removeOne`, `setAll`, and
selectors.

### 8.3 `extraReducers`

```js
const usersSlice = createSlice({
  name: "users",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchUsers.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchUsers.fulfilled, (state, action) => {
        state.status = "succeeded";
        usersAdapter.setAll(state, action.payload);
      })
      .addCase(fetchUsers.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload ?? action.error.message;
      });
  },
});
```

- `reducers: {}` means no synchronous actions.
- `extraReducers` handles actions defined outside this slice. The thunk’s three
  actions are the classic example.
- `pending` → set loading.
- `fulfilled` → store the array with `setAll`.
- `rejected` → store the error.
- `action.payload` is the value from `rejectWithValue`; `action.error.message`
  is the fallback when the thunk rejects without `rejectWithValue`.

### 8.4 Selectors

```js
const usersSelectors = usersAdapter.getSelectors((state) => state.users);

export const selectAllUsers = usersSelectors.selectAll;
export const selectUserById = usersSelectors.selectById;
export const selectUserIds = usersSelectors.selectIds;

export const selectUsersStatus = (state) => state.users.status;
export const selectUsersError = (state) => state.users.error;
```

- `getSelectors` needs to know where the slice lives: `state.users`.
- `selectAllUsers(state)` returns an array of user objects.
- `selectUserById(state, id)` returns one user or `undefined`.
- `selectUsersStatus` / `selectUsersError` read the extra fields.

### 8.5 `user` vs `users`

```text
users                = the collection
user                 = one item
usersSlice           = the feature that owns the collection
fetchUsers           = loads the collection
selectAllUsers       = returns User[]
selectUserById       = returns User | undefined
state.users.entities = the lookup table
state.users.ids      = the order
```

Inside `Users.jsx`:

```jsx
const users = useSelector(selectAllUsers); // array
users.map((user) => ...);                  // one item
```

---

## 9. `AddTodo.jsx` line by line

```jsx
import { useState } from "react";
import { useDispatch } from "react-redux";
import { addTodo } from "../features/todo/todoSlice.js";

export const AddTodo = () => {
  const [input, setInput] = useState("");
  const dispatch = useDispatch();

  const addTodoHandler = (event) => {
    event.preventDefault();

    const text = input.trim();
    if (!text) return;

    dispatch(addTodo(text));
    setInput("");
  };
```

- `input` is local state. The store does not need the draft.
- `useDispatch()` returns `store.dispatch`.
- `addTodo(text)` returns `{ type: "todo/addTodo", payload: text }`.
- `dispatch(...)` sends it to the store.
- `setInput("")` clears the form after the action.
- `event.preventDefault()` stops the browser from reloading the page.

The flow:

```text
submit -> addTodo(text) -> { type, payload } -> dispatch -> reducer -> new state
```

---

## 10. `Todos.jsx` line by line

```jsx
import { useSelector, useDispatch } from "react-redux";
import { removeTodo, selectTodos } from "../features/todo/todoSlice.js";

export const Todos = () => {
  const todos = useSelector(selectTodos);
  const dispatch = useDispatch();
```

- `useSelector(selectTodos)` calls `selectTodos(state)` and subscribes.
- The component re-renders when the selected value changes by reference.
- `selectTodos` is `(state) => state.todos`.
- `dispatch(removeTodo(todo.id))` removes one item.

```jsx
{todos.map((todo) => (
  <li key={todo.id}>...</li>
))}
```

- `key` gives each row a stable identity.
- `todo` is singular; `todos` is plural.

---

## 11. `Users.jsx` line by line

```jsx
const dispatch = useDispatch();
const users = useSelector(selectAllUsers);
const status = useSelector(selectUsersStatus);
const error = useSelector(selectUsersError);

useEffect(() => {
  if (status === "idle") {
    dispatch(fetchUsers());
  }
}, [status, dispatch]);
```

- Three selectors → three subscriptions.
- The effect runs after mount.
- `status === "idle"` prevents a second request in StrictMode.
- `dispatch(fetchUsers())` runs the async thunk.
- The thunk dispatches pending, then fulfilled/rejected.
- The slice updates `status` and `error`.
- `useSelector` re-renders the component.

```jsx
{status === "loading" && users.length === 0 && <p>Fetching users…</p>}
{status === "failed" && <p>Could not load users: {error}</p>}
{users.map((user) => <li key={user.id}>{user.name}</li>)}
```

- Loading UI only when there is no data yet.
- Error UI when the request failed.
- `user` is one item from `users`.

---

## 12. What happens when you click “Add Todo”

1. `onSubmit` fires.
2. `addTodoHandler` trims the input.
3. `addTodo(text)` creates `{ type: "todo/addTodo", payload: text }`.
4. `dispatch` sends the action to the store.
5. The store calls `todoReducer(state.todos, action)`.
6. Immer produces a new array with the new todo.
7. The store saves it and notifies subscribers.
8. `useSelector(selectTodos)` sees a new array reference.
9. `<Todos />` re-renders with the new item.
10. `setInput("")` clears the local draft.

## 13. What happens when users load

1. `<Users />` mounts.
2. `useEffect` sees `status === "idle"`.
3. `dispatch(fetchUsers())` calls the thunk.
4. The thunk dispatches `users/fetchUsers/pending`.
5. The slice sets `status = "loading"`.
6. `fetch` resolves.
7. The thunk dispatches `users/fetchUsers/fulfilled` with the array.
8. The slice calls `usersAdapter.setAll(state, action.payload)`.
9. The adapter fills `ids` and `entities`.
10. `useSelector(selectAllUsers)` returns the new array.
11. `<Users />` renders the list.
12. On failure, the thunk dispatches `rejected`, the slice sets `error`, and the
    component shows the error message.

---

## 14. Immer: why mutation is allowed

Without Immer:

```js
return {
  ...state,
  todos: [...state.todos, newTodo],
};
```

With Immer inside `createSlice`:

```js
state.push(newTodo);
```

Immer gives you a draft. Writes to the draft are recorded and applied to a copy.
The original state is not mutated.

Rules:

- Mutation is allowed **only inside `createSlice` reducers**.
- Do not mutate state outside a reducer.
- You can either mutate the draft or return a new value, not both.
- `state.todos = state.todos.filter(...)` is also fine inside a slice because
  it is a draft write.

---

## 15. Selectors and re-renders

`useSelector` re-renders when the selected value changes by `===` (reference
equality) by default.

```jsx
// fine: returns an existing array reference
const todos = useSelector((state) => state.todos);

// dangerous: returns a new array every call
const done = useSelector((state) => state.todos.filter((t) => t.done));
```

The second selector creates a new array on every store update, so the component
re-renders even when the data is the same.

Fixes:

```jsx
// select the raw data, derive in the component
const todos = useSelector((state) => state.todos);
const done = todos.filter((t) => t.done);

// or memoize with createSelector
const selectDone = createSelector(
  [(state) => state.todos],
  (todos) => todos.filter((t) => t.done)
);
```

`react-redux` also has `shallowEqual` as the second argument to `useSelector`.

---

## 16. Async thunk lifecycle

```text
dispatch(fetchUsers())
        |
        +--> pending   { type: "users/fetchUsers/pending" }
        |
        +--> fulfilled { type: ".../fulfilled", payload: data }
        |
        +--> rejected  { type: ".../rejected", error, payload? }
```

Use the three states to render:

```jsx
if (status === "loading") return <Spinner />;
if (status === "failed") return <Error message={error} />;
return <List users={users} />;
```

`createAsyncThunk` returns a promise, so you can also `await` it:

```jsx
await dispatch(fetchUsers()).unwrap();
```

`unwrap()` throws on rejected, which is useful in event handlers.

---

## 17. Redux Toolkit vs plain Redux

| Plain Redux | Redux Toolkit |
| --- | --- |
| action types as constants | generated by `createSlice` |
| action creators by hand | generated |
| switch statement reducer | object of reducers |
| spread everywhere | Immer draft |
| `applyMiddleware` by hand | `configureStore` |
| thunk installed separately | included by default |
| DevTools setup | included by default |

You should learn the plain concepts, then use RTK in real code.

---

## 18. Common Redux mistakes

| Mistake | Symptom | Fix |
| --- | --- | --- |
| Mutating state outside a slice | UI does not update | spread/map/filter |
| Returning `undefined` from a reducer | state becomes undefined | always return state |
| Forgetting `Provider` | `useSelector` throws | wrap the app |
| Selecting a new object/array | extra re-renders | select raw data or memoize |
| One giant slice | hard to navigate | split by feature |
| Async logic in a reducer | impure reducer | use a thunk |
| Dispatching in render | infinite loop | event handler/effect |
| `state.todos.todos` | wrong shape | check `store.js` keys |
| Comparing `user.id` to a string | no match | `String(id)` |
| Using Redux for form drafts | noisy store | local `useState` |

---

## 19. Interview questions

**Q: What is the Redux data flow?**
A: `dispatch(action)` → store calls `reducer(state, action)` → reducer returns
new state → store notifies subscribers → `useSelector` re-runs → components
re-render.

**Q: Why must reducers be pure?**
A: Predictability, testability, time-travel debugging, and safe comparison. A
pure reducer depends only on its arguments.

**Q: What is a slice?**
A: A feature module with a name, initial state, reducers, generated action
creators, and a reducer.

**Q: What does `createSlice` generate?**
A: Action creators (`todoSlice.actions`), action types (`todo/addTodo`), and a
reducer (`todoSlice.reducer`).

**Q: What is a thunk?**
A: A function dispatched instead of an action. It can perform async work and
dispatch other actions. `createAsyncThunk` generates pending/fulfilled/rejected
actions.

**Q: Why does `useSelector` cause a re-render?**
A: It subscribes to the store. After dispatch, it re-runs the selector and
compares the result with the previous result using reference equality by
default.

**Q: How do you avoid extra re-renders from `useSelector`?**
A: Select the smallest primitive/array reference, derive in the component, use
`createSelector`, or pass `shallowEqual`.

**Q: Why is mutation allowed in `createSlice`?**
A: Immer wraps the state in a draft and records mutations, producing a new
immutable state.

**Q: Context vs Redux?**
A: Context transports a value; Redux stores and updates state with reducers,
DevTools, and middleware. Redux itself uses context for the store.

**Q: How do you handle async in Redux?**
A: `createAsyncThunk` (or a custom thunk). Dispatch pending, do the async work,
dispatch fulfilled/rejected, and update state in `extraReducers`.

**Q: What is an entity adapter?**
A: A helper that stores lists as `{ ids, entities }` for O(1) lookup and gives
you CRUD reducers and selectors.

**Q: `user` vs `users`?**
A: `users` is the collection; `user` is one item. `selectAllUsers` returns the
collection; `selectUserById` returns one item.

---

## 20. Exercises

1. Add `toggleTodo` to `todoSlice` and render a checkbox.
2. Add a `filters` slice with `all` / `active` / `completed`.
3. Add `clearCompleted`.
4. Add a `selectTodoById` selector.
5. Change `Users` to a detail page: click a user, show one user.
6. Add a retry button that dispatches `fetchUsers()` after a failure.
7. Persist the todo slice to `localStorage` with `store.subscribe`.
8. Add a second async thunk for posts and normalize them with an adapter.
9. Explain why `useSelector((state) => state.todos.filter(...))` can loop.
10. Rewrite `todoSlice` without Immer (plain spread) and compare.

## 21. Quick revision card

```text
store       = configureStore({ reducer: { todos, users } })
slice       = createSlice({ name, initialState, reducers })
action      = { type: "todo/addTodo", payload }
dispatch    = store.dispatch(action)
reducer     = (state, action) => nextState
selector    = (state) => pieceOfState
thunk       = async (dispatch, getState) => ...
Provider    = gives the store to React
useSelector = read + subscribe
useDispatch = get dispatch
Immer       = draft mutation inside createSlice
adapter     = { ids, entities } + CRUD + selectors
```
