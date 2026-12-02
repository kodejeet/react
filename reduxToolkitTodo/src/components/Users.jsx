// ============================================================================
// REDUX TOOLKIT - USERS COMPONENT
// ============================================================================
// This component shows the async lifecycle:
//   idle -> loading -> succeeded | failed
//
// It also shows the naming difference:
//   users        = the array returned by selectAllUsers
//   user         = one item inside users.map(...)
//   selectUserById = a selector for one user, if you need it
// ============================================================================

import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchUsers,
  selectAllUsers,
  selectUsersError,
  selectUsersStatus,
} from "../features/users/usersSlice.js";

export const Users = () => {
  const dispatch = useDispatch();

  // Each useSelector subscribes this component to one piece of state.
  const users = useSelector(selectAllUsers);
  const status = useSelector(selectUsersStatus);
  const error = useSelector(selectUsersError);

  // Fetch once when the component first mounts and the slice is still idle.
  // The status guard prevents a second request in React StrictMode.
  useEffect(() => {
    if (status === "idle") {
      dispatch(fetchUsers());
    }
  }, [status, dispatch]);

  return (
    <section className="mt-10 border-t border-gray-700 pt-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-xl">Users (async Redux)</h2>
          <p className="text-xs opacity-70">
            `users` is the list; `user` is one item.
          </p>
        </div>

        <button
          type="button"
          onClick={() => dispatch(fetchUsers())}
          disabled={status === "loading"}
          className="bg-indigo-500 hover:bg-indigo-600 disabled:opacity-40 text-white px-3 py-1 rounded"
        >
          {status === "loading" ? "Loading..." : "Refresh"}
        </button>
      </div>

      {status === "failed" && (
        <p className="mt-3 text-sm text-red-400">Could not load users: {error}</p>
      )}

      {status === "loading" && users.length === 0 && (
        <p className="mt-3 text-sm opacity-70">Fetching users…</p>
      )}

      <ul className="mt-4 space-y-2">
        {users.map((user) => (
          <li
            key={user.id}
            className="flex justify-between gap-4 bg-zinc-800 px-3 py-2 rounded"
          >
            <span className="text-white">{user.name}</span>
            <span className="text-xs opacity-70">{user.email}</span>
          </li>
        ))}
      </ul>
    </section>
  );
};
