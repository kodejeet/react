# 07 · React Router — routes, params, loaders, errors

A multi-page app built from one route tree. This is the project to read before
any interview question about `Outlet`, params, or loaders.

**Deep dive:** [`../docs/04-react-router.md`](../docs/04-react-router.md)

---

## 30-second revision card

```text
createBrowserRouter(routes)       -> router object
createRoutesFromElements(<Route>) -> route tree
<RouterProvider router={router}>  -> renders it
<Route path="/" element={<Layout/>}>
  <Route index element={<Home/>} />          -> "/"
  <Route path="users" element={<Users/>} />  -> "/users"
  <Route path="users/:userid" element={<User/>} /> -> "/users/2"
  <Route path="*" element={<NotFound/>} />   -> 404
</Route>
```

`Layout`:

```jsx
<Header />
<Outlet />   {/* the matched child renders here */}
<Footer />
```

`user` vs `users`:

```text
users  = the array of all users
user   = one user object
userid = the URL param (a string)
```

---

## File map

```text
src/
├── main.jsx                         mounts <App />
├── App.jsx                          creates the router
├── Layout.jsx                       Header + Outlet + Footer
├── data/users.js                    local user list
└── components/
    ├── Header/Header.jsx            Link / NavLink
    ├── Home/Home.jsx                index route
    ├── About/About.jsx
    ├── Contact/Contact.jsx
    ├── Users/Users.jsx              list + useSearchParams
    ├── User/User.jsx                detail + useParams
    ├── Github/Github.jsx            loader + useLoaderData
    ├── ErrorPage/ErrorPage.jsx      useRouteError
    └── NotFound/NotFound.jsx        path="*"
```

| Name | Comes from |
| --- | --- |
| `createBrowserRouter`, `createRoutesFromElements`, `Route`, `RouterProvider`, `Outlet`, `Link`, `NavLink`, `useParams`, `useSearchParams`, `useLoaderData`, `useRouteError` | `react-router-dom` |
| `users` | `../data/users.js` |
| `githubInfoLoader` | `./components/Github/Github.jsx` |

---

## URL map

| URL | Rendered chain |
| --- | --- |
| `/` | `Layout` → `Home` (index) |
| `/about` | `Layout` → `About` |
| `/contact` | `Layout` → `Contact` |
| `/users` | `Layout` → `Users` |
| `/users/2` | `Layout` → `User` (`userid = "2"`) |
| `/users?q=ada` | `Layout` → `Users` filtered |
| `/github` | `Layout` → `Github` (loader first) |
| `/nope` | `Layout` → `NotFound` |

---

## Walkthrough

### `src/App.jsx`

```jsx
const router = createBrowserRouter(
  createRoutesFromElements(
    <Route path="/" element={<Layout />} errorElement={<ErrorPage />}>
      <Route index element={<Home />} />
      ...
    </Route>
  )
);
```

- `createBrowserRouter` uses the History API.
- `createRoutesFromElements` converts JSX `<Route>` into route objects.
- The parent route is the layout; children render inside its `Outlet`.
- `errorElement` catches loader/render errors from this route and its children.
- The router is created **once** at module scope. Recreating it inside `App`
  would reset navigation.

### `src/Layout.jsx`

```jsx
<Header />
<main><Outlet /></main>
<Footer />
```

- `Header`/`Footer` stay mounted across navigation.
- `Outlet` is the child-route hole.
- The original bug rendered `<Home />`, `<About />`, `<Contact />` here, so every
  route showed every page.

### `src/components/Users/Users.jsx`

```jsx
const [searchParams, setSearchParams] = useSearchParams();
const query = searchParams.get("q") ?? "";

const filteredUsers = users.filter((user) =>
  user.name.toLowerCase().includes(query.toLowerCase())
);

<input
  value={query}
  onChange={(event) => {
    const next = event.target.value;
    setSearchParams(next ? { q: next } : {});
  }}
/>;
```

- `users` is the array.
- `user` is one item inside the filter.
- The search term lives in the URL, so refresh/share works.
- `setSearchParams({ q: "ada" })` changes `/users` to `/users?q=ada`.

```jsx
<Link to={`/users/${user.id}`}>{user.name}</Link>
```

- `Link` navigates without a full page reload.
- `user.id` builds the dynamic URL.

### `src/components/User/User.jsx`

```jsx
const { userid } = useParams();
const user = users.find((item) => String(item.id) === userid);
```

- `useParams()` returns `{ userid: "2" }`.
- Param values are **strings**; compare with `String(id)`.
- `users` is the collection; `user` is the match.
- If no match, render a “not found” view with a link back.

### `src/components/Github/Github.jsx`

```jsx
export async function githubInfoLoader() {
  const response = await fetch("https://api.github.com/users/kodejeet");
  if (!response.ok) throw new Error(`GitHub request failed: ${response.status}`);
  return response.json();
}
```

```jsx
const data = useLoaderData();
```

- The loader runs before the component renders.
- No `useEffect`, no loading state in the component.
- If the loader throws, `errorElement` renders.
- `useNavigation()` can show a pending UI.

### `src/components/Header/Header.jsx`

```jsx
<NavLink to="/" end className={({ isActive }) => ...}>Home</NavLink>
```

- `NavLink` provides `isActive`.
- `end` makes `/` active only on `/`, not on every route.
- Without `end`, Home is always highlighted.

### `src/components/ErrorPage/ErrorPage.jsx`

```jsx
const error = useRouteError();
const message = isRouteErrorResponse(error)
  ? `${error.status} ${error.statusText}`
  : error?.message ?? "Something went wrong";
```

- `useRouteError()` returns the thrown error/response.
- `isRouteErrorResponse` distinguishes a router response from a JS error.

---

## Common mistakes

| Mistake | Symptom | Fix |
| --- | --- | --- |
| Pages rendered in `Layout` | every route shows every page | only `<Outlet />` |
| `path="home"` instead of `index` | `/` does not match | use `index` |
| Missing `end` on `/` | Home always active | add `end` |
| Param compared to number | no match | `String(id) === param` |
| Router created in `App` | navigation resets | create once at module scope |
| `Link to="#"` | fake navigation | real path or button |
| Search term in state + URL | they drift | URL is the source of truth |
| Loader throws a string | poor error UI | throw `Error`/`Response` |

---

## Interview questions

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

Answers: [`../docs/04-react-router.md`](../docs/04-react-router.md).

---

## Exercises

1. Add a `/users/:userid/posts` nested route with its own `Outlet`.
2. Add a loader that fetches `/users` from JSONPlaceholder.
3. Add `useNavigation()` to show a pending spinner.
4. Add a 404 for an unknown user id.
5. Add a `?sort=name` search param and sort the list.
6. Add a “back” button with `useNavigate()`.

---

## Run it

```bash
cd 07reactRouter
npm install
npm run dev
```

Try `/`, `/users`, `/users/2`, `/users?q=ada`, `/github`, and `/nope`.
