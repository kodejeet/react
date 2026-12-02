// ============================================================================
// SOLUTIONS 04 - EFFECTS AND LIFECYCLE
// ============================================================================
// try practice/basics/04-effects-and-lifecycle.js first.
// run: node solutions/basics/04-effects-and-lifecycle.solutions.js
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
// 01. depsChanged
// ----------------------------------------------------------------------------
function depsChanged(prev, next) {
  if (next === undefined) return true;
  if (prev === undefined) return true;
  if (prev.length !== next.length) return true;
  return prev.some((value, index) => !Object.is(value, next[index]));
}

// ----------------------------------------------------------------------------
// 02. createEffectRunner
// ----------------------------------------------------------------------------
function createEffectRunner() {
  let entries = [];

  return {
    render(effects) {
      const next = [];

      for (let index = 0; index < effects.length; index++) {
        const effect = effects[index];
        const previous = entries[index];

        if (previous && !depsChanged(previous.deps, effect.deps)) {
          next.push(previous);
          continue;
        }

        if (previous && typeof previous.cleanup === "function") {
          previous.cleanup();
        }

        const cleanup = effect.run();
        next.push({ deps: effect.deps, cleanup });
      }

      for (let index = effects.length; index < entries.length; index++) {
        if (typeof entries[index]?.cleanup === "function") entries[index].cleanup();
      }

      entries = next;
    },

    unmount() {
      for (const entry of entries) {
        if (typeof entry.cleanup === "function") entry.cleanup();
      }
      entries = [];
    },
  };
}

// ----------------------------------------------------------------------------
// 03. createInterval
// ----------------------------------------------------------------------------
function createInterval(fn, ms, scheduler) {
  let stopped = false;
  let timer = null;

  function tick() {
    if (stopped) return;
    fn();
    if (!stopped) timer = scheduler.setTimeout(tick, ms);
  }

  timer = scheduler.setTimeout(tick, ms);

  return {
    stop() {
      stopped = true;
      if (timer !== null) scheduler.clearTimeout(timer);
      timer = null;
    },
  };
}

// ----------------------------------------------------------------------------
// 04. debounce
// ----------------------------------------------------------------------------
function debounce(fn, ms, scheduler) {
  let timer = null;
  let lastArgs = [];

  function debounced(...args) {
    lastArgs = args;
    if (timer !== null) scheduler.clearTimeout(timer);
    timer = scheduler.setTimeout(() => {
      timer = null;
      fn(...lastArgs);
    }, ms);
  }

  debounced.cancel = () => {
    if (timer !== null) scheduler.clearTimeout(timer);
    timer = null;
  };

  return debounced;
}

// ----------------------------------------------------------------------------
// 05. throttle
// ----------------------------------------------------------------------------
function throttle(fn, ms, scheduler) {
  let lastRun = -Infinity;

  return function throttled(...args) {
    const now = scheduler.now();
    if (now - lastRun < ms) return undefined;
    lastRun = now;
    return fn(...args);
  };
}

// ----------------------------------------------------------------------------
// 06. createFetchMachine
// ----------------------------------------------------------------------------
function createFetchMachine() {
  const initial = { status: "idle", data: null, error: null, requestId: 0 };

  return function reducer(state = initial, action) {
    switch (action.type) {
      case "request":
        return {
          ...state,
          status: "loading",
          error: null,
          requestId: action.id,
        };

      case "success":
        if (action.id !== state.requestId) return state;
        return { ...state, status: "success", data: action.data };

      case "error":
        if (action.id !== state.requestId) return state;
        return { ...state, status: "error", error: action.error };

      case "reset":
        return { ...initial };

      default:
        return state;
    }
  };
}

// ----------------------------------------------------------------------------
// 07. subscribe
// ----------------------------------------------------------------------------
function subscribe(source, handler) {
  const cleanup = source(handler);
  return typeof cleanup === "function" ? cleanup : () => {};
}

// ============================================================================
// TESTS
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
