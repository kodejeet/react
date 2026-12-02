// ============================================================================
// SOLUTIONS A05 - REDUX TOOLKIT LOGIC
// ============================================================================
// try practice/advanced/05-redux-toolkit.js first.
// run: node solutions/advanced/05-redux-toolkit.solutions.js
// ============================================================================

const {
  test,
  assert,
  assertEqual,
  assertThrows,
  runTests,
} = require("../../lib/harness");

// ----------------------------------------------------------------------------
// 01. createAction
// ----------------------------------------------------------------------------
function createAction(type) {
  const creator = (payload) => ({ type, payload });
  creator.type = type;
  return creator;
}

// ----------------------------------------------------------------------------
// 02. createSlice
// ----------------------------------------------------------------------------
function createSlice({ name, initialState, reducers }) {
  const actions = {};
  const handlers = {};

  for (const [key, handler] of Object.entries(reducers)) {
    const type = `${name}/${key}`;
    const creator = (payload) => ({ type, payload });
    creator.type = type;

    actions[key] = creator;
    handlers[type] = handler;
  }

  function reducer(state = initialState, action) {
    const handler = handlers[action.type];
    return handler ? handler(state, action) : state;
  }

  return { name, initialState, actions, reducer };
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
// 04. configureStore
// ----------------------------------------------------------------------------
function configureStore({ reducer }) {
  const rootReducer =
    typeof reducer === "function" ? reducer : combineReducers(reducer);

  let state = rootReducer(undefined, { type: "@@redux/INIT" });
  const listeners = new Set();

  function dispatch(action) {
    if (typeof action === "function") {
      return action(dispatch, () => state);
    }

    const next = rootReducer(state, action);
    if (next !== state) {
      state = next;
      for (const listener of [...listeners]) listener(state);
    }

    return action;
  }

  return {
    getState() {
      return state;
    },
    dispatch,
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}

// ----------------------------------------------------------------------------
// 05. createEntityAdapter
// ----------------------------------------------------------------------------
function createEntityAdapter(options = {}) {
  const selectId = options.selectId ?? ((entity) => entity.id);
  const sortComparer = options.sortComparer;

  function sortIds(ids, entities) {
    if (!sortComparer) return ids;
    return [...ids].sort((a, b) => sortComparer(entities[a], entities[b]));
  }

  const adapter = {
    getInitialState() {
      return { ids: [], entities: {} };
    },

    addOne(state, entity) {
      const id = selectId(entity);
      if (Object.prototype.hasOwnProperty.call(state.entities, id)) return state;

      const entities = { ...state.entities, [id]: entity };
      return {
        ids: sortIds([...state.ids, id], entities),
        entities,
      };
    },

    upsertOne(state, entity) {
      const id = selectId(entity);
      const entities = { ...state.entities, [id]: entity };
      const ids = state.ids.includes(id) ? state.ids : [...state.ids, id];

      return {
        ids: sortIds(ids, entities),
        entities,
      };
    },

    removeOne(state, id) {
      if (!Object.prototype.hasOwnProperty.call(state.entities, id)) return state;

      const entities = { ...state.entities };
      delete entities[id];

      return {
        ids: state.ids.filter((current) => current !== id),
        entities,
      };
    },

    selectAll(state) {
      return state.ids.map((id) => state.entities[id]);
    },

    selectById(state, id) {
      return state.entities[id];
    },
  };

  adapter.addMany = (state, list) =>
    list.reduce((next, entity) => adapter.addOne(next, entity), state);

  adapter.upsertMany = (state, list) =>
    list.reduce((next, entity) => adapter.upsertOne(next, entity), state);

  return adapter;
}

// ----------------------------------------------------------------------------
// 06. createAsyncThunk
// ----------------------------------------------------------------------------
function createAsyncThunk(typePrefix, payloadCreator) {
  let sequence = 0;

  const pending = `${typePrefix}/pending`;
  const fulfilled = `${typePrefix}/fulfilled`;
  const rejected = `${typePrefix}/rejected`;

  function createThunk(arg) {
    return async function thunk(dispatch, getState) {
      const requestId = `${typePrefix}-${++sequence}`;
      const meta = { requestId, arg };

      dispatch({ type: pending, meta });

      try {
        const data = await payloadCreator(arg, { getState });
        dispatch({ type: fulfilled, payload: data, meta });
        return data;
      } catch (error) {
        dispatch({
          type: rejected,
          error: { message: error.message },
          meta,
        });
        throw error;
      }
    };
  }

  createThunk.pending = pending;
  createThunk.fulfilled = fulfilled;
  createThunk.rejected = rejected;

  return createThunk;
}

// ============================================================================
// TESTS
// ============================================================================

test("createAction exposes its type", () => {
  const add = createAction("todos/add");

  assertEqual(add.type, "todos/add");
  assertEqual(add("x"), { type: "todos/add", payload: "x" });
});

test("createSlice builds actions and a pure reducer", () => {
  const todos = createSlice({
    name: "todos",
    initialState: [],
    reducers: {
      add(state, action) {
        return [...state, action.payload];
      },
      remove(state, action) {
        return state.filter((todo) => todo.id !== action.payload);
      },
      clear() {
        return [];
      },
    },
  });

  assertEqual(todos.actions.add.type, "todos/add");
  assertEqual(todos.actions.remove.type, "todos/remove");

  let state = todos.reducer(undefined, { type: "@@init" });
  assertEqual(state, []);

  state = todos.reducer(state, todos.actions.add({ id: 1 }));
  state = todos.reducer(state, todos.actions.add({ id: 2 }));
  assertEqual(state.map((todo) => todo.id), [1, 2]);

  state = todos.reducer(state, todos.actions.remove(1));
  assertEqual(state.map((todo) => todo.id), [2]);

  const before = state;
  assert(todos.reducer(state, { type: "other" }) === before);

  assertEqual(todos.reducer(state, todos.actions.clear()), []);
});

test("configureStore composes slice reducers", () => {
  const todos = createSlice({
    name: "todos",
    initialState: [],
    reducers: {
      add: (state, action) => [...state, action.payload],
    },
  });

  const filter = createSlice({
    name: "filter",
    initialState: "all",
    reducers: {
      set: (state, action) => action.payload,
    },
  });

  const store = configureStore({
    reducer: { todos: todos.reducer, filter: filter.reducer },
  });

  const seen = [];
  const unsubscribe = store.subscribe((state) => seen.push(state.todos.length));

  store.dispatch(todos.actions.add("x"));
  store.dispatch(filter.actions.set("done"));
  unsubscribe();
  store.dispatch(todos.actions.add("y"));

  assertEqual(store.getState(), {
    todos: ["x", "y"],
    filter: "done",
  });
  assertEqual(seen, [1, 1]);
});

test("entity adapter adds, upserts, sorts and removes", () => {
  const adapter = createEntityAdapter({
    sortComparer: (a, b) => a.order - b.order,
  });

  let state = adapter.getInitialState();
  state = adapter.addMany(state, [
    { id: 1, order: 2, text: "b" },
    { id: 2, order: 1, text: "a" },
  ]);

  assertEqual(adapter.selectAll(state).map((entity) => entity.id), [2, 1]);

  state = adapter.addOne(state, { id: 1, order: 9, text: "ignored" });
  assertEqual(adapter.selectById(state, 1), { id: 1, order: 2, text: "b" });

  state = adapter.upsertOne(state, { id: 1, order: 0, text: "B" });
  assertEqual(adapter.selectAll(state).map((entity) => entity.text), ["B", "a"]);

  state = adapter.removeOne(state, 2);
  assertEqual(adapter.selectAll(state).map((entity) => entity.id), [1]);
  assertEqual(adapter.selectById(state, 2), undefined);
});

test("async thunk dispatches pending and fulfilled", async () => {
  const fetchUser = createAsyncThunk("users/fetch", async (id) => ({
    id,
    name: "Ada",
  }));

  assertEqual(fetchUser.pending, "users/fetch/pending");
  assertEqual(fetchUser.fulfilled, "users/fetch/fulfilled");
  assertEqual(fetchUser.rejected, "users/fetch/rejected");

  const store = configureStore({
    reducer: {
      users: (state = [], action) =>
        action.type === fetchUser.fulfilled ? [...state, action.payload] : state,
      status: (state = "idle", action) => {
        if (action.type === fetchUser.pending) return "loading";
        if (action.type === fetchUser.fulfilled) return "success";
        if (action.type === fetchUser.rejected) return "error";
        return state;
      },
    },
  });

  const result = await store.dispatch(fetchUser(1));

  assertEqual(result, { id: 1, name: "Ada" });
  assertEqual(store.getState().users, [{ id: 1, name: "Ada" }]);
  assertEqual(store.getState().status, "success");
});

test("async thunk dispatches rejected and rethrows", async () => {
  const fail = createAsyncThunk("users/fail", async () => {
    throw new Error("nope");
  });

  const store = configureStore({
    reducer: {
      error: (state = null, action) =>
        action.type === fail.rejected ? action.error.message : state,
    },
  });

  const error = await assertThrows(() => store.dispatch(fail()));

  assertEqual(error.message, "nope");
  assertEqual(store.getState().error, "nope");
});

test("async thunk request ids are unique", async () => {
  const seen = [];
  const work = createAsyncThunk("work/run", async (value) => value);

  const dispatch = (action) => {
    seen.push(action);
    return Promise.resolve(action);
  };

  await work("a")(dispatch, () => ({}));
  await work("b")(dispatch, () => ({}));

  const ids = seen.filter((action) => action.meta).map((action) => action.meta.requestId);
  assertEqual(new Set(ids).size, 2);
});

runTests("A05 redux toolkit");
