// ============================================================================
// SOLUTIONS 03 - PROPS, COMPOSITION AND MEMO
// ============================================================================
// try practice/basics/03-props-and-composition.js first.
// run: node solutions/basics/03-props-and-composition.solutions.js
// ============================================================================

const {
  test,
  assert,
  assertEqual,
  runTests,
} = require("../../lib/harness");

// ----------------------------------------------------------------------------
// 01. withDefaults
// ----------------------------------------------------------------------------
function withDefaults(Component, defaults) {
  return function WithDefaults(props = {}) {
    return Component({ ...defaults, ...props });
  };
}

// ----------------------------------------------------------------------------
// 02. shallowEqual
// ----------------------------------------------------------------------------
function shallowEqual(a, b) {
  if (Object.is(a, b)) return true;
  if (!a || !b || typeof a !== "object" || typeof b !== "object") return false;

  const keysA = Object.keys(a);
  const keysB = Object.keys(b);
  if (keysA.length !== keysB.length) return false;

  return keysA.every(
    (key) => Object.prototype.hasOwnProperty.call(b, key) && Object.is(a[key], b[key])
  );
}

// ----------------------------------------------------------------------------
// 03. memoComponent
// ----------------------------------------------------------------------------
function memoComponent(render, isEqual = shallowEqual) {
  let hasRendered = false;
  let lastProps;
  let lastResult;
  let calls = 0;

  return {
    render(props) {
      if (!hasRendered || !isEqual(lastProps, props)) {
        calls++;
        lastResult = render(props);
        lastProps = props;
        hasRendered = true;
      }
      return lastResult;
    },
    calls() {
      return calls;
    },
  };
}

// ----------------------------------------------------------------------------
// 04. mapChildren
// ----------------------------------------------------------------------------
function mapChildren(children, fn) {
  const out = [];
  let index = 0;

  function walk(node) {
    const list = Array.isArray(node) ? node : [node];

    for (const child of list) {
      if (Array.isArray(child)) {
        walk(child);
        continue;
      }
      if (child === null || child === undefined || typeof child === "boolean") {
        continue;
      }
      out.push(fn(child, index++));
    }
  }

  walk(children);
  return out;
}

// ----------------------------------------------------------------------------
// 05. validateProps
// ----------------------------------------------------------------------------
function valueType(value) {
  if (Array.isArray(value)) return "array";
  if (value === null) return "null";
  return typeof value;
}

function validateProps(props, schema) {
  const out = { ...props };
  const errors = [];

  for (const [key, rule] of Object.entries(schema)) {
    let value = out[key];

    if (value === undefined && Object.prototype.hasOwnProperty.call(rule, "default")) {
      const fallback = rule.default;
      value = Array.isArray(fallback) ? [...fallback] : fallback;
      out[key] = value;
    }

    if (value === undefined || value === null) {
      if (rule.required) errors.push(`${key} is required`);
      continue;
    }

    if (rule.type && valueType(value) !== rule.type) {
      errors.push(`${key} must be a ${rule.type}`);
    }
  }

  return { valid: errors.length === 0, errors, props: out };
}

// ----------------------------------------------------------------------------
// 06. compose
// ----------------------------------------------------------------------------
function compose(...fns) {
  return (value) => fns.reduceRight((current, fn) => fn(current), value);
}

// ----------------------------------------------------------------------------
// 07. findOwnerPath
// ----------------------------------------------------------------------------
function findOwnerPath(tree, id) {
  if (!tree) return null;
  if (tree.id === id) return [tree.id];

  for (const child of tree.children || []) {
    const path = findOwnerPath(child, id);
    if (path) return [tree.id, ...path];
  }

  return null;
}

// ----------------------------------------------------------------------------
// 08. createSlots
// ----------------------------------------------------------------------------
function createSlots(slots = {}, defaults = {}) {
  const out = {};
  const names = new Set([...Object.keys(defaults), ...Object.keys(slots)]);

  for (const name of names) {
    out[name] = slots[name] ?? defaults[name] ?? null;
  }

  return out;
}

// ============================================================================
// TESTS
// ============================================================================

test("withDefaults merges defaults under props", () => {
  const Card = withDefaults(
    ({ title, tone }) => `${title}:${tone}`,
    { title: "untitled", tone: "neutral" }
  );

  assertEqual(Card({}), "untitled:neutral");
  assertEqual(Card({ tone: "danger" }), "untitled:danger");
});

test("withDefaults does not mutate its inputs", () => {
  const defaults = { title: "a" };
  const props = { title: "b" };
  const Card = withDefaults((value) => value.title, defaults);

  Card(props);
  assertEqual(defaults, { title: "a" });
  assertEqual(props, { title: "b" });
});

test("shallowEqual compares one level deep", () => {
  assert(shallowEqual(1, 1));
  assert(shallowEqual(NaN, NaN));
  assert(!shallowEqual(1, "1"));

  assert(shallowEqual({ a: 1, b: 2 }, { b: 2, a: 1 }));
  assert(!shallowEqual({ a: 1 }, { a: 1, b: 2 }));
  assert(!shallowEqual({ a: { x: 1 } }, { a: { x: 1 } }));

  assert(shallowEqual([1, 2], [1, 2]));
  assert(!shallowEqual([1, 2], [2, 1]));
});

test("memoComponent skips equal props and re-renders on change", () => {
  const Card = memoComponent(({ title }) => ({ html: `<h1>${title}</h1>` }));

  const first = Card.render({ title: "a", extra: 1 });
  const second = Card.render({ title: "a", extra: 1 });
  const third = Card.render({ title: "b" });

  assertEqual(first, { html: "<h1>a</h1>" });
  assert(second === first);
  assertEqual(third, { html: "<h1>b</h1>" });
  assertEqual(Card.calls(), 2);
});

test("memoComponent accepts a custom comparator", () => {
  const Item = memoComponent(
    ({ id }) => ({ id, rendered: Math.random() }),
    (prev, next) => prev.id === next.id
  );

  const first = Item.render({ id: 1, label: "a" });
  const second = Item.render({ id: 1, label: "b" });

  assert(first === second);
  assertEqual(Item.calls(), 1);
});

test("mapChildren flattens, drops empties and indexes", () => {
  const tree = [["a", null], false, ["b", [0, undefined]], "c"];

  assertEqual(
    mapChildren(tree, (child, index) => `${index}:${child}`),
    ["0:a", "1:b", "2:0", "3:c"]
  );
  assertEqual(mapChildren(null, String), []);
});

test("validateProps applies defaults and reports errors", () => {
  const schema = {
    name: { required: true, type: "string" },
    age: { type: "number", default: 0 },
    tags: { type: "array", default: [] },
  };

  const good = validateProps({ name: "ada" }, schema);
  assertEqual(good.valid, true);
  assertEqual(good.errors, []);
  assertEqual(good.props, { name: "ada", age: 0, tags: [] });

  const missing = validateProps({}, schema);
  assertEqual(missing.valid, false);
  assertEqual(missing.errors, ["name is required"]);

  const wrong = validateProps({ name: 42 }, schema);
  assertEqual(wrong.valid, false);
  assertEqual(wrong.errors, ["name must be a string"]);
});

test("compose evaluates right to left", () => {
  const transform = compose(
    (value) => `[${value}]`,
    (value) => value * 2,
    (value) => value + 1
  );

  assertEqual(transform(3), "[8]");
});

test("findOwnerPath returns the drill chain", () => {
  const tree = {
    id: "app",
    children: [
      { id: "page", children: [{ id: "card", children: [] }] },
      { id: "footer", children: [] },
    ],
  };

  assertEqual(findOwnerPath(tree, "card"), ["app", "page", "card"]);
  assertEqual(findOwnerPath(tree, "footer"), ["app", "footer"]);
  assertEqual(findOwnerPath(tree, "nope"), null);
});

test("createSlots fills gaps with defaults", () => {
  const slots = createSlots(
    { header: "custom" },
    { header: "default", footer: "default", aside: "default" }
  );

  assertEqual(slots, {
    header: "custom",
    footer: "default",
    aside: "default",
  });
});

runTests("03 props and composition");
