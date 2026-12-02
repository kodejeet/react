// ============================================================================
// CUSTOM REACT - BROWSER DEMO
// ============================================================================
// open index.html directly (no build step). customReact.js must load first.
// ============================================================================

const { createElement, render, Fragment } = CustomReact;

function Badge({ children }) {
  return createElement(
    "span",
    {
      style: {
        background: "#1f2937",
        color: "white",
        padding: "2px 8px",
        borderRadius: "999px",
        fontSize: "12px",
      },
    },
    children
  );
}

function App({ name }) {
  return createElement(
    Fragment,
    null,
    createElement("h1", null, "Hello, ", name, "!"),
    createElement(
      "p",
      null,
      "This page was rendered by ",
      createElement("code", null, "customReact.js"),
      ", not by react."
    ),
    createElement(
      "ul",
      null,
      createElement("li", null, "createElement builds a plain object."),
      createElement("li", null, "render turns it into dom nodes."),
      createElement("li", null, "function components are just functions.")
    ),
    createElement(
      "button",
      {
        onClick: () => {
          document.body.style.background =
            document.body.style.background === "rgb(254, 249, 195)"
              ? ""
              : "rgb(254, 249, 195)";
        },
      },
      "Toggle background"
    ),
    createElement("p", null, createElement(Badge, null, "no dependencies"))
  );
}

const root = document.querySelector("#root");
render(createElement(App, { name: "custom react" }), root);
