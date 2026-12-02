// ============================================================================
// 07 - USER DETAIL
// ============================================================================
// The route is /users/:userid. useParams() returns { userid: "2" } as strings.
//
//   users             -> the whole array
//   user              -> the one object we found
//   userid            -> the URL segment (a string)
//
// We compare String(user.id) === userid because URL params are always strings.
// ============================================================================

import { Link, useParams } from "react-router-dom";
import { users } from "../../data/users.js";

export default function User() {
  const { userid } = useParams();

  // `users` is plural because it is the collection.
  // `user` is singular because it is the match.
  const user = users.find((item) => String(item.id) === userid);

  if (!user) {
    return (
      <div className="mx-auto max-w-xl p-6 text-center">
        <h1 className="text-3xl font-bold mb-2">User not found</h1>
        <p className="text-gray-600 mb-4">No user has id “{userid}”.</p>
        <Link className="text-orange-700 underline" to="/users">
          Back to users
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-xl p-6">
      <Link className="text-sm text-orange-700 underline" to="/users">
        ← All users
      </Link>

      <h1 className="text-3xl font-bold mt-4">{user.name}</h1>
      <p className="text-gray-600">{user.role}</p>

      <dl className="mt-6 grid grid-cols-[8rem_1fr] gap-2 text-sm">
        <dt className="font-semibold">id</dt>
        <dd>{user.id}</dd>
        <dt className="font-semibold">email</dt>
        <dd>{user.email}</dd>
        <dt className="font-semibold">URL param</dt>
        <dd>{userid}</dd>
      </dl>
    </div>
  );
}
