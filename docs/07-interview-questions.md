# 07 — Interview questions

Answer out loud, then check the model answer. The goal is to explain the idea,
not to recite the exact wording.

## React fundamentals

**1. What is React?**
A library for building UIs from components. You describe the UI for a given
state; React updates the DOM when state changes.

**2. What is JSX?**
Syntax sugar for `createElement`/`jsx` calls. It produces plain objects, not
HTML strings.

**3. Component vs element vs instance?**
A component is a function. An element is the object returned by JSX. An
instance is React’s internal state for a mounted component.

**4. Why must component names be capitalized?**
Lowercase tags are treated as host elements (`<div>`, `<test>`). Uppercase names
are treated as components.

**5. Why does a component need one root?**
It returns one element. A fragment groups siblings without a wrapper.

**6. What is a fragment?**
`<>...</>` groups children without adding a DOM node.

**7. Props vs state?**
Props come from the parent and are read-only. State is owned by the component
and changed with a setter.

**8. What is lifting state?**
Moving state to the closest common parent so siblings can share it.

**9. What is a controlled input?**
An input whose `value` comes from state and whose `onChange` updates state.

**10. Why are keys needed?**
To give list items a stable identity so React can match them across renders.

**11. Why is the array index a bad key?**
When items reorder, the index points to a different item, so React can reuse the
wrong DOM/state.

**12. What is StrictMode?**
A development-only wrapper that double-invokes some functions to surface impure
code. It does not affect production.

**13. What is reconciliation?**
React’s diffing process: compare the new element tree with the previous one and
commit only the changes.

**14. Why must render be pure?**
React may call it multiple times and discard results. Side effects in render
cause loops and inconsistent UI.

**15. What is a stale closure?**
A function that captured an old render’s variable. Common in timers and async
callbacks. Fix with an updater, correct deps, or a ref.

## State

**16. Why is `setCount(count + 1)` four times only +1?**
All four calls read the same `count` from the current render; React batches them.

**17. When do you use the updater form?**
When the next state depends on the previous state, or when the setter runs later
(timer, async callback).

**18. Why not mutate state?**
React compares references. Mutation keeps the same reference, so updates can be
missed. Immutable updates also enable memoization/time travel.

**19. What is derived state?**
A value computed from existing state/props. Do not store it separately.

**20. `useState` vs `useReducer`?**
`useState` for simple independent values. `useReducer` for complex transitions,
multiple related fields, or action names.

**21. Where should state live?**
As low as possible, lifted only when shared. Context for distant shared values;
Redux for large/shared/complex state.

**22. What causes a re-render?**
State change, parent re-render, context value change, or a store subscription
change.

**23. Does changing a ref re-render?**
No. `ref.current` is mutable and does not schedule a render.

**24. Why does `setState` with the same value not re-render?**
React uses `Object.is` to bail out when the value is unchanged.

## Hooks

**25. Rules of hooks?**
Only at the top level of a component/custom hook; same order every render.

**26. What does `useEffect` do?**
Runs a side effect after commit. Cleanup runs before the next effect and on
unmount.

**27. What does the dependency array mean?**
The values from the component scope that the effect reads. Include all of them.

**28. When does an effect with `[]` run?**
After the first mount; cleanup on unmount.

**29. What is effect cleanup for?**
Canceling timers, aborting requests, removing listeners, closing subscriptions.

**30. `useMemo` vs `useCallback`?**
`useMemo` caches a value; `useCallback` caches a function.

**31. When does `useCallback` help?**
When passing a callback to a memoized child or using it as an effect dependency.
It does not make the function itself faster.

**32. What is a custom hook?**
A function starting with `use` that calls other hooks. It shares logic, not
state.

**33. Does a custom hook share state between components?**
No. Each call has its own state. Use context/store to share.

**34. `useRef` vs `useState`?**
Ref changes do not re-render; state changes do. Use a ref for DOM nodes or
mutable values that survive renders.

**35. How do you focus an input?**
`const ref = useRef(null); <input ref={ref} />; ref.current.focus();`

**36. Why can’t hooks be conditional?**
React matches hooks by call order. Changing the order breaks state.

## Context

**37. What problem does context solve?**
Prop drilling: passing a value through components that do not use it.

**38. When is the default value used?**
Only when there is no matching provider above the consumer.

**39. Why wrap `useContext` in a custom hook?**
One stable API, one place for validation, and consumers do not import the
context object.

**40. Why do consumers re-render?**
The provider value changed. Every consumer of that context re-renders.

**41. How do you reduce context re-renders?**
Split contexts, memoize the value, keep fast-changing state local, or use a
store.

**42. Context vs Redux?**
Context transports a value. Redux stores/updates state with reducers, DevTools,
and middleware. Redux uses context internally.

**43. What is a provider?**
A component that supplies a context value to its descendants.

## Routing

**44. What does `<Outlet />` do?**
Renders the matched child route inside a parent/layout route.

**45. `index` vs `path`?**
`index` matches the parent path exactly. `path="home"` matches `/home`.

**46. How do you read `/users/42`?**
Route `users/:userid`; `const { userid } = useParams()`.

**47. Why are params strings?**
They come from the URL. Compare with `String(id)`.

**48. `Link` vs `NavLink`?**
Both navigate client-side. `NavLink` provides `isActive` for styling.

**49. When does a loader run?**
Before the route renders. Its return value is read with `useLoaderData()`.

**50. How do you handle route errors?**
`errorElement` on the route; `useRouteError()` reads the error.

**51. What does `path="*"` do?**
Catches unmatched URLs (404).

**52. Why create the router outside the component?**
Re-creating it on every render resets navigation state.

**53. How do you read a query string?**
`const [params, setParams] = useSearchParams(); params.get("q")`.

## Redux

**54. What is the Redux data flow?**
`dispatch(action)` → reducer → new state → subscribers → selectors →
re-render.

**55. Why must reducers be pure?**
Predictability, testability, time travel, and safe reference comparison.

**56. What is a slice?**
A feature module with a name, initial state, reducers, actions, and a reducer.

**57. What does `createSlice` generate?**
Action creators, action types, and a reducer.

**58. Why is mutation allowed in `createSlice`?**
Immer gives you a draft and produces a new immutable state.

**59. What is a thunk?**
A function dispatched instead of an action; used for async work and conditional
dispatch.

**60. What does `createAsyncThunk` generate?**
Pending, fulfilled, and rejected actions plus a thunk creator.

**61. Why does `useSelector` re-render?**
It subscribes to the store and compares the selected value after each dispatch.

**62. How do you avoid selector re-renders?**
Select raw data, derive in the component, use `createSelector`, or `shallowEqual`.

**63. What is an entity adapter?**
A helper for normalized lists (`ids` + `entities`) with CRUD reducers and
selectors.

**64. `user` vs `users`?**
`users` is the collection; `user` is one item.

**65. Context vs Redux?**
See question 42.

**66. How do you persist Redux state?**
`store.subscribe` + `localStorage`, or a persistence middleware. Rehydrate at
startup.

## Async

**67. Does `fetch` reject on 404?**
No. Check `response.ok` and throw yourself.

**68. How do you cancel a fetch?**
`AbortController`; pass `signal` and call `abort()` in cleanup.

**69. How do you avoid a race condition?**
Abort the previous request or ignore stale responses with an id/active flag.

**70. What does an error boundary catch?**
Render/lifecycle errors. Not event handlers or async errors.

**71. How does Suspense work?**
A component throws a promise; Suspense shows a fallback until it resolves.

**72. How do you show loading/error?**
Explicit state (`idle/loading/success/error`) and render all branches.

## Performance

**73. What causes unnecessary renders?**
New object/array props, inline functions passed to memoized children, context
value changes, broad selectors.

**74. Does `React.memo` always help?**
No. It helps when props are stable and rendering is expensive. Otherwise the
comparison costs more than the render.

**75. How do you optimize a long list?**
Virtualize it (render only visible rows), stable keys, memoized rows.

**76. Why is `key` important for performance?**
It lets React match items instead of recreating them.

## Behavioral / scenario

**77. “The UI doesn’t update after I push to an array.”**
You mutated state. Return a new array.

**78. “My effect runs twice in development.”**
StrictMode is checking cleanup. Fix the cleanup, do not remove StrictMode.

**79. “My fetch returns stale data.”**
Race condition. Abort or ignore stale responses.

**80. “My component re-renders forever.”**
You set state during render, or an effect updates a dependency it also reads.

**81. “useSelector causes too many renders.”**
The selector returns a new object/array each time. Select raw data or memoize.

**82. “Context value is undefined.”**
The consumer is outside the provider, or the default shape is wrong.

**83. “Route shows every page.”**
The layout renders page components instead of `<Outlet />`.

**84. “`/` doesn’t match.”**
Use `index`, not `path="home"`.

**85. “Redux state shape is wrong.”**
Check the keys in `configureStore({ reducer: {...} })`. The slice’s state is
nested under that key.

## Last-minute checklist

- [ ] State is a snapshot; updater form for previous-state updates.
- [ ] Effects have honest dependencies and cleanup.
- [ ] Context value changes re-render all consumers.
- [ ] `Outlet` is the child-route hole.
- [ ] Params are strings.
- [ ] Redux: dispatch → reducer → store → selector → render.
- [ ] Immer is only for slice reducers.
- [ ] Async: loading, error, abort, cleanup.
- [ ] `fetch` does not throw on 404.
- [ ] Keys are stable ids.
