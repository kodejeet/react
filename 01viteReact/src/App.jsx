// ============================================================================
// 01 - VITE + JSX
// ============================================================================
// jsx is an expression, so {anything} inside the markup is evaluated as
// javascript. comments inside jsx must be {/* ... */}; a // comment becomes
// visible text on the page.
// ============================================================================

import Test from "./test.jsx";

function App() {
  const username = "vite and react";

  return (
    <>
      {/* this is a jsx comment: it does not render */}
      <h1>hey whats up {username}</h1>
      <Test />
      <span>what is happening</span>
    </>
  );
}

export default App;
