// ============================================================================
// 10 - TODO CONTEXT + LOCALSTORAGE
// ============================================================================
// the provider owns the list. every action is an immutable update:
//   add    -> [newTodo, ...previous]
//   update -> previous.map(todo => todo.id === id ? next : todo)
//   delete -> previous.filter(todo => todo.id !== id)
//   toggle -> update one field
//
// persistence is now a reusable custom hook (src/hooks/useLocalStorage.js):
// read once on mount, write on every change. the hook wraps JSON.parse in
// try/catch and validates the stored shape, so a corrupt value cannot crash
// the app.
// ============================================================================

import { TodoProvider } from "./contexts/index.js";
import { TodoForm, TodoItem } from "./components/index.js";
import { useLocalStorage } from "./hooks/useLocalStorage.js";

const STORAGE_KEY = "todos";

function newId() {
  return globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random()}`;
}

function App() {
  // Same [value, setValue] shape as useState, but the value survives a refresh.
  // Array.isArray is the validator: a stored non-array falls back to [].
  const [todos, setTodos] = useLocalStorage(STORAGE_KEY, [], Array.isArray);

  const addTodo = (todo) => {
    setTodos((previous) => [{ id: newId(), ...todo }, ...previous]);
  };

  const updateTodo = (id, nextTodo) => {
    setTodos((previous) =>
      previous.map((todo) => (todo.id === id ? nextTodo : todo))
    );
  };

  const deleteTodo = (id) => {
    setTodos((previous) => previous.filter((todo) => todo.id !== id));
  };

  const toggleComplete = (id) => {
    setTodos((previous) =>
      previous.map((todo) =>
        todo.id === id ? { ...todo, completed: !todo.completed } : todo
      )
    );
  };

  const clearCompleted = () => {
    setTodos((previous) => previous.filter((todo) => !todo.completed));
  };

  return (
    <TodoProvider
      value={{
        todos,
        addTodo,
        updateTodo,
        deleteTodo,
        toggleComplete,
        clearCompleted,
      }}
    >
      <div className="w-full max-w-2xl mx-auto shadow-md rounded-lg px-4 py-3 text-white">
        <h1 className="text-2xl font-bold text-center mb-8 mt-2">
          Manage Your Todos
        </h1>

        <div className="mb-4">
          <TodoForm />
        </div>

        <div className="flex flex-wrap gap-y-3">
          {todos.map((todo) => (
            <div key={todo.id} className="w-full">
              <TodoItem todo={todo} />
            </div>
          ))}
        </div>

        {todos.length === 0 && (
          <p className="text-center text-sm opacity-70">Nothing here yet.</p>
        )}

        {todos.some((todo) => todo.completed) && (
          <button
            onClick={clearCompleted}
            className="mt-4 text-sm underline opacity-80"
          >
            Clear completed
          </button>
        )}
      </div>
    </TodoProvider>
  );
}

export default App;
