# 08 — Glossary and naming

Most confusion in React code is naming confusion. This file is the decoder ring.

## 1. Singular vs plural

| Name | Meaning | Example |
| --- | --- | --- |
| `user` | one user object | `{ id: 1, name: "Ada" }` |
| `users` | an array/collection of users | `[{ id: 1 }, { id: 2 }]` |
| `userid` | the id of one user | `"1"` from `/users/1` |
| `todo` | one todo object | `{ id: "a", text: "buy milk" }` |
| `todos` | an array of todos | `[{ id: "a" }, ...]` |
| `item` | one item in a `.map()` | the current element |
| `items` | the whole collection | the array |
| `post` / `posts` | same pattern | one post / all posts |
| `comment` / `comments` | same pattern | one comment / all comments |

### `user` vs `users` in real code

```jsx
// users = the collection
const users = useSelector(selectAllUsers);

// user = one item inside the collection
return users.map((user) => <li key={user.id}>{user.name}</li>);
```

```jsx
// users = the collection
const { userid } = useParams();
const user = users.find((item) => String(item.id) === userid);
```

```jsx
// Redux selectors
selectAllUsers(state);       // User[]
selectUserById(state, id);   // User | undefined
```

If a variable ends in `s`, expect a collection. If it is singular, expect one
object. This one convention removes most “is this an array or an object?”
confusion.

### `todo` vs `todos` in this repo

```js
state.todos; // the array
todos.map((todo) => ...); // one todo
```

In `todoSlice.js`, the slice state **is** the array. In `store.js`, the key
`todos` decides where that array lives.

## 2. React terms

| Term | Meaning |
| --- | --- |
| **Component** | A function returning elements |
| **Element** | The object returned by JSX |
| **Props** | Inputs from the parent; read-only |
| **State** | Data owned by a component that can change |
| **Hook** | A `use...` function that uses React features |
| **Render** | Calling component functions to produce elements |
| **Commit** | Applying changes to the DOM |
| **Reconciliation** | Comparing the new tree with the previous tree |
| **Key** | Stable identity for a list item |
| **Controlled input** | Input whose value comes from state |
| **Uncontrolled input** | Input whose value lives in the DOM |
| **Fragment** | Groups children without a wrapper |
| **StrictMode** | Dev-only checks that double-invoke some functions |
| **Portal** | Renders children into another DOM node |
| **Error boundary** | Catches render/lifecycle errors in a subtree |

## 3. Hooks

| Hook | Use |
| --- | --- |
| `useState` | Local state |
| `useReducer` | Complex state transitions |
| `useEffect` | Side effects after render |
| `useRef` | DOM node or mutable value without re-render |
| `useMemo` | Cache a computed value |
| `useCallback` | Cache a function |
| `useContext` | Read a context value |
| `useId` | Stable unique id for accessibility |
| `useLayoutEffect` | Like `useEffect`, but before paint |
| `useTransition` | Mark an update as non-urgent |

## 4. Context terms

| Term | Meaning |
| --- | --- |
| `createContext(default)` | Creates the context channel |
| `Provider` | Supplies a value to descendants |
| `Consumer` | Reads the value (older API) |
| `useContext` | Hook that reads the nearest value |
| **Default value** | Used only when there is no provider |
| **Prop drilling** | Passing props through components that do not use them |

## 5. Router terms

| Term | Meaning |
| --- | --- |
| **Router** | Maps URL to route tree |
| **Route** | One path + element |
| **Layout route** | Parent that renders shared UI + `<Outlet />` |
| **Outlet** | Place where the child route renders |
| **Index route** | Default child at the parent path |
| **Dynamic segment** | `:userid` in the path |
| **Param** | Value from a dynamic segment (`useParams`) |
| **Search param** | Query string value (`useSearchParams`) |
| **Loader** | Fetches data before render |
| **`errorElement`** | UI for route errors |
| **`path="*"`** | Catch-all/404 |
| **`Link`** | Client-side navigation |
| **`NavLink`** | Link with `isActive` |

## 6. Redux terms

| Term | Meaning |
| --- | --- |
| **Store** | Holds the whole state |
| **State** | The data in the store |
| **Action** | `{ type, payload? }` describing what happened |
| **Action creator** | Function returning an action |
| **Reducer** | `(state, action) => nextState` |
| **Slice** | Feature state + reducers + actions |
| **Dispatch** | Send an action to the store |
| **Selector** | Read a piece of state |
| **Thunk** | Function dispatched for async/conditional logic |
| **Middleware** | Runs around dispatch |
| **Immer** | Draft mutation → immutable state |
| **Entity adapter** | Normalized list helper (`ids`, `entities`) |
| **Provider** | Gives the store to React |
| **`useSelector`** | Read + subscribe |
| **`useDispatch`** | Get dispatch |
| **`configureStore`** | Creates the store with defaults |
| **`createSlice`** | Creates actions + reducer |
| **`createAsyncThunk`** | Creates async lifecycle actions |
| **`extraReducers`** | Handles actions from outside the slice |
| **`pending/fulfilled/rejected`** | Async lifecycle actions |

### Redux state shape

```js
{
  todos: [ { id, text } ],
  users: {
    ids: [1, 2],
    entities: {
      1: { id: 1, name: "Ada" },
      2: { id: 2, name: "Grace" },
    },
    status: "succeeded",
    error: null,
  },
}
```

- `state.todos` is an array.
- `state.users` is an object managed by the entity adapter.
- `state.users.entities[1]` is one user.
- `state.users.ids` is the order.

## 7. Async terms

| Term | Meaning |
| --- | --- |
| **Race condition** | Older response overwrites newer data |
| **AbortController** | Cancels a fetch |
| **Debounce** | Wait for typing to stop before acting |
| **Throttle** | Run at most once per interval |
| **Backoff** | Wait longer between retries |
| **Optimistic update** | Update UI before the server confirms |
| **Suspense** | Show fallback while a resource loads |
| **Error boundary** | Catches render errors, not async errors |

## 8. Import map: “where does this come from?”

| Import | Package/file |
| --- | --- |
| `useState`, `useEffect`, `useRef`, `useMemo`, `useCallback`, `useReducer`, `useContext`, `useId` | `react` |
| `createRoot` | `react-dom/client` |
| `createContext` | `react` |
| `Provider`, `useSelector`, `useDispatch` | `react-redux` |
| `configureStore`, `createSlice`, `createAsyncThunk`, `createEntityAdapter`, `nanoid` | `@reduxjs/toolkit` |
| `createBrowserRouter`, `createRoutesFromElements`, `Route`, `RouterProvider`, `Outlet`, `Link`, `NavLink`, `useParams`, `useSearchParams`, `useLoaderData`, `useRouteError` | `react-router-dom` |
| `store` | `src/app/store.js` |
| `addTodo`, `removeTodo`, `selectTodos` | `src/features/todo/todoSlice.js` |
| `fetchUsers`, `selectAllUsers` | `src/features/users/usersSlice.js` |
| `useCurrencyInfo` | `src/hooks/useCurrencyInfo.js` |
| `useTodo` | `src/contexts/TodosContext.js` |

## 9. Naming rules that prevent bugs

1. **Plural for collections, singular for items.**
2. **Boolean names start with `is`, `has`, `can`, `should`.**
   `isLoading`, `hasError`, `canSubmit`.
3. **Handlers start with `handle`.** `handleSubmit`, `handleChange`.
4. **Props that are callbacks start with `on`.** `onSubmit`, `onChange`.
5. **Hooks start with `use`.** `useCurrencyInfo`, `useTodo`.
6. **Action types are `slice/action`.** `todo/addTodo`.
7. **Selectors start with `select`.** `selectTodos`, `selectAllUsers`.
8. **Async status values are consistent.** `idle`, `loading`, `succeeded`,
   `failed` (or `success`/`error`, but pick one).
9. **Do not name a boolean `loading` and also a string `status`.** Pick one
   source of truth.
10. **Do not name an array `user`.** Future you will try `user.name` and get
    `undefined`.

## 10. Quick decoder

```text
users.map(user => ...)        // collection -> item
todos.map(todo => ...)        // collection -> item
posts.map(post => ...)        // collection -> item
state.todos                   // array
state.users.entities[id]      // one user
useSelector(selectAllUsers)   // User[]
useSelector(selectUserById)   // User | undefined
```
