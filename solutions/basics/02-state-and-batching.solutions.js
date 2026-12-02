// ============================================================================
// SOLUTIONS 02 - STATE, EVENTS AND BATCHING
// ============================================================================
// try practice/basics/02-state-and-batching.js first.
// run: node solutions/basics/02-state-and-batching.solutions.js
// ============================================================================

const {
  test,
  assert,
  assertEqual,
  assertThrows,
  runTests,
} = require("../../lib/harness");

// ----------------------------------------------------------------------------
// 01. createStore
// ----------------------------------------------------------------------------
function createStore(initialState) {
  let state = initialState;
  let batchDepth = 0;
  let dirty = false;
  const listeners = new Set();

  function notify() {
    if (batchDepth > 0) {
      dirty = true;
      return;
    }
    for (const listener of [...listeners]) listener(state);
  }

  return {
    getState() {
      return state;
    },

    setState(update) {
      const next = typeof update === "function" ? update(state) : update;
      if (Object.is(next, state)) return state;
      state = next;
      notify();
      return state;
    },

    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },

    batch(fn) {
      batchDepth++;
      try {
        return fn();
      } finally {
        batchDepth--;
        if (batchDepth === 0 && dirty) {
          dirty = false;
          notify();
        }
      }
    },
  };
}

// ----------------------------------------------------------------------------
// 02. applyUpdates
// ----------------------------------------------------------------------------
function applyUpdates(state, updates) {
  let next = state;
  for (const update of updates) {
    next = typeof update === "function" ? update(next) : update;
  }
  return next;
}

// ----------------------------------------------------------------------------
// 03. counterReducer
// ----------------------------------------------------------------------------
function counterReducer(state, action) {
  switch (action.type) {
    case "increment":
      return state + (action.by ?? 1);
    case "decrement":
      return state - (action.by ?? 1);
    case "reset":
      return action.value ?? 0;
    case "set":
      return action.value;
    default:
      return state;
  }
}

// ----------------------------------------------------------------------------
// 04. immutable list helpers
// ----------------------------------------------------------------------------
function addItem(list, item) {
  return [...list, item];
}

function removeItem(list, id) {
  return list.filter((item) => item.id !== id);
}

function updateItem(list, id, patch) {
  return list.map((item) => {
    if (item.id !== id) return item;
    return typeof patch === "function" ? patch(item) : { ...item, ...patch };
  });
}

function toggleItem(list, id) {
  return updateItem(list, id, (item) => ({
    ...item,
    completed: !item.completed,
  }));
}

// ----------------------------------------------------------------------------
// 05. createLazyValue
// ----------------------------------------------------------------------------
function createLazyValue(initializer) {
  let initialized = false;
  let value;
  let count = 0;

  return {
    get() {
      if (!initialized) {
        initialized = true;
        count++;
        value = initializer();
      }
      return value;
    },
    calls() {
      return count;
    },
  };
}

// ----------------------------------------------------------------------------
// 06. createEvent
// ----------------------------------------------------------------------------
function createEvent() {
  let defaultPrevented = false;
  let propagationStopped = false;

  return {
    preventDefault() {
      defaultPrevented = true;
    },
    stopPropagation() {
      propagationStopped = true;
    },
    isDefaultPrevented() {
      return defaultPrevented;
    },
    isPropagationStopped() {
      return propagationStopped;
    },
  };
}

// ============================================================================
// TESTS
// ============================================================================

test("store: setState replaces state and notifies", () => {
  const store = createStore({ count: 0 });
  const seen = [];
  const unsubscribe = store.subscribe((state) => seen.push(state.count));

  store.setState({ count: 1 });
  store.setState({ count: 2 });
  unsubscribe();
  store.setState({ count: 3 });

  assertEqual(store.getState(), { count: 3 });
  assertEqual(seen, [1, 2]);
});

test("store: updater functions receive the previous state", () => {
  const store = createStore(0);
  store.setState((n) => n + 1);
  store.setState((n) => n + 1);
  assertEqual(store.getState(), 2);
});

test("store: equal state does not notify", () => {
  const store = createStore(1);
  let calls = 0;
  store.subscribe(() => calls++);

  store.setState(1);
  store.setState((n) => n);
  assertEqual(calls, 0);
});

test("store: batch notifies once with the final state", () => {
  const store = createStore(0);
  const seen = [];
  store.subscribe((state) => seen.push(state));

  store.batch(() => {
    store.setState((n) => n + 1);
    store.setState((n) => n + 1);
    store.setState((n) => n + 1);
  });

  assertEqual(store.getState(), 3);
  assertEqual(seen, [3]);
});

test("store: nested batches flush at the outermost end", () => {
  const store = createStore(0);
  const seen = [];
  store.subscribe((state) => seen.push(state));

  store.batch(() => {
    store.setState(1);
    store.batch(() => store.setState(2));
    assertEqual(seen, []);
  });

  assertEqual(seen, [2]);
});

test("applyUpdates: values use the stale state, updaters compose", () => {
  assertEqual(applyUpdates(0, [1, 1, 1]), 1);
  assertEqual(applyUpdates(0, [(n) => n + 1, (n) => n + 1, (n) => n + 1]), 3);
  assertEqual(applyUpdates(10, [(n) => n * 2, 0, (n) => n + 5]), 5);
});

test("counterReducer handles every action", () => {
  assertEqual(counterReducer(0, { type: "increment" }), 1);
  assertEqual(counterReducer(0, { type: "increment", by: 5 }), 5);
  assertEqual(counterReducer(5, { type: "decrement" }), 4);
  assertEqual(counterReducer(5, { type: "reset" }), 0);
  assertEqual(counterReducer(5, { type: "reset", value: 2 }), 2);
  assertEqual(counterReducer(5, { type: "set", value: 9 }), 9);
  assertEqual(counterReducer(5, { type: "nope" }), 5);
});

test("list helpers are immutable", () => {
  const list = [
    { id: 1, text: "a", completed: false },
    { id: 2, text: "b", completed: true },
  ];
  const snapshot = JSON.parse(JSON.stringify(list));

  const added = addItem(list, { id: 3, text: "c", completed: false });
  const removed = removeItem(list, 1);
  const updated = updateItem(list, 1, { text: "A" });
  const toggled = toggleItem(list, 1);

  assertEqual(list, snapshot);
  assert(added !== list && removed !== list && updated !== list && toggled !== list);
  assertEqual(added.map((item) => item.id), [1, 2, 3]);
  assertEqual(removed.map((item) => item.id), [2]);
  assertEqual(updated[0], { id: 1, text: "A", completed: false });
  assertEqual(toggled[0].completed, true);
  assertEqual(toggled[1].completed, true);
});

test("updateItem accepts a function and leaves other items untouched", () => {
  const list = [{ id: 1, count: 1 }];
  const next = updateItem(list, 1, (item) => ({ ...item, count: item.count + 1 }));

  assertEqual(next[0].count, 2);
  assertEqual(list[0].count, 1);
  assert(next !== list);
});

test("createLazyValue runs the initializer once", () => {
  let calls = 0;
  const lazy = createLazyValue(() => {
    calls++;
    return { expensive: true };
  });

  assertEqual(lazy.calls(), 0);
  assertEqual(lazy.get(), { expensive: true });
  assertEqual(lazy.get(), { expensive: true });
  assertEqual(lazy.calls(), 1);
});

test("createEvent tracks both flags", () => {
  const event = createEvent();
  assertEqual(event.isDefaultPrevented(), false);
  assertEqual(event.isPropagationStopped(), false);

  event.preventDefault();
  event.stopPropagation();

  assertEqual(event.isDefaultPrevented(), true);
  assertEqual(event.isPropagationStopped(), true);
});

runTests("02 state and batching");
