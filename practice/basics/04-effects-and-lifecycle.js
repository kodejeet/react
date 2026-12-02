// ============================================================================
// PRACTICE 04 - EFFECTS AND LIFECYCLE
// ============================================================================
// topics: dependency arrays, cleanup, effect order, intervals, debounce,
//         throttle, stale responses, unsubscribing
// difficulty: intermediate
//
// run: node practice/basics/04-effects-and-lifecycle.js
// solutions: solutions/basics/04-effects-and-lifecycle.solutions.js
//
// why this matters:
//   most useEffect bugs are one of three things: a missing dependency, a
//   missing cleanup, or a response that arrives after the component moved on.
//   the fake scheduler in ../../lib/harness makes all three reproducible.
// ============================================================================

const {
  test,
  assert,
  assertEqual,
  assertThrows,
  createScheduler,
  runTests,
} = require("../../lib/harness");

// ----------------------------------------------------------------------------
// 01. depsChanged (beginner)
// ----------------------------------------------------------------------------
// mirror react's dependency comparison with Object.is.
//
//   depsChanged(undefined, [])       -> true   (first render / no previous deps)
//   depsChanged([], [])              -> false
//   depsChanged([1, 2], [1, 2])      -> false
//   depsChanged([1], [2])            -> true
//   depsChanged([1], [1, 2])         -> true   (length changed)
//   depsChanged([NaN], [NaN])        -> false
//
// an undefined `next` means "no dependency array", which reruns every render.
// ----------------------------------------------------------------------------
function depsChanged(prev, next) {
  throw new Error("TODO: implement depsChanged");
}

// ----------------------------------------------------------------------------
// 02. createEffectRunner (intermediate)
// ----------------------------------------------------------------------------
// simulate one component's effects across renders.
//
// runner.render(effects)
//   effects = [{ deps, run }]
//   - run() may return a cleanup function
//   - on the first render, run every effect
//   - on later renders, run an effect only when depsChanged(previousDeps, deps)
//   - before rerunning an effect, call its previous cleanup
//   - if the effect list shrinks, clean up the removed effects
//
// runner.unmount()
//   - run every remaining cleanup
//
// keep effects in index order. this is why hook order must be stable.
// ----------------------------------------------------------------------------
function createEffectRunner() {
  throw new Error("TODO: implement createEffectRunner");
}

// ----------------------------------------------------------------------------
// 03. createInterval (intermediate)
// ----------------------------------------------------------------------------
// return { stop() }. call fn every ms using scheduler.setTimeout, not a real
// timer. stopping must prevent any later calls and clear the pending timer.
// ----------------------------------------------------------------------------
function createInterval(fn, ms, scheduler) {
  throw new Error("TODO: implement createInterval");
}

// ----------------------------------------------------------------------------
// 04. debounce (intermediate)
// ----------------------------------------------------------------------------
// return a function that waits ms after the LAST call before running fn.
// the returned function also has cancel().
// the latest arguments win.
//
// example (with scheduler):
//   const save = debounce(fn, 100, scheduler);
//   save("a"); save("b"); scheduler.advance(100);
//   -> fn("b") ran once
// ----------------------------------------------------------------------------
function debounce(fn, ms, scheduler) {
  throw new Error("TODO: implement debounce");
}

// ----------------------------------------------------------------------------
// 05. throttle (intermediate)
// ----------------------------------------------------------------------------
// leading-edge throttle: run fn immediately, then ignore calls until ms has
// passed since the last run. return fn's return value when it runs.
// ----------------------------------------------------------------------------
function throttle(fn, ms, scheduler) {
  throw new Error("TODO: implement throttle");
}

// ----------------------------------------------------------------------------
// 06. createFetchMachine (intermediate)
// ----------------------------------------------------------------------------
// a reducer for the classic "fetch on mount" effect, with stale-response
// protection.
//
// state: { status: "idle" | "loading" | "success" | "error",
//          data: null, error: null, requestId: 0 }
//
// actions:
//   { type: "request", id }        -> loading, remember id, clear error
//   { type: "success", id, data }  -> success ONLY if id === state.requestId
//   { type: "error", id, error }   -> error ONLY if id === state.requestId
//   { type: "reset" }              -> back to the initial state
//
// a stale success/error must return the state unchanged.
// ----------------------------------------------------------------------------
function createFetchMachine() {
  const initial = { status: "idle", data: null, error: null, requestId: 0 };
  throw new Error("TODO: implement createFetchMachine");
}

// ----------------------------------------------------------------------------
// 07. subscribe (beginner)
// ----------------------------------------------------------------------------
// call source(handler) and return the unsubscribe function it gives back.
// if source does not return a function, return a no-op.
// this is the shape of every effect cleanup.
// ----------------------------------------------------------------------------
function subscribe(source, handler) {
  throw new Error("TODO: implement subscribe");
}

// ============================================================================
// TESTS (do not edit)
// ============================================================================

test("depsChanged follows Object.is rules", () => {
  assertEqual(depsChanged(undefined, []), true);
  assertEqual(depsChanged([], []), false);
  assertEqual(depsChanged([1, 2], [1, 2]), false);
  assertEqual(depsChanged([1], [2]), true);
  assertEqual(depsChanged([1], [1, 2]), true);
  assertEqual(depsChanged([NaN], [NaN]), false);
  assertEqual(depsChanged([{ a: 1 }], [{ a: 1 }]), true);
  assertEqual(depsChanged([], undefined), true);
});

test("effect runner mounts, skips, cleans up and unmounts", () => {
  const log = [];
  const runner = createEffectRunner();

  const effect = (deps, name) => ({
    deps,
    run() {
      log.push(`run ${name}`);
      return () => log.push(`cleanup ${name}`);
    },
  });

  runner.render([effect([], "a"), effect([1], "b")]);
  runner.render([effect([], "a"), effect([1], "b")]);
  assertEqual(log, ["run a", "run b"]);

  runner.render([effect([], "a"), effect([2], "b")]);
  assertEqual(log, ["run a", "run b", "cleanup b", "run b"]);

  runner.unmount();
  assertEqual(log, ["run a", "run b", "cleanup b", "run b", "cleanup a", "cleanup b"]);
});

test("effect runner cleans up removed effects", () => {
  const log = [];
  const runner = createEffectRunner();

  runner.render([
    { deps: [], run: () => () => log.push("first") },
    { deps: [], run: () => () => log.push("second") },
  ]);
  runner.render([{ deps: [], run: () => () => log.push("first") }]);

  assertEqual(log, ["second"]);
});

test("interval fires on schedule and stops", () => {
  const scheduler = createScheduler();
  let calls = 0;
  const interval = createInterval(() => calls++, 10, scheduler);

  scheduler.advance(35);
  assertEqual(calls, 3);

  interval.stop();
  scheduler.advance(100);
  assertEqual(calls, 3);
  assertEqual(scheduler.pending(), 0);
});

test("debounce runs once with the latest arguments", () => {
  const scheduler = createScheduler();
  const calls = [];
  const save = debounce((value) => calls.push(value), 100, scheduler);

  save("a");
  scheduler.advance(50);
  save("b");
  save("c");
  scheduler.advance(99);
  assertEqual(calls, []);
  scheduler.advance(1);
  assertEqual(calls, ["c"]);
});

test("debounce cancel prevents the call", () => {
  const scheduler = createScheduler();
  let calls = 0;
  const save = debounce(() => calls++, 100, scheduler);

  save();
  save.cancel();
  scheduler.advance(200);

  assertEqual(calls, 0);
  assertEqual(scheduler.pending(), 0);
});

test("throttle runs immediately, then waits out the window", () => {
  const scheduler = createScheduler();
  const calls = [];
  const log = throttle((value) => calls.push([scheduler.now(), value]), 100, scheduler);

  log("a");
  scheduler.advance(50);
  log("b");
  scheduler.advance(60);
  log("c");

  assertEqual(calls, [[0, "a"], [110, "c"]]);
});

test("fetch machine ignores stale responses", () => {
  const machine = createFetchMachine();

  let state = machine(undefined, { type: "request", id: 1 });
  assertEqual(state.status, "loading");
  assertEqual(state.requestId, 1);

  state = machine(state, { type: "request", id: 2 });
  assertEqual(state.requestId, 2);

  const stale = machine(state, { type: "success", id: 1, data: "old" });
  assert(stale === state, "stale response must not change state");

  state = machine(state, { type: "success", id: 2, data: "new" });
  assertEqual(state.status, "success");
  assertEqual(state.data, "new");

  state = machine(state, { type: "error", id: 2, error: "boom" });
  assertEqual(state.status, "error");
  assertEqual(state.error, "boom");

  state = machine(state, { type: "reset" });
  assertEqual(state, { status: "idle", data: null, error: null, requestId: 0 });
});

test("subscribe returns a working unsubscribe", () => {
  const listeners = new Set();
  const source = (handler) => {
    listeners.add(handler);
    return () => listeners.delete(handler);
  };

  const seen = [];
  const unsubscribe = subscribe(source, (value) => seen.push(value));

  for (const listener of listeners) listener(1);
  unsubscribe();
  for (const listener of listeners) listener(2);

  assertEqual(seen, [1]);
  assertEqual(typeof subscribe(() => undefined, () => {}), "function");
});

runTests("04 effects and lifecycle");
