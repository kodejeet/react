# 10 · Todo context + localStorage

A complete CRUD list where the state lives in a context provider and survives a
refresh.

## What this project teaches

- The provider owns the list and every action: add, update, delete, toggle,
  clear completed.
- Every update is immutable:
  - add → `[newTodo, ...previous]`
  - update → `previous.map(todo => todo.id === id ? next : todo)`
  - delete → `previous.filter(todo => todo.id !== id)`
  - toggle → map and spread one item
- Functional updates (`setTodos(previous => ...)`) avoid stale state.
- Persistence is two effects: read once on mount, write on every change.
- **Always wrap `JSON.parse` in `try/catch`.** A corrupt value should not crash
  the app.
- A form is controlled; trim before adding so whitespace-only todos are
  rejected.
- An item keeps a local draft while editing, and syncs it when the todo changes
  elsewhere.

## Files

| File | Purpose |
| --- | --- |
| `src/contexts/TodosContext.js` | Context + `useTodo()` |
| `src/App.jsx` | Provider, state, actions, localStorage |
| `src/components/TodoForm.jsx` | Controlled add form |
| `src/components/TodoItem.jsx` | Toggle, edit, delete |

## Run it

```bash
cd 10todoContextLocal
npm install
npm run dev
```

## Gotchas

- The original `localStorage` read had no `try/catch`; one bad value broke the
  whole app.
- The original had an empty `contexts/TodoContext.js` leftover. Two context
  files with similar names is a bug waiting to happen; there is now one.
- `JSON.parse(null)` returns `null`, so guard the result and check
  `Array.isArray`.
- Do not store the editing draft in the todo itself; it is UI state.
- `crypto.randomUUID()` is available in modern browsers and Node. Keep a
  fallback for older environments.

## Exercises

1. Add filters: all / active / completed.
2. Add “cancel edit” and restore the original text.
3. Sync across tabs with the `storage` event.
4. Extract the reducer into `useReducer` and compare the provider code.
5. Add a due date and sort by it.
