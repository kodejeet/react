// ============================================================================
// 08 - PROVIDER
// ============================================================================
// the provider owns the state and puts it on the context. any descendant can
// read it with useUser() without props being threaded through the middle.
// ============================================================================

import { useState } from "react";
import UserContext from "./UserContext.js";

export default function UserContextProvider({ children }) {
  const [user, setUser] = useState(null);

  return (
    <UserContext.Provider value={{ user, setUser }}>
      {children}
    </UserContext.Provider>
  );
}
