# 08 · Mini Context — the smallest useful context app

Two components (`Login`, `Profile`) share a user without props between them.
This is the project to read before `09themeSwitcher` and `10todoContextLocal`.

**Deep dive:** [`../docs/03-context.md`](../docs/03-context.md)

---

## 30-second revision card

```text
createContext(default)       -> creates the channel
<Context.Provider value={}>  -> supplies the nearest value
useContext(Context)          -> reads the nearest value
default value                -> only used with NO provider above
custom hook (useUser)        -> stable consumer API
provider owns useState       -> context transports, it does not store
value change                 -> every consumer re-renders
```

The flow:

```text
Login (setUser) -> Provider state -> Profile (user)
```

No `user` prop is passed through `App`.

---

## File map

```text
src/
├── context/
│   ├── UserContext.js            createContext + useUser
│   └── UserContextProvider.jsx   owns useState, renders Provider
├── components/
│   ├── Login.jsx                 writes setUser
│   └── Profile.jsx               reads user, clears it
└── App.jsx                       wraps both in the provider
```

| Name | Comes from |
| --- | --- |
| `createContext`, `useContext`, `useState` | `react` |
| `UserContext` | `./context/UserContext.js` |
| `useUser` | `./context/UserContext.js` |
| `UserContextProvider` | `./context/UserContextProvider.jsx` |

---

## Walkthrough

### `src/context/UserContext.js`

```jsx
const UserContext = createContext({
  user: null,
  setUser: () => {},
});

export function useUser() {
  return useContext(UserContext);
}
```

- `createContext` returns an object with `Provider` and `Consumer`.
- The argument is the **default value**, not the initial state.
- The default has the same shape as the real value so consumers do not crash.
- `useUser()` is a custom hook wrapping `useContext`.
- Consumers import `useUser`, not the raw context object.

### `src/context/UserContextProvider.jsx`

```jsx
export default function UserContextProvider({ children }) {
  const [user, setUser] = useState(null);

  return (
    <UserContext.Provider value={{ user, setUser }}>
      {children}
    </UserContext.Provider>
  );
}
```

- `children` is the subtree between the provider tags.
- `useState(null)` is the actual state.
- `value` is an object containing the data and the setter.
- `{children}` renders the subtree.
- If you forget `{children}`, the provider renders nothing.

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

- Form drafts are local.
- `setUser` comes from context.
- `setUser({ username: name })` updates the provider.
- The password is cleared after submit.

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
- The early return handles logged-out state.
- `setUser(null)` logs out.
- No props from `App`.

### `src/App.jsx`

```jsx
<UserContextProvider>
  <h1>Context in one file</h1>
  <Login />
  <Profile />
</UserContextProvider>
```

- Both consumers are inside the provider.
- Move `<Profile />` outside and it reads the default value instead.

---

## Why consumers re-render

The provider value is:

```jsx
value={{ user, setUser }}
```

Every provider render creates a **new object**, so every consumer sees a new
value. For this app that is fine. For a large app:

1. Split contexts (data vs actions).
2. Memoize the value with `useMemo`.
3. Keep fast-changing state out of context.

```jsx
const value = useMemo(() => ({ user, setUser }), [user]);
```

---

## Context vs Redux

| Context | Redux |
| --- | --- |
| Transports a value | Stores and updates state |
| No DevTools | Redux DevTools |
| No middleware | Thunks/logging |
| Good for theme/user/locale | Good for large shared state |
| You write update logic | Slices + reducers + selectors |

Redux itself uses context to provide the store.

---

## Common mistakes

| Mistake | Symptom | Fix |
| --- | --- | --- |
| Consumer outside provider | reads default | wrap the subtree |
| Default `{}` | `setUser is not a function` | give the full shape |
| Forgetting `{children}` | blank subtree | render children |
| One giant context | everything re-renders | split contexts |
| New value object every render | extra renders | memoize/split |
| Using context for one component | unnecessary indirection | local state |

---

## Interview questions

1. What problem does context solve?
2. When is the default value used?
3. What does `createContext` return?
4. Why wrap `useContext` in `useUser()`?
5. Why does the provider need `children`?
6. Why do consumers re-render when the value changes?
7. How do you reduce context re-renders?
8. Is context a state manager?
9. Context vs Redux?
10. What happens if a consumer is outside the provider?

Answers: [`../docs/03-context.md`](../docs/03-context.md) and
[`../docs/07-interview-questions.md`](../docs/07-interview-questions.md).

---

## Exercises

1. Show a validation message instead of silently returning.
2. Persist the user in `localStorage`.
3. Split `user` and `setUser` into two contexts and compare renders.
4. Add a `useUser` guard that throws outside the provider.
5. Add a `ThemeContext` next to `UserContext` and combine the providers.

---

## Run it

```bash
cd 08minicontext
npm install
npm run dev
```
