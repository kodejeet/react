// ============================================================================
// 08 - LOGIN
// ============================================================================
// a controlled form: every input is backed by state. on submit we put the user
// on context and clear the password. never keep a password in state longer
// than the request needs it.
// ============================================================================

import { useState } from "react";
import { useUser } from "../context/UserContext.js";

export default function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const { setUser } = useUser();

  const handleSubmit = (event) => {
    event.preventDefault();

    const name = username.trim();
    if (!name || !password) return;

    setUser({ username: name });
    setPassword("");
  };

  return (
    <>
      <h2>Login</h2>
      <form onSubmit={handleSubmit}>
        <input
          type="text"
          value={username}
          onChange={(event) => setUsername(event.target.value)}
          placeholder="username"
        />
        <input
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          placeholder="password"
        />
        <button type="submit">Submit</button>
      </form>
    </>
  );
}
