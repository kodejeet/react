import { createSlice, nanoid } from "@reduxjs/toolkit";

const initialState = {
  todos: [{ id: nanoid(), text: "Hello World" }],
};

export const todoSlice = createSlice({
  name: "todo",
  initialState,
  reducers: {
    // createSlice uses Immer, so mutating state here is safe: it produces a
    // new immutable state for you. outside a slice, never do this.
    addTodo: (state, action) => {
      const text = String(action.payload ?? "").trim();
      if (!text) return;

      state.todos.push({ id: nanoid(), text });
    },
    removeTodo: (state, action) => {
      state.todos = state.todos.filter((todo) => todo.id !== action.payload);
    },
  },
});

export const { addTodo, removeTodo } = todoSlice.actions;

export default todoSlice.reducer;
