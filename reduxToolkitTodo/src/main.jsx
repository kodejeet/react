// ============================================================================
// REDUX TOOLKIT - ENTRY POINT
// ============================================================================
// <Provider> is the bridge between React and Redux. It puts the store on
// React context, which is how useSelector and useDispatch find it.
//
// Without <Provider>, useSelector throws:
//   "could not find react-redux context value"
// ============================================================================

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Provider } from "react-redux";
import "./index.css";
import App from "./App.jsx";
import { store } from "./app/store.js";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <Provider store={store}>
      <App />
    </Provider>
  </StrictMode>
);
