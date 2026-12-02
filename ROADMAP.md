# Roadmap

An ordered path through the repo. Each step is one project README plus its
practice file. Check a box when you can explain the idea without looking.

Topic-first notes live in [`docs/`](docs/README.md). If a project README feels
too detailed, read the matching deep dive first, then come back.

## How to use this file

1. Read the project's `README.md`.
2. Open the source files listed there and trace the data flow.
3. Run the app and break it on purpose. Change a dependency array, remove a
   `key`, pass the wrong prop. Read the error.
4. Do the practice file for the same topic **before** opening the solution.
5. Do the exercises at the bottom of the project README.
6. Move on only when you can answer the checkpoint questions.

---

## Stage 1 — Rendering and state (week 1)

- [ ] `01react` — components, JSX, fragments, capital letters ([mental model](docs/00-react-mental-model.md))
  - Checkpoint: why does `<test />` render nothing?
- [ ] `01viteReact` — Vite, JSX expressions, comments
  - Checkpoint: where does `{username}` get evaluated?
- [ ] `practice/basics/01-elements-and-jsx.js`
- [ ] `02counter` — `useState`, batching, updater functions ([state](docs/01-state.md))
  - Checkpoint: why is `setCounter(counter + 1)` four times only +1?
- [ ] `practice/basics/02-state-and-batching.js`
- [ ] `04bgChanger` — events, inline styles, state → render
  - Checkpoint: why is `style={{ backgroundColor: color }}` an object?

## Stage 2 — Data flow and composition (week 2)

- [ ] `03tailwindcssprops` — props, defaults, lists, keys, purity
  - Checkpoint: why is the array index a bad key for a reorderable list?
- [ ] `practice/basics/03-props-and-composition.js`
- [ ] `05passwordGenerator` — `useRef`, `useCallback`, `useEffect`,
  controlled inputs ([hooks](docs/02-hooks.md))
  - Checkpoint: why does the generator effect depend on the callback?
- [ ] `08minicontext` — `createContext`, provider, `useContext` ([context](docs/03-context.md))
  - Checkpoint: when is the context default value used?
- [ ] `practice/basics/05-hooks-and-custom-hooks.js`

## Stage 3 — Effects and async data (week 3)

- [ ] `06currencyConverter` — custom hook, fetch, abort, loading, error ([async](docs/06-async-and-apis.md))
  - Checkpoint: what happens without the `AbortController` cleanup?
- [ ] `practice/basics/04-effects-and-lifecycle.js`
- [ ] `practice/advanced/04-async-data-and-errors.js`

## Stage 4 — Context at scale (week 4)

- [ ] `09themeSwitcher` — context + effect + `localStorage` + dark mode ([context](docs/03-context.md))
  - Checkpoint: why does the class go on `<html>`?
- [ ] `10todoContextLocal` — CRUD, immutable updates, persistence ([context](docs/03-context.md))
  - Checkpoint: why wrap `JSON.parse` in `try/catch`?
- [ ] `practice/advanced/01-context-and-reducers.js`

## Stage 5 — Routing (week 5)

- [ ] `07reactRouter` — nested routes, `Outlet`, params, loaders, errors, 404 ([router](docs/04-react-router.md))
  - Checkpoint: what is the difference between `index` and `path="home"`?
  - Checkpoint: when does a loader run, and where does its data go?
- [ ] `practice/advanced/02-routing.js`

## Stage 6 — State management (week 6)

- [ ] `reduxToolkitTodo` — `configureStore`, `createSlice`, Immer,
  `useSelector`, `useDispatch` ([Redux](docs/05-redux-toolkit.md))
  - Checkpoint: why is mutating `state` allowed inside a slice reducer?
  - Checkpoint: why can a selector returning a new array cause extra renders?
- [ ] `practice/advanced/05-redux-toolkit.js`
- [ ] `practice/advanced/03-performance-and-memo.js`

## Stage 7 — Under the hood (week 7)

- [ ] `customReact` — `createElement`, `render`, function components, events,
  fake DOM test
  - Checkpoint: why does React use text nodes instead of `innerHTML`?
  - Checkpoint: what does a real renderer do that this toy does not?
- [ ] Re-read `02counter` and `10todoContextLocal` after writing the renderer.
  The hooks make more sense once you have seen a render function.

---

## Interview checklist

You should be able to explain, with a small example:

- [ ] Element vs component vs instance
- [ ] JSX → `createElement` → element object
- [ ] State batching and updater functions
- [ ] Derived state vs stored state
- [ ] Controlled vs uncontrolled inputs
- [ ] Why `key` exists and why index keys break reorders
- [ ] Effect dependencies, cleanup, and the stale closure problem
- [ ] `useMemo` / `useCallback` / `React.memo` and when they do **not** help
- [ ] Context re-render behaviour and how to split providers
- [ ] `useReducer` vs `useState`
- [ ] Redux data flow: dispatch → reducer → store → subscribers
- [ ] Why Redux reducers must be pure, and how Immer hides the mutation
- [ ] `useSelector` equality and memoized selectors
- [ ] Nested routes, `Outlet`, params, loaders, error boundaries
- [ ] Race conditions in `useEffect` fetches and how to cancel them
- [ ] Error boundaries catch render errors, not event handler errors
- [ ] Suspense: throwing a promise and reading a resource
- [ ] Reconciliation at a high level: same type → update, different type →
  replace, keys → identity

## Suggested pace

| Week | Focus | Deliverable |
| --- | --- | --- |
| 1 | Rendering + state | Counter and background changer working; basics 01–02 done |
| 2 | Props + hooks | Password generator working; basics 03, 05 done |
| 3 | Effects + async | Currency converter handles loading/error; basics 04 + advanced 04 |
| 4 | Context | Theme switcher and todo app; advanced 01 |
| 5 | Routing | Router app with 404 and loader; advanced 02 |
| 6 | Redux + perf | Redux todo; advanced 03 and 05 |
| 7 | Internals | `customReact/demo.js` passes; interview checklist reviewed |

If a week feels full, split it. The point is depth, not speed.

## When you get stuck

1. Re-read the comments in the source file. They explain the trap.
2. Run the matching solution and compare **behaviour**, not lines.
3. Add a `console.log` in an event handler or effect (not in render).
4. Write the smallest reproduction: one component, one state value, one
   button.
5. Ask: which render is this closure from? Most React bugs are stale closures
   or missing dependencies.
