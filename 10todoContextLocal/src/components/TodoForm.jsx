// ============================================================================
// 10 - TODO FORM
// ============================================================================
// a controlled form. trim before adding so whitespace-only todos are rejected.
// ============================================================================

import { useState } from "react";
import { useTodo } from "../contexts/index.js";

function TodoForm() {
  const [text, setText] = useState("");
  const { addTodo } = useTodo();

  const submit = (event) => {
    event.preventDefault();

    const todo = text.trim();
    if (!todo) return;

    addTodo({ todo, completed: false });
    setText("");
  };

  return (
    <form onSubmit={submit} className="flex">
      <input
        type="text"
        placeholder="Write Todo..."
        className="w-full border border-black/10 rounded-l-lg px-3 outline-none duration-150 bg-white/20 py-1.5"
        value={text}
        onChange={(event) => setText(event.target.value)}
      />
      <button
        type="submit"
        className="rounded-r-lg px-3 py-1 bg-green-600 text-white shrink-0"
      >
        Add
      </button>
    </form>
  );
}

export default TodoForm;
