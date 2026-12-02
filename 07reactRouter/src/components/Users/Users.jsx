// ============================================================================
// 07 - USERS LIST
// ============================================================================
// This page demonstrates three router tools:
//
//   Link              -> client-side navigation without a full page reload
//   useSearchParams   -> read and write the query string (?q=...)
//   useParams         -> read dynamic segments in the detail page
//
// The search term lives in the URL, not in React state. That means the URL can
// be bookmarked, shared, and restored on refresh.
// ============================================================================

import { Link, useSearchParams } from "react-router-dom";
import { users } from "../../data/users.js";

export default function Users() {
  const [searchParams, setSearchParams] = useSearchParams();

  // searchParams is a URLSearchParams instance. .get returns string | null.
  const query = searchParams.get("q") ?? "";

  // `users` is the array. `user` is one item inside the filter callback.
  const filteredUsers = users.filter((user) =>
    user.name.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="mx-auto max-w-2xl p-6">
      <h1 className="text-3xl font-bold mb-2">Users</h1>
      <p className="text-gray-600 mb-4">
        The list is <code>users</code>; one item is <code>user</code>.
      </p>

      <label className="block text-sm font-medium mb-1" htmlFor="user-search">
        Search by name
      </label>
      <input
        id="user-search"
        type="search"
        value={query}
        onChange={(event) => {
          const next = event.target.value;
          // Writing to search params updates the URL: /users?q=ada
          setSearchParams(next ? { q: next } : {});
        }}
        className="w-full border border-gray-300 rounded-lg px-3 py-2 mb-6"
        placeholder="Try “ada”"
      />

      {filteredUsers.length === 0 ? (
        <p className="text-gray-600">No user matches “{query}”.</p>
      ) : (
        <ul className="space-y-3">
          {filteredUsers.map((user) => (
            <li key={user.id}>
              <Link
                to={`/users/${user.id}`}
                className="block border border-gray-200 rounded-lg p-4 hover:bg-gray-50"
              >
                <span className="font-semibold">{user.name}</span>
                <span className="block text-sm text-gray-600">
                  {user.role} · {user.email}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
