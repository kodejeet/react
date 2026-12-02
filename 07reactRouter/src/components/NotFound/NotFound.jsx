// ============================================================================
// 07 - NOT FOUND
// ============================================================================
// path="*" catches every url that did not match a route.
// ============================================================================

import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4 text-center">
      <h1 className="text-4xl font-bold">404</h1>
      <p className="text-gray-600">That page does not exist.</p>
      <Link className="text-orange-700 underline" to="/">
        Back to home
      </Link>
    </div>
  );
}
