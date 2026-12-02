// ============================================================================
// 06 - useCurrencyInfo (custom hook)
// ============================================================================
// a custom hook is a function that calls other hooks. this one owns the
// fetch lifecycle:
//   - loading flag for the ui
//   - error flag instead of a silent blank screen
//   - AbortController cleanup so a slow response cannot overwrite a newer one
//   - an `active` flag so setState is not called after unmount
//
// the api returns { date, usd: { inr: 83.2, ... } }. we keep the inner map.
// ============================================================================

import { useEffect, useState } from "react";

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

export default useCurrencyInfo;
