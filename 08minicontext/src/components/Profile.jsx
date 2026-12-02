// ============================================================================
// 08 - PROFILE
// ============================================================================
// reads the same context as Login, with no props in between. the logout button
// writes null back to the provider.
// ============================================================================

import { useUser } from "../context/UserContext.js";

export default function Profile() {
  const { user, setUser } = useUser();

  if (!user) {
    return <div>Please log in.</div>;
  }

  return (
    <div>
      <p>Welcome {user.username}</p>
      <button onClick={() => setUser(null)}>Log out</button>
    </div>
  );
}
