# 03 — Context API

Context lets a component read a value from an ancestor without passing it as a
prop through every level. It is dependency injection for the component tree.

## 1. The problem: prop drilling

```jsx
<App user={user}>
  <Layout user={user}>
    <Sidebar user={user}>
      <Profile user={user} />
    </Sidebar>
  </Layout>
</App>
```

`Layout` and `Sidebar` do not use `user`; they only pass it down. Context removes
the middlemen.

## 2. The three pieces

```jsx
// 1. create the channel
const UserContext = createContext(defaultValue);

// 2. provide a value
<UserContext.Provider value={value}>
  {children}
</UserContext.Provider>;

// 3. read the nearest value
const value = useContext(UserContext);
```

The default value is used **only when there is no provider above the consumer**.
It is not a fallback that merges with the provider.

## 3. Minimal example

```jsx
import { createContext, useContext, useState } from "react";

const ThemeContext = createContext("light");

function ThemeProvider({ children }) {
  const [theme, setTheme] = useState("light");
  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

function useTheme() {
  return useContext(ThemeContext);
}

function Button() {
  const { theme, setTheme } = useTheme();
  return (
    <button onClick={() => setTheme(theme === "light" ? "dark" : "light")}>
      {theme}
    </button>
  );
}
```

## 4. Walkthrough: `08minicontext`

### `src/context/UserContext.js`

```jsx
import { createContext, useContext } from "react";

const UserContext = createContext({
  user: null,
  setUser: () => {},
});

export function useUser() {
  return useContext(UserContext);
}

export default UserContext;
```

Line by line:

- `createContext({...})` creates the context object.
- The argument is the **default value**: `{ user: null, setUser: () => {} }`.
  Give it the same shape as the real value so a component outside the provider
  does not crash.
- `useUser()` is a custom hook. It is a one-line wrapper around `useContext`.
  Why wrap it?
  - Consumers import `useUser` instead of the context object.
  - You can add validation later in one place.
  - You can change the context implementation without touching consumers.
- The default export is the context object. The provider file needs it:
  `<UserContext.Provider>`.

### `src/context/UserContextProvider.jsx`

```jsx
import { useState } from "react";
import UserContext from "./UserContext.js";

export default function UserContextProvider({ children }) {
  const [user, setUser] = useState(null);

  return (
    <UserContext.Provider value={{ user, setUser }}>
      {children}
    </UserContext.Provider>
  );
}
```

- `children` is a prop. It is whatever is between
  `<UserContextProvider>...</UserContextProvider>` in `App.jsx`.
- `useState(null)` owns the actual data.
- `value={{ user, setUser }}` is a new object on every render of the provider.
  That is fine here because the provider only re-renders when its own state
  changes.
- `{children}` renders the subtree inside the provider.

### `src/components/Login.jsx`

```jsx
const [username, setUsername] = useState("");
const [password, setPassword] = useState("");
const { setUser } = useUser();

function handleSubmit(event) {
  event.preventDefault();
  const name = username.trim();
  if (!name || !password) return;
  setUser({ username: name });
  setPassword("");
}
```

- `username` and `password` are local form state. Nothing else needs them.
- `setUser` comes from context, not props.
- `setUser({ username: name })` updates the provider's state.
- Clearing the password after submit avoids keeping it longer than needed.

### `src/components/Profile.jsx`

```jsx
const { user, setUser } = useUser();

if (!user) return <div>Please log in.</div>;

return (
  <div>
    <p>Welcome {user.username}</p>
    <button onClick={() => setUser(null)}>Log out</button>
  </div>
);
```

- `user` is `null` or `{ username }`.
- The early return handles the logged-out UI.
- `setUser(null)` logs out.
- No props are passed from `App` to `Profile`.

### `src/App.jsx`

```jsx
<UserContextProvider>
  <h1>Context in one file</h1>
  <Login />
  <Profile />
</UserContextProvider>
```

- The provider wraps both consumers.
- If you move `<Profile />` outside the provider, it reads the default
  `{ user: null, setUser: () => {} }`, not the provider's state.

## 5. Re-renders

When the provider's `value` changes, **every consumer re-renders**, even if it
only reads one field.

```jsx
<UserContext.Provider value={{ user, setUser }}>
```

Every provider render creates a new object, so every consumer sees a new value.
For a small app this is fine. For a large app:

1. Split contexts:

```jsx
<UserContext.Provider value={user}>
  <UserActionsContext.Provider value={setUser}>
    {children}
  </UserActionsContext.Provider>
</UserContext.Provider>
```

2. Memoize the value:

```jsx
const value = useMemo(() => ({ user, setUser }), [user]);
```

3. Keep frequently changing state out of context. Use local state or a store.

## 6. Context is not a state manager

Context only **transports** a value. The state still lives somewhere:

- `useState` in the provider (`08minicontext`, `09themeSwitcher`)
- `useReducer` in the provider
- Redux store + `<Provider>` (`reduxToolkitTodo`)
- a query library cache

Context is often used **by** state managers. React Redux uses context to make
the store available to `useSelector`/`useDispatch`.

## 7. Walkthrough: `09themeSwitcher`

`src/contexts/theme.js`:

```jsx
export const ThemeContext = createContext({
  themeMode: "light",
  lightTheme: () => {},
  darkTheme: () => {},
});

export const ThemeProvider = ThemeContext.Provider;

export default function useTheme() {
  return useContext(ThemeContext);
}
```

- The context value has one data field and two action functions.
- `ThemeProvider` is just an alias for `ThemeContext.Provider`, so `App` can
  write `<ThemeProvider value={...}>`.
- `useTheme()` is the consumer API.

`src/App.jsx`:

```jsx
const [themeMode, setThemeMode] = useState(getInitialTheme);

const lightTheme = () => setThemeMode("light");
const darkTheme = () => setThemeMode("dark");

useEffect(() => {
  const root = document.documentElement;
  root.classList.remove("light", "dark");
  root.classList.add(themeMode);
  localStorage.setItem("theme", themeMode);
}, [themeMode]);
```

- `themeMode` is the source of truth.
- The functions are actions that change it.
- The effect syncs React state to the DOM (`<html class="dark">`) and storage.
- The provider value contains all three.

`src/components/ThemeBtn.jsx`:

```jsx
const { themeMode, lightTheme, darkTheme } = useTheme();

<input
  type="checkbox"
  checked={themeMode === "dark"}
  onChange={(event) => (event.currentTarget.checked ? darkTheme() : lightTheme())}
/>;
```

- The checkbox is controlled by context.
- The handler calls the context action, not local state.

## 8. Walkthrough: `10todoContextLocal`

This is context + CRUD + persistence.

`src/contexts/TodosContext.js`:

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

- The default value mirrors the real API.
- `useTodo()` returns the whole object; components destructure what they need.

`src/App.jsx`:

```jsx
const [todos, setTodos] = useLocalStorage("todos", [], Array.isArray);

const addTodo = (todo) => {
  setTodos((previous) => [{ id: newId(), ...todo }, ...previous]);
};

const updateTodo = (id, nextTodo) => {
  setTodos((previous) =>
    previous.map((todo) => (todo.id === id ? nextTodo : todo))
  );
};

const deleteTodo = (id) => {
  setTodos((previous) => previous.filter((todo) => todo.id !== id));
};

const toggleComplete = (id) => {
  setTodos((previous) =>
    previous.map((todo) =>
      todo.id === id ? { ...todo, completed: !todo.completed } : todo
    )
  );
};

const clearCompleted = () => {
  setTodos((previous) => previous.filter((todo) => !todo.completed));
};
```

- `todos` is the source of truth.
- `useLocalStorage` is a custom hook: it returns `[value, setValue]`, so the
  provider code is identical to `useState`. Inside, it reads once with a lazy
  initializer, writes on every change with an effect, wraps `JSON.parse` in
  `try/catch`, and uses `Array.isArray` to reject a corrupt stored shape.
- Every action returns a new array.
- `previous` is the latest state, so rapid clicks do not lose updates.
- The provider value exposes the data and the actions.

`src/hooks/useLocalStorage.js`:

```jsx
export function useLocalStorage(key, initialValue, validate) {
  const [value, setValue] = useState(() => {
    const stored = readStorage(key, initialValue);
    if (validate && !validate(stored)) return initialValue;
    return stored;
  });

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

- The lazy initializer `() => ...` runs only on mount.
- `readStorage` is a plain helper, so it can be tested without React.
- `validate` is optional; this app passes `Array.isArray`.
- The effect re-runs whenever `key` or `value` changes.
- A custom hook shares **logic**, not state. Each caller gets its own state.

`src/components/TodoForm.jsx`:

```jsx
const { addTodo } = useTodo();
const [text, setText] = useState("");

addTodo({ todo: text.trim(), completed: false });
setText("");
```

- The draft is local.
- The list update is global.
- `trim()` prevents whitespace-only todos.

`src/components/TodoItem.jsx`:

```jsx
const [isEditing, setIsEditing] = useState(false);
const [draft, setDraft] = useState(todo.todo);
const { updateTodo, deleteTodo, toggleComplete } = useTodo();

useEffect(() => {
  setDraft(todo.todo);
}, [todo.todo]);
```

- `isEditing` and `draft` are local UI state.
- The effect keeps the draft in sync if the todo changes elsewhere.
- The checkbox calls `toggleComplete(todo.id)`.
- The edit button switches between “start editing” and “save”.
- The delete button calls `deleteTodo(todo.id)`.

## 9. Context vs Redux

| Context | Redux |
| --- | --- |
| Transports a value | Stores and updates state |
| No built-in DevTools | Redux DevTools |
| No middleware | Middleware (thunks, logging, ...) |
| Good for theme/user/locale | Good for large, shared, frequently changing state |
| You write the update logic | Slices + reducers + selectors |

You can use both: Redux itself uses context to provide the store.

## 10. Common context mistakes

| Mistake | Result | Fix |
| --- | --- | --- |
| Consumer outside provider | reads default, not real value | wrap the subtree |
| Default value `{}` | `setUser is not a function` | give the full shape |
| New object in value every render | all consumers re-render | memoize/split |
| One giant context | any change re-renders everything | split by concern |
| Using context for one component | unnecessary indirection | local state/props |
| Forgetting `children` | provider renders nothing | render `{children}` |

## Checkpoint questions

1. What problem does context solve?
2. When is the default value used?
3. What does `createContext` return?
4. Why wrap `useContext` in `useUser()`?
5. Why does the provider need `children`?
6. Why do consumers re-render when the provider value changes?
7. How do you stop unnecessary context re-renders?
8. Is context a state manager?
9. Context vs Redux?
10. How would you build a theme switcher with context?
