// ============================================================================
// SHARED TEST HARNESS FOR PRACTICE AND SOLUTIONS
// ============================================================================
// plain node, no dependencies. every practice file does:
//
//   const { test, assert, assertEqual, assertThrows, runTests } = require("../../lib/harness");
//
// and every solution does the same. nothing here imports react, because these
// exercises test the *logic* behind react patterns (state, diffing, routing,
// memoization) and should run without npm install.
//
// you should not need to edit this file.
// ============================================================================

const tests = [];

function test(name, fn) {
  tests.push({ name, fn });
}

function show(value) {
  if (value === undefined) return "undefined";
  if (typeof value === "function") return "[function]";
  if (typeof value === "bigint") return `${value}n`;
  try {
    const json = JSON.stringify(value);
    return json === undefined ? String(value) : json;
  } catch {
    return String(value);
  }
}

function deepEqual(a, b) {
  if (Object.is(a, b)) return true;
  if (typeof a !== typeof b) return false;
  if (a === null || b === null || typeof a !== "object") return false;

  if (a instanceof Date || b instanceof Date) {
    return a instanceof Date && b instanceof Date && a.getTime() === b.getTime();
  }

  if (Array.isArray(a) || Array.isArray(b)) {
    return (
      Array.isArray(a) &&
      Array.isArray(b) &&
      a.length === b.length &&
      a.every((value, index) => deepEqual(value, b[index]))
    );
  }

  if (a instanceof Map || b instanceof Map) {
    if (!(a instanceof Map) || !(b instanceof Map) || a.size !== b.size) return false;
    for (const [key, value] of a) {
      if (!b.has(key) || !deepEqual(value, b.get(key))) return false;
    }
    return true;
  }

  if (a instanceof Set || b instanceof Set) {
    if (!(a instanceof Set) || !(b instanceof Set) || a.size !== b.size) return false;
    for (const value of a) if (!b.has(value)) return false;
    return true;
  }

  const keysA = Object.keys(a);
  const keysB = Object.keys(b);
  return (
    keysA.length === keysB.length &&
    keysA.every(
      (key) => Object.prototype.hasOwnProperty.call(b, key) && deepEqual(a[key], b[key])
    )
  );
}

function assertEqual(actual, expected, label = "") {
  if (!deepEqual(actual, expected)) {
    const prefix = label ? `${label} ` : "";
    throw new Error(`${prefix}expected ${show(expected)}, got ${show(actual)}`);
  }
}

function assert(condition, message = "assertion failed") {
  if (!condition) throw new Error(message);
}

// works for sync and async functions. TODO stubs throw too, so rethrow those
// to keep "expected an error" tests honest.
async function assertThrows(fn, message = "expected function to throw") {
  try {
    await fn();
  } catch (err) {
    if (err instanceof Error && err.message.startsWith("TODO")) throw err;
    return err;
  }
  throw new Error(message);
}

// ----------------------------------------------------------------------------
// fake timers
// ----------------------------------------------------------------------------
// use this instead of real setTimeout in tests. advance(ms) runs due callbacks
// in time order, so debounce/throttle/effect tests are deterministic and fast.
function createScheduler(start = 0) {
  let current = start;
  let nextId = 1;
  const timers = new Map();

  function schedule(fn, ms = 0, args = []) {
    const id = nextId++;
    timers.set(id, { id, at: current + Math.max(0, ms), fn, args });
    return id;
  }

  return {
    now: () => current,
    setTimeout: (fn, ms = 0, ...args) => schedule(fn, ms, args),
    clearTimeout: (id) => timers.delete(id),
    pending: () => timers.size,
    advance(ms) {
      const target = current + Math.max(0, ms);

      while (true) {
        let next = null;
        for (const timer of timers.values()) {
          if (timer.at > target) continue;
          if (
            !next ||
            timer.at < next.at ||
            (timer.at === next.at && timer.id < next.id)
          ) {
            next = timer;
          }
        }

        if (!next) break;
        timers.delete(next.id);
        current = next.at;
        next.fn(...next.args);
      }

      current = target;
    },
  };
}

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function deferred() {
  let resolve;
  let reject;
  const promise = new Promise((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

// a Map-backed localStorage stand-in.
function createStorage(initial = {}) {
  const data = new Map(Object.entries(initial));
  return {
    getItem: (key) => (data.has(key) ? data.get(key) : null),
    setItem: (key, value) => void data.set(key, String(value)),
    removeItem: (key) => void data.delete(key),
    clear: () => data.clear(),
    key: (index) => Array.from(data.keys())[index] ?? null,
    get length() {
      return data.size;
    },
  };
}

async function runTests(title = "practice") {
  console.log(`\n=== ${title} ===`);

  let passed = 0;
  let failed = 0;

  for (const { name, fn } of tests) {
    try {
      await fn();
      passed++;
      console.log(`✅ ${name}`);
    } catch (err) {
      failed++;
      console.log(`❌ ${name}`);
      console.log(`   ${err.message}`);
    }
  }

  console.log(`\n${passed} passed, ${failed} failed`);
  if (failed > 0) process.exitCode = 1;

  return { passed, failed };
}

module.exports = {
  test,
  assert,
  assertEqual,
  assertThrows,
  deepEqual,
  createScheduler,
  createStorage,
  delay,
  deferred,
  runTests,
};
