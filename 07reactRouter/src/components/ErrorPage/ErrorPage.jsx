// ============================================================================
// 07 - ERROR PAGE
// ============================================================================
// route errors (a loader throws, a component throws during render) render the
// nearest errorElement instead of a blank screen.
// ============================================================================

import { isRouteErrorResponse, Link, useRouteError } from "react-router-dom";

export default function ErrorPage() {
  const error = useRouteError();

  const message = isRouteErrorResponse(error)
    ? `${error.status} ${error.statusText}`
    : error?.message ?? "Something went wrong";

  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4 p-6 text-center">
      <h1 className="text-3xl font-bold">Oops.</h1>
      <p className="text-gray-600">{message}</p>
      <Link className="text-orange-700 underline" to="/">
        Go home
      </Link>
    </div>
  );
}
