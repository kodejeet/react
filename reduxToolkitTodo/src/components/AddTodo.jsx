// ============================================================================
// REDUX TOOLKIT TODO - ADD FORM
// ============================================================================
// useDispatch() returns store.dispatch. dispatching addTodo(text) runs the
// slice reducer. the input is local state because nothing else needs the draft.
// ============================================================================

import { useState } from "react";
import { useDispatch } from "react-redux";
import { addTodo } from "../features/todo/todoSlice.js";

export const AddTodo = () => {
  const [input, setInput] = useState("");
  const dispatch = useDispatch();

  const addTodoHandler = (event) => {
    event.preventDefault();

    const text = input.trim();
    if (!text) return;

    dispatch(addTodo(text));
    setInput("");
  };

  return (
    <form onSubmit={addTodoHandler} className="flex gap-3 mt-12">
      <input
        type="text"
        className="w-full bg-gray-800 rounded border border-gray-700 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-900 text-base outline-none text-gray-100 py-1 px-3 leading-8 transition-colors duration-200 ease-in-out"
        placeholder="Enter a Todo..."
        value={input}
        onChange={(event) => setInput(event.target.value)}
      />
      <button
        type="submit"
        disabled={!input.trim()}
        className="text-white bg-indigo-500 border-0 py-2 px-6 focus:outline-none hover:bg-indigo-600 disabled:opacity-40 rounded text-lg shrink-0"
      >
        Add Todo
      </button>
    </form>
  );
};
