// ============================================================================
// 10 - TODO CONTEXT
// ============================================================================
// one context object with the list and every action. consumers call useTodo()
// and get exactly what they need. the default value keeps a component usable
// outside the provider (tests, storybook) without a crash.
// ============================================================================

import { createContext, useContext } from "react";

export const TodoContext = createContext({
  todos: [],
  addTodo: () => {},
  updateTodo: () => {},
  deleteTodo: () => {},
  toggleComplete: () => {},
  clearCompleted: () => {},
});

export function useTodo() {
  return useContext(TodoContext);
}

export const TodoProvider = TodoContext.Provider;
