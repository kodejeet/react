# 02 — Hooks

Hooks let a function component use state, effects, refs, context, and other
React features. They are functions whose names start with `use`.

## 1. Rules of hooks

1. Call hooks only at the **top level** of a component or custom hook.
2. Do not call them inside loops, conditions, or nested functions.
3. Call them in the same order on every render.

```jsx
// wrong
if (isLoggedIn) {
  const [name, setName] = useState("");
}

// right
const [name, setName] = useState("");
```

React matches hooks by call order, not by variable name. Changing the order
breaks the internal state.

## 2. `useState`

```jsx
const [value, setValue] = useState(initialValue);
```

- `initialValue` can be a value or a lazy initializer function.
- `useState(() => expensive())` runs the initializer once.
- The setter schedules a render.
- The setter accepts a value or an updater function.

```jsx
const [theme, setTheme] = useState(() => localStorage.getItem("theme") ?? "light");
```

## 3. `useEffect`

`useEffect` runs **after** the render is committed. Use it to synchronize with
things outside React: network, timers, subscriptions, DOM APIs, localStorage.

```jsx
useEffect(() => {
  const id = setInterval(tick, 1000);
  return () => clearInterval(id); // cleanup
}, []); // run after mount, clean up on unmount
```

Dependency array:

| Array | When it runs |
| --- | --- |
| omitted | after every render |
| `[]` | after the first mount only |
| `[a, b]` | after mount and whenever `a` or `b` changes |

Cleanup runs:

- before the effect runs again,
- when the component unmounts.

### The stale closure problem

```jsx
useEffect(() => {
  const id = setInterval(() => {
    setCount(count + 1); // `count` is from the render that created the effect
  }, 1000);
  return () => clearInterval(id);
}, []); // count is missing from the dependencies
```

Two fixes:

```jsx
// 1. use an updater
setCount((previous) => previous + 1);

// 2. include count in the dependencies (re-creates the interval)
}, [count]);
```

### Do not lie about dependencies

The dependency array is not “when should this run?”. It is “what values from
the component scope does this effect read?”. Include all of them. If that causes
too many runs, fix the cause (memoize a function/value, split the effect), do
not hide it.

## 4. `useRef`

`useRef` returns a mutable object:

```jsx
const ref = useRef(0);
ref.current = 1; // changing it does NOT re-render
```

Two common uses:

1. **DOM access**

```jsx
const inputRef = useRef(null);
<input ref={inputRef} />;
inputRef.current.focus();
```

2. **A value that survives renders but should not trigger one**

```jsx
const renderCount = useRef(0);
renderCount.current++;
```

Do not read/write `ref.current` during render unless you are initializing it.
Use it in effects and event handlers.

## 5. `useMemo`

```jsx
const visibleTodos = useMemo(
  () => todos.filter((todo) => todo.done === filter),
  [todos, filter]
);
```

- Caches a **value** between renders.
- Recomputes when a dependency changes.
- Use it for expensive calculations or to keep a reference stable for a child
  that is memoized.
- Do not wrap every calculation. The dependency check has a cost.

## 6. `useCallback`

```jsx
const handleClick = useCallback(() => {
  dispatch(addTodo(text));
}, [text]);
```

- Caches a **function** between renders.
- Equivalent to `useMemo(() => fn, deps)`.
- Useful when passing a callback to a memoized child or when a function is an
  effect dependency.

`useCallback` does not make the function faster by itself. It only helps if
something downstream compares the function identity.

## 7. `useId`

```jsx
const id = useId();
<label htmlFor={id}>Email</label>
<input id={id} />
```

Creates a stable, unique id for accessibility attributes. Use it instead of
hard-coded ids when a component can appear more than once.

## 8. `useReducer`

```jsx
const [state, dispatch] = useReducer(reducer, initialState);
```

Use it when state transitions are complex or when you want action names:

```jsx
function reducer(state, action) {
  switch (action.type) {
    case "increment":
      return { count: state.count + 1 };
    case "reset":
      return { count: 0 };
    default:
      return state;
  }
}
```

`dispatch({ type: "increment" })` is the same idea as Redux.

## 9. Custom hooks

A custom hook is a function that:

- starts with `use`,
- calls other hooks,
- returns whatever the component needs.

It is **not** a component. It does not return JSX. It shares logic, not state.

```jsx
function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : initialValue;
    } catch {
      return initialValue;
    }
  });

  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value));
  }, [key, value]);

  return [value, setValue];
}
```

Two components using `useLocalStorage("theme", "light")` get **separate** state
unless they read the same key and coordinate. A custom hook does not create a
shared singleton.

### `useCurrencyInfo` in this repo

```jsx
function useCurrencyInfo(currency) {
  const [data, setData] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    setLoading(true);
    setError(null);

    fetch(url, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return response.json();
      })
      .then((json) => {
        if (active) setData(json[currency] ?? {});
      })
      .catch((reason) => {
        if (active && reason.name !== "AbortError") setError(reason);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [currency]);

  return { data, loading, error };
}
```

What each piece does:

- `currency` is the input to the hook.
- Three state values describe the request.
- The effect runs when `currency` changes.
- `AbortController` cancels the old request.
- `active` prevents state updates after unmount.
- The cleanup runs before the next effect and on unmount.
- The return value is a small API for the component.

## 10. Hook dependency cheat sheet

| You read this inside the effect | Put it in the array? |
| --- | --- |
| prop | yes |
| state | yes |
| function defined in the component | yes, or memoize it |
| module-level constant | no |
| setter from `useState` | no (stable) |
| `dispatch` from `useReducer`/Redux | no (stable) |
| `ref` object | no (the object is stable; `ref.current` changes) |

## 11. Common hook bugs

| Bug | Fix |
| --- | --- |
| Effect runs forever | missing/incorrect deps, or setState unconditionally |
| Stale value in timer | updater or correct deps |
| Fetch after unmount | `AbortController` + `active` flag |
| `useCallback` does nothing | child is not memoized, or deps change every render |
| `useMemo` does nothing | dependency is a new object every render |
| Hook inside `if` | move it to the top level |
| Custom hook shares state unexpectedly | state is per hook call; lift it to context/store if it must be shared |

## Checkpoint questions

1. Why can’t hooks be conditional?
2. What does the dependency array really mean?
3. When does cleanup run?
4. What is a stale closure?
5. `useRef` vs `useState`?
6. `useMemo` vs `useCallback`?
7. When does `useCallback` actually help?
8. What makes a function a custom hook?
9. Does a custom hook share state between components?
10. How do you cancel a fetch on unmount?
