// ============================================================================
// 08 - USER CONTEXT
// ============================================================================
// createContext(defaultValue) creates a channel. the default is only used when
// a component reads the context with no provider above it. give it a useful
// shape so consumers do not crash in tests or storybook.
// ============================================================================

import { createContext, useContext } from "react";

const UserContext = createContext({
  user: null,
  setUser: () => {},
});

export function useUser() {
  return useContext(UserContext);
}

export default UserContext;
