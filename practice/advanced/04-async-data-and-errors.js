// ============================================================================
// PRACTICE A04 - ASYNC DATA AND ERRORS
// ============================================================================
// topics: timeouts, retries, exponential backoff, stale requests, Suspense
//         resources, error boundaries, AbortError, allSettled
// difficulty: intermediate -> advanced
//
// run: node practice/advanced/04-async-data-and-errors.js
// solutions: solutions/advanced/04-async-data-and-errors.solutions.js
//
// why this matters:
//   "fetch on mount" is where most react apps break: the response arrives
//   after unmount, the retry hammers a dead server, or the error is swallowed
//   and the screen stays blank. every function here is a guard against that.
// ============================================================================

const {
  test,
  assert,
  assertEqual,
  assertThrows,
  delay,
  runTests,
} = require("../../lib/harness");

// ----------------------------------------------------------------------------
// 01. withTimeout (intermediate)
// ----------------------------------------------------------------------------
// resolve with the promise's value, or reject with Error("timeout after Xms")
// when it takes too long. clear the timer either way.
// ----------------------------------------------------------------------------
function withTimeout(promise, ms) {
  throw new Error("TODO: implement withTimeout");
}

// ----------------------------------------------------------------------------
// 02. retry (advanced)
// ----------------------------------------------------------------------------
// call fn(attempt) until it succeeds or attempts run out. attempt starts at 0.
//
// options:
//   attempts    default 3
//   delay       async (attemptNumber) => {}, called between failures
//   shouldRetry (error, attempt) => boolean, default always true
//
// return the first successful value. if every attempt fails (or shouldRetry
// says no), throw the last error.
// ----------------------------------------------------------------------------
async function retry(fn, options = {}) {
  throw new Error("TODO: implement retry");
}

// ----------------------------------------------------------------------------
// 03. backoffDelay (beginner)
// ----------------------------------------------------------------------------
// exponential backoff for a 1-based attempt number, capped at max.
//   backoffDelay(1) -> 100
//   backoffDelay(3) -> 400
//   backoffDelay(20) -> 5000
// ----------------------------------------------------------------------------
function backoffDelay(attempt, base = 100, max = 5000) {
  throw new Error("TODO: implement backoffDelay");
}

// ----------------------------------------------------------------------------
// 04. createAsyncGuard (intermediate)
// ----------------------------------------------------------------------------
// return { begin(), isCurrent(id), invalidate() }.
// begin() increments an internal counter and returns the new id.
// isCurrent(id) is true only for the newest id.
// invalidate() makes every outstanding id stale.
// ----------------------------------------------------------------------------
function createAsyncGuard() {
  throw new Error("TODO: implement createAsyncGuard");
}

// ----------------------------------------------------------------------------
// 05. createResource (advanced)
// ----------------------------------------------------------------------------
// a Suspense-style resource around an async loader.
//
// return { read(), status() }
//   - the first read starts the loader
//   - while loading, read() THROWS the promise
//   - after success, read() returns the value
//   - after failure, read() throws the error
//   - status() is "idle", "loading", "success" or "error"
//   - the loader runs once, no matter how many times read() is called
// ----------------------------------------------------------------------------
function createResource(loader) {
  throw new Error("TODO: implement createResource");
}

// ----------------------------------------------------------------------------
// 06. errorBoundaryReducer (beginner)
// ----------------------------------------------------------------------------
// state is { error: null }. actions:
//   { type: "error", error } -> { error }
//   { type: "reset" }        -> { error: null }
// anything else returns the same state.
// ----------------------------------------------------------------------------
function errorBoundaryReducer(state = { error: null }, action) {
  throw new Error("TODO: implement errorBoundaryReducer");
}

// ----------------------------------------------------------------------------
// 07. isAbortError (beginner)
// ----------------------------------------------------------------------------
// true for an AbortController abort: error.name === "AbortError" or
// error.code === "ABORT_ERR". false for null and normal errors.
// ----------------------------------------------------------------------------
function isAbortError(error) {
  throw new Error("TODO: implement isAbortError");
}

// ----------------------------------------------------------------------------
// 08. settleAll (intermediate)
// ----------------------------------------------------------------------------
// like Promise.allSettled, but tasks may be promises or functions returning
// promises. return [{ status: "fulfilled", value }] or
// [{ status: "rejected", reason }] in input order.
// ----------------------------------------------------------------------------
async function settleAll(tasks) {
  throw new Error("TODO: implement settleAll");
}

// ============================================================================
// TESTS (do not edit)
// ============================================================================

test("withTimeout resolves fast promises", async () => {
  assertEqual(await withTimeout(Promise.resolve(42), 50), 42);
});

test("withTimeout rejects slow promises", async () => {
  const error = await assertThrows(() =>
    withTimeout(new Promise(() => {}), 5)
  );
  assert(error.message.includes("timeout"));
});

test("retry succeeds after temporary failures", async () => {
  let calls = 0;
  const result = await retry(
    async () => {
      calls++;
      if (calls < 3) throw new Error("temporary");
      return "ok";
    },
    { delay: async () => {} }
  );

  assertEqual(result, "ok");
  assertEqual(calls, 3);
});

test("retry throws the last error", async () => {
  let calls = 0;
  const error = await assertThrows(() =>
    retry(
      async () => {
        calls++;
        throw new Error(`fail ${calls}`);
      },
      { attempts: 2, delay: async () => {} }
    )
  );

  assertEqual(calls, 2);
  assertEqual(error.message, "fail 2");
});

test("retry stops when shouldRetry says no", async () => {
  let calls = 0;
  await assertThrows(() =>
    retry(
      async () => {
        calls++;
        throw new Error("permanent");
      },
      {
        attempts: 5,
        delay: async () => {},
        shouldRetry: () => false,
      }
    )
  );

  assertEqual(calls, 1);
});

test("backoffDelay grows exponentially and caps", () => {
  assertEqual(backoffDelay(1), 100);
  assertEqual(backoffDelay(2), 200);
  assertEqual(backoffDelay(3), 400);
  assertEqual(backoffDelay(20), 5000);
  assertEqual(backoffDelay(1, 50, 1000), 50);
});

test("async guard only accepts the newest request", () => {
  const guard = createAsyncGuard();

  const first = guard.begin();
  const second = guard.begin();

  assert(!guard.isCurrent(first));
  assert(guard.isCurrent(second));

  guard.invalidate();
  assert(!guard.isCurrent(second));
});

test("resource throws the promise, then returns data", async () => {
  let loads = 0;
  const resource = createResource(async () => {
    loads++;
    return { id: 7 };
  });

  assertEqual(resource.status(), "idle");

  let pending;
  try {
    resource.read();
  } catch (thrown) {
    pending = thrown;
  }

  assert(pending instanceof Promise, "read should throw the pending promise");
  assertEqual(resource.status(), "loading");

  await pending;
  assertEqual(resource.read(), { id: 7 });
  assertEqual(resource.read(), { id: 7 });
  assertEqual(loads, 1);
  assertEqual(resource.status(), "success");
});

test("resource rethrows loader errors", async () => {
  const resource = createResource(async () => {
    throw new Error("nope");
  });

  let pending;
  try {
    resource.read();
  } catch (thrown) {
    pending = thrown;
  }
  await pending;

  const error = await assertThrows(() => resource.read());
  assertEqual(error.message, "nope");
  assertEqual(resource.status(), "error");
});

test("error boundary reducer captures and resets", () => {
  const error = new Error("boom");

  assertEqual(errorBoundaryReducer(undefined, { type: "noop" }), { error: null });
  assertEqual(errorBoundaryReducer({ error: null }, { type: "error", error }), { error });
  assertEqual(errorBoundaryReducer({ error }, { type: "reset" }), { error: null });
});

test("isAbortError recognizes aborts", () => {
  assert(isAbortError(Object.assign(new Error("aborted"), { name: "AbortError" })));
  assert(isAbortError(Object.assign(new Error("aborted"), { code: "ABORT_ERR" })));
  assert(!isAbortError(new Error("normal")));
  assert(!isAbortError(null));
});

test("settleAll keeps results in order", async () => {
  const results = await settleAll([
    Promise.resolve(1),
    async () => {
      throw new Error("two");
    },
    async () => 3,
  ]);

  assertEqual(results[0], { status: "fulfilled", value: 1 });
  assertEqual(results[1].status, "rejected");
  assertEqual(results[1].reason.message, "two");
  assertEqual(results[2], { status: "fulfilled", value: 3 });
});

runTests("A04 async data and errors");
