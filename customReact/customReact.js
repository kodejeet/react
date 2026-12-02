// ============================================================================
// CUSTOM REACT - A TINY RENDERER
// ============================================================================
// this file is the "react" part of react: createElement builds a plain object,
// render turns that object into real dom nodes.
//
// supported:
//   - host elements        createElement("a", { href }, "click")
//   - function components  createElement(App, { name })
//   - fragments            createElement(Fragment, null, ...)
//   - arrays of children
//   - text and numbers
//   - event props          onClick -> addEventListener("click", ...)
//   - style objects        style={{ color: "red" }}
//   - className / htmlFor / boolean attributes
//
// not supported (on purpose, this is a learning tool):
//   state, hooks, keys/reconciliation, portals, server rendering.
//
// works in the browser (window.CustomReact) and in node (module.exports).
// ============================================================================

(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.CustomReact = factory();
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  const Fragment = Symbol.for("custom-react.fragment");

  // --------------------------------------------------------------------------
  // createElement
  // --------------------------------------------------------------------------
  // jsx compiles to createElement(type, props, ...children). we keep the same
  // shape react uses: { type, props }, with children inside props.
  function createElement(type, config, ...children) {
    const props = { ...(config || {}) };

    if (children.length === 1) props.children = children[0];
    else if (children.length > 1) props.children = children;

    return { type, props };
  }

  function isText(value) {
    return typeof value === "string" || typeof value === "number";
  }

  function isRenderable(value) {
    return value !== null && value !== undefined && typeof value !== "boolean";
  }

  // --------------------------------------------------------------------------
  // setProps
  // --------------------------------------------------------------------------
  // react calls this "applying props to the host instance". the only tricky
  // parts are event names (onClick -> click) and the few props that are dom
  // properties instead of attributes (value, checked, style).
  function setProps(node, props) {
    for (const [name, value] of Object.entries(props || {})) {
      if (name === "children" || name === "key" || name === "ref") continue;
      if (!isRenderable(value)) continue;

      if (/^on[A-Z]/.test(name) && typeof value === "function") {
        node.addEventListener(name.slice(2).toLowerCase(), value);
        continue;
      }

      if (name === "style" && typeof value === "object") {
        Object.assign(node.style, value);
        continue;
      }

      if (name === "className") {
        node.setAttribute("class", value);
        continue;
      }

      if (name === "htmlFor") {
        node.setAttribute("for", value);
        continue;
      }

      if (name === "value" || name === "checked") {
        node[name] = value;
        continue;
      }

      if (value === true) {
        node.setAttribute(name, "");
        continue;
      }

      node.setAttribute(name, String(value));
    }
  }

  // --------------------------------------------------------------------------
  // appendChild
  // --------------------------------------------------------------------------
  // this is the recursive part. it accepts a single child, an array, a text
  // node, a function component or a host element.
  function appendChild(parent, child, doc) {
    if (!isRenderable(child)) return;

    if (Array.isArray(child)) {
      for (const item of child) appendChild(parent, item, doc);
      return;
    }

    if (isText(child)) {
      parent.appendChild(doc.createTextNode(String(child)));
      return;
    }

    if (typeof child.type === "function") {
      // a component is just a function of props. call it and render the result.
      const rendered = child.type(child.props || {});
      appendChild(parent, rendered, doc);
      return;
    }

    if (child.type === Fragment) {
      appendChild(parent, child.props?.children, doc);
      return;
    }

    const node = doc.createElement(child.type);
    setProps(node, child.props);
    appendChild(node, child.props?.children, doc);
    parent.appendChild(node);
  }

  // --------------------------------------------------------------------------
  // render
  // --------------------------------------------------------------------------
  // options.document lets node tests pass a fake document. in the browser it
  // defaults to the real one.
  function render(element, container, options = {}) {
    const doc =
      options.document ||
      (typeof document !== "undefined" ? document : null);

    if (!doc) {
      throw new Error("render needs a document (or options.document)");
    }

    // this renderer does not diff. a real render would reconcile here.
    container.textContent = "";
    appendChild(container, element, doc);

    return container;
  }

  return { createElement, render, Fragment };
});
