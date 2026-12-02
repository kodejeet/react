// ============================================================================
// SOLUTIONS 01 - ELEMENTS, JSX AND RENDERING
// ============================================================================
// try practice/basics/01-elements-and-jsx.js first.
// run: node solutions/basics/01-elements-and-jsx.solutions.js
// ============================================================================

const {
  test,
  assert,
  assertEqual,
  runTests,
} = require("../../lib/harness");

const ELEMENT = Symbol.for("react.element");
const Fragment = Symbol.for("react.fragment");

// ----------------------------------------------------------------------------
// 01. createElement
// ----------------------------------------------------------------------------
function createElement(type, config, ...children) {
  const props = { ...(config || {}) };
  const key = props.key ?? null;
  delete props.key;

  if (children.length === 1) props.children = children[0];
  else if (children.length > 1) props.children = children;

  return { $$typeof: ELEMENT, type, key, props };
}

// ----------------------------------------------------------------------------
// 02. isValidElement
// ----------------------------------------------------------------------------
function isValidElement(value) {
  return Boolean(value && typeof value === "object" && value.$$typeof === ELEMENT);
}

// ----------------------------------------------------------------------------
// 03. flattenChildren
// ----------------------------------------------------------------------------
function flattenChildren(children) {
  const list = Array.isArray(children) ? children : [children];
  const out = [];

  for (const child of list) {
    if (Array.isArray(child)) {
      out.push(...flattenChildren(child));
    } else if (child !== null && child !== undefined && typeof child !== "boolean") {
      out.push(child);
    }
  }

  return out;
}

// ----------------------------------------------------------------------------
// 04. escapeHtml
// ----------------------------------------------------------------------------
function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// ----------------------------------------------------------------------------
// 05. renderToString
// ----------------------------------------------------------------------------
const VOID_ELEMENTS = new Set([
  "area", "base", "br", "col", "embed", "hr", "img", "input",
  "link", "meta", "param", "source", "track", "wbr",
]);

function renderAttribute(name, value) {
  if (name === "key" || name === "ref" || name === "children") return "";
  if (/^on/i.test(name)) return "";
  if (value === null || value === undefined || value === false) return "";

  if (name === "style" && typeof value === "object") {
    const css = Object.entries(value)
      .map(([prop, cssValue]) => {
        const kebab = prop.replace(/[A-Z]/g, (char) => `-${char.toLowerCase()}`);
        return `${kebab}:${cssValue}`;
      })
      .join(";");
    return ` style="${escapeHtml(css)}"`;
  }

  const attr = name === "className" ? "class" : name === "htmlFor" ? "for" : name;
  if (value === true) return ` ${attr}`;
  return ` ${attr}="${escapeHtml(value)}"`;
}

function renderToString(node) {
  if (node === null || node === undefined || typeof node === "boolean") return "";
  if (typeof node === "string") return escapeHtml(node);
  if (typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(renderToString).join("");
  if (!isValidElement(node)) return "";

  if (node.type === Fragment) return renderToString(node.props.children);
  if (typeof node.type === "function") return renderToString(node.type(node.props));

  const { children, ...props } = node.props;
  let attrs = "";
  for (const [name, value] of Object.entries(props)) {
    attrs += renderAttribute(name, value);
  }

  const open = `<${node.type}${attrs}`;
  if (VOID_ELEMENTS.has(node.type)) return `${open} />`;
  return `${open}>${renderToString(children)}</${node.type}>`;
}

// ----------------------------------------------------------------------------
// 06. classNames
// ----------------------------------------------------------------------------
function classNames(...args) {
  const out = [];

  for (const arg of args) {
    if (!arg) continue;

    if (typeof arg === "string" || typeof arg === "number") {
      out.push(String(arg));
    } else if (Array.isArray(arg)) {
      const nested = classNames(...arg);
      if (nested) out.push(nested);
    } else if (typeof arg === "object") {
      for (const [name, enabled] of Object.entries(arg)) {
        if (enabled) out.push(name);
      }
    }
  }

  return out.join(" ");
}

// ----------------------------------------------------------------------------
// 07. reconcileKeys
// ----------------------------------------------------------------------------
function reconcileKeys(prevKeys, nextKeys) {
  const prevSet = new Set(prevKeys);
  const nextSet = new Set(nextKeys);

  const kept = nextKeys.filter((key) => prevSet.has(key));
  const added = nextKeys.filter((key) => !prevSet.has(key));
  const removed = prevKeys.filter((key) => !nextSet.has(key));

  const survivingPrevOrder = prevKeys.filter((key) => nextSet.has(key));
  const moved = survivingPrevOrder.some((key, index) => key !== kept[index]);

  return { kept, added, removed, moved };
}

// ============================================================================
// TESTS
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
