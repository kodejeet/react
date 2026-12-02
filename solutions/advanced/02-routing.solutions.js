// ============================================================================
// SOLUTIONS A02 - ROUTING
// ============================================================================
// try practice/advanced/02-routing.js first.
// run: node solutions/advanced/02-routing.solutions.js
// ============================================================================

const {
  test,
  assert,
  assertEqual,
  assertThrows,
  runTests,
} = require("../../lib/harness");

// ----------------------------------------------------------------------------
// helpers
// ----------------------------------------------------------------------------
function splitPath(pathname) {
  return String(pathname).split("/").filter(Boolean);
}

function joinPaths(parent, child) {
  if (!child) return parent || "/";
  if (child.startsWith("/")) return child;
  if (!parent || parent === "/") return `/${child}`;
  return `${parent}/${child}`;
}

function routeScore(pattern) {
  return splitPath(pattern).reduce((score, segment) => {
    if (segment === "*") return score + 1;
    if (segment.startsWith(":")) return score + 2;
    return score + 3;
  }, 0);
}

// ----------------------------------------------------------------------------
// 01. parsePath
// ----------------------------------------------------------------------------
function parsePath(input) {
  const raw = String(input ?? "");
  const question = raw.indexOf("?");
  const pathname = (question === -1 ? raw : raw.slice(0, question)) || "/";
  const rawSearch = question === -1 ? "" : raw.slice(question + 1);
  const query = {};

  if (rawSearch) {
    for (const pair of rawSearch.split("&")) {
      if (!pair) continue;

      const equals = pair.indexOf("=");
      const rawKey = equals === -1 ? pair : pair.slice(0, equals);
      const rawValue = equals === -1 ? "" : pair.slice(equals + 1);
      const key = decodeURIComponent(rawKey.replace(/\+/g, " "));
      const value = decodeURIComponent(rawValue.replace(/\+/g, " "));

      if (Object.prototype.hasOwnProperty.call(query, key)) {
        query[key] = Array.isArray(query[key])
          ? [...query[key], value]
          : [query[key], value];
      } else {
        query[key] = value;
      }
    }
  }

  return {
    pathname,
    search: rawSearch ? `?${rawSearch}` : "",
    query,
  };
}

// ----------------------------------------------------------------------------
// 02. matchPath
// ----------------------------------------------------------------------------
function matchPath(pattern, pathname) {
  const patternParts = splitPath(pattern);
  const pathParts = splitPath(pathname);
  const params = {};

  for (let index = 0; index < patternParts.length; index++) {
    const part = patternParts[index];

    if (part === "*") {
      params["*"] = pathParts.slice(index).join("/");
      return params;
    }

    if (index >= pathParts.length) return null;

    if (part.startsWith(":")) {
      params[part.slice(1)] = decodeURIComponent(pathParts[index]);
    } else if (part !== pathParts[index]) {
      return null;
    }
  }

  return patternParts.length === pathParts.length ? params : null;
}

// ----------------------------------------------------------------------------
// 03. matchRoutes
// ----------------------------------------------------------------------------
function flattenRoutes(routes, parentPath = "", trail = []) {
  const out = [];

  for (const route of routes) {
    const path = joinPaths(parentPath, route.path);
    const nodeTrail = [...trail, { route, path }];
    out.push({ route, path, trail: nodeTrail });

    if (route.children && route.children.length > 0) {
      out.push(...flattenRoutes(route.children, path, nodeTrail));
    }
  }

  return out;
}

function matchRoutes(routes, pathname) {
  const candidates = flattenRoutes(routes)
    .map((entry) => ({ ...entry, params: matchPath(entry.path, pathname) }))
    .filter((entry) => entry.params !== null);

  if (candidates.length === 0) return null;

  candidates.sort((a, b) => {
    if (b.trail.length !== a.trail.length) return b.trail.length - a.trail.length;
    return routeScore(b.path) - routeScore(a.path);
  });

  const best = candidates[0];
  return best.trail.map(({ route }) => ({
    route,
    params: { ...best.params },
  }));
}

// ----------------------------------------------------------------------------
// 04. buildPath
// ----------------------------------------------------------------------------
function buildPath(pattern, params = {}) {
  return pattern.replace(/:([A-Za-z0-9_]+)/g, (match, name) => {
    if (params[name] === undefined) {
      throw new Error(`missing param: ${name}`);
    }
    return encodeURIComponent(params[name]);
  });
}

// ----------------------------------------------------------------------------
// 05. buildQuery
// ----------------------------------------------------------------------------
function buildQuery(query) {
  const parts = [];

  for (const [key, value] of Object.entries(query)) {
    const values = Array.isArray(value) ? value : [value];

    for (const item of values) {
      if (item === null || item === undefined) continue;
      parts.push(`${encodeURIComponent(key)}=${encodeURIComponent(item)}`);
    }
  }

  return parts.length > 0 ? `?${parts.join("&")}` : "";
}

// ----------------------------------------------------------------------------
// 06. isActive
// ----------------------------------------------------------------------------
function isActive(pathname, to, end = false) {
  if (pathname === to) return true;
  if (end) return false;
  if (to === "/") return pathname.startsWith("/");

  const prefix = to.endsWith("/") ? to : `${to}/`;
  return pathname.startsWith(prefix);
}

// ----------------------------------------------------------------------------
// 07. rankRoutes
// ----------------------------------------------------------------------------
function rankRoutes(patterns) {
  return patterns
    .map((pattern, index) => ({ pattern, index, score: routeScore(pattern) }))
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .map((entry) => entry.pattern);
}

// ----------------------------------------------------------------------------
// 08. runLoader
// ----------------------------------------------------------------------------
async function runLoader(loader, context) {
  try {
    return { data: await loader(context) };
  } catch (error) {
    return { error };
  }
}

// ============================================================================
// TESTS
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
