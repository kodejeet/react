# Redux Toolkit Todo — the main Redux revision project

This project is intentionally bigger than the others. It shows **two slices**:

- `todos` — synchronous CRUD.
- `users` — async fetching with `createAsyncThunk` + `createEntityAdapter`.

The goal is that you can explain every import, every action, and every piece of
state without guessing.

**Deep dive:** [`../docs/05-redux-toolkit.md`](../docs/05-redux-toolkit.md)

---

## 30-second revision card

```text
store       = configureStore({ reducer: { todos, users } })
slice       = createSlice({ name, initialState, reducers })
action      = { type: "todo/addTodo", payload: "buy milk" }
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

State shape:

```js
{
  todos: [ { id, text } ],
  users: {
    ids: [1, 2, 3],
    entities: { 1: { id: 1, name: "..." }, ... },
    status: "idle" | "loading" | "succeeded" | "failed",
    error: null | "message",
  },
}
```

---

## Read in this order

1. `src/main.jsx` — how the store reaches React.
2. `src/app/store.js` — how slices become `state.todos` and `state.users`.
3. `src/features/todo/todoSlice.js` — slice, actions, reducer, Immer.
4. `src/components/AddTodo.jsx` — `useDispatch`.
5. `src/components/Todos.jsx` — `useSelector`.
6. `src/features/users/usersSlice.js` — thunk + entity adapter.
7. `src/components/Users.jsx` — async lifecycle in the UI.
8. `src/App.jsx` — layout only.

Open the real files beside the deep dive. Every section below tells you what to
look for.

---

## File map and where names come from

```text
src/
├── main.jsx                         Provider, store
├── App.jsx                          layout only
├── app/
│   └── store.js                     configureStore
├── features/
│   ├── todo/
│   │   └── todoSlice.js             createSlice, nanoid
│   └── users/
│       └── usersSlice.js            createAsyncThunk, createEntityAdapter
└── components/
    ├── AddTodo.jsx                  useDispatch, addTodo
    ├── Todos.jsx                    useSelector, selectTodos, removeTodo
    └── Users.jsx                    fetchUsers, selectAllUsers
```

| Name | Comes from |
| --- | --- |
| `configureStore`, `createSlice`, `createAsyncThunk`, `createEntityAdapter`, `nanoid` | `@reduxjs/toolkit` |
| `Provider`, `useSelector`, `useDispatch` | `react-redux` |
| `store` | `./app/store.js` |
| `addTodo`, `removeTodo`, `selectTodos` | `./features/todo/todoSlice.js` |
| `fetchUsers`, `selectAllUsers`, `selectUsersStatus`, `selectUsersError` | `./features/users/usersSlice.js` |

---

## Walkthrough: the five files that matter

### 1. `src/main.jsx`

```jsx
<Provider store={store}>
  <App />
</Provider>
```

- `Provider` is from `react-redux`.
- It puts the store on React context.
- `useSelector` / `useDispatch` find the store through that context.
- No `Provider` → “could not find react-redux context value”.

### 2. `src/app/store.js`

```js
export const store = configureStore({
  reducer: {
    todos: todoReducer,
    users: usersReducer,
  },
});
```

- The object is shorthand for `combineReducers`.
- The keys become the top-level state:
  `state.todos`, `state.users`.
- `configureStore` adds thunk middleware and DevTools by default.
- The slice does **not** decide its own key; the store does.

### 3. `src/features/todo/todoSlice.js`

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

- `name: "todo"` creates action types `todo/addTodo`, `todo/removeTodo`.
- `initialState` is the array for this slice.
- `action.payload` is the value passed to the action creator.
- `state.push` is allowed because `createSlice` uses Immer.
- `state.filter` returns a new array; returning it replaces the draft.
- `todoSlice.actions` gives `addTodo`, `removeTodo`.
- `todoSlice.reducer` is what `store.js` imports.
- `selectTodos` is `(state) => state.todos`.

### 4. `src/components/AddTodo.jsx`

```jsx
const dispatch = useDispatch();
dispatch(addTodo(text));
```

- `useDispatch()` returns `store.dispatch`.
- `addTodo(text)` creates `{ type: "todo/addTodo", payload: text }`.
- `dispatch` sends it to the store.
- The input draft stays local; Redux only gets the final text.

### 5. `src/components/Todos.jsx`

```jsx
const todos = useSelector(selectTodos);
const dispatch = useDispatch();

todos.map((todo) => (
  <li key={todo.id}>
    {todo.text}
    <button onClick={() => dispatch(removeTodo(todo.id))}>remove</button>
  </li>
));
```

- `useSelector` reads and subscribes.
- The component re-renders when `state.todos` changes by reference.
- `todos` is the array; `todo` is one item.
- `dispatch(removeTodo(todo.id))` sends the id as payload.

### 6. `src/features/users/usersSlice.js`

```js
export const fetchUsers = createAsyncThunk(
  "users/fetchUsers",
  async (_, { rejectWithValue }) => {
    try {
      const response = await fetch("https://jsonplaceholder.typicode.com/users");
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return response.json();
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);
```

- `"users/fetchUsers"` prefixes the three action types.
- `_` means “no argument”.
- `rejectWithValue` sends a clean error message to `rejected`.
- `return response.json()` becomes `action.payload` on success.

```js
const usersSelectors = usersAdapter.getSelectors((state) => state.users);

export const selectAllUsers = usersSelectors.selectAll;
export const selectUserById = usersSelectors.selectById;
export const selectUsersStatus = (state) => state.users.status;
export const selectUsersError = (state) => state.users.error;
```

- `selectAllUsers(state)` → `User[]`.
- `selectUserById(state, id)` → `User | undefined`.
- `state.users.entities[id]` is O(1) lookup.
- `state.users.ids` keeps the order.

### 7. `src/components/Users.jsx`

```jsx
const users = useSelector(selectAllUsers);
const status = useSelector(selectUsersStatus);
const error = useSelector(selectUsersError);

useEffect(() => {
  if (status === "idle") dispatch(fetchUsers());
}, [status, dispatch]);
```

- Three selectors, three subscriptions.
- `status === "idle"` prevents a duplicate request in StrictMode.
- `dispatch(fetchUsers())` runs the thunk.
- The thunk dispatches `pending`, then `fulfilled` or `rejected`.
- The slice updates `status` / `error`; the component re-renders.

---

## `user` vs `users` — the naming rule

```text
users                  = the collection
user                   = one item
usersSlice             = the feature that owns the collection
fetchUsers             = loads the collection
selectAllUsers         = returns User[]
selectUserById         = returns User | undefined
state.users.entities   = the lookup table
state.users.ids        = the order
```

In code:

```jsx
const users = useSelector(selectAllUsers); // User[]
return users.map((user) => <li key={user.id}>{user.name}</li>);
```

```jsx
const user = users.find((item) => item.id === id); // User | undefined
```

If a name ends in `s`, it is a collection. If it is singular, it is one object.

---

## What happens on “Add Todo”

```text
submit
  -> addTodoHandler
  -> addTodo(text)
  -> { type: "todo/addTodo", payload: text }
  -> dispatch
  -> todoReducer(state.todos, action)
  -> Immer creates a new array
  -> store notifies subscribers
  -> useSelector(selectTodos) sees a new array
  -> <Todos /> re-renders
  -> setInput("") clears the draft
```

## What happens on “Refresh users”

```text
click
  -> dispatch(fetchUsers())
  -> pending   -> status = "loading"
  -> fetch
  -> fulfilled -> usersAdapter.setAll(state, users)
  -> status = "succeeded"
  -> useSelector(selectAllUsers) sees a new array
  -> <Users /> re-renders
```

On failure:

```text
rejected -> status = "failed", error = message -> error UI
```

---

## Common mistakes in this project

| Mistake | Symptom | Fix |
| --- | --- | --- |
| `state.todos.todos` | undefined | `store.js` mounts the slice at `todos`; the slice state is already the array |
| Mutating `state` outside a slice | no re-render | spread/map/filter |
| Forgetting `<Provider>` | `useSelector` throws | wrap `<App />` |
| Selecting a new array in `useSelector` | extra renders | select raw data or memoize |
| `fetch` not checking `response.ok` | 404 treated as success | check `response.ok` |
| Retry forever | server overload | bounded attempts + backoff |
| Async logic in a reducer | impure reducer | thunk |
| Naming an array `user` | `user.name` undefined | plural for collections |

---

## Interview questions for this project

1. What is the Redux data flow?
2. What does `configureStore` do?
3. What does `createSlice` generate?
4. Why is mutation allowed in `createSlice`?
5. What is `state.todos`? What is `state.users`?
6. `useSelector` vs `useDispatch`?
7. Why does `useSelector` re-render a component?
8. How do you avoid extra selector re-renders?
9. What does `createAsyncThunk` generate?
10. What is `extraReducers` for?
11. What is an entity adapter?
12. `user` vs `users`?
13. Context vs Redux?
14. How do you handle loading and errors?
15. How do you persist Redux state?

Full answers: [`../docs/07-interview-questions.md`](../docs/07-interview-questions.md)

---

## Exercises

1. Add `toggleTodo` and a checkbox.
2. Add a `filters` slice (`all` / `active` / `completed`).
3. Add `clearCompleted`.
4. Add `selectTodoById`.
5. Click a user in `Users` and show a detail view.
6. Add a retry button after a failed fetch.
7. Persist todos with `store.subscribe` + `localStorage`.
8. Add a posts slice with `createEntityAdapter`.
9. Rewrite `todoSlice` without Immer (plain spread) and compare.
10. Explain why `useSelector((state) => state.todos.filter(...))` can loop.

---

## Run it

```bash
cd reduxToolkitTodo
npm install
npm run dev
```

The users request goes to JSONPlaceholder, so it needs a network connection.
The todos work offline.
