// ============================================================================
// REDUX TOOLKIT TODO - APP
// ============================================================================
// the app itself is small. the interesting part is that no component owns the
// todo list: <Provider> puts the store above the tree, and components read and
// write it with useSelector / useDispatch.
// ============================================================================

import { AddTodo } from "./components/AddTodo.jsx";
import { Todos } from "./components/Todos.jsx";

function App() {
  return (
    <main className="w-full max-w-lg mx-auto mt-10 px-4 pb-10">
      <h1 className="text-3xl text-center">Redux Toolkit Todo</h1>
      <p className="text-center text-sm opacity-70 mt-2">
        The list lives in the store, not in this component.
      </p>

      <AddTodo />
      <Todos />
    </main>
  );
}

export default App;
