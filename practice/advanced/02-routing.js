// ============================================================================
// PRACTICE A02 - ROUTING
// ============================================================================
// topics: parsing urls, route params, wildcards, nested routes, ranking,
//         building links, active links, loaders
// difficulty: intermediate
//
// run: node practice/advanced/02-routing.js
// solutions: solutions/advanced/02-routing.solutions.js
//
// why this matters:
//   react-router is a matching function plus a component that reads the match.
//   the tricky parts are nested routes, params, and "which route wins when two
//   patterns both fit?". that is all plain code.
// ============================================================================

const {
  test,
  assert,
  assertEqual,
  assertThrows,
  runTests,
} = require("../../lib/harness");

// ----------------------------------------------------------------------------
// 01. parsePath (beginner)
// ----------------------------------------------------------------------------
// split a url into { pathname, search, query }.
//
// rules:
//   - missing path -> "/"
//   - search keeps the leading "?" (or "" when there is none)
//   - decode keys and values; "+" becomes a space
//   - a repeated key becomes an array, in order
//
// example:
//   parsePath("/users/42?tab=posts&q=a+b")
//   -> { pathname: "/users/42", search: "?tab=posts&q=a+b",
//        query: { tab: "posts", q: "a b" } }
// ----------------------------------------------------------------------------
function parsePath(input) {
  throw new Error("TODO: implement parsePath");
}

// ----------------------------------------------------------------------------
// 02. matchPath (intermediate)
// ----------------------------------------------------------------------------
// match one pattern against one pathname. return params or null.
//
//   - static segments must match exactly
//   - ":name" captures one segment (decode it)
//   - "*" captures the rest of the path under the key "*"
//   - trailing slashes do not matter
//   - a different number of segments does not match
//
// examples:
//   matchPath("/users/:id", "/users/42")   -> { id: "42" }
//   matchPath("/users/:id", "/users")      -> null
//   matchPath("/files/*", "/files/a/b")    -> { "*": "a/b" }
// ----------------------------------------------------------------------------
function matchPath(pattern, pathname) {
  throw new Error("TODO: implement matchPath");
}

// ----------------------------------------------------------------------------
// 03. matchRoutes (advanced)
// ----------------------------------------------------------------------------
// match a nested route config against a pathname. return an array of
// { route, params } from the root to the deepest match, or null.
//
// routes look like:
//   [{ path: "/", id: "root", children: [
//       { path: "", id: "home" },
//       { path: "users/:id", id: "user", children: [] },
//   ]}]
//
// choose the deepest match; when two routes are equally deep, prefer the more
// specific one (static > param > wildcard). params come from the full path.
//
// example:
//   matchRoutes(routes, "/users/42").map((m) => m.route.id)
//   -> ["root", "user"]
// ----------------------------------------------------------------------------
function matchRoutes(routes, pathname) {
  throw new Error("TODO: implement matchRoutes");
}

// ----------------------------------------------------------------------------
// 04. buildPath (beginner)
// ----------------------------------------------------------------------------
// replace :params with encoded values. throw "missing param: name" when a
// param is absent.
// ----------------------------------------------------------------------------
function buildPath(pattern, params = {}) {
  throw new Error("TODO: implement buildPath");
}

// ----------------------------------------------------------------------------
// 05. buildQuery (beginner)
// ----------------------------------------------------------------------------
// turn an object into a query string with a leading "?". repeat array values.
// skip null and undefined. encode keys and values.
//
//   buildQuery({ page: 2, tag: ["a", "b"], empty: null })
//   -> "?page=2&tag=a&tag=b"
// ----------------------------------------------------------------------------
function buildQuery(query) {
  throw new Error("TODO: implement buildQuery");
}

// ----------------------------------------------------------------------------
// 06. isActive (beginner)
// ----------------------------------------------------------------------------
// true when pathname matches `to`. with end = true it must be exact.
// without end, a path prefix counts, but only on a segment boundary
// ("/users" is active for "/users/42", not for "/users2").
// ----------------------------------------------------------------------------
function isActive(pathname, to, end = false) {
  throw new Error("TODO: implement isActive");
}

// ----------------------------------------------------------------------------
// 07. rankRoutes (intermediate)
// ----------------------------------------------------------------------------
// sort patterns from most to least specific. score each segment:
//   static = 3, :param = 2, * = 1
// higher total wins. keep the input order for ties.
//
//   rankRoutes(["/users/:id", "/users/new", "/files/*"])
//   -> ["/users/new", "/users/:id", "/files/*"]
// ----------------------------------------------------------------------------
function rankRoutes(patterns) {
  throw new Error("TODO: implement rankRoutes");
}

// ----------------------------------------------------------------------------
// 08. runLoader (intermediate)
// ----------------------------------------------------------------------------
// route loaders are async and can fail. return { data } on success and
// { error } on failure. never throw.
// ----------------------------------------------------------------------------
async function runLoader(loader, context) {
  throw new Error("TODO: implement runLoader");
}

// ============================================================================
// TESTS (do not edit)
// ============================================================================

test("parsePath splits path, search and query", () => {
  assertEqual(parsePath("/users/42?tab=posts&q=a+b"), {
    pathname: "/users/42",
    search: "?tab=posts&q=a+b",
    query: { tab: "posts", q: "a b" },
  });

  assertEqual(parsePath(""), { pathname: "/", search: "", query: {} });
});

test("parsePath decodes values and collects repeated keys", () => {
  const parsed = parsePath("/search?tag=a&tag=b&name=Ada%20Lovelace");

  assertEqual(parsed.query, {
    tag: ["a", "b"],
    name: "Ada Lovelace",
  });
});

test("matchPath handles static, dynamic and wildcard routes", () => {
  assertEqual(matchPath("/about", "/about"), {});
  assertEqual(matchPath("/users/:id", "/users/42"), { id: "42" });
  assertEqual(matchPath("/users/:id/", "/users/ada/"), { id: "ada" });
  assertEqual(matchPath("/files/*", "/files/a/b.txt"), { "*": "a/b.txt" });
  assertEqual(matchPath("/", "/"), {});
});

test("matchPath rejects mismatches", () => {
  assertEqual(matchPath("/users/:id", "/users"), null);
  assertEqual(matchPath("/users/:id", "/users/42/posts"), null);
  assertEqual(matchPath("/about", "/contact"), null);
});

test("matchRoutes returns the nested chain with params", () => {
  const routes = [
    {
      path: "/",
      id: "root",
      children: [
        { path: "", id: "home" },
        { path: "about", id: "about" },
        { path: "users/:id", id: "user" },
      ],
    },
  ];

  assertEqual(
    matchRoutes(routes, "/users/42").map((match) => match.route.id),
    ["root", "user"]
  );
  assertEqual(matchRoutes(routes, "/users/42").at(-1).params, { id: "42" });

  assertEqual(
    matchRoutes(routes, "/").map((match) => match.route.id),
    ["root", "home"]
  );
  assertEqual(matchRoutes(routes, "/nope"), null);
});

test("buildPath fills and encodes params", async () => {
  assertEqual(buildPath("/users/:id/posts/:postId", { id: 42, postId: "a b" }), "/users/42/posts/a%20b");

  const error = await assertThrows(() => buildPath("/users/:id", {}));
  assert(error.message.includes("missing param"));
});

test("buildQuery encodes and repeats values", () => {
  assertEqual(
    buildQuery({ page: 2, tag: ["a", "b"], empty: null, q: "a b" }),
    "?page=2&tag=a&tag=b&q=a%20b"
  );
  assertEqual(buildQuery({}), "");
});

test("isActive respects segment boundaries", () => {
  assert(isActive("/users/42", "/users"));
  assert(!isActive("/users/42", "/users", true));
  assert(isActive("/users/42", "/users/42", true));
  assert(!isActive("/users2", "/users"));
  assert(isActive("/", "/", true));
});

test("rankRoutes puts static before params before wildcards", () => {
  assertEqual(
    rankRoutes(["/users/:id", "/users/new", "/files/*"]),
    ["/users/new", "/users/:id", "/files/*"]
  );
});

test("runLoader returns data or an error", async () => {
  assertEqual(await runLoader(async (context) => context.id * 2, { id: 21 }), {
    data: 42,
  });

  const error = new Error("loader failed");
  assertEqual(await runLoader(async () => { throw error; }, {}), { error });
});

runTests("A02 routing");
