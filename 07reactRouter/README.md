# 07 · React Router

A multi-page app built from one router config. This folder has the most
“framework” surface area, so the comments in `src/App.jsx` are the main notes.

## What this project teaches

- `createBrowserRouter` + `createRoutesFromElements` build the route tree.
- A layout route renders the shell (`Header`, `Footer`) and `<Outlet />`.
  **`<Outlet />` is where the matched child renders.** The original `Layout`
  also rendered `Home`, `About`, and `Contact`, so every URL showed every page.
- `index` renders at the parent path (`/`), while `path="home"` would only
  match `/home`.
- Dynamic segments: `path="user/:userid"` + `useParams()`.
- `loader` fetches **before** the component renders. `useLoaderData()` reads
  the result; no `useEffect` and no loading state.
- `errorElement` catches loader and render errors.
- `path="*"` is the 404 route.
- `NavLink` gives an `isActive` flag. Use `end` on `/` so it is not active on
  every route.

## Files

| File | Purpose |
| --- | --- |
| `src/App.jsx` | Router config and `RouterProvider` |
| `src/Layout.jsx` | Shell with `<Outlet />` |
| `src/components/Header/Header.jsx` | `Link` / `NavLink` navigation |
| `src/components/User/User.jsx` | `useParams()` |
| `src/components/Github/Github.jsx` | Route loader + `useLoaderData()` |
| `src/components/ErrorPage/ErrorPage.jsx` | `useRouteError()` |
| `src/components/NotFound/NotFound.jsx` | `*` route |

## Run it

```bash
cd 07reactRouter
npm install
npm run dev
```

Try `/`, `/about`, `/user/42`, `/github`, and `/nope`.

## Bugs fixed

- `Layout` rendered page components outside `<Outlet />`.
- `main.jsx` used `path="home"` with no index route, so `/` did not match.
- `Github.jsx` had `import { data } from "react-router-dom"`; no such export.
- The Home `NavLink` was active on every route because it lacked `end`.
- Invalid DOM props (`for`, `stroke-linecap`, `stroke-width`) were corrected to
  `htmlFor`, `strokeLinecap`, `strokeWidth`.

## Exercises

1. Add a `/users` page that lists users and links to `/user/:id`.
2. Add a `loader` that fetches a user by id and a pending UI with
   `useNavigation()`.
3. Add a search page that reads `?q=` with `useSearchParams`.
4. Add a nested `/settings/profile` route with its own outlet.
