# 06 · Currency Converter — APIs, custom hooks, and async state

This is the async-data project. It shows a custom hook that owns the entire
request lifecycle, and a component that owns form state.

**Deep dive:** [`../docs/06-async-and-apis.md`](../docs/06-async-and-apis.md)
and [`../docs/02-hooks.md`](../docs/02-hooks.md)

---

## 30-second revision card

```text
App state:      amount, from, to, convertedAmount
Hook state:     data, loading, error
Effect deps:    [currency]
Cleanup:        active = false; controller.abort()
API shape:      { date, usd: { inr: 83.2, ... } }
Bug fixed:      setFrom(amount) -> setFrom(currency)
```

Request lifecycle:

```text
currency changes
  -> effect cleanup aborts old request
  -> loading = true, error = null
  -> fetch(url, { signal })
  -> response.ok? -> json -> setData(json[currency])
  -> catch -> setError (ignore AbortError)
  -> finally -> loading = false
```

---

## File map

```text
src/
├── App.jsx                       form state, convert, swap
├── hooks/useCurrencyInfo.js      fetch lifecycle
└── components/
    ├── Input.jsx                 reusable amount + currency field
    └── index.js                  barrel export
```

| Name | Comes from |
| --- | --- |
| `useState` | `react` |
| `useCurrencyInfo` | `./hooks/useCurrencyInfo.js` |
| `Input` | `./components/index.js` |
| `useId` | `react` (inside `Input`) |

---

## Walkthrough

### `src/hooks/useCurrencyInfo.js`

```jsx
const [data, setData] = useState({});
const [loading, setLoading] = useState(false);
const [error, setError] = useState(null);
```

Three state values describe the request. `data` starts as `{}` so
`Object.keys(data)` is safe.

```jsx
useEffect(() => {
  if (!currency) return;

  const controller = new AbortController();
  let active = true;

  setLoading(true);
  setError(null);
  ...
}, [currency]);
```

- The effect runs when `currency` changes.
- `AbortController` cancels the previous request.
- `active` prevents `setState` after unmount.
- The effect resets loading/error for the new request.

```jsx
fetch(url, { signal: controller.signal })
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
```

- `fetch` does **not** reject on 404/500. Check `response.ok`.
- `json[currency]` extracts the inner rate map.
- `AbortError` is expected during cleanup; do not show it.
- `finally` always clears loading.

```jsx
return () => {
  active = false;
  controller.abort();
};
```

- Runs before the next effect and on unmount.
- Aborts the in-flight request.
- Prevents a stale response from overwriting newer data.

### `src/App.jsx`

```jsx
const { data: currencyInfo, loading, error } = useCurrencyInfo(from);
const options = Object.keys(currencyInfo).sort();
```

- Rename `data` to `currencyInfo` for readability.
- `options` is derived; do not store it.

```jsx
const convert = () => {
  const rate = currencyInfo[to];
  if (!rate) return;
  setConvertedAmount(Number((amount * rate).toFixed(2)));
};
```

- Guard against a missing rate.
- `toFixed(2)` gives a currency-like string; `Number(...)` converts it back.

```jsx
const swap = () => {
  setFrom(to);
  setTo(from);
  setAmount(convertedAmount);
  setConvertedAmount(amount);
};
```

- Swaps currencies **and** amounts.
- Without the amount swap, the result is stale.

```jsx
onCurrencyChange={(currency) => {
  setFrom(currency);
  setConvertedAmount(0);
}}
```

- The original bug was `setFrom(amount)`, which stored a number.
- Reset the result when the source currency changes.

```jsx
{loading && <p>Loading rates…</p>}
{error && <p>Could not load rates: {error.message}</p>}
```

- Always render loading and error states.
- A blank screen is a bug.

### `src/components/Input.jsx`

```jsx
const amountInputId = useId();

<label htmlFor={amountInputId}>{label}</label>
<input id={amountInputId} value={amount} onChange={...} />
```

- `useId` gives a stable unique id for the label.
- The input is controlled by the parent.
- `Number(event.target.value)` converts the string.

---

## Data flow

```text
user types amount
  -> Input calls onAmountChange(Number)
  -> App setAmount
  -> re-render with new amount

user selects currency
  -> Input calls onCurrencyChange(currency)
  -> App setFrom(currency)
  -> useCurrencyInfo(from) effect runs
  -> fetch rates
  -> data updates
  -> options re-render

user submits
  -> convert()
  -> rate = currencyInfo[to]
  -> setConvertedAmount(amount * rate)
```

---

## Common mistakes

| Mistake | Symptom | Fix |
| --- | --- | --- |
| `setFrom(amount)` | currency becomes a number | `setFrom(currency)` |
| No `response.ok` check | 404 treated as success | throw on `!ok` |
| No abort | old response wins | `AbortController` |
| No `active` flag | setState after unmount | guard updates |
| Fetch in render | infinite loop | effect/handler |
| Storing options | stale UI | derive from data |
| `Number("")` | 0 unexpectedly | guard empty input |
| Missing loading/error | blank screen | render all states |

---

## Interview questions

1. Why is `useCurrencyInfo` a custom hook?
2. What does the dependency array `[currency]` mean?
3. Why use both `AbortController` and `active`?
4. Does `fetch` reject on 404?
5. Why reset `convertedAmount` when `from` changes?
6. Why is `options` derived instead of stored?
7. What happens if the component unmounts mid-request?
8. How would you add retry/backoff?
9. How would you debounce a search request?
10. What does `useId` solve?

Answers: [`../docs/06-async-and-apis.md`](../docs/06-async-and-apis.md).

---

## Exercises

1. Convert automatically when amount/currency changes (debounced).
2. Show the rate and last-updated date.
3. Cache rates per currency for one minute.
4. Add a retry button.
5. Show a skeleton while loading.
6. Handle an invalid/empty amount explicitly.

---

## Run it

```bash
cd 06currencyConverter
npm install
npm run dev
```
