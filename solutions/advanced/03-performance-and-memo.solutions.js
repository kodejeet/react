// ============================================================================
// SOLUTIONS A03 - PERFORMANCE AND MEMOIZATION
// ============================================================================
// try practice/advanced/03-performance-and-memo.js first.
// run: node solutions/advanced/03-performance-and-memo.solutions.js
// ============================================================================

const {
  test,
  assert,
  assertEqual,
  assertThrows,
  runTests,
} = require("../../lib/harness");

// ----------------------------------------------------------------------------
// 01. stableKey
// ----------------------------------------------------------------------------
function stableKey(value) {
  if (value === null || typeof value !== "object") {
    return JSON.stringify(value);
  }

  if (Array.isArray(value)) {
    return `[${value.map(stableKey).join(",")}]`;
  }

  const keys = Object.keys(value).sort();
  return `{${keys
    .map((key) => `${JSON.stringify(key)}:${stableKey(value[key])}`)
    .join(",")}}`;
}

// ----------------------------------------------------------------------------
// 02. memoizeOne
// ----------------------------------------------------------------------------
function memoizeOne(fn) {
  let hasResult = false;
  let lastArgs;
  let lastResult;

  return (...args) => {
    const same =
      hasResult &&
      args.length === lastArgs.length &&
      args.every((value, index) => Object.is(value, lastArgs[index]));

    if (!same) {
      lastResult = fn(...args);
      lastArgs = args;
      hasResult = true;
    }

    return lastResult;
  };
}

// ----------------------------------------------------------------------------
// 03. createLruCache
// ----------------------------------------------------------------------------
function createLruCache(max) {
  const entries = new Map();

  return {
    get(key) {
      if (!entries.has(key)) return undefined;
      const value = entries.get(key);
      entries.delete(key);
      entries.set(key, value);
      return value;
    },

    set(key, value) {
      if (entries.has(key)) entries.delete(key);
      entries.set(key, value);

      if (entries.size > max) {
        const oldest = entries.keys().next().value;
        entries.delete(oldest);
      }

      return value;
    },

    has(key) {
      return entries.has(key);
    },

    size() {
      return entries.size;
    },
  };
}

// ----------------------------------------------------------------------------
// 04. virtualWindow
// ----------------------------------------------------------------------------
function virtualWindow({
  itemHeight,
  viewportHeight,
  scrollTop,
  overscan = 2,
  total,
}) {
  if (!(itemHeight > 0)) throw new Error("itemHeight must be > 0");

  const totalHeight = total * itemHeight;
  const first = Math.floor(scrollTop / itemHeight);
  const visible = Math.ceil(viewportHeight / itemHeight);
  const start = Math.min(total, Math.max(0, first - overscan));
  const end = Math.max(start, Math.min(total, first + visible + overscan));

  return {
    start,
    end,
    offsetY: start * itemHeight,
    totalHeight,
  };
}

// ----------------------------------------------------------------------------
// 05. lazy
// ----------------------------------------------------------------------------
function lazy(loader) {
  let currentStatus = "idle";
  let value;
  let promise;

  return {
    status() {
      return currentStatus;
    },

    load() {
      if (currentStatus === "idle") {
        currentStatus = "loading";
        promise = Promise.resolve()
          .then(() => loader())
          .then(
            (result) => {
              value = result;
              currentStatus = "loaded";
              return result;
            },
            (error) => {
              currentStatus = "error";
              throw error;
            }
          );
      }
      return promise;
    },

    get() {
      return currentStatus === "loaded" ? value : undefined;
    },
  };
}

// ----------------------------------------------------------------------------
// 06. createUpdateQueue
// ----------------------------------------------------------------------------
function createUpdateQueue() {
  const urgent = [];
  const transition = [];

  return {
    schedule(task, priority = "urgent") {
      if (priority === "transition") transition.push(task);
      else urgent.push(task);
    },

    flush() {
      const tasks = [...urgent, ...transition];
      urgent.length = 0;
      transition.length = 0;
      for (const task of tasks) task();
      return tasks.length;
    },

    pending() {
      return urgent.length + transition.length;
    },
  };
}

// ----------------------------------------------------------------------------
// 07. shallowEqualProps
// ----------------------------------------------------------------------------
function shallowEqualProps(previous, next, ignore = []) {
  if (Object.is(previous, next)) return true;
  if (!previous || !next) return false;
  if (typeof previous !== "object" || typeof next !== "object") return false;

  const ignored = new Set(ignore);
  const keys = new Set([...Object.keys(previous), ...Object.keys(next)]);

  for (const key of keys) {
    if (ignored.has(key)) continue;
    if (!Object.is(previous[key], next[key])) return false;
  }

  return true;
}

// ----------------------------------------------------------------------------
// 08. memoizeByKey
// ----------------------------------------------------------------------------
function memoizeByKey(fn, keyFn = stableKey) {
  const cache = new Map();

  return (...args) => {
    const key = keyFn(args);
    if (cache.has(key)) return cache.get(key);
    const value = fn(...args);
    cache.set(key, value);
    return value;
  };
}

// ============================================================================
// TESTS
// ============================================================================

test("stableKey is deterministic for objects", () => {
  assertEqual(stableKey({ b: 1, a: 2 }), stableKey({ a: 2, b: 1 }));
  assert(stableKey([1, 2]) !== stableKey([2, 1]));
  assert(stableKey({ a: [1, { c: 3, b: 2 }] }) === stableKey({ a: [1, { b: 2, c: 3 }] }));
  assertEqual(stableKey("x"), '"x"');
});

test("memoizeOne caches by argument identity", () => {
  let runs = 0;
  const add = memoizeOne((a, b) => {
    runs++;
    return a + b;
  });

  assertEqual(add(1, 2), 3);
  assertEqual(add(1, 2), 3);
  assertEqual(runs, 1);

  assertEqual(add(2, 3), 5);
  assertEqual(runs, 2);
});

test("memoizeOne recomputes for new object identities", () => {
  let runs = 0;
  const pick = memoizeOne((value) => {
    runs++;
    return value.id;
  });

  assertEqual(pick({ id: 1 }), 1);
  assertEqual(pick({ id: 1 }), 1);
  assertEqual(runs, 2);
});

test("lru cache evicts the least recently used key", () => {
  const cache = createLruCache(2);

  cache.set("a", 1);
  cache.set("b", 2);
  assertEqual(cache.get("a"), 1);

  cache.set("c", 3);
  assertEqual(cache.has("a"), true);
  assertEqual(cache.has("b"), false);
  assertEqual(cache.has("c"), true);
  assertEqual(cache.size(), 2);
});

test("virtualWindow returns the visible slice", () => {
  const window = virtualWindow({
    itemHeight: 20,
    viewportHeight: 100,
    scrollTop: 100,
    total: 100,
    overscan: 2,
  });

  assertEqual(window, {
    start: 3,
    end: 12,
    offsetY: 60,
    totalHeight: 2000,
  });
});

test("virtualWindow clamps at the edges", async () => {
  assertEqual(
    virtualWindow({ itemHeight: 20, viewportHeight: 100, scrollTop: 0, total: 4, overscan: 2 }),
    { start: 0, end: 4, offsetY: 0, totalHeight: 80 }
  );

  assertEqual(
    virtualWindow({ itemHeight: 20, viewportHeight: 100, scrollTop: 10_000, total: 10, overscan: 0 }),
    { start: 10, end: 10, offsetY: 200, totalHeight: 200 }
  );

  await assertThrows(() =>
    virtualWindow({ itemHeight: 0, viewportHeight: 100, scrollTop: 0, total: 1 })
  );
});

test("lazy loads once and shares the promise", async () => {
  let loads = 0;
  const module = lazy(async () => {
    loads++;
    return { name: "chart" };
  });

  assertEqual(module.status(), "idle");
  const [a, b] = await Promise.all([module.load(), module.load()]);

  assertEqual(a, { name: "chart" });
  assert(a === b);
  assertEqual(loads, 1);
  assertEqual(module.status(), "loaded");
  assertEqual(module.get(), { name: "chart" });
});

test("lazy records errors", async () => {
  const module = lazy(async () => {
    throw new Error("chunk failed");
  });

  await assertThrows(() => module.load());
  assertEqual(module.status(), "error");
  assertEqual(module.get(), undefined);
});

test("update queue runs urgent work before transitions", () => {
  const queue = createUpdateQueue();
  const log = [];

  queue.schedule(() => log.push("transition"), "transition");
  queue.schedule(() => log.push("urgent"));
  assertEqual(queue.pending(), 2);

  assertEqual(queue.flush(), 2);
  assertEqual(log, ["urgent", "transition"]);
  assertEqual(queue.pending(), 0);
});

test("shallowEqualProps can ignore unstable handlers", () => {
  const previous = { id: 1, label: "a", onClick: () => {} };
  const next = { id: 1, label: "b", onClick: () => {} };

  assertEqual(shallowEqualProps(previous, next), false);
  assertEqual(shallowEqualProps(previous, next, ["onClick"]), false);
  assertEqual(
    shallowEqualProps(previous, { ...previous, onClick: () => {} }, ["onClick"]),
    true
  );
});

test("memoizeByKey uses stable keys", () => {
  let runs = 0;
  const total = memoizeByKey((value) => {
    runs++;
    return value.a + value.b;
  });

  assertEqual(total({ a: 1, b: 2 }), 3);
  assertEqual(total({ b: 2, a: 1 }), 3);
  assertEqual(runs, 1);
  assertEqual(total({ a: 2, b: 2 }), 4);
  assertEqual(runs, 2);
});

runTests("A03 performance and memo");
