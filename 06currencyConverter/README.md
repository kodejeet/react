# 06 · Currency converter

A realistic data-fetching example: a custom hook owns the request lifecycle and
the component owns the form state.

## What this project teaches

- Custom hooks are functions that call other hooks. `useCurrencyInfo(currency)`
  hides fetch, loading, error, abort, and cleanup.
- `useEffect` cleanup runs before the next effect and on unmount. An
  `AbortController` cancels a stale request.
- A `loading` flag and an `error` flag are part of the UI state, not an
  afterthought.
- Controlled `<select>` and `<input>` elements.
- Derived values (`options`, `rate`) are computed during render, not stored in
  state.
- `swap()` has to swap both currencies **and** both amounts.

## The original bug

```jsx
onCurrencyChange={(currency) => setFrom(amount)}
```

It ignored `currency` and stored a number in `from`. The fix is
`setFrom(currency)`. A one-word typo made every conversion wrong.

## Files

| File | Purpose |
| --- | --- |
| `src/App.jsx` | Amounts, currencies, convert and swap |
| `src/hooks/useCurrencyInfo.js` | Fetch lifecycle, abort, loading, error |
| `src/components/Input.jsx` | Reusable amount + currency field |
| `src/components/index.js` | Barrel export |

## Run it

```bash
cd 06currencyConverter
npm install
npm run dev
```

The rate API is
`https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/<code>.json`.
It returns `{ date, usd: { inr: 83.2, ... } }`.

## Gotchas

- A stale response can arrive after the user changes currency. Without the
  abort/`active` guard it overwrites the newer data.
- Do not `console.log` inside the hook body; it runs on every render.
- `Number("")` is `0`, so guard empty input if you need “no value”.
- The API response shape is nested: use `json[currency]`, not `json`.

## Exercises

1. Convert automatically when the amount or currency changes (debounced).
2. Show the rate and the last-updated date.
3. Cache rates per currency for a minute.
4. Add a “retry” button when the request fails.
