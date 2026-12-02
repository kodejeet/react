// ============================================================================
// 08 - MINI CONTEXT
// ============================================================================
// compare this with the prop-drilling version: <App> renders the provider once,
// and <Login> / <Profile> talk to it directly. no `user` prop on any element.
// ============================================================================

import "./App.css";
import UserContextProvider from "./context/UserContextProvider.jsx";
import Login from "./components/Login.jsx";
import Profile from "./components/Profile.jsx";

function App() {
  return (
    <UserContextProvider>
      <h1>Context in one file</h1>
      <Login />
      <Profile />
    </UserContextProvider>
  );
}

export default App;
