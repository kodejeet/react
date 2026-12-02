// ============================================================================
// PRACTICE 05 - HOOKS AND CUSTOM HOOKS
// ============================================================================
// topics: rules of hooks, reducers, useMemo, useCallback, useRef/usePrevious,
//         localStorage hooks, custom hooks, stable ids
// difficulty: intermediate -> advanced
//
// run: node practice/basics/05-hooks-and-custom-hooks.js
// solutions: solutions/basics/05-hooks-and-custom-hooks.solutions.js
//
// why this matters:
//   hooks are just slots that react fills in order. useMemo and useCallback are
//   caches keyed by a dependency array. once you write them by hand, "why did
//   my callback change every render?" stops being a mystery.
// ============================================================================

const {
  test,
  assert,
  assertEqual,
  assertThrows,
  createStorage,
  runTests,
} = require("../../lib/harness");

// ----------------------------------------------------------------------------
// 01. assertHookOrder (intermediate)
// ----------------------------------------------------------------------------
// react requires the same hooks in the same order on every render. given the
// hook names from two renders, throw when:
//   - a hook name differs at some index
//   - the number of hooks differs
// otherwise return true.
//
// messages should include "hook" so the failure is obvious.
// ----------------------------------------------------------------------------
function assertHookOrder(previous, next) {
  throw new Error("TODO: implement assertHookOrder");
}

// ----------------------------------------------------------------------------
// 02. createReducer (beginner)
// ----------------------------------------------------------------------------
// return { getState(), dispatch(action) }. dispatch applies reducer(state,
// action), stores the result and returns it.
// ----------------------------------------------------------------------------
function createReducer(reducer, initialState) {
  throw new Error("TODO: implement createReducer");
}

// ----------------------------------------------------------------------------
// 03. createMemoCache (intermediate)
// ----------------------------------------------------------------------------
// return memo(factory, deps) that behaves like useMemo:
//   - first call runs factory
//   - later calls rerun factory only when deps changed (Object.is per item,
//     length matters)
//   - return the cached value otherwise
// ----------------------------------------------------------------------------
function createMemoCache() {
  throw new Error("TODO: implement createMemoCache");
}

// ----------------------------------------------------------------------------
// 04. createCallbackCache (intermediate)
// ----------------------------------------------------------------------------
// return get(callback, deps) that behaves like useCallback:
//   - first call stores and returns callback
//   - later calls return the same function unless deps changed
//   - when deps change, store and return the new callback
// ----------------------------------------------------------------------------
function createCallbackCache() {
  throw new Error("TODO: implement createCallbackCache");
}

// ----------------------------------------------------------------------------
// 05. usePrevious (beginner)
// ----------------------------------------------------------------------------
// ref is a { current } object. return the value from the previous call, then
// store the current value in ref.current.
//
//   const ref = { current: undefined };
//   usePrevious(1, ref) -> undefined
//   usePrevious(2, ref) -> 1
//   usePrevious(3, ref) -> 2
// ----------------------------------------------------------------------------
function usePrevious(value, ref) {
  throw new Error("TODO: implement usePrevious");
}

// ----------------------------------------------------------------------------
// 06. createLocalStorage (intermediate)
// ----------------------------------------------------------------------------
// storage is a localStorage-like object with getItem/setItem/removeItem.
// return { read(), write(value), remove() }:
//   - read() parses JSON, returns fallback when the key is missing or invalid
//   - write(value) stores JSON and returns value
//   - remove() deletes the key
// ----------------------------------------------------------------------------
function createLocalStorage(storage, key, fallback) {
  throw new Error("TODO: implement createLocalStorage");
}

// ----------------------------------------------------------------------------
// 07. createToggle (beginner)
// ----------------------------------------------------------------------------
// a custom hook's logic without react: { get, toggle, set, on, off }.
// set(next) stores next and returns it; toggle flips and returns the new value.
// ----------------------------------------------------------------------------
function createToggle(initial = false) {
  throw new Error("TODO: implement createToggle");
}

// ----------------------------------------------------------------------------
// 08. createCounter (beginner)
// ----------------------------------------------------------------------------
// { get, increment(by = 1), decrement(by = 1), reset, set(next) }.
// increment/decrement/set return the new value; reset returns the initial value.
// ----------------------------------------------------------------------------
function createCounter(initial = 0) {
  throw new Error("TODO: implement createCounter");
}

// ----------------------------------------------------------------------------
// 09. createIdFactory (beginner)
// ----------------------------------------------------------------------------
// return a function that produces stable, unique ids: "prefix-1", "prefix-2",
// ... useId gives you the same idea for accessible form labels.
// ----------------------------------------------------------------------------
function createIdFactory(prefix = "id") {
  throw new Error("TODO: implement createIdFactory");
}

// ----------------------------------------------------------------------------
// helpers
// ----------------------------------------------------------------------------
function depsChanged(previous, next) {
  if (!previous || !next) return true;
  if (previous.length !== next.length) return true;
  return previous.some((value, index) => !Object.is(value, next[index]));
}

// ============================================================================
// TESTS (do not edit)
// ============================================================================

test("assertHookOrder accepts the same order", () => {
  assertEqual(assertHookOrder(["state", "effect"], ["state", "effect"]), true);
  assertEqual(assertHookOrder([], []), true);
});

test("assertHookOrder rejects reordered or resized hook lists", async () => {
  const reordered = await assertThrows(() =>
    assertHookOrder(["state", "effect"], ["effect", "state"])
  );
  assert(reordered.message.includes("hook"));

  const resized = await assertThrows(() =>
    assertHookOrder(["state"], ["state", "effect"])
  );
  assert(resized.message.includes("hook"));
});

test("createReducer dispatches actions", () => {
  const reducer = (state, action) =>
    action.type === "add" ? state + action.value : state;
  const store = createReducer(reducer, 0);

  assertEqual(store.getState(), 0);
  assertEqual(store.dispatch({ type: "add", value: 2 }), 2);
  assertEqual(store.dispatch({ type: "noop" }), 2);
  assertEqual(store.getState(), 2);
});

test("createMemoCache recomputes only when deps change", () => {
  const memo = createMemoCache();
  let runs = 0;

  const first = memo(() => {
    runs++;
    return { runs };
  }, [1, 2]);

  const second = memo(() => {
    runs++;
    return { runs };
  }, [1, 2]);

  assert(first === second);

  const third = memo(() => {
    runs++;
    return { runs };
  }, [1, 3]);

  assert(third !== first);
  assertEqual(runs, 2);
  assertEqual(third, { runs: 2 });
});

test("createCallbackCache keeps a stable function per deps", () => {
  const cache = createCallbackCache();
  const one = () => 1;
  const two = () => 2;

  const a = cache.get(one, [1]);
  const b = cache.get(two, [1]);
  const c = cache.get(two, [2]);

  assert(a === b);
  assert(b !== c);
  assertEqual(c(), 2);
});

test("usePrevious returns the previous render's value", () => {
  const ref = { current: undefined };

  assertEqual(usePrevious(1, ref), undefined);
  assertEqual(usePrevious(2, ref), 1);
  assertEqual(usePrevious(3, ref), 2);
  assertEqual(ref.current, 3);
});

test("createLocalStorage reads, writes and falls back", () => {
  const storage = createStorage();
  const settings = createLocalStorage(storage, "settings", { theme: "light" });

  assertEqual(settings.read(), { theme: "light" });
  assertEqual(settings.write({ theme: "dark" }), { theme: "dark" });
  assertEqual(settings.read(), { theme: "dark" });
  assertEqual(storage.getItem("settings"), '{"theme":"dark"}');

  storage.setItem("settings", "{not json");
  assertEqual(settings.read(), { theme: "light" });

  settings.remove();
  assertEqual(storage.getItem("settings"), null);
});

test("createToggle flips and sets", () => {
  const toggle = createToggle();

  assertEqual(toggle.get(), false);
  assertEqual(toggle.toggle(), true);
  assertEqual(toggle.set(false), false);
  assertEqual(toggle.on(), true);
  assertEqual(toggle.off(), false);
  assertEqual(toggle.get(), false);
});

test("createCounter does the basics", () => {
  const counter = createCounter(10);

  assertEqual(counter.increment(), 11);
  assertEqual(counter.increment(4), 15);
  assertEqual(counter.decrement(5), 10);
  assertEqual(counter.set(2), 2);
  assertEqual(counter.reset(), 10);
  assertEqual(counter.get(), 10);
});

test("createIdFactory produces unique ids", () => {
  const nextId = createIdFactory("input");

  assertEqual(nextId(), "input-1");
  assertEqual(nextId(), "input-2");
  assertEqual(nextId(), "input-3");
});

runTests("05 hooks and custom hooks");
