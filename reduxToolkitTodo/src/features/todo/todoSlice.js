// ============================================================================
// REDUX TOOLKIT TODO - SLICE
// ============================================================================
// A "slice" is one feature's state + reducers + action creators.
//
//   name: "todo"          -> actions are named "todo/addTodo", "todo/removeTodo"
//   initialState          -> the state this slice owns
//   reducers              -> functions that describe how state changes
//
// createSlice returns:
//   todoSlice.actions     -> { addTodo, removeTodo }
//   todoSlice.reducer     -> the function the store calls on every dispatch
//
// The state of this slice is an ARRAY of todo objects. The store decides where
// that array lives: in this app it is `state.todos`.
// ============================================================================

import { createSlice, nanoid } from "@reduxjs/toolkit";

// This is the state for THIS slice only. It is not the whole store state.
const initialState = [
  { id: nanoid(), text: "Hello World" },
];

export const todoSlice = createSlice({
  name: "todo",
  initialState,
  reducers: {
    // createSlice uses Immer. Mutating `state` here is safe because Immer
    // records the changes and produces a new immutable array for you.
    addTodo: (state, action) => {
      // action = { type: "todo/addTodo", payload: "buy milk" }
      const text = String(action.payload ?? "").trim();
      if (!text) return;

      // `state` is a draft array, so push is allowed inside createSlice.
      state.push({ id: nanoid(), text });
    },

    removeTodo: (state, action) => {
      // Returning a new array replaces the draft. This is also valid.
      return state.filter((todo) => todo.id !== action.payload);
    },
  },
});

// Action creators are generated for every key in `reducers`.
// Dispatching addTodo("x") produces { type: "todo/addTodo", payload: "x" }.
export const { addTodo, removeTodo } = todoSlice.actions;

// A selector is just a function: (state) => a piece of state.
// Keeping it here means components do not need to know the store shape.
export const selectTodos = (state) => state.todos;

// The store imports this default export and mounts it at `state.todos`.
export default todoSlice.reducer;
