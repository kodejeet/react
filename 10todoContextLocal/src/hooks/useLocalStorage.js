// ============================================================================
// 10 - USE LOCAL STORAGE (a custom hook)
// ============================================================================
// This hook is the reusable version of "read once, write on every change".
//
// It is a custom hook because:
//   - its name starts with `use`,
//   - it calls other hooks (useState, useEffect),
//   - it returns a small API: [value, setValue] - the same shape as useState.
//
// Every component that calls useLocalStorage gets its OWN state. The hook is
// shared logic, not shared state. If two components must share the same list,
// keep the state in one provider (as App.jsx does) and let the provider use
// this hook.
//
// Parameters:
//   key          localStorage key
//   initialValue value to use when nothing is stored
//   validate     optional (value) => boolean. If the stored value has the
//                wrong shape, fall back to initialValue instead of crashing.
// ============================================================================

import { useEffect, useState } from "react";

// Pure helper: read + parse. Kept outside the hook so it can be tested alone.
// JSON.parse throws on corrupt data, so it is wrapped in try/catch.
export function readStorage(key, fallback) {
  if (typeof window === "undefined") return fallback;

  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) return fallback;

    const parsed = JSON.parse(raw);
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

export function useLocalStorage(key, initialValue, validate) {
  // Lazy initializer: the function runs once on mount, not on every render.
  const [value, setValue] = useState(() => {
    const stored = readStorage(key, initialValue);

    // A stored value can be valid JSON but the wrong shape (for example "5"
    // instead of an array). The validator protects the consumer.
    if (validate && !validate(stored)) return initialValue;

    return stored;
  });

  // Write on every change. The effect also runs after mount, which rewrites
  // the same value once - harmless and keeps the code simple.
  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Storage can be full, disabled, or blocked in private mode. Failing to
      // persist should not crash the UI.
    }
  }, [key, value]);

  return [value, setValue];
}

export default useLocalStorage;
