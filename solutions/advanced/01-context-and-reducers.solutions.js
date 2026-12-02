// ============================================================================
// SOLUTIONS A01 - CONTEXT AND REDUCERS
// ============================================================================
// try practice/advanced/01-context-and-reducers.js first.
// run: node solutions/advanced/01-context-and-reducers.solutions.js
// ============================================================================

const {
  test,
  assert,
  assertEqual,
  assertThrows,
  runTests,
} = require("../../lib/harness");

// ----------------------------------------------------------------------------
// 01. createContext
// ----------------------------------------------------------------------------
function createContext(defaultValue) {
  const stack = [];

  return {
    read() {
      return stack.length > 0 ? stack[stack.length - 1] : defaultValue;
    },

    provide(value, fn) {
      stack.push(value);
      try {
        return fn();
      } finally {
        stack.pop();
      }
    },
  };
}

// ----------------------------------------------------------------------------
// 02. createStore
// ----------------------------------------------------------------------------
function createStore(reducer, initialState) {
  let state = initialState;
  const listeners = new Set();

  return {
    getState() {
      return state;
    },

    dispatch(action) {
      const next = reducer(state, action);
      if (next !== state) {
        state = next;
        for (const listener of [...listeners]) listener(state);
      }
      return action;
    },

    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },

    select(selector) {
      return selector(state);
    },
  };
}

// ----------------------------------------------------------------------------
// 03. combineReducers
// ----------------------------------------------------------------------------
function combineReducers(reducers) {
  const keys = Object.keys(reducers);

  return function combined(state = {}, action) {
    let changed = false;
    const next = {};

    for (const key of keys) {
      const previous = state[key];
      const value = reducers[key](previous, action);
      next[key] = value;
      if (value !== previous) changed = true;
    }

    return changed ? next : state;
  };
}

// ----------------------------------------------------------------------------
// 04. createSelector
// ----------------------------------------------------------------------------
function createSelector(...args) {
  const combiner = args.pop();
  const inputSelectors = args;

  let lastInputs = null;
  let lastResult;

  return function selector(state) {
    const inputs = inputSelectors.map((select) => select(state));

    if (
      lastInputs &&
      inputs.length === lastInputs.length &&
      inputs.every((value, index) => Object.is(value, lastInputs[index]))
    ) {
      return lastResult;
    }

    lastInputs = inputs;
    lastResult = combiner(...inputs);
    return lastResult;
  };
}

// ----------------------------------------------------------------------------
// 05. createActions
// ----------------------------------------------------------------------------
function createActions(namespace, names) {
  const actions = {};

  for (const name of names) {
    actions[name] = (payload) => ({
      type: `${namespace}/${name}`,
      payload,
    });
  }

  return actions;
}

// ----------------------------------------------------------------------------
// 06. applyMiddleware
// ----------------------------------------------------------------------------
function applyMiddleware(store, ...middlewares) {
  let dispatch = store.dispatch;

  const api = {
    getState: store.getState,
    dispatch: (action) => dispatch(action),
  };

  const chain = middlewares.map((middleware) => middleware(api));
  dispatch = chain.reduceRight((next, middleware) => middleware(next), store.dispatch);

  return { ...store, dispatch };
}

// ============================================================================
// TESTS
// ============================================================================

test("context falls back to the default value", () => {
  const Theme = createContext("light");
  assertEqual(Theme.read(), "light");
});

test("context provides the nearest value and restores it", () => {
  const Theme = createContext("light");

  assertEqual(Theme.provide("dark", () => Theme.read()), "dark");
  assertEqual(Theme.read(), "light");

  const nested = Theme.provide("dark", () =>
    Theme.provide("blue", () => [Theme.read(), "inner"])
  );
  assertEqual(nested, ["blue", "inner"]);
  assertEqual(Theme.read(), "light");
});

test("context restores the previous value after an error", async () => {
  const Theme = createContext("light");

  await assertThrows(() =>
    Theme.provide("dark", () => {
      throw new Error("boom");
    })
  );

  assertEqual(Theme.read(), "light");
});

test("store dispatches, notifies and selects", () => {
  const reducer = (state, action) =>
    action.type === "add" ? { count: state.count + action.value } : state;
  const store = createStore(reducer, { count: 0 });

  const seen = [];
  const unsubscribe = store.subscribe((state) => seen.push(state.count));

  store.dispatch({ type: "add", value: 2 });
  store.dispatch({ type: "noop" });
  store.dispatch({ type: "add", value: 3 });
  unsubscribe();
  store.dispatch({ type: "add", value: 100 });

  // unsubscribing stops notifications, not dispatches.
  assertEqual(store.getState(), { count: 105 });
  assertEqual(seen, [2, 5]);
  assertEqual(store.select((state) => state.count * 2), 210);
});

test("combineReducers namespaces each slice and preserves identity", () => {
  const todos = (state = [], action) =>
    action.type === "add" ? [...state, action.payload] : state;
  const filter = (state = "all", action) =>
    action.type === "setFilter" ? action.payload : state;

  const reducer = combineReducers({ todos, filter });
  const first = reducer(undefined, { type: "@@init" });

  assertEqual(first, { todos: [], filter: "all" });

  const second = reducer(first, { type: "add", payload: "x" });
  assertEqual(second.todos, ["x"]);
  assertEqual(second.filter, "all");
  assert(second !== first);
  assert(reducer(second, { type: "noop" }) === second);
});

test("createSelector caches by input identity", () => {
  let runs = 0;
  const selectTodos = (state) => state.todos;
  const selectFilter = (state) => state.filter;
  const selectVisible = createSelector(selectTodos, selectFilter, (todos, filter) => {
    runs++;
    return filter === "all" ? todos : todos.filter((todo) => todo.done === (filter === "done"));
  });

  const state = {
    todos: [
      { id: 1, done: false },
      { id: 2, done: true },
    ],
    filter: "all",
  };

  const first = selectVisible(state);
  const second = selectVisible(state);
  assert(first === second);
  assertEqual(runs, 1);

  const filtered = selectVisible({ ...state, filter: "done" });
  assertEqual(filtered.map((todo) => todo.id), [2]);
  assertEqual(runs, 2);
});

test("createActions builds namespaced creators", () => {
  const actions = createActions("todos", ["add", "remove"]);

  assertEqual(actions.add("x"), { type: "todos/add", payload: "x" });
  assertEqual(actions.remove(2), { type: "todos/remove", payload: 2 });
});

test("applyMiddleware wraps dispatch and supports thunks", () => {
  const reducer = (state, action) =>
    action.type === "add" ? state + action.value : state;
  const base = createStore(reducer, 0);

  const log = [];
  const logger = () => (next) => (action) => {
    // thunks have no string type, so skip them in the log.
    if (typeof action.type !== "string") return next(action);
    log.push(`before ${action.type}`);
    const result = next(action);
    log.push(`after ${action.type}`);
    return result;
  };

  const thunk = ({ dispatch, getState }) => (next) => (action) => {
    if (typeof action === "function") return action(dispatch, getState);
    return next(action);
  };

  const store = applyMiddleware(base, logger, thunk);

  store.dispatch({ type: "add", value: 1 });
  assertEqual(base.getState(), 1);

  const result = store.dispatch((dispatch, getState) => {
    dispatch({ type: "add", value: 4 });
    return getState();
  });

  assertEqual(result, 5);
  assertEqual(log, [
    "before add",
    "after add",
    "before add",
    "after add",
  ]);
  assertEqual(store.getState(), 5);
});

runTests("A01 context and reducers");
