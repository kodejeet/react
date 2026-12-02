// ============================================================================
// 03 - CARD COMPONENT
// ============================================================================
// a presentational component: it receives data through props and renders it.
// no state, no side effects. this is the easiest component to test and reuse.
// ============================================================================

import myImage from "../assets/kodejeet.jpg";

function Card({ username, role = "guest" }) {
  return (
    <div>
      <a
        href="#"
        className="flex flex-col items-center bg-white border border-gray-200 rounded-lg shadow-sm md:flex-row md:max-w-xl hover:bg-gray-100 dark:border-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700"
      >
        <img
          className="object-cover w-full rounded-t-lg h-96 md:h-auto md:w-48 md:rounded-none md:rounded-s-lg"
          src={myImage}
          alt={`${username} profile`}
        />
        <div className="flex flex-col justify-between p-4 leading-normal">
          <h5 className="mb-2 text-2xl font-bold tracking-tight text-gray-900 dark:text-white">
            {username}
          </h5>
          <p className="mb-3 font-normal text-gray-700 dark:text-gray-400">
            {role}
          </p>
        </div>
      </a>
    </div>
  );
}

export default Card;
