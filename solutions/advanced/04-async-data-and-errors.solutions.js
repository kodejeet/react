// ============================================================================
// SOLUTIONS A04 - ASYNC DATA AND ERRORS
// ============================================================================
// try practice/advanced/04-async-data-and-errors.js first.
// run: node solutions/advanced/04-async-data-and-errors.solutions.js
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
// 01. withTimeout
// ----------------------------------------------------------------------------
function withTimeout(promise, ms) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new Error(`timeout after ${ms}ms`));
    }, ms);

    Promise.resolve(promise).then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (error) => {
        clearTimeout(timer);
        reject(error);
      }
    );
  });
}

// ----------------------------------------------------------------------------
// 02. retry
// ----------------------------------------------------------------------------
async function retry(fn, options = {}) {
  const attempts = options.attempts ?? 3;
  const wait = options.delay ?? (async () => {});
  const shouldRetry = options.shouldRetry ?? (() => true);

  let lastError;

  for (let attempt = 0; attempt < attempts; attempt++) {
    try {
      return await fn(attempt);
    } catch (error) {
      lastError = error;

      const isLast = attempt === attempts - 1;
      if (isLast || !shouldRetry(error, attempt)) break;

      await wait(attempt + 1);
    }
  }

  throw lastError;
}

// ----------------------------------------------------------------------------
// 03. backoffDelay
// ----------------------------------------------------------------------------
function backoffDelay(attempt, base = 100, max = 5000) {
  return Math.min(max, base * 2 ** (attempt - 1));
}

// ----------------------------------------------------------------------------
// 04. createAsyncGuard
// ----------------------------------------------------------------------------
function createAsyncGuard() {
  let current = 0;

  return {
    begin() {
      current++;
      return current;
    },
    isCurrent(id) {
      return id === current;
    },
    invalidate() {
      current++;
    },
  };
}

// ----------------------------------------------------------------------------
// 05. createResource
// ----------------------------------------------------------------------------
function createResource(loader) {
  let currentStatus = "idle";
  let value;
  let error;
  let promise;

  function start() {
    currentStatus = "loading";
    promise = Promise.resolve()
      .then(() => loader())
      .then(
        (result) => {
          value = result;
          currentStatus = "success";
        },
        (reason) => {
          error = reason;
          currentStatus = "error";
        }
      );
    return promise;
  }

  return {
    status() {
      return currentStatus;
    },

    read() {
      if (currentStatus === "idle") start();
      if (currentStatus === "loading") throw promise;
      if (currentStatus === "error") throw error;
      return value;
    },
  };
}

// ----------------------------------------------------------------------------
// 06. errorBoundaryReducer
// ----------------------------------------------------------------------------
function errorBoundaryReducer(state = { error: null }, action) {
  switch (action.type) {
    case "error":
      return { error: action.error };
    case "reset":
      return { error: null };
    default:
      return state;
  }
}

// ----------------------------------------------------------------------------
// 07. isAbortError
// ----------------------------------------------------------------------------
function isAbortError(error) {
  if (!error) return false;
  return error.name === "AbortError" || error.code === "ABORT_ERR";
}

// ----------------------------------------------------------------------------
// 08. settleAll
// ----------------------------------------------------------------------------
async function settleAll(tasks) {
  const promises = tasks.map((task) =>
    Promise.resolve().then(() => (typeof task === "function" ? task() : task))
  );

  const results = await Promise.allSettled(promises);

  return results.map((result) =>
    result.status === "fulfilled"
      ? { status: "fulfilled", value: result.value }
      : { status: "rejected", reason: result.reason }
  );
}

// ============================================================================
// TESTS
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
