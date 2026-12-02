// ============================================================================
// 01 - YOUR FIRST COMPONENT
// ============================================================================
// a component is a function that returns jsx. two rules that trip everyone up:
//   1. component names are Capitalized, otherwise react treats <test /> as an
//      html tag named "test".
//   2. a component must return one root node. a fragment <>...</> groups nodes
//      without adding a wrapper element to the dom.
// ============================================================================

import Test from "./Test";

function App() {
  const username = "react";

  return (
    <>
      {/* <Test /> renders the component. <test /> would render an unknown tag. */}
      <Test />
      <h1>react learning, {username}</h1>
    </>
  );
}

export default App;
