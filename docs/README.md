# Deep dives

These are the revision notes. Each file explains one topic from the ground up,
then points at the exact project files that use it.

If you only have 30 minutes, read:

1. `05-redux-toolkit.md` — the longest and most detailed.
2. `03-context.md` — context, custom hooks, and provider patterns.
3. `04-react-router.md` — routes, `Outlet`, params, loaders.
4. `07-interview-questions.md` — rapid-fire answers.

## Index

| File | What it explains | Code to read next |
| --- | --- | --- |
| [00-react-mental-model.md](./00-react-mental-model.md) | How React renders, what props/state/elements are, how to read any file | `01react`, `01viteReact`, `customReact` |
| [01-state.md](./01-state.md) | State snapshots, batching, updater functions, derived state, immutability | `02counter`, `05passwordGenerator`, `10todoContextLocal` |
| [02-hooks.md](./02-hooks.md) | `useState`, `useEffect`, `useRef`, `useMemo`, `useCallback`, `useReducer`, custom hooks | `05passwordGenerator`, `06currencyConverter`, `10todoContextLocal` |
| [03-context.md](./03-context.md) | `createContext`, provider, consumer, default values, re-renders, context + reducer | `08minicontext`, `09themeSwitcher`, `10todoContextLocal` |
| [04-react-router.md](./04-react-router.md) | Route trees, `Outlet`, index routes, params, search params, loaders, errors, 404 | `07reactRouter` |
| [05-redux-toolkit.md](./05-redux-toolkit.md) | Store, slice, action, reducer, selector, thunk, entity adapter, Immer, full file walkthrough | `reduxToolkitTodo` |
| [06-async-and-apis.md](./06-async-and-apis.md) | Fetch lifecycle, loading/error, abort, race conditions, retry, error boundaries, Suspense | `06currencyConverter`, `reduxToolkitTodo` |
| [07-interview-questions.md](./07-interview-questions.md) | Questions and model answers, grouped by topic | All projects |
| [08-glossary-and-naming.md](./08-glossary-and-naming.md) | Terms and naming conventions, especially `user` vs `users` | All projects |

## How to use a deep dive

1. Read the “mental model” section first. Do not memorize syntax yet.
2. Read the code walkthrough with the real file open beside it.
3. Answer the checkpoint questions without looking.
4. Run the matching practice file in `../practice/`.
5. Come back the next day and explain the topic out loud in 2 minutes.

## The one diagram to remember

```text
event handler
    |
    v
setState / dispatch
    |
    v
React schedules a render
    |
    v
component functions run again with new props/state
    |
    v
React compares the new tree with the previous tree (reconciliation)
    |
    v
only the changed DOM nodes are committed
```

Redux adds one loop to the middle:

```text
dispatch(action)
    |
    v
reducer(previousState, action) -> nextState
    |
    v
store notifies subscribers
    |
    v
useSelector re-runs its selector, component re-renders if the selected value changed
```
