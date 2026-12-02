// ============================================================================
// PRACTICE A01 - CONTEXT AND REDUCERS
// ============================================================================
// topics: createContext, nested providers, reducer stores, combineReducers,
//         memoized selectors, action creators, middleware, thunks
// difficulty: intermediate -> advanced
//
// run: node practice/advanced/01-context-and-reducers.js
// solutions: solutions/advanced/01-context-and-reducers.solutions.js
//
// why this matters:
//   context is dependency injection for the component tree. a reducer store is
//   the same idea for state. middleware is where logging, async and analytics
//   live. all three are small patterns, not framework magic.
// ============================================================================

const {
  test,
  assert,
  assertEqual,
  assertThrows,
  runTests,
} = require("../../lib/harness");

// ----------------------------------------------------------------------------
// 01. createContext (intermediate)
// ----------------------------------------------------------------------------
// return a context object:
//   read()                 -> the nearest provided value, or defaultValue
//   provide(value, fn)     -> run fn with value as the nearest value, then
//                             restore the previous value (even if fn throws)
//
// nested provide calls must stack.
//
// example:
//   const Theme = createContext("light");
//   Theme.read()                                  -> "light"
//   Theme.provide("dark", () => Theme.read())     -> "dark"
// ----------------------------------------------------------------------------
function createContext(defaultValue) {
  throw new Error("TODO: implement createContext");
}

// ----------------------------------------------------------------------------
// 02. createStore (intermediate)
// ----------------------------------------------------------------------------
// redux-shaped store.
//
// return { getState, dispatch, subscribe, select }
//   - dispatch(action) sets state = reducer(state, action), notifies listeners
//     when the state reference changed, and returns the action
//   - subscribe(listener) returns an unsubscribe function
//   - select(selector) returns selector(state)
// ----------------------------------------------------------------------------
function createStore(reducer, initialState) {
  throw new Error("TODO: implement createStore");
}

// ----------------------------------------------------------------------------
// 03. combineReducers (intermediate)
// ----------------------------------------------------------------------------
// turn { todos: todosReducer, filter: filterReducer } into one reducer that
// calls each slice reducer with state[key] and returns a new object.
//
// return the SAME state object when no slice changed (this is what lets react
// skip renders).
// ----------------------------------------------------------------------------
function combineReducers(reducers) {
  throw new Error("TODO: implement combineReducers");
}

// ----------------------------------------------------------------------------
// 04. createSelector (advanced)
// ----------------------------------------------------------------------------
// reselect-style memoized selector.
//
// createSelector(inputSelector1, inputSelector2, ..., combiner)
//   - run every input selector on state
//   - if the input values are Object.is-equal to last time, return the cached
//     result without calling combiner
//   - otherwise call combiner(...values), cache and return it
// ----------------------------------------------------------------------------
function createSelector(...args) {
  throw new Error("TODO: implement createSelector");
}

// ----------------------------------------------------------------------------
// 05. createActions (beginner)
// ----------------------------------------------------------------------------
// given a namespace and action names, return an object of action creators.
// each creator takes a payload and returns { type: "namespace/name", payload }.
//
//   createActions("todos", ["add", "remove"]).add("x")
//   -> { type: "todos/add", payload: "x" }
// ----------------------------------------------------------------------------
function createActions(namespace, names) {
  throw new Error("TODO: implement createActions");
}

// ----------------------------------------------------------------------------
// 06. applyMiddleware (advanced)
// ----------------------------------------------------------------------------
// wrap a store's dispatch with middleware.
//
// middleware signature: (api) => (next) => (action) => result
//   api = { getState, dispatch } where dispatch goes through the whole chain
//
// return a new store object with the wrapped dispatch and the original
// getState/subscribe/select. run middlewares left to right around dispatch
// (the first middleware sees the action first).
// ----------------------------------------------------------------------------
function applyMiddleware(store, ...middlewares) {
  throw new Error("TODO: implement applyMiddleware");
}

// ============================================================================
// TESTS (do not edit)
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
