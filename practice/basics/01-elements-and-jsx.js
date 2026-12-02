// ============================================================================
// PRACTICE 01 - ELEMENTS, JSX AND RENDERING
// ============================================================================
// topics: createElement, element shape, children, flattening, keys,
//         rendering to a string, attributes, escaping, class names
// difficulty: beginner -> intermediate
//
// run: node practice/basics/01-elements-and-jsx.js
// solutions: solutions/basics/01-elements-and-jsx.solutions.js
//
// why this matters:
//   jsx is not magic. <a href="/x">hi</a> compiles to
//   createElement("a", { href: "/x" }, "hi"). once you can build and walk that
//   object yourself, react's render/diff behaviour stops being mysterious.
// ============================================================================

const {
  test,
  assert,
  assertEqual,
  runTests,
} = require("../../lib/harness");

// ----------------------------------------------------------------------------
// helpers used by the exercises
// ----------------------------------------------------------------------------
const ELEMENT = Symbol.for("react.element");
const Fragment = Symbol.for("react.fragment");

// ----------------------------------------------------------------------------
// 01. createElement (beginner)
// ----------------------------------------------------------------------------
// build the object react uses to describe one node.
//
// rules:
//   - return { $$typeof: ELEMENT, type, key, props }
//   - key comes from config.key (default null) and is NOT copied into props
//   - props is a shallow copy of config without key
//   - children are passed as extra arguments:
//       0 children  -> props.children is undefined
//       1 child     -> props.children is that child
//       2+ children -> props.children is an array
//   - do not mutate config
//
// example:
//   createElement("a", { href: "/x", key: "k" }, "hi")
//   -> { $$typeof, type: "a", key: "k", props: { href: "/x", children: "hi" } }
// ----------------------------------------------------------------------------
function createElement(type, config, ...children) {
  throw new Error("TODO: implement createElement");
}

// ----------------------------------------------------------------------------
// 02. isValidElement (beginner)
// ----------------------------------------------------------------------------
// true only for objects produced by createElement.
// ----------------------------------------------------------------------------
function isValidElement(value) {
  throw new Error("TODO: implement isValidElement");
}

// ----------------------------------------------------------------------------
// 03. flattenChildren (beginner)
// ----------------------------------------------------------------------------
// flatten nested arrays and drop values react does not render:
//   - drop null, undefined, true, false
//   - keep 0 and "" (they render as text)
//   - flatten arbitrarily deep arrays
//
// example:
//   flattenChildren([["a", null], false, [0, ["b"]]]) -> ["a", 0, "b"]
// ----------------------------------------------------------------------------
function flattenChildren(children) {
  throw new Error("TODO: implement flattenChildren");
}

// ----------------------------------------------------------------------------
// 04. escapeHtml (beginner)
// ----------------------------------------------------------------------------
// escape &, <, >, " and ' so text cannot break out of markup.
// use the named entities: &amp; &lt; &gt; &quot; &#39;
// ----------------------------------------------------------------------------
function escapeHtml(value) {
  throw new Error("TODO: implement escapeHtml");
}

// ----------------------------------------------------------------------------
// 05. renderToString (intermediate)
// ----------------------------------------------------------------------------
// turn an element tree into an html string. this is the exercise that makes
// "react renders a tree" concrete.
//
// rules:
//   - null/undefined/boolean -> ""
//   - string -> escaped text, number -> String(number)
//   - array -> render each item and join
//   - Fragment -> render props.children with no wrapper
//   - function component -> call type(props) and render the result
//   - element -> <type attrs>children</type>
//   - void elements (br, img, input, hr, ...) render as <type attrs />
//   - skip props named children, key, ref, and anything starting with "on"
//   - className -> class, htmlFor -> for
//   - style objects -> style="font-size:12px;color:red"
//   - boolean true -> bare attribute (disabled), false/null/undefined -> omit
//   - escape attribute values
// ----------------------------------------------------------------------------
function renderToString(node) {
  throw new Error("TODO: implement renderToString");
}

// ----------------------------------------------------------------------------
// 06. classNames (beginner)
// ----------------------------------------------------------------------------
// join conditional class names. accept strings, numbers, arrays and objects:
//   classNames("a", false && "b", ["c", null], { d: true, e: false })
//   -> "a c d"
// ----------------------------------------------------------------------------
function classNames(...args) {
  throw new Error("TODO: implement classNames");
}

// ----------------------------------------------------------------------------
// 07. reconcileKeys (intermediate)
// ----------------------------------------------------------------------------
// given the key order before and after an update, report what react's keyed
// diff would keep, add, remove, and whether the kept order changed.
//
// return { kept, added, removed, moved }
//   kept    -> next keys that existed before, in next order
//   added   -> next keys that did not exist before, in next order
//   removed -> previous keys that are gone, in previous order
//   moved   -> true when the surviving keys changed relative order
//
// example:
//   reconcileKeys(["a","b","c"], ["b","c","d"])
//   -> { kept: ["b","c"], added: ["d"], removed: ["a"], moved: false }
// ----------------------------------------------------------------------------
function reconcileKeys(prevKeys, nextKeys) {
  throw new Error("TODO: implement reconcileKeys");
}

// ============================================================================
// TESTS (do not edit)
// ============================================================================

test("createElement builds the element shape", () => {
  const element = createElement("a", { href: "/x", key: "link" }, "hi");

  assertEqual(element.$$typeof, ELEMENT);
  assertEqual(element.type, "a");
  assertEqual(element.key, "link");
  assertEqual(element.props, { href: "/x", children: "hi" });
});

test("createElement handles zero, one and many children", () => {
  assertEqual(createElement("div", {}).props.children, undefined);
  assertEqual(createElement("div", {}, "one").props.children, "one");
  assertEqual(createElement("div", {}, "a", "b").props.children, ["a", "b"]);
});

test("createElement does not mutate config", () => {
  const config = { id: "x", key: "k" };
  createElement("div", config, "hi");
  assertEqual(config, { id: "x", key: "k" });
});

test("isValidElement only accepts created elements", () => {
  assert(isValidElement(createElement("div", {})));
  assert(!isValidElement(null));
  assert(!isValidElement({ type: "div", props: {} }));
  assert(!isValidElement("div"));
});

test("flattenChildren flattens and drops non-rendering values", () => {
  assertEqual(flattenChildren([["a", null], false, [0, ["b"]]]), ["a", 0, "b"]);
  assertEqual(flattenChildren([]), []);
  assertEqual(flattenChildren([undefined, true, "", 1]), ["", 1]);
});

test("escapeHtml escapes the five dangerous characters", () => {
  assertEqual(escapeHtml(`<a href="x">'&'</a>`), "&lt;a href=&quot;x&quot;&gt;&#39;&amp;&#39;&lt;/a&gt;");
});

test("renderToString renders text, nesting and escaping", () => {
  const tree = createElement(
    "div",
    { className: "box" },
    createElement("h1", {}, "hello <world>"),
    createElement("p", {}, "a & b")
  );

  assertEqual(
    renderToString(tree),
    '<div class="box"><h1>hello &lt;world&gt;</h1><p>a &amp; b</p></div>'
  );
});

test("renderToString maps attributes, styles and booleans", () => {
  const tree = createElement("label", {
    htmlFor: "name",
    style: { fontSize: "12px", color: "red" },
    disabled: true,
    hidden: false,
    onClick: () => {},
  });

  assertEqual(
    renderToString(tree),
    '<label for="name" style="font-size:12px;color:red" disabled></label>'
  );
});

test("renderToString handles fragments, components and void elements", () => {
  function Greeting({ name }) {
    return createElement(Fragment, {}, "hi ", name);
  }

  const tree = createElement(
    "div",
    {},
    createElement(Greeting, { name: "ada" }),
    createElement("br", {}),
    createElement("img", { src: "/a.png", alt: "a" })
  );

  assertEqual(
    renderToString(tree),
    '<div>hi ada<br /><img src="/a.png" alt="a" /></div>'
  );
});

test("classNames joins truthy class names", () => {
  assertEqual(
    classNames("a", false && "b", ["c", null], { d: true, e: false }, 0),
    "a c d"
  );
  assertEqual(classNames(), "");
});

test("reconcileKeys reports kept, added, removed and moved", () => {
  assertEqual(reconcileKeys(["a", "b", "c"], ["b", "c", "d"]), {
    kept: ["b", "c"],
    added: ["d"],
    removed: ["a"],
    moved: false,
  });

  assertEqual(reconcileKeys(["a", "b", "c"], ["c", "a", "b"]), {
    kept: ["c", "a", "b"],
    added: [],
    removed: [],
    moved: true,
  });
});

runTests("01 elements and jsx");
