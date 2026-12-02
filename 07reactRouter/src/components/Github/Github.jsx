// ============================================================================
// 07 - GITHUB PAGE
// ============================================================================
// the loader runs before the component renders, so there is no loading state
// and no useEffect. useLoaderData() reads what the loader returned.
//
// the original file had `import { data } from "react-router-dom"`, which does
// not exist. that import alone breaks the build.
// ============================================================================

import { useLoaderData } from "react-router-dom";

function Github() {
  const data = useLoaderData();

  return (
    <div className="text-center flex flex-col items-center m-4 bg-gray-600 text-white p-4 text-3xl">
      <p>Github Followers: {data.followers}</p>
      <img
        className="mt-4 rounded-full"
        src={data.avatar_url}
        alt={`${data.login} avatar`}
        width={300}
      />
    </div>
  );
}

export default Github;

export async function githubInfoLoader() {
  const response = await fetch("https://api.github.com/users/kodejeet");

  if (!response.ok) {
    throw new Error(`GitHub request failed: ${response.status}`);
  }

  return response.json();
}
