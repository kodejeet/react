// ============================================================================
// PRACTICE A05 - REDUX TOOLKIT LOGIC
// ============================================================================
// topics: createAction, createSlice, combineReducers, configureStore,
//         entity adapters, async thunks, pending/fulfilled/rejected
// difficulty: intermediate -> advanced
//
// run: node practice/advanced/05-redux-toolkit.js
// solutions: solutions/advanced/05-redux-toolkit.solutions.js
//
// why this matters:
//   redux toolkit looks like a lot of imports, but it is four ideas: action
//   creators, pure reducers, a store that dispatches, and thunks that dispatch
//   async lifecycle actions. write them once and the imports stop being magic.
// ============================================================================

const {
  test,
  assert,
  assertEqual,
  assertThrows,
  runTests,
} = require("../../lib/harness");

// ----------------------------------------------------------------------------
// 01. createAction (beginner)
// ----------------------------------------------------------------------------
// return a creator(payload) -> { type, payload } with creator.type === type.
// ----------------------------------------------------------------------------
function createAction(type) {
  throw new Error("TODO: implement createAction");
}

// ----------------------------------------------------------------------------
// 02. createSlice (intermediate)
// ----------------------------------------------------------------------------
// given { name, initialState, reducers } return { name, actions, reducer }.
//
//   - actions[key](payload) -> { type: "name/key", payload }
//   - actions[key].type === "name/key"
//   - reducer(state, action) calls reducers[key] for that type
//   - unknown actions return the same state
//   - no Immer here: reducers are pure and return the next state
// ----------------------------------------------------------------------------
function createSlice({ name, initialState, reducers }) {
  throw new Error("TODO: implement createSlice");
}

// ----------------------------------------------------------------------------
// 03. combineReducers (intermediate)
// ----------------------------------------------------------------------------
// combine { todos, filter } into one reducer. return the same state object
// when no slice changed.
// ----------------------------------------------------------------------------
function combineReducers(reducers) {
  throw new Error("TODO: implement combineReducers");
}

// ----------------------------------------------------------------------------
// 04. configureStore (intermediate)
// ----------------------------------------------------------------------------
// { reducer } where reducer is a function or an object of slice reducers.
//
// return { getState, dispatch, subscribe }.
//   - dispatch(function) is a thunk: call it with (dispatch, getState)
//   - dispatch(action) runs the reducer, notifies on change, returns action
//   - build the initial state with { type: "@@redux/INIT" }
// ----------------------------------------------------------------------------
function configureStore({ reducer }) {
  throw new Error("TODO: implement configureStore");
}

// ----------------------------------------------------------------------------
// 05. createEntityAdapter (advanced)
// ----------------------------------------------------------------------------
// normalize a list into { ids: [], entities: {} }.
//
// options: { selectId = (entity) => entity.id, sortComparer }
//
// return { getInitialState, addOne, addMany, upsertOne, upsertMany,
//          removeOne, selectAll, selectById }.
//   - addOne ignores an entity whose id already exists
//   - upsertOne adds or replaces
//   - removeOne is a no-op for a missing id
//   - selectAll returns entities in ids order (or sortComparer order)
//   - never mutate the previous state
// ----------------------------------------------------------------------------
function createEntityAdapter(options = {}) {
  throw new Error("TODO: implement createEntityAdapter");
}

// ----------------------------------------------------------------------------
// 06. createAsyncThunk (advanced)
// ----------------------------------------------------------------------------
// return a thunk creator with the async lifecycle actions.
//
//   const fetchUser = createAsyncThunk("users/fetch", async (id) => user)
//   store.dispatch(fetchUser(1))
//
// createAsyncThunk must expose:
//   fetchUser.pending   === "users/fetch/pending"
//   fetchUser.fulfilled === "users/fetch/fulfilled"
//   fetchUser.rejected  === "users/fetch/rejected"
//
// the thunk is (dispatch, getState) => Promise<data> and dispatches:
//   1. { type: pending,   meta: { requestId, arg } }
//   2. { type: fulfilled, payload: data, meta: { requestId, arg } }
// on failure it dispatches rejected with { error: { message }, meta } and
// rethrows. requestId must be unique per call.
// ----------------------------------------------------------------------------
function createAsyncThunk(typePrefix, payloadCreator) {
  throw new Error("TODO: implement createAsyncThunk");
}

// ============================================================================
// TESTS (do not edit)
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
