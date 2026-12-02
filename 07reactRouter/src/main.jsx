// ============================================================================
// 07 - ENTRY POINT
// ============================================================================
// keep main.jsx boring: mount <App /> once. the router lives in App.jsx so
// this file does not grow into a second config file.
// ============================================================================

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>
);
