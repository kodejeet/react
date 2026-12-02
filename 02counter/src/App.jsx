// ============================================================================
// 02 - COUNTER, STATE AND BATCHING
// ============================================================================
// the interview question: why does addValue add 4 when removeValue subtracts 1?
//
//   setCounter(counter + 1)  x4  -> +1 total
//   setCounter(c => c + 1)   x4  -> +4 total
//
// because react batches updates in one event handler. every value-form call
// reads the same `counter` from this render. the updater form receives the
// latest pending value, so the updates compose.
// ============================================================================

import { useState } from "react";
import "./App.css";

function App() {
  const [counter, setCounter] = useState(15);

  // updater form: each call sees the result of the previous one.
  const addValue = () => {
    setCounter((previous) => previous + 1);
    setCounter((previous) => previous + 1);
    setCounter((previous) => previous + 1);
    setCounter((previous) => previous + 1);
  };

  // value form: this is fine for a single update, but it is the bug above
  // when repeated. prefer the updater form when the next value depends on the
  // previous one.
  const removeValue = () => {
    setCounter((previous) => previous - 1);
  };

  const reset = () => setCounter(15);

  return (
    <>
      <h1>Counter</h1>
      <h2>Counter value: {counter}</h2>

      <button onClick={addValue}>Add value (+4)</button>
      <br />
      <button onClick={removeValue}>Remove value (-1)</button>
      <br />
      <button onClick={reset}>Reset</button>

      <p>footer: {counter}</p>
    </>
  );
}

export default App;
