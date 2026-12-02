# Redux Toolkit todo

The same todo idea as `10todoContextLocal`, but the state lives in a Redux
store instead of a provider.

## What this project teaches

- `configureStore({ reducer })` creates the store.
- `createSlice({ name, initialState, reducers })` generates action creators and
  a reducer from one object.
- Inside a slice reducer you **may mutate** `state`. RTK uses Immer and turns
  the mutation into an immutable update. Outside a slice, never mutate.
- `nanoid()` generates ids.
- `<Provider store={store}>` puts the store above the tree.
- `useSelector(state => state.todos)` subscribes a component to one value.
- `useDispatch()` returns `store.dispatch`.
- The store is the source of truth; `AddTodo` only owns the draft input.

## Files

| File | Purpose |
| --- | --- |
| `src/app/store.js` | `configureStore` |
| `src/features/todo/todoSlice.js` | Slice, actions, reducer |
| `src/components/AddTodo.jsx` | Dispatch `addTodo` |
| `src/components/Todos.jsx` | `useSelector` + dispatch `removeTodo` |
| `src/main.jsx` | `<Provider store={store}>` |

## Run it

```bash
cd reduxToolkitTodo
npm install
npm run dev
```

## Gotchas

- `state.todos` works because the slice reducer's state is `{ todos: [...] }`.
  If you add more slices, use `combineReducers` or an object of reducers and
  select `state.todo.todos`.
- A slice action creator takes **one** payload. Pass an object if you need
  several fields.
- Do not dispatch from a reducer. Reducers are pure.
- `useSelector` should return the smallest value you need. Returning a new
  object/array every call causes extra renders (use `shallowEqual` or
  `createSelector`).
- The original `App` had an unused `useState` and `AddTodo` allowed blank
  todos. Both are fixed.

## Exercises

1. Add `toggleTodo` and render a checkbox.
2. Add a `filter` slice (`all` / `active` / `completed`) and a selector.
3. Add `clearCompleted`.
4. Replace the local draft with an uncontrolled form and explain the tradeoff.
5. Add `createAsyncThunk` that loads todos from an API, with pending /
   fulfilled / rejected states.
6. Persist the store to `localStorage` with a `store.subscribe`.
