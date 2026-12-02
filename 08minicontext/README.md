# 08 · Mini context

Two components (`Login`, `Profile`) share a user without a single prop passed
between them.

## What this project teaches

- `createContext(defaultValue)` creates a channel. The default is only used
  when there is **no provider** above the consumer.
- A provider component owns state and exposes it:
  `<UserContext.Provider value={{ user, setUser }}>`.
- `useContext(UserContext)` reads the nearest provider.
- Wrapping the read in `useUser()` gives consumers a small, stable API and one
  place to change the context later.
- Context is dependency injection, not a state manager. It does not replace
  `useState`; the provider still owns the state.

## Files

| File | Purpose |
| --- | --- |
| `src/context/UserContext.js` | Context + `useUser()` hook |
| `src/context/UserContextProvider.jsx` | Owns `user` state |
| `src/components/Login.jsx` | Writes the user |
| `src/components/Profile.jsx` | Reads the user |
| `src/App.jsx` | Provider + both consumers |

## Run it

```bash
cd 08minicontext
npm install
npm run dev
```

## Gotchas

- The default value is **not** a fallback provider. If a component is outside
  the provider, it reads the default, not the provider's state.
- Every consumer re-renders when the provider value changes. Keep the value
  stable or split contexts when it grows.
- Do not create the value object inline in a parent that re-renders often
  without memoizing it, unless the re-renders are cheap.
- The original default was `{}`; calling `setUser` outside a provider crashed.
  Give defaults the same shape as the real value.

## Exercises

1. Add a `Login` validation message instead of silently returning.
2. Persist the user in `localStorage` and restore it on load.
3. Split `user` and `setUser` into two contexts and explain what re-renders.
4. Add a `useUser` guard that throws a helpful error outside the provider.
