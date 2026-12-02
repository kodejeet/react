# 09 · Theme switcher — context, effects, and `localStorage`

The theme is one string: `"light"` or `"dark"`. Context makes it readable from
any component, an effect syncs it to the DOM and to storage, and Tailwind's
`dark:` classes do the visual work.

**Deep dive:** [`../docs/03-context.md`](../docs/03-context.md) and
[`../docs/02-hooks.md`](../docs/02-hooks.md)

---

## 30-second revision card

```text
state:        themeMode = "light" | "dark"
provider:     value = { themeMode, lightTheme, darkTheme }
consumer:     const { themeMode, lightTheme, darkTheme } = useTheme()
effect:       document.documentElement.classList -> add themeMode
persistence:  localStorage.setItem("theme", themeMode)
initial:      saved value -> OS preference -> "light"
```

Data flow:

```text
checkbox change
  -> darkTheme() / lightTheme()
  -> setThemeMode("dark")
  -> App re-renders
  -> provider value changes
  -> ThemeBtn re-renders (checked)
  -> effect runs
  -> <html class="dark">
  -> Tailwind dark: styles apply
  -> localStorage updated
```

---

## File map

```text
src/
├── main.jsx                    mounts <App /> in StrictMode
├── App.jsx                     state + effect + provider
├── index.css                   Tailwind + base colours
├── contexts/
│   └── theme.js                createContext + useTheme + provider alias
└── components/
    ├── ThemeBtn.jsx            controlled checkbox
    └── Card.jsx                consumes dark: classes
```

| Name | Comes from |
| --- | --- |
| `useState`, `useEffect`, `createContext`, `useContext` | `react` |
| `ThemeProvider` | `./contexts/theme.js` |
| `useTheme` | `./contexts/theme.js` |
| `ThemeBtn`, `Card` | `./components/...` |

---

## Walkthrough

### `src/contexts/theme.js`

```jsx
export const ThemeContext = createContext({
  themeMode: "light",
  lightTheme: () => {},
  darkTheme: () => {},
});

export const ThemeProvider = ThemeContext.Provider;

export default function useTheme() {
  return useContext(ThemeContext);
}
```

- `createContext(defaultValue)` creates the channel. The argument is **not**
  initial state; it is only used when no provider is above the consumer.
- The default object mirrors the real API (`themeMode` + two functions), so a
  consumer outside the provider does not crash with
  `lightTheme is not a function`.
- `ThemeProvider` is just an alias. `App` can write
  `<ThemeProvider value={...}>` instead of `<ThemeContext.Provider>`.
- `useTheme()` is a custom hook wrapping `useContext`. Consumers import one
  function instead of the context object, so the storage mechanism can change
  later without touching every component.

### `src/App.jsx`

```jsx
const STORAGE_KEY = "theme";
```

- One constant so the read and write cannot drift apart.

```jsx
function getInitialTheme() {
  if (typeof window === "undefined") return "light";

  const saved = window.localStorage.getItem(STORAGE_KEY);
  if (saved === "light" || saved === "dark") return saved;

  return window.matchMedia?.("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}
```

- `typeof window === "undefined"` guards server rendering, where `window` does
  not exist.
- The saved value is validated. A corrupt value like `"blue"` is ignored.
- If nothing is saved, the OS preference is the first-visit default.
- `matchMedia?.(...)` uses optional chaining so old environments do not crash.

```jsx
const [themeMode, setThemeMode] = useState(getInitialTheme);
```

- Passing the **function** (not `getInitialTheme()`) is a lazy initializer.
- React calls it once on mount. Calling it inline would read storage on every
  render.

```jsx
const lightTheme = () => setThemeMode("light");
const darkTheme = () => setThemeMode("dark");
```

- Actions are plain functions. The state lives in `useState`, not in context.
- Context only transports the state and the actions.

```jsx
useEffect(() => {
  const root = document.documentElement;
  root.classList.remove("light", "dark");
  root.classList.add(themeMode);
  window.localStorage.setItem(STORAGE_KEY, themeMode);
}, [themeMode]);
```

- Runs after the render commits.
- `document.documentElement` is `<html>`, not `<body>`. Tailwind's `dark:`
  variant and the page background key off the root element.
- `remove("light", "dark")` clears the previous mode before adding the new one.
  Without it, both classes can be present and CSS order decides the winner.
- The write is idempotent: the same mode writes the same string.
- Dependency `[themeMode]`: the effect reads `themeMode`, so it must be listed.

```jsx
<ThemeProvider value={{ themeMode, lightTheme, darkTheme }}>
  ...
</ThemeProvider>
```

- The provider wraps every consumer.
- The value is a new object each render. That is fine here because `App` only
  re-renders when `themeMode` changes.
- In a large app, memoize it with `useMemo` or split data and actions into two
  contexts.

### `src/components/ThemeBtn.jsx`

```jsx
const { themeMode, lightTheme, darkTheme } = useTheme();

const onChangeBtn = (event) => {
  if (event.currentTarget.checked) darkTheme();
  else lightTheme();
};
```

- `event.currentTarget` is the input the handler is attached to.
- `checked` is a boolean.
- The handler calls context actions; it does not keep a local copy of the theme.

```jsx
<input
  type="checkbox"
  className="sr-only peer"
  onChange={onChangeBtn}
  checked={themeMode === "dark"}
/>
```

- `checked` makes it a **controlled** input.
- The source of truth is `themeMode`, so a refresh, OS change, or another
  component can update the toggle.
- `sr-only peer` hides the real checkbox but lets Tailwind style the sibling
  `<div>` from its state (`peer-checked:...`).
- Using `defaultChecked` here would let the UI drift from state.

### `src/components/Card.jsx`

- Pure presentation.
- `dark:bg-gray-800`, `dark:text-white`, etc. activate when `<html>` has the
  `dark` class.
- No props and no context: it does not need to know how the theme is stored.

---

## Why the class goes on `<html>`

Tailwind's `dark` variant compiles to a selector like:

```css
.dark .dark\:bg-gray-800 { background-color: ...; }
```

That selector matches any element inside an ancestor with `.dark`. Putting the
class on `<html>` covers the whole document, including `<body>` and portals.
Putting it on a single `<div>` would only theme that subtree.

---

## Gotchas

| Gotcha | Why it matters |
| --- | --- |
| `useState(getInitialTheme())` | Calls the function on every render; use `useState(getInitialTheme)` |
| Reading `localStorage` during render without a guard | Breaks server rendering |
| Forgetting to remove the old class | `light dark` can both be present |
| `defaultChecked` | Toggle UI and state drift apart |
| Keeping a local `isDark` in `ThemeBtn` | Two sources of truth |
| First-paint flash | React mounts after the first paint; add an inline script in `index.html` to set the class before the bundle loads |
| `matchMedia` read once | The app will not follow OS changes live unless you add a `change` listener |

First-paint fix (in `index.html`, before the module script):

```html
<script>
  const saved = localStorage.getItem("theme");
  const dark =
    saved === "dark" ||
    (!saved && matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.classList.add(dark ? "dark" : "light");
</script>
```

---

## Interview questions

1. Why does the class go on `<html>` instead of `<body>`?
2. What does `useState(getInitialTheme)` do differently from
   `useState(getInitialTheme())`?
3. When is a context default value used?
4. Why wrap `useContext` in `useTheme()`?
5. Why is the checkbox `checked` instead of `defaultChecked`?
6. Why does the effect list `themeMode` in its dependency array?
7. Why remove both classes before adding one?
8. Why does `ThemeBtn` re-render when the theme changes?
9. How would you add a third “system” option?
10. How would you avoid the first-paint flash?

Answers: [`../docs/03-context.md`](../docs/03-context.md),
[`../docs/02-hooks.md`](../docs/02-hooks.md), and
[`../docs/07-interview-questions.md`](../docs/07-interview-questions.md).

---

## Exercises

1. Follow OS changes live with a `matchMedia` `change` listener and cleanup.
2. Add a “system” option that stores `null` and resolves at render time.
3. Extract persistence into a `useLocalStorage` hook (see `10todoContextLocal`).
4. Add the inline script to `index.html` and confirm there is no flash.
5. Split the context into `ThemeModeContext` and `ThemeActionsContext` and
   explain which consumers re-render.
6. Add a keyboard shortcut that toggles the theme with `useEffect` + `keydown`
   and removes the listener on unmount.

---

## Run it

```bash
cd 09themeSwitcher
npm install
npm run dev
```

Toggle the theme, refresh, and check that the choice survives. Then open
DevTools and inspect `<html class="...">` after each toggle.
