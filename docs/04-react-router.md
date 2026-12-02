# 04 — React Router

React Router maps a URL to a tree of components. It is a client-side router:
clicking a `<Link>` changes the URL without a full page reload.

## 1. The pieces

| Piece | Job |
| --- | --- |
| `createBrowserRouter(routes)` | Builds the router object from a route tree |
| `RouterProvider` | Renders the router and keeps it in sync with the URL |
| `Route` | One URL pattern + one element |
| `Outlet` | Where a child route renders inside a parent route |
| `index` | The default child at the parent's exact path |
| `Link` / `NavLink` | Client-side navigation / active-link styling |
| `useParams` | Reads dynamic segments like `:userid` |
| `useSearchParams` | Reads/writes `?q=...` |
| `loader` | Fetches data before the route renders |
| `useLoaderData` | Reads what the loader returned |
| `errorElement` | UI for loader/render errors |
| `path="*"` | Catch-all 404 |

## 2. Route tree in this repo

```jsx
<Route path="/" element={<Layout />} errorElement={<ErrorPage />}>
  <Route index element={<Home />} />
  <Route path="about" element={<About />} />
  <Route path="contact" element={<Contact />} />
  <Route path="users" element={<Users />} />
  <Route path="users/:userid" element={<User />} />
  <Route path="github" element={<Github />} loader={githubInfoLoader} />
  <Route path="*" element={<NotFound />} />
</Route>
```

URLs:

| URL | Matched chain |
| --- | --- |
| `/` | `Layout` → `Home` (index) |
| `/about` | `Layout` → `About` |
| `/users` | `Layout` → `Users` |
| `/users/2` | `Layout` → `User` (`userid = "2"`) |
| `/github` | `Layout` → `Github` (loader runs first) |
| `/anything-else` | `Layout` → `NotFound` |

`Layout` renders `<Header />`, `<Outlet />`, `<Footer />`. The `Outlet` is the
hole where the matched child goes.

## 3. `src/App.jsx` line by line

```jsx
import {
  createBrowserRouter,
  createRoutesFromElements,
  Route,
  RouterProvider,
} from "react-router-dom";
```

- `createBrowserRouter` uses the HTML5 history API (`pushState`).
- `createRoutesFromElements` converts JSX `<Route>` elements into the route
  objects the router expects.
- `Route` is a config component. It does not render a page itself.
- `RouterProvider` is the component that actually renders the router.

```jsx
const router = createBrowserRouter(
  createRoutesFromElements(
    <Route path="/" element={<Layout />} errorElement={<ErrorPage />}>
      ...
    </Route>
  )
);
```

- `path="/"` is the parent route.
- `element={<Layout />}` is the shell.
- `errorElement={<ErrorPage />}` catches errors from this route and its
  children.
- The router object is created **once** at module scope, not inside `App`.
  Re-creating it on every render would reset navigation state.

```jsx
function App() {
  return <RouterProvider router={router} />;
}
```

- `App` is now just the provider for the router.
- `main.jsx` still mounts `<App />` once.

## 4. `src/Layout.jsx`

```jsx
<Header />
<main>
  <Outlet />
</main>
<Footer />
```

- `Header` and `Footer` stay mounted across route changes.
- `Outlet` swaps the child page.
- The original bug: `Layout` rendered `<Home />`, `<About />`, and `<Contact />`
  directly, so every URL showed all three. Only the shell belongs here.

## 5. `index` vs `path`

```jsx
<Route path="/" element={<Layout />}>
  <Route index element={<Home />} />
  <Route path="home" element={<Home />} />
</Route>
```

- `index` matches the parent path exactly: `/`.
- `path="home"` matches `/home`.
- If you want `/` to work, use `index`, not `path="home"`.

## 6. Dynamic params

Route:

```jsx
<Route path="users/:userid" element={<User />} />
```

Component:

```jsx
const { userid } = useParams(); // { userid: "2" }
```

Important:

- Param values are **strings**. Compare with `String(user.id) === userid`.
- The param name in the route and the destructured name must match.
- `:userid` is one segment; it does not match `/users/2/posts`.

`src/components/User/User.jsx`:

```jsx
const { userid } = useParams();
const user = users.find((item) => String(item.id) === userid);
```

Naming:

```text
users  = the array (plural)
user   = one object from the array (singular)
userid = the URL segment (a string)
```

## 7. Search params

`src/components/Users/Users.jsx`:

```jsx
const [searchParams, setSearchParams] = useSearchParams();
const query = searchParams.get("q") ?? "";

<input
  value={query}
  onChange={(event) => {
    const next = event.target.value;
    setSearchParams(next ? { q: next } : {});
  }}
/>;
```

- `searchParams` is a `URLSearchParams`.
- `get("q")` returns `string | null`.
- `setSearchParams({ q: "ada" })` updates the URL to `/users?q=ada`.
- Because the query lives in the URL, refresh/share/bookmark works.
- Do not also copy it into `useState`; that creates two sources of truth.

## 8. `Link` vs `NavLink`

```jsx
<Link to="/users">Users</Link>
```

- Renders an `<a>` but intercepts the click and uses the router.
- No full page reload.

```jsx
<NavLink
  to="/"
  end
  className={({ isActive }) => (isActive ? "active" : "")}
>
  Home
</NavLink>
```

- `NavLink` gives you `isActive`.
- `end` makes `/` active only on `/`, not on every route.
- Without `end`, the Home link would be active on `/about`, `/users`, etc.

## 9. Loaders

`src/components/Github/Github.jsx`:

```jsx
export async function githubInfoLoader() {
  const response = await fetch("https://api.github.com/users/kodejeet");

  if (!response.ok) {
    throw new Error(`GitHub request failed: ${response.status}`);
  }

  return response.json();
}
```

Route:

```jsx
<Route path="github" element={<Github />} loader={githubInfoLoader} />
```

Component:

```jsx
const data = useLoaderData();
```

Why use a loader?

- The fetch starts **before** the component renders.
- The component receives data as a prop-like value.
- No `useEffect`, no `loading` state, no race condition in the component.
- If the loader throws, the nearest `errorElement` renders.
- React Router can show a pending UI with `useNavigation()`.

## 10. Errors and 404

```jsx
<Route path="/" element={<Layout />} errorElement={<ErrorPage />}>
```

- A loader error or render error renders `ErrorPage`.
- `useRouteError()` returns the error.
- `isRouteErrorResponse(error)` distinguishes a router response (404, 401,
  etc.) from a thrown `Error`.

```jsx
<Route path="*" element={<NotFound />} />
```

- `*` catches every URL that did not match a route.
- Put it last for readability; ranking is handled by the router.

## 11. Navigation state

Useful hooks:

```jsx
const navigation = useNavigation();
if (navigation.state === "loading") return <Spinner />;
```

```jsx
const navigate = useNavigate();
navigate("/users");
navigate(-1); // back
```

```jsx
const location = useLocation();
console.log(location.pathname, location.search);
```

## 12. Common router mistakes

| Mistake | Result | Fix |
| --- | --- | --- |
| Rendering pages inside `Layout` | every route shows every page | render only `<Outlet />` |
| `path="home"` instead of `index` | `/` does not match | use `index` |
| Missing `end` on `/` | Home is always active | add `end` |
| Param compared to number | no match | `String(id) === param` |
| Recreating router in `App` | navigation state resets | create once at module scope |
| `Link to="#"` | not real navigation | use a real path or button |
| Loader throws raw string | poor error UI | throw `Error` / `Response` |
| Search term in both URL and state | they drift | URL is the source of truth |

## Checkpoint questions

1. What does `<Outlet />` do?
2. `index` vs `path="home"`?
3. How do you read `/users/42`?
4. Why are params strings?
5. What does `useSearchParams` give you?
6. `Link` vs `NavLink`?
7. When does a loader run?
8. How does `errorElement` work?
9. What does `path="*"` do?
10. Why create the router outside the component?
