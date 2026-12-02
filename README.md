# React learning notes

A hands-on React path: twelve small apps, one hand-written renderer, and
dependency-free practice problems with separate solutions.

The app folders are the notes. Each one is small enough to read in one sitting,
and each `README.md` explains the idea, the gotchas, and exercises. The
`practice/` folder tests the logic behind React patterns as plain JavaScript,
so you can run it with `node` and no install.

## Structure

```
react/
├── 01react/                 Create React App, first component, fragments
├── 01viteReact/             Vite + JSX, expressions, comments
├── 02counter/               useState, batching, updater functions
├── 03tailwindcssprops/      props, lists, keys, Tailwind v4
├── 04bgChanger/             events, inline styles, state → render
├── 05passwordGenerator/     useRef, useCallback, useEffect, controlled inputs
├── 06currencyConverter/     custom hook, fetch, AbortController, loading/error
├── 07reactRouter/           nested routes, params, loaders, errors, 404
├── 08minicontext/           createContext, provider, useContext
├── 09themeSwitcher/         context + effect + localStorage + dark mode
├── 10todoContextLocal/      CRUD context, immutable updates, persistence
├── reduxToolkitTodo/        configureStore, createSlice, useSelector/dispatch
├── customReact/             createElement + render from scratch
├── practice/                exercises (start here)
├── solutions/               worked answers
└── lib/harness.js           tiny test harness used by both
```

## Reading order

`ROADMAP.md` has the full checklist and a suggested schedule. The short
version:

1. **Rendering and state** — `01react` → `01viteReact` → `02counter` →
   `04bgChanger`
2. **Data flow** — `03tailwindcssprops` → `05passwordGenerator`
3. **Effects and async** — `06currencyConverter`
4. **Composition** — `08minicontext` → `09themeSwitcher` →
   `10todoContextLocal`
5. **Routing** — `07reactRouter`
6. **State management** — `reduxToolkitTodo`
7. **Under the hood** — `customReact`

## Practice problems

Each practice file is a set of `TODO` functions plus tests. The matching
solution has the same tests and working implementations.

```bash
# run an exercise: it should fail until you implement the TODOs
node practice/basics/01-elements-and-jsx.js

# check your work against the reference solution
node solutions/basics/01-elements-and-jsx.solutions.js
```

An untouched practice file prints `0 passed, N failed`. A finished solution
prints `N passed, 0 failed`. Every file uses the shared harness in
`lib/harness.js`, never imports React, and never needs `npm install`.

### Basics track

| File | Topics |
| --- | --- |
| `basics/00-how-to-use.js` | Workflow and checklist (read first) |
| `basics/01-elements-and-jsx.js` | `createElement`, elements vs components, children, keys |
| `basics/02-state-and-batching.js` | `useState`, batching, updater functions, derived state |
| `basics/03-props-and-composition.js` | props, defaults, composition, children, controlled inputs |
| `basics/04-effects-and-lifecycle.js` | effects, cleanup, dependencies, timers, subscriptions |
| `basics/05-hooks-and-custom-hooks.js` | `useRef`, `useMemo`, `useCallback`, custom hooks, reducers |

### Advanced track

| File | Topics |
| --- | --- |
| `advanced/01-context-and-reducers.js` | context, reducer stores, `combineReducers`, selectors, middleware |
| `advanced/02-routing.js` | URL parsing, params, nested matches, ranking, loaders |
| `advanced/03-performance-and-memo.js` | stable keys, memoization, LRU, virtualization, lazy loading |
| `advanced/04-async-data-and-errors.js` | timeouts, retries, backoff, stale requests, Suspense, error boundaries |
| `advanced/05-redux-toolkit.js` | slices, entity adapters, async thunks, request lifecycle |

## Running the apps

Each app folder has its own `package.json` and is independent. `node_modules`
is not committed.

```bash
cd 02counter
npm install
npm run dev
```

`01react` uses Create React App, so it uses `npm start` instead of
`npm run dev`. Every other app uses Vite.

## Conventions used in this repo

- Comments explain **why**, not what the line does.
- Bugs are fixed in place and documented in the project README, so the folder
  shows the correct version and still teaches the trap.
- Practice files use `throw new Error("TODO: ...")` so an unimplemented
  function fails loudly instead of returning `undefined`.
- Solutions follow the existing naming style:
  `solutions/<track>/<name>.solutions.js`.

## Requirements

- Node 18+ (the repo is tested with Node 24).
- npm only for the app folders.
- No build step, bundler, or dependency for `practice/`, `solutions/`, or
  `customReact/demo.js`.

## What is intentionally missing

These are good next topics once the repo is comfortable:

- TypeScript with React
- React Server Components and server rendering
- TanStack Query / SWR for server state
- Testing with Vitest + Testing Library
- Forms with React Hook Form + Zod
- Accessibility auditing
- Deployment (Vercel, Netlify, static hosting)

Add them as new practice files or new app folders rather than growing an
existing one past the point where it can be read in one sitting.
