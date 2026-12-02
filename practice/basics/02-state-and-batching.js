// ============================================================================
// PRACTICE 02 - STATE, EVENTS AND BATCHING
// ============================================================================
// topics: setState with values vs updater functions, batching, subscriptions,
//         reducers, immutable list updates, lazy state, synthetic events
// difficulty: beginner -> intermediate
//
// run: node practice/basics/02-state-and-batching.js
// solutions: solutions/basics/02-state-and-batching.solutions.js
//
// why this matters:
//   "setCount(count + 1)" three times gives +1, not +3, because all three read
//   the same render's value. "setCount(c => c + 1)" three times gives +3. this
//   file makes that bug reproducible without a browser.
// ============================================================================

const {
  test,
  assert,
  assertEqual,
  assertThrows,
  runTests,
} = require("../../lib/harness");

// ----------------------------------------------------------------------------
// 01. createStore (intermediate)
// ----------------------------------------------------------------------------
// a tiny external store, the same idea useState/useSyncExternalStore use.
//
// rules:
//   - getState() returns the current state
//   - setState(next) replaces the state; setState(fn) calls fn(current)
//   - if the next state is Object.is-equal to the current one, do not notify
//   - subscribe(listener) calls listener(state) on every change and returns an
//     unsubscribe function
//   - batch(fn) runs fn, collects every change, then notifies listeners ONCE
//     with the final state. nested batches notify only when the outer one ends.
//   - setState returns the new state
// ----------------------------------------------------------------------------
function createStore(initialState) {
  throw new Error("TODO: implement createStore");
}

// ----------------------------------------------------------------------------
// 02. applyUpdates (beginner)
// ----------------------------------------------------------------------------
// simulate one react event handler that calls setState several times.
// updates is an array where each item is either a value or an updater fn.
// apply them left to right and return the final state.
//
// example:
//   applyUpdates(0, [1, 2])                 -> 2      (last value wins)
//   applyUpdates(0, [n => n + 1, n => n + 1]) -> 2   (updaters compose)
// ----------------------------------------------------------------------------
function applyUpdates(state, updates) {
  throw new Error("TODO: implement applyUpdates");
}

// ----------------------------------------------------------------------------
// 03. counterReducer (beginner)
// ----------------------------------------------------------------------------
// state is a number. handle:
//   { type: "increment", by? }  default by = 1
//   { type: "decrement", by? }  default by = 1
//   { type: "reset", value? }   default value = 0
//   { type: "set", value }
// unknown actions return the same state unchanged.
// ----------------------------------------------------------------------------
function counterReducer(state, action) {
  throw new Error("TODO: implement counterReducer");
}

// ----------------------------------------------------------------------------
// 04. immutable list helpers (beginner)
// ----------------------------------------------------------------------------
// every helper returns a NEW array and never mutates the input. items are
// objects with an `id` field.
//
//   addItem(list, item)             -> new array with item appended
//   removeItem(list, id)            -> new array without that id
//   updateItem(list, id, patch)     -> patch is an object or (item) => nextItem
//   toggleItem(list, id)            -> flips item.completed
//
// if the id does not exist, return a new array with the same contents
// (still a new array, so callers can rely on the reference changing).
// ----------------------------------------------------------------------------
function addItem(list, item) {
  throw new Error("TODO: implement addItem");
}

function removeItem(list, id) {
  throw new Error("TODO: implement removeItem");
}

function updateItem(list, id, patch) {
  throw new Error("TODO: implement updateItem");
}

function toggleItem(list, id) {
  throw new Error("TODO: implement toggleItem");
}

// ----------------------------------------------------------------------------
// 05. createLazyValue (beginner)
// ----------------------------------------------------------------------------
// useState(() => expensive()) only calls the initializer on the first render.
// return { get() } where get() calls initializer at most once and caches it.
// also expose calls() so tests can count how many times it ran.
// ----------------------------------------------------------------------------
function createLazyValue(initializer) {
  throw new Error("TODO: implement createLazyValue");
}

// ----------------------------------------------------------------------------
// 06. createEvent (beginner)
// ----------------------------------------------------------------------------
// a minimal synthetic event. return an object with:
//   preventDefault(), stopPropagation()
//   isDefaultPrevented(), isPropagationStopped()
// both flags start false.
// ----------------------------------------------------------------------------
function createEvent() {
  throw new Error("TODO: implement createEvent");
}

// ============================================================================
// TESTS (do not edit)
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
