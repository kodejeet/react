// ============================================================================
// 10 - TODO ITEM
// ============================================================================
// the local `todoMsg` state is a draft while editing. keep it in sync when the
// todo changes elsewhere (toggle, reset, another tab), otherwise the input
// shows stale text.
// ============================================================================

import { useEffect, useState } from "react";
import { useTodo } from "../contexts/index.js";

function TodoItem({ todo }) {
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(todo.todo);
  const { updateTodo, deleteTodo, toggleComplete } = useTodo();

  useEffect(() => {
    setDraft(todo.todo);
  }, [todo.todo]);

  const save = () => {
    const text = draft.trim();
    if (!text) return;
    updateTodo(todo.id, { ...todo, todo: text });
    setIsEditing(false);
  };

  return (
    <div
      className={`flex border border-black/10 rounded-lg px-3 py-1.5 gap-x-3 shadow-sm shadow-white/50 duration-300 text-black ${
        todo.completed ? "bg-[#c6e9a7]" : "bg-[#ccbed7]"
      }`}
    >
      <input
        type="checkbox"
        className="cursor-pointer"
        checked={todo.completed}
        onChange={() => toggleComplete(todo.id)}
      />

      <input
        type="text"
        className={`border outline-none w-full bg-transparent rounded-lg ${
          isEditing ? "border-black/10 px-2" : "border-transparent"
        } ${todo.completed ? "line-through" : ""}`}
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        readOnly={!isEditing}
      />

      <button
        className="inline-flex w-8 h-8 rounded-lg text-sm border border-black/10 justify-center items-center bg-gray-50 hover:bg-gray-100 shrink-0 disabled:opacity-50"
        onClick={() => {
          if (todo.completed) return;
          if (isEditing) save();
          else setIsEditing(true);
        }}
        disabled={todo.completed}
      >
        {isEditing ? "📁" : "✏️"}
      </button>

      <button
        className="inline-flex w-8 h-8 rounded-lg text-sm border border-black/10 justify-center items-center bg-gray-50 hover:bg-gray-100 shrink-0"
        onClick={() => deleteTodo(todo.id)}
      >
        ❌
      </button>
    </div>
  );
}

export default TodoItem;
