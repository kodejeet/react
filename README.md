# React learning notes

A hands-on React revision repo: twelve small apps, one hand-written renderer,
deep-dive notes for every weak spot, and dependency-free practice problems with
separate solutions.

The app folders are the notes. Each one is small enough to read in one sitting,
and each `README.md` walks through the files, the imports, the data flow, and
the traps. The `docs/` folder is the topic-first version of the same material.

---

## Start here

| If you are confused about… | Read this |
| --- | --- |
| how React renders at all | [`docs/00-react-mental-model.md`](docs/00-react-mental-model.md) |
| state, batching, `setState` | [`docs/01-state.md`](docs/01-state.md) |
| hooks and custom hooks | [`docs/02-hooks.md`](docs/02-hooks.md) |
| Context API | [`docs/03-context.md`](docs/03-context.md) |
| React Router | [`docs/04-react-router.md`](docs/04-react-router.md) |
| Redux / Redux Toolkit | [`docs/05-redux-toolkit.md`](docs/05-redux-toolkit.md) |
| `fetch`, loading, errors, races | [`docs/06-async-and-apis.md`](docs/06-async-and-apis.md) |
| interview answers | [`docs/07-interview-questions.md`](docs/07-interview-questions.md) |
| names like `user` vs `users` | [`docs/08-glossary-and-naming.md`](docs/08-glossary-and-naming.md) |

The docs index with the full reading order is [`docs/README.md`](docs/README.md).

---

## The repo in one screen

```text
react/
├── 01react/                 Create React App, first component, fragments
├── 01viteReact/             Vite + JSX, expressions, comments
├── 02counter/               useState, batching, updater functions
├── 03tailwindcssprops/      props, lists, keys, Tailwind v4
├── 04bgChanger/             events, inline styles, state -> render
├── 05passwordGenerator/     useRef, useCallback, useEffect, controlled inputs
├── 06currencyConverter/     custom hook, fetch, AbortController, loading/error
├── 07reactRouter/           routes, params, search params, loaders, errors, 404
├── 08minicontext/           createContext, provider, useContext
├── 09themeSwitcher/         context + effect + localStorage + dark mode
├── 10todoContextLocal/      CRUD context, immutable updates, custom storage hook
├── reduxToolkitTodo/        two slices: sync todos + async users (thunk/adapter)
├── customReact/             createElement + render from scratch
├── docs/                    topic deep dives (start here when stuck)
├── practice/                exercises (start here to test yourself)
├── solutions/               worked answers
└── lib/harness.js           tiny test harness used by both
```

---

## Revision paths

### 1. “I have an interview next week”

Read these in order, then do the matching practice file:

1. [`docs/00-react-mental-model.md`](docs/00-react-mental-model.md)
2. [`docs/01-state.md`](docs/01-state.md) + `practice/basics/02-state-and-batching.js`
3. [`docs/02-hooks.md`](docs/02-hooks.md) + `practice/basics/05-hooks-and-custom-hooks.js`
4. [`docs/03-context.md`](docs/03-context.md) + `practice/advanced/01-context-and-reducers.js`
5. [`docs/04-react-router.md`](docs/04-react-router.md) + `practice/advanced/02-routing.js`
6. [`docs/05-redux-toolkit.md`](docs/05-redux-toolkit.md) + `practice/advanced/05-redux-toolkit.js`
7. [`docs/06-async-and-apis.md`](docs/06-async-and-apis.md) + `practice/advanced/04-async-data-and-errors.js`
8. [`docs/07-interview-questions.md`](docs/07-interview-questions.md) — answer out loud

### 2. “I want to understand the code, not memorize”

Start with the project that scares you:

| Topic | Project to read | Deep dive |
| --- | --- | --- |
| Redux | [`reduxToolkitTodo`](reduxToolkitTodo/README.md) | [`docs/05-redux-toolkit.md`](docs/05-redux-toolkit.md) |
| Context | [`08minicontext`](08minicontext/README.md) → [`09themeSwitcher`](09themeSwitcher/README.md) → [`10todoContextLocal`](10todoContextLocal/README.md) | [`docs/03-context.md`](docs/03-context.md) |
| Router | [`07reactRouter`](07reactRouter/README.md) | [`docs/04-react-router.md`](docs/04-react-router.md) |
| APIs | [`06currencyConverter`](06currencyConverter/README.md) | [`docs/06-async-and-apis.md`](docs/06-async-and-apis.md) |
| Hooks | [`05passwordGenerator`](05passwordGenerator/README.md) | [`docs/02-hooks.md`](docs/02-hooks.md) |
| State | [`02counter`](02counter/README.md) | [`docs/01-state.md`](docs/01-state.md) |

Each project README has: a 30-second card, a file/import map, a line-by-line
walkthrough, common mistakes, interview questions, and exercises.

### 3. “I learn by building”

Follow [`ROADMAP.md`](ROADMAP.md). It is an ordered checklist with checkpoints
and a suggested seven-week pace.

---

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

---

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

| App | Extra thing to try |
| --- | --- |
| `02counter` | click Add once; it goes +4 |
| `05passwordGenerator` | drag the slider; the password regenerates |
| `06currencyConverter` | switch currencies quickly and watch loading/abort |
| `07reactRouter` | visit `/users`, `/users/2`, `/users?q=ada`, `/github`, `/nope` |
| `08minicontext` | log in, then move `<Profile />` outside the provider |
| `09themeSwitcher` | toggle, refresh, inspect `<html class="...">` |
| `10todoContextLocal` | add/edit/delete, refresh; then corrupt `localStorage` |
| `reduxToolkitTodo` | add todos, refresh users, open Redux DevTools |

---

## Conventions used in this repo

- Comments explain **why**, not what the line does.
- Bugs are fixed in place and documented in the project README, so the folder
  shows the correct version and still teaches the trap.
- Plural names are collections (`users`, `todos`); singular names are one item
  (`user`, `todo`). See [`docs/08-glossary-and-naming.md`](docs/08-glossary-and-naming.md).
- Practice files use `throw new Error("TODO: ...")` so an unimplemented
  function fails loudly instead of returning `undefined`.
- Solutions follow the existing naming style:
  `solutions/<track>/<name>.solutions.js`.

---

## Requirements

- Node 18+ (the repo is tested with Node 24).
- npm only for the app folders.
- No build step, bundler, or dependency for `practice/`, `solutions/`, or
  `customReact/demo.js`.

---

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
