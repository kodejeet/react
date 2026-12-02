# 10 · Todo context + `localStorage`

A complete CRUD list where the state lives in one context provider, every update
is immutable, and the data survives a refresh through a reusable
`useLocalStorage` custom hook.

**Deep dive:** [`../docs/03-context.md`](../docs/03-context.md),
[`../docs/01-state.md`](../docs/01-state.md), and
[`../docs/02-hooks.md`](../docs/02-hooks.md)

---

## 30-second revision card

```text
provider owns:  todos + add/update/delete/toggle/clearCompleted
add:            [newTodo, ...previous]
update:         previous.map(t => t.id === id ? next : t)
delete:         previous.filter(t => t.id !== id)
toggle:         map + spread one item
persistence:    useLocalStorage("todos", [], Array.isArray)
form draft:     local useState
edit draft:     local useState, synced by an effect
```

Data flow:

```text
TodoForm submit
  -> addTodo({ todo, completed: false })
  -> setTodos(previous => [newTodo, ...previous])
  -> App re-renders
  -> provider value changes
  -> consumers re-render
  -> useLocalStorage effect writes JSON to localStorage
```

---

## File map

```text
src/
├── main.jsx                       mounts <App />
├── App.jsx                        provider, state, CRUD actions
├── contexts/
│   ├── TodosContext.js            createContext + useTodo + provider alias
│   └── index.js                   barrel export
├── hooks/
│   └── useLocalStorage.js         read once, write on change, validate
└── components/
    ├── TodoForm.jsx               controlled add form
    ├── TodoItem.jsx               toggle, edit, delete
    └── index.js                   barrel export
```

| Name | Comes from |
| --- | --- |
| `useState`, `useEffect`, `useContext`, `createContext` | `react` |
| `TodoProvider`, `useTodo` | `../contexts/index.js` |
| `TodoForm`, `TodoItem` | `../components/index.js` |
| `useLocalStorage` | `../hooks/useLocalStorage.js` |

The `index.js` files are **barrel exports**: they re-export several modules from
one path, so consumers write `import { TodoForm, TodoItem } from
"../components/index.js"` instead of two separate imports.

---

## The state shape

```js
todos = [
  { id: "9f1c...", todo: "buy milk", completed: false },
  { id: "2ab7...", todo: "read docs", completed: true },
];
```

One todo object has three fields:

| Field | Meaning |
| --- | --- |
| `id` | stable identity for `key` and for updates |
| `todo` | the text (yes, the field is named `todo` inside a todo) |
| `completed` | boolean |

### Why `todo.todo` looks strange

The object is a todo, and its text field is also named `todo`. So inside a map
you write `todo.todo`. It works, but it is a naming smell. A clearer shape is:

```js
{ id, text, completed }
```

Then the code reads `todo.text`. Renaming the field would require changing:
`TodoForm` (`addTodo({ text, completed: false })`), `TodoItem`
(`draft = todo.text`, `updateTodo(id, { ...todo, text })`), and anywhere that
reads `.todo`. The exercise at the bottom asks you to do it.

---

## Walkthrough

### `src/contexts/TodosContext.js`

```jsx
export const TodoContext = createContext({
  todos: [],
  addTodo: () => {},
  updateTodo: () => {},
  deleteTodo: () => {},
  toggleComplete: () => {},
  clearCompleted: () => {},
});

export function useTodo() {
  return useContext(TodoContext);
}

export const TodoProvider = TodoContext.Provider;
```

- `createContext` creates the channel.
- The default value is a **complete fake API**: an empty list and no-op
  functions. A component rendered outside the provider will render an empty
  list instead of crashing.
- `useTodo()` wraps `useContext`. Consumers do not import the context object.
- `TodoProvider` is an alias, so `App` can use `<TodoProvider value={...}>`.

The default value is not state. The real state lives in `App`'s
`useLocalStorage`.

### `src/App.jsx`

```jsx
const [todos, setTodos] = useLocalStorage(STORAGE_KEY, [], Array.isArray);
```

- `useLocalStorage` returns `[value, setValue]`, the same shape as `useState`.
- `STORAGE_KEY` is `"todos"`.
- `[]` is the fallback when storage is empty.
- `Array.isArray` is a validator: if storage contains valid JSON that is not an
  array (for example `5` or `{}`), the hook falls back to `[]`.
- The state is owned here, at the top of the subtree, because the form and every
  item need it.

```jsx
const addTodo = (todo) => {
  setTodos((previous) => [{ id: newId(), ...todo }, ...previous]);
};
```

- `todo` is the object from `TodoForm`: `{ todo: "text", completed: false }`.
- `newId()` creates the id.
- `...todo` copies the fields.
- `[newTodo, ...previous]` puts the new item first.
- The updater form receives the latest list, so two fast adds cannot overwrite
  each other.

```jsx
const updateTodo = (id, nextTodo) => {
  setTodos((previous) =>
    previous.map((todo) => (todo.id === id ? nextTodo : todo))
  );
};
```

- `map` returns a new array with the same length.
- The matching item is replaced with `nextTodo`; every other item keeps its
  reference.
- Returning `nextTodo` as-is is fine because `TodoItem` builds it with a spread
  (`{ ...todo, todo: text }`). Never mutate the old object.

```jsx
const deleteTodo = (id) => {
  setTodos((previous) => previous.filter((todo) => todo.id !== id));
};
```

- `filter` returns a new array without the matching item.
- The original array is untouched.

```jsx
const toggleComplete = (id) => {
  setTodos((previous) =>
    previous.map((todo) =>
      todo.id === id ? { ...todo, completed: !todo.completed } : todo
    )
  );
};
```

- Only the matching item gets a new object.
- `{ ...todo, completed: !todo.completed }` copies the other fields and flips
  one.
- Writing `todo.completed = !todo.completed` would mutate state and can skip the
  re-render.

```jsx
const clearCompleted = () => {
  setTodos((previous) => previous.filter((todo) => !todo.completed));
};
```

- Keeps only the items that are not completed.

```jsx
<TodoProvider
  value={{
    todos,
    addTodo,
    updateTodo,
    deleteTodo,
    toggleComplete,
    clearCompleted,
  }}
>
```

- The provider value contains the data and every action.
- The value object is recreated on each `App` render. Every consumer re-renders
  when any todo changes. For this app that is the desired behaviour: the list,
  the form, and every item all depend on `todos`.
- In a large list you would split the data context from the actions context, or
  use a store with fine-grained selectors.

```jsx
{todos.map((todo) => (
  <div key={todo.id} className="w-full">
    <TodoItem todo={todo} />
  </div>
))}
```

- `key={todo.id}` gives React a stable identity.
- `todo` is one item; `todos` is the array.
- `TodoItem` receives the whole object as a prop.

```jsx
{todos.length === 0 && <p>Nothing here yet.</p>}
{todos.some((todo) => todo.completed) && <button onClick={clearCompleted}>...</button>}
```

- `length === 0` renders the empty state.
- `some(...)` is a derived boolean; it is not stored in state.
- The button only exists when there is something to clear.

### `src/hooks/useLocalStorage.js`

```jsx
export function readStorage(key, fallback) {
  if (typeof window === "undefined") return fallback;

  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) return fallback;

    const parsed = JSON.parse(raw);
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}
```

- A plain function, outside React, so it is easy to test.
- `typeof window` guards server rendering.
- `raw === null` means the key was never written.
- `JSON.parse` throws on corrupt data; the catch returns the fallback.
- `parsed ?? fallback` handles the literal string `"null"`.

```jsx
export function useLocalStorage(key, initialValue, validate) {
  const [value, setValue] = useState(() => {
    const stored = readStorage(key, initialValue);
    if (validate && !validate(stored)) return initialValue;
    return stored;
  });
```

- A custom hook: name starts with `use`, calls `useState`.
- The lazy initializer runs once, on mount.
- `validate` is optional. This app passes `Array.isArray`.

```jsx
  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // storage can be full or blocked
    }
  }, [key, value]);

  return [value, setValue];
}
```

- The effect writes after every change to `key` or `value`.
- It also runs once after mount, rewriting the same value. Harmless.
- `JSON.stringify` converts the array to a string.
- Storage can throw (quota exceeded, private mode); the UI should still work.
- Returning `[value, setValue]` makes the hook a drop-in replacement for
  `useState`.
- **A custom hook shares logic, not state.** Each caller gets its own `value`.
  Here there is one caller (`App`), and the provider shares that state.

### `src/components/TodoForm.jsx`

```jsx
const [text, setText] = useState("");
const { addTodo } = useTodo();
```

- The draft is local: no other component needs it.
- `addTodo` comes from context.

```jsx
const submit = (event) => {
  event.preventDefault();
  const todo = text.trim();
  if (!todo) return;
  addTodo({ todo, completed: false });
  setText("");
};
```

- `preventDefault` stops the browser's full-page form submit.
- `trim()` rejects whitespace-only input.
- The object shape matches what `App.addTodo` expects.
- Clearing the draft is local state, so the input empties immediately.

```jsx
<input value={text} onChange={(event) => setText(event.target.value)} />
```

- Controlled input: the DOM value always comes from `text`.

### `src/components/TodoItem.jsx`

```jsx
const [isEditing, setIsEditing] = useState(false);
const [draft, setDraft] = useState(todo.todo);
const { updateTodo, deleteTodo, toggleComplete } = useTodo();
```

- `isEditing` and `draft` are **UI state**; they do not belong in the todo or in
  context.
- `draft` starts as the current text.

```jsx
useEffect(() => {
  setDraft(todo.todo);
}, [todo.todo]);
```

- If the todo text changes elsewhere (another tab, a reset), the draft follows.
- The dependency is `todo.todo`, not `todo`: depending on the whole object
  would re-run whenever any field changes.
- This is a legitimate “sync a prop to state” effect. The cleaner alternative is
  to key the item by `todo.id` and reset state on mount, but this version is
  easy to reason about.

```jsx
const save = () => {
  const text = draft.trim();
  if (!text) return;
  updateTodo(todo.id, { ...todo, todo: text });
  setIsEditing(false);
};
```

- `trim` rejects empty edits.
- `{ ...todo, todo: text }` creates a new object with the new text. Do not do
  `todo.todo = text`.
- `updateTodo` replaces the item in the array immutably.
- `setIsEditing(false)` returns the row to read-only mode.

```jsx
<input
  type="checkbox"
  checked={todo.completed}
  onChange={() => toggleComplete(todo.id)}
/>
```

- Controlled by the todo's `completed` field.
- The handler sends only the id; the provider flips the field.

```jsx
<input
  value={draft}
  onChange={(event) => setDraft(event.target.value)}
  readOnly={!isEditing}
/>
```

- Always controlled, but read-only until editing starts.
- Using `disabled` would grey out the text; `readOnly` keeps it readable.

```jsx
<button
  onClick={() => {
    if (todo.completed) return;
    if (isEditing) save();
    else setIsEditing(true);
  }}
  disabled={todo.completed}
>
  {isEditing ? "📁" : "✏️"}
</button>
```

- One button, two modes: start editing / save.
- Completed items cannot be edited.
- The `disabled` attribute matches the guard inside the handler.

```jsx
<button onClick={() => deleteTodo(todo.id)}>❌</button>
```

- Sends the id; the provider filters the array.

---

## Immutable update cheat sheet

```jsx
// add to the front
setItems((items) => [newItem, ...items]);

// remove
setItems((items) => items.filter((item) => item.id !== id));

// replace one
setItems((items) =>
  items.map((item) => (item.id === id ? nextItem : item))
);

// update one field
setItems((items) =>
  items.map((item) =>
    item.id === id ? { ...item, completed: !item.completed } : item
  )
);

// update a nested object
setItems((items) =>
  items.map((item) =>
    item.id === id
      ? { ...item, meta: { ...item.meta, pinned: true } }
      : item
  )
);
```

Every branch returns a **new array** and a **new object** for the changed item.
Unchanged items keep their references, which is what memoized children need.

---

## Common mistakes

| Mistake | Symptom | Fix |
| --- | --- | --- |
| `todos.push(newTodo)` | list does not update | `[...todos, newTodo]` |
| `todo.completed = true` | checkbox does not update | `{ ...todo, completed: true }` |
| `setTodos([...todos, x])` twice quickly | one add is lost | updater form |
| `JSON.parse` without `try/catch` | one bad value crashes the app | wrap it |
| Accepting any parsed value | `.map is not a function` | `Array.isArray` validator |
| Storing the edit draft in the todo | phantom unsaved changes | local state |
| `key={index}` | wrong row keeps edit state after delete/reorder | `key={todo.id}` |
| Two context files with similar names | imports point at the wrong one | one `TodosContext.js` |
| Consumer outside provider | empty list, no-ops | wrap the subtree |
| Context value recreated every render | every consumer re-renders | expected here; split/memoize in big apps |

---

## Interview questions

1. Why does the provider own the list instead of `TodoForm`?
2. Why is the add form's draft local state?
3. Why use the updater form of `setTodos`?
4. Walk through `updateTodo`. Why `map` and not `splice`?
5. Why does `toggleComplete` spread the todo?
6. Why is `key` on the wrapper `<div>` and not on `TodoItem`?
7. Why does `TodoItem` keep a draft while editing?
8. Why does the sync effect depend on `todo.todo` and not `todo`?
9. What happens if `localStorage` contains `"{bad json"`?
10. What happens if it contains `"5"`?
11. Does `useLocalStorage` share state between components?
12. Context vs Redux for this app?

Answers: [`../docs/03-context.md`](../docs/03-context.md),
[`../docs/01-state.md`](../docs/01-state.md), and
[`../docs/07-interview-questions.md`](../docs/07-interview-questions.md).

---

## Exercises

1. Rename the text field from `todo` to `text` everywhere and confirm the app
   still works. This is the naming fix.
2. Add filters: all / active / completed, derived from `todos` (do not store a
   second list).
3. Add “cancel edit” that restores `todo.todo` and exits edit mode.
4. Sync across tabs with a `storage` event listener and cleanup.
5. Replace the five action functions with `useReducer` and compare the provider
   code.
6. Add a due date and sort by it without mutating `todos`.
7. Split `TodoContext` into `TodosDataContext` and `TodosActionsContext` and
   explain which consumers re-render on an add.
8. Persist a filter in the URL (`?filter=active`) instead of state.

---

## Run it

```bash
cd 10todoContextLocal
npm install
npm run dev
```

Add a few todos, toggle them, edit one, delete one, then refresh. The list
should come back. To test the corruption guard, run this in DevTools:

```js
localStorage.setItem("todos", "5");
location.reload();
```

The app should show an empty list instead of crashing.
