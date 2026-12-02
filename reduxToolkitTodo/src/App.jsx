// ============================================================================
// REDUX TOOLKIT TODO - APP
// ============================================================================
// This component owns NO todo state. It only lays out children.
//
//   <Provider store={store}>   in main.jsx
//     <App>                    this file
//       <AddTodo />            dispatch(addTodo(text))
//       <Todos />              useSelector(state => state.todos)
//       <Users />              dispatch(fetchUsers())
//
// The store state shape is:
//   {
//     todos: [ { id, text } ],
//     users: { ids, entities, status, error },
//   }
// ============================================================================

import { AddTodo } from "./components/AddTodo.jsx";
import { Todos } from "./components/Todos.jsx";
import { Users } from "./components/Users.jsx";

function App() {
  return (
    <main className="w-full max-w-lg mx-auto mt-10 px-4 pb-10">
      <h1 className="text-3xl text-center">Redux Toolkit Todo</h1>
      <p className="text-center text-sm opacity-70 mt-2">
        Todos are local Redux state. Users come from an async thunk.
      </p>

      <AddTodo />
      <Todos />
      <Users />
    </main>
  );
}

export default App;
