// ============================================================================
// SOLUTIONS 05 - HOOKS AND CUSTOM HOOKS
// ============================================================================
// try practice/basics/05-hooks-and-custom-hooks.js first.
// run: node solutions/basics/05-hooks-and-custom-hooks.solutions.js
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
// 01. assertHookOrder
// ----------------------------------------------------------------------------
function assertHookOrder(previous, next) {
  const shared = Math.min(previous.length, next.length);

  for (let index = 0; index < shared; index++) {
    if (previous[index] !== next[index]) {
      throw new Error(
        `hook order changed at index ${index}: expected ${previous[index]}, got ${next[index]}`
      );
    }
  }

  if (previous.length !== next.length) {
    throw new Error(
      `hook count changed from ${previous.length} to ${next.length}`
    );
  }

  return true;
}

// ----------------------------------------------------------------------------
// 02. createReducer
// ----------------------------------------------------------------------------
function createReducer(reducer, initialState) {
  let state = initialState;

  return {
    getState() {
      return state;
    },
    dispatch(action) {
      state = reducer(state, action);
      return state;
    },
  };
}

// ----------------------------------------------------------------------------
// 03. createMemoCache
// ----------------------------------------------------------------------------
function createMemoCache() {
  let previousDeps;
  let value;
  let hasValue = false;

  return function memo(factory, deps) {
    if (!hasValue || depsChanged(previousDeps, deps)) {
      value = factory();
      previousDeps = deps;
      hasValue = true;
    }
    return value;
  };
}

// ----------------------------------------------------------------------------
// 04. createCallbackCache
// ----------------------------------------------------------------------------
function createCallbackCache() {
  let previousDeps;
  let callback;
  let hasCallback = false;

  return {
    get(next, deps) {
      if (!hasCallback || depsChanged(previousDeps, deps)) {
        callback = next;
        previousDeps = deps;
        hasCallback = true;
      }
      return callback;
    },
  };
}

// ----------------------------------------------------------------------------
// 05. usePrevious
// ----------------------------------------------------------------------------
function usePrevious(value, ref) {
  const previous = ref.current;
  ref.current = value;
  return previous;
}

// ----------------------------------------------------------------------------
// 06. createLocalStorage
// ----------------------------------------------------------------------------
function createLocalStorage(storage, key, fallback) {
  return {
    read() {
      const raw = storage.getItem(key);
      if (raw === null) return fallback;

      try {
        return JSON.parse(raw);
      } catch {
        return fallback;
      }
    },

    write(value) {
      storage.setItem(key, JSON.stringify(value));
      return value;
    },

    remove() {
      storage.removeItem(key);
    },
  };
}

// ----------------------------------------------------------------------------
// 07. createToggle
// ----------------------------------------------------------------------------
function createToggle(initial = false) {
  let value = initial;

  return {
    get: () => value,
    toggle: () => (value = !value),
    set: (next) => (value = next),
    on: () => (value = true),
    off: () => (value = false),
  };
}

// ----------------------------------------------------------------------------
// 08. createCounter
// ----------------------------------------------------------------------------
function createCounter(initial = 0) {
  let value = initial;

  return {
    get: () => value,
    increment: (by = 1) => (value += by),
    decrement: (by = 1) => (value -= by),
    reset: () => (value = initial),
    set: (next) => (value = next),
  };
}

// ----------------------------------------------------------------------------
// 09. createIdFactory
// ----------------------------------------------------------------------------
function createIdFactory(prefix = "id") {
  let next = 0;
  return () => `${prefix}-${++next}`;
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
// TESTS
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
