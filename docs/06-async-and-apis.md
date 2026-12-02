# 06 — Async data and APIs

Most real React apps are mostly async data. The hard parts are not `fetch`; they
are loading, errors, cancellation, race conditions, and cleanup.

## 1. The request lifecycle

Every request has four states:

```text
idle -> loading -> success
                -> error
```

Render all four, not just the success case:

```jsx
if (status === "idle") return null;
if (status === "loading") return <Spinner />;
if (status === "error") return <Error message={error.message} />;
return <Data value={data} />;
```

## 2. `fetch` basics

```js
const response = await fetch(url);

if (!response.ok) {
  throw new Error(`HTTP ${response.status}`);
}

const data = await response.json();
```

Important:

- `fetch` does **not** reject on 404/500. Check `response.ok`.
- `response.json()` is async.
- `fetch` rejects on network errors and aborts.
- Always handle the error path.

## 3. Fetching in `useEffect`

```jsx
useEffect(() => {
  let active = true;

  fetch(url)
    .then((response) => {
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return response.json();
    })
    .then((data) => {
      if (active) setData(data);
    })
    .catch((error) => {
      if (active) setError(error);
    });

  return () => {
    active = false;
  };
}, [url]);
```

- `active` prevents `setState` after unmount.
- The effect re-runs when `url` changes.
- The cleanup runs before the next request.

## 4. Race conditions

Suppose the user changes currency from `usd` to `eur` quickly:

```text
request usd starts  ---------------------> resolves late
request eur starts     ----> resolves early
```

If the `usd` response arrives last, it overwrites the `eur` data. That is a race
condition.

Fix with `AbortController`:

```jsx
useEffect(() => {
  const controller = new AbortController();

  fetch(url, { signal: controller.signal })
    .then((response) => response.json())
    .then((data) => setData(data))
    .catch((error) => {
      if (error.name !== "AbortError") setError(error);
    });

  return () => controller.abort();
}, [url]);
```

The cleanup aborts the previous request before the next one starts.

## 5. Walkthrough: `06currencyConverter`

### `src/hooks/useCurrencyInfo.js`

```jsx
function useCurrencyInfo(currency) {
  const [data, setData] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!currency) return;

    const controller = new AbortController();
    let active = true;

    setLoading(true);
    setError(null);

    fetch(
      `https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/${currency}.json`,
      { signal: controller.signal }
    )
      .then((response) => {
        if (!response.ok) {
          throw new Error(`currency request failed: ${response.status}`);
        }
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

Line by line:

- `currency` is the input (`"usd"`, `"inr"`, ...).
- `data` starts as `{}` so `Object.keys(data)` is safe.
- `loading` starts false; the effect sets it true.
- `error` starts null; the effect clears it on a new request.
- `if (!currency) return` avoids fetching an empty URL.
- `AbortController` lets cleanup cancel the request.
- `active` guards against setting state after unmount.
- `response.ok` catches HTTP errors.
- `json[currency]` extracts the rate map from the nested API response.
- `AbortError` is expected during cleanup, so it is not shown to the user.
- `finally` always clears loading, even on error.
- The cleanup sets `active = false` and aborts.
- The return value is the hook’s public API.

### `src/App.jsx`

```jsx
const { data: currencyInfo, loading, error } = useCurrencyInfo(from);
const options = Object.keys(currencyInfo).sort();

const convert = () => {
  const rate = currencyInfo[to];
  if (!rate) return;
  setConvertedAmount(Number((amount * rate).toFixed(2)));
};
```

- Rename `data` to `currencyInfo` for readability.
- `options` is derived from the fetched map; do not store it.
- `convert` guards against a missing rate.
- `toFixed(2)` gives a currency-like string; `Number(...)` converts it back.

```jsx
const swap = () => {
  setFrom(to);
  setTo(from);
  setAmount(convertedAmount);
  setConvertedAmount(amount);
};
```

- Swaps both currencies and both amounts.
- Without swapping amounts, the UI shows the old result.

```jsx
onCurrencyChange={(currency) => {
  setFrom(currency);
  setConvertedAmount(0);
}}
```

- The bug was `setFrom(amount)`. It stored a number instead of the selected
  currency.
- Reset the result when the source currency changes.

```jsx
{loading && <p>Loading rates…</p>}
{error && <p>Could not load rates: {error.message}</p>}
```

- Always render loading and error states.
- A blank screen is a bug, not a neutral state.

## 6. Async in Redux

`reduxToolkitTodo/src/features/users/usersSlice.js` uses
`createAsyncThunk`:

```js
export const fetchUsers = createAsyncThunk(
  "users/fetchUsers",
  async (_, { rejectWithValue }) => {
    try {
      const response = await fetch("https://jsonplaceholder.typicode.com/users");
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return response.json();
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);
```

The slice handles the three actions:

```js
.addCase(fetchUsers.pending, (state) => {
  state.status = "loading";
  state.error = null;
})
.addCase(fetchUsers.fulfilled, (state, action) => {
  state.status = "succeeded";
  usersAdapter.setAll(state, action.payload);
})
.addCase(fetchUsers.rejected, (state, action) => {
  state.status = "failed";
  state.error = action.payload ?? action.error.message;
});
```

Component:

```jsx
useEffect(() => {
  if (status === "idle") dispatch(fetchUsers());
}, [status, dispatch]);
```

- The effect starts the request once.
- The status guard avoids a duplicate request in StrictMode.
- The component renders loading/error/list from the store.

## 7. Retry and backoff

A simple retry:

```js
async function retry(fn, attempts = 3) {
  let lastError;

  for (let attempt = 0; attempt < attempts; attempt++) {
    try {
      return await fn(attempt);
    } catch (error) {
      lastError = error;
      await new Promise((resolve) => setTimeout(resolve, 2 ** attempt * 100));
    }
  }

  throw lastError;
}
```

- Attempts are bounded; never retry forever.
- Exponential backoff avoids hammering a dead server.
- Only retry idempotent requests (GET, PUT) by default.
- Respect `Retry-After` when the server sends it.

## 8. Debounce and cancellation

Search-as-you-type should not fire a request on every keystroke:

```jsx
useEffect(() => {
  const id = setTimeout(() => {
    fetch(`/search?q=${encodeURIComponent(query)}`);
  }, 300);

  return () => clearTimeout(id);
}, [query]);
```

- The cleanup cancels the previous timer.
- Combined with `AbortController`, it also cancels the previous request.

## 9. Error boundaries

An error boundary catches errors **during render**, in lifecycle methods, and in
constructors. It does **not** catch:

- event handler errors,
- async errors,
- errors in the boundary itself.

Class form:

```jsx
class ErrorBoundary extends React.Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    logError(error, info);
  }

  render() {
    if (this.state.error) return <p>Something went wrong.</p>;
    return this.props.children;
  }
}
```

For async/event errors, use `try/catch` and render an error state.

React Router’s `errorElement` is a route-level error boundary.

## 10. Suspense and resources

Suspense lets a component “wait” by throwing a promise:

```jsx
function createResource(loader) {
  let status = "idle";
  let value;
  let error;
  let promise;

  function start() {
    status = "loading";
    promise = loader().then(
      (result) => {
        value = result;
        status = "success";
      },
      (reason) => {
        error = reason;
        status = "error";
      }
    );
  }

  return {
    read() {
      if (status === "idle") start();
      if (status === "loading") throw promise;
      if (status === "error") throw error;
      return value;
    },
  };
}
```

```jsx
<Suspense fallback={<Spinner />}>
  <Profile resource={resource} />
</Suspense>
```

The component calls `resource.read()`. While loading, `read()` throws the
promise. Suspense catches it and shows the fallback. When the promise resolves,
React retries the render.

## 11. Common async mistakes

| Mistake | Symptom | Fix |
| --- | --- | --- |
| No loading state | blank screen | render a spinner |
| No error state | silent failure | render the error |
| No abort | old response wins | `AbortController` |
| No cleanup flag | setState after unmount | `active` flag |
| Retry forever | server overload | bounded attempts + backoff |
| Fetch in render | infinite loop | effect/handler/loader |
| `fetch` treated as throwing on 404 | wrong branch | check `response.ok` |
| Error boundary around async code | not caught | try/catch in the async function |
| Request on every keystroke | spam | debounce |
| Storing derived data | stale UI | derive during render |

## Checkpoint questions

1. Does `fetch` reject on 404?
2. Why is `response.ok` necessary?
3. What problem does `AbortController` solve?
4. Why use an `active` flag if you already abort?
5. What does an error boundary catch?
6. What does it not catch?
7. How does Suspense work?
8. How do you show loading/error in Redux?
9. Why debounce a search?
10. How do you avoid setting state after unmount?
