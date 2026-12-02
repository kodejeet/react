// ============================================================================
// PRACTICE 03 - PROPS, COMPOSITION AND MEMO
// ============================================================================
// topics: default props, prop validation, children mapping, composition,
//         shallow comparison, React.memo, slots, prop drilling
// difficulty: beginner -> intermediate
//
// run: node practice/basics/03-props-and-composition.js
// solutions: solutions/basics/03-props-and-composition.solutions.js
//
// why this matters:
//   props are just a function argument. composition is just calling functions
//   and passing children around. the only subtle part is deciding when a
//   component can skip a render, which is exactly what shallowEqual does.
// ============================================================================

const {
  test,
  assert,
  assertEqual,
  runTests,
} = require("../../lib/harness");

// ----------------------------------------------------------------------------
// 01. withDefaults (beginner)
// ----------------------------------------------------------------------------
// return a component that merges `defaults` under `props` (props win).
// do not mutate either object.
//
// example:
//   const Card = withDefaults(({ title, tone }) => `${title}:${tone}`,
//                             { title: "untitled", tone: "neutral" });
//   Card({ tone: "danger" }) -> "untitled:danger"
// ----------------------------------------------------------------------------
function withDefaults(Component, defaults) {
  throw new Error("TODO: implement withDefaults");
}

// ----------------------------------------------------------------------------
// 02. shallowEqual (beginner)
// ----------------------------------------------------------------------------
// true when both values are Object.is-equal, or both are objects with the same
// own keys and Object.is-equal values. arrays compare like objects. NaN equals
// NaN (that is what Object.is gives you).
// ----------------------------------------------------------------------------
function shallowEqual(a, b) {
  throw new Error("TODO: implement shallowEqual");
}

// ----------------------------------------------------------------------------
// 03. memoComponent (intermediate)
// ----------------------------------------------------------------------------
// wrap a render function so it only runs when props change.
//
// return { render(props), calls() }
//   - the first render always runs
//   - later renders run only when isEqual(previousProps, nextProps) is false
//   - when skipped, return the previous result and do not increase calls()
//   - isEqual defaults to shallowEqual
// ----------------------------------------------------------------------------
function memoComponent(render, isEqual = shallowEqual) {
  throw new Error("TODO: implement memoComponent");
}

// ----------------------------------------------------------------------------
// 04. mapChildren (intermediate)
// ----------------------------------------------------------------------------
// like React.Children.map: walk children, flatten arrays, drop null, undefined
// and booleans, and call fn(child, index) with a running index.
// return a flat array of results.
// ----------------------------------------------------------------------------
function mapChildren(children, fn) {
  throw new Error("TODO: implement mapChildren");
}

// ----------------------------------------------------------------------------
// 05. validateProps (intermediate)
// ----------------------------------------------------------------------------
// schema looks like:
//   { name: { required: true, type: "string" },
//     age:  { type: "number", default: 0 } }
//
// return { valid, errors, props }
//   - props is a new object with defaults applied where the value is undefined
//   - errors contains strings:
//       missing required -> "name is required"
//       wrong type       -> "age must be a number"
//   - supported types: string, number, boolean, function, object, array
//   - valid is errors.length === 0
//   - do not mutate the input props
// ----------------------------------------------------------------------------
function validateProps(props, schema) {
  throw new Error("TODO: implement validateProps");
}

// ----------------------------------------------------------------------------
// 06. compose (beginner)
// ----------------------------------------------------------------------------
// compose(f, g)(x) is f(g(x)). evaluate right to left.
// ----------------------------------------------------------------------------
function compose(...fns) {
  throw new Error("TODO: implement compose");
}

// ----------------------------------------------------------------------------
// 07. findOwnerPath (intermediate)
// ----------------------------------------------------------------------------
// tree nodes look like { id, children: [] }. return the path of ids from the
// root to the node with `id`, or null when the id is not in the tree.
//
// this is the chain that "prop drilling" forces you to thread props through.
//
// example:
//   findOwnerPath({ id: "app", children: [{ id: "page", children: [] }] }, "page")
//   -> ["app", "page"]
// ----------------------------------------------------------------------------
function findOwnerPath(tree, id) {
  throw new Error("TODO: implement findOwnerPath");
}

// ----------------------------------------------------------------------------
// 08. createSlots (beginner)
// ----------------------------------------------------------------------------
// merge provided slots over default slots. a slot is any renderable value.
// return a new object containing every name from either side, using the
// provided value when it is not null/undefined, otherwise the default, otherwise
// null.
// ----------------------------------------------------------------------------
function createSlots(slots = {}, defaults = {}) {
  throw new Error("TODO: implement createSlots");
}

// ============================================================================
// TESTS (do not edit)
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
