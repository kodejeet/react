// ============================================================================
// CUSTOM REACT - NODE DEMO / TEST
// ============================================================================
// run: node customReact/demo.js
//
// no browser and no dependencies: this file provides the smallest fake dom
// that the renderer needs (createElement, createTextNode, appendChild,
// setAttribute, addEventListener). that is enough to prove the renderer works.
// ============================================================================

const assert = require("node:assert/strict");
const { createElement, render, Fragment } = require("./customReact.js");

// ----------------------------------------------------------------------------
// fake dom
// ----------------------------------------------------------------------------
class FakeText {
  constructor(text) {
    this.nodeType = 3;
    this.textContent = String(text);
  }
}

class FakeNode {
  constructor(tagName) {
    this.nodeType = 1;
    this.tagName = String(tagName).toUpperCase();
    this.children = [];
    this.attributes = {};
    this.listeners = {};
    this.style = {};
    this.value = "";
    this.checked = false;
    this._text = "";
  }

  appendChild(child) {
    this.children.push(child);
    child.parentNode = this;
    return child;
  }

  setAttribute(name, value) {
    this.attributes[name] = String(value);
  }

  getAttribute(name) {
    return this.attributes[name];
  }

  addEventListener(type, handler) {
    (this.listeners[type] ||= []).push(handler);
  }

  dispatchEvent(type) {
    const event = { type, target: this, currentTarget: this };
    for (const handler of this.listeners[type] || []) handler(event);
    return event;
  }

  get textContent() {
    if (this.children.length === 0) return this._text;
    return this.children.map((child) => child.textContent).join("");
  }

  set textContent(value) {
    this.children = [];
    this._text = String(value);
  }
}

const fakeDocument = {
  createElement: (tagName) => new FakeNode(tagName),
  createTextNode: (text) => new FakeText(text),
};

function makeRoot() {
  return new FakeNode("div");
}

function printTree(node, depth = 0) {
  const pad = "  ".repeat(depth);

  if (node.nodeType === 3) {
    if (node.textContent) console.log(`${pad}"${node.textContent}"`);
    return;
  }

  const attributes = Object.entries(node.attributes)
    .map(([name, value]) => ` ${name}="${value}"`)
    .join("");

  console.log(`${pad}<${node.tagName.toLowerCase()}${attributes}>`);
  for (const child of node.children) printTree(child, depth + 1);
}

let checks = 0;

function check(name, fn) {
  fn();
  checks++;
  console.log(`ok ${checks} - ${name}`);
}

// ----------------------------------------------------------------------------
// 1. a host element with attributes and text
// ----------------------------------------------------------------------------
const linkRoot = makeRoot();

render(
  createElement(
    "a",
    { href: "https://example.com", target: "_blank", className: "link" },
    "Click me"
  ),
  linkRoot,
  { document: fakeDocument }
);

check("renders a host element", () => {
  const link = linkRoot.children[0];
  assert.equal(link.tagName, "A");
  assert.equal(link.getAttribute("href"), "https://example.com");
  assert.equal(link.getAttribute("target"), "_blank");
  assert.equal(link.getAttribute("class"), "link");
  assert.equal(link.textContent, "Click me");
});

// ----------------------------------------------------------------------------
// 2. nested elements, arrays and numbers
// ----------------------------------------------------------------------------
const listRoot = makeRoot();

render(
  createElement(
    "section",
    null,
    createElement("h1", null, "Todos"),
    createElement(
      "ul",
      null,
      ["one", "two"].map((text, index) =>
        createElement("li", { key: index }, index + 1, ". ", text)
      )
    )
  ),
  listRoot,
  { document: fakeDocument }
);

check("renders nested elements and arrays", () => {
  const section = listRoot.children[0];
  const list = section.children[1];

  assert.equal(section.tagName, "SECTION");
  assert.equal(section.children[0].textContent, "Todos");
  assert.equal(list.children.length, 2);
  assert.equal(list.children[0].textContent, "1. one");
  assert.equal(list.children[1].textContent, "2. two");
});

// ----------------------------------------------------------------------------
// 3. function components and fragments
// ----------------------------------------------------------------------------
function Badge({ children }) {
  return createElement("span", { className: "badge" }, children);
}

function Header({ title }) {
  return createElement(
    Fragment,
    null,
    createElement("h2", null, title),
    createElement(Badge, null, "new")
  );
}

const componentRoot = makeRoot();

render(
  createElement(Header, { title: "Function components" }),
  componentRoot,
  { document: fakeDocument }
);

check("calls function components and unwraps fragments", () => {
  assert.equal(componentRoot.children.length, 2);
  assert.equal(componentRoot.children[0].textContent, "Function components");
  assert.equal(componentRoot.children[1].tagName, "SPAN");
  assert.equal(componentRoot.children[1].getAttribute("class"), "badge");
  assert.equal(componentRoot.children[1].textContent, "new");
});

// ----------------------------------------------------------------------------
// 4. events and style objects
// ----------------------------------------------------------------------------
let clicks = 0;
const buttonRoot = makeRoot();

render(
  createElement(
    "button",
    {
      onClick: () => {
        clicks++;
      },
      style: { color: "red" },
    },
    "Click"
  ),
  buttonRoot,
  { document: fakeDocument }
);

check("wires events and styles", () => {
  const button = buttonRoot.children[0];

  button.dispatchEvent("click");
  button.dispatchEvent("click");

  assert.equal(clicks, 2);
  assert.equal(button.style.color, "red");
});

// ----------------------------------------------------------------------------
// 5. text is text, not html
// ----------------------------------------------------------------------------
const textRoot = makeRoot();

render(
  createElement("p", null, "<script>alert('xss')</script>"),
  textRoot,
  { document: fakeDocument }
);

check("text children never become html", () => {
  const paragraph = textRoot.children[0];

  assert.equal(paragraph.children[0].nodeType, 3);
  assert.equal(paragraph.textContent, "<script>alert('xss')</script>");
  assert.equal(paragraph.innerHTML, undefined);
});

// ----------------------------------------------------------------------------
// 6. render replaces the previous tree
// ----------------------------------------------------------------------------
const rerenderRoot = makeRoot();

render(createElement("p", null, "first"), rerenderRoot, { document: fakeDocument });
render(createElement("p", null, "second"), rerenderRoot, { document: fakeDocument });

check("render clears the container before rendering", () => {
  assert.equal(rerenderRoot.children.length, 1);
  assert.equal(rerenderRoot.textContent, "second");
});

// ----------------------------------------------------------------------------
// demo output
// ----------------------------------------------------------------------------
console.log("\nrendered tree:\n");
printTree(componentRoot);
console.log(`\n${checks} checks passed.`);
