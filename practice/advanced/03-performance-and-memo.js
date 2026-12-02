// ============================================================================
// PRACTICE A03 - PERFORMANCE AND MEMOIZATION
// ============================================================================
// topics: stable cache keys, memoizeOne, LRU caches, list virtualization,
//         React.lazy, update priority queues, prop comparison
// difficulty: intermediate -> advanced
//
// run: node practice/advanced/03-performance-and-memo.js
// solutions: solutions/advanced/03-performance-and-memo.solutions.js
//
// why this matters:
//   react performance work is mostly "stop doing the same work twice". that
//   means cheap comparisons, stable keys and caches with a size limit. the
//   virtualization maths is what keeps a 10,000-row table usable.
// ============================================================================

const {
  test,
  assert,
  assertEqual,
  assertThrows,
  runTests,
} = require("../../lib/harness");

// ----------------------------------------------------------------------------
// 01. stableKey (intermediate)
// ----------------------------------------------------------------------------
// turn any value into a deterministic string. object key order must not
// matter; array order must matter.
//
//   stableKey({ b: 1, a: 2 }) === stableKey({ a: 2, b: 1 })
//   stableKey([1, 2]) !== stableKey([2, 1])
// ----------------------------------------------------------------------------
function stableKey(value) {
  throw new Error("TODO: implement stableKey");
}

// ----------------------------------------------------------------------------
// 02. memoizeOne (beginner)
// ----------------------------------------------------------------------------
// cache the last result. return the cached value when the new arguments are
// Object.is-equal to the previous ones, in the same positions.
// this is exactly useMemo/useCallback without react.
// ----------------------------------------------------------------------------
function memoizeOne(fn) {
  throw new Error("TODO: implement memoizeOne");
}

// ----------------------------------------------------------------------------
// 03. createLruCache (intermediate)
// ----------------------------------------------------------------------------
// return { get, set, has, size } with at most `max` entries.
//   - set(key, value) inserts/updates and marks the key as most recent
//   - get(key) returns the value (or undefined) and marks it most recent
//   - when adding over the limit, evict the least recently used key
// ----------------------------------------------------------------------------
function createLruCache(max) {
  throw new Error("TODO: implement createLruCache");
}

// ----------------------------------------------------------------------------
// 04. virtualWindow (advanced)
// ----------------------------------------------------------------------------
// the maths behind a virtualized list. given a fixed row height, return only
// the rows that should be mounted.
//
// return { start, end, offsetY, totalHeight } where end is EXCLUSIVE.
//   totalHeight = total * itemHeight
//   first       = floor(scrollTop / itemHeight)
//   visible     = ceil(viewportHeight / itemHeight)
//   start       = min(total, max(0, first - overscan))
//   end         = min(total, first + visible + overscan)
//   offsetY     = start * itemHeight
//
// overscan defaults to 2. throw "itemHeight must be > 0" for bad input.
// ----------------------------------------------------------------------------
function virtualWindow({
  itemHeight,
  viewportHeight,
  scrollTop,
  overscan = 2,
  total,
}) {
  throw new Error("TODO: implement virtualWindow");
}

// ----------------------------------------------------------------------------
// 05. lazy (intermediate)
// ----------------------------------------------------------------------------
// code splitting without react. return { load(), get(), status() }:
//   - load() starts the loader once and returns the same promise on every call
//   - get() returns the loaded value, or undefined until it is ready
//   - status() is "idle", "loading", "loaded" or "error"
// a rejected loader must set status to "error" and reject.
// ----------------------------------------------------------------------------
function lazy(loader) {
  throw new Error("TODO: implement lazy");
}

// ----------------------------------------------------------------------------
// 06. createUpdateQueue (advanced)
// ----------------------------------------------------------------------------
// a toy version of react's lanes. return { schedule, flush, pending }:
//   - schedule(task, priority) where priority is "urgent" (default) or
//     "transition"
//   - flush() runs all urgent tasks first, then transitions, and returns how
//     many tasks ran
//   - pending() returns the number of queued tasks
// ----------------------------------------------------------------------------
function createUpdateQueue() {
  throw new Error("TODO: implement createUpdateQueue");
}

// ----------------------------------------------------------------------------
// 07. shallowEqualProps (intermediate)
// ----------------------------------------------------------------------------
// compare two prop objects by own keys and Object.is. `ignore` is an array of
// keys to skip (handlers that are recreated every render are the common case).
// ----------------------------------------------------------------------------
function shallowEqualProps(previous, next, ignore = []) {
  throw new Error("TODO: implement shallowEqualProps");
}

// ----------------------------------------------------------------------------
// 08. memoizeByKey (intermediate)
// ----------------------------------------------------------------------------
// like memoizeOne but with an unbounded map keyed by keyFn(args).
// keyFn defaults to stableKey. the cache is shared across calls.
// ----------------------------------------------------------------------------
function memoizeByKey(fn, keyFn = stableKey) {
  throw new Error("TODO: implement memoizeByKey");
}

// ============================================================================
// TESTS (do not edit)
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
