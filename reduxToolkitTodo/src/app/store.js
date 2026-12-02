// ============================================================================
// REDUX TOOLKIT - STORE
// ============================================================================
// The store is the single object that holds all application state.
//
//   state = {
//     todos: [ ... ],                 <- todoSlice.reducer
//     users: { ids, entities, ... }   <- usersSlice.reducer
//   }
//
// `configureStore` also adds the Redux DevTools connection and the thunk
// middleware by default. We do not have to install those separately.
// ============================================================================

import { configureStore } from "@reduxjs/toolkit";
import todoReducer from "../features/todo/todoSlice.js";
import usersReducer from "../features/users/usersSlice.js";

export const store = configureStore({
  // Passing an object is shorthand for combineReducers:
  //   { todos: todoReducer, users: usersReducer }
  // Each key becomes a top-level property of the store state.
  reducer: {
    todos: todoReducer,
    users: usersReducer,
  },
});
