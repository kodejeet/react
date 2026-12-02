// ============================================================================
// 03 - TAILWIND AND PROPS
// ============================================================================
// props are read-only inputs. a component should never mutate them.
// render functions must stay pure: no console.log, no fetch, no setState in
// the body. those belong in an event handler or an effect.
//
// tailwind v4 setup lives in two places:
//   vite.config.js  -> @tailwindcss/vite plugin
//   src/index.css   -> @import "tailwindcss";
// ============================================================================

import "./App.css";
import Card from "./components/Card.jsx";

function App() {
  const people = [
    { username: "kodejeet", role: "learning react" },
    { username: "radblud", role: "learning props" },
    { username: "yungblud", role: "learning tailwind" },
  ];

  return (
    <>
      <h1 className="bg-green-700 text-black p-4 rounded-xl mb-4">
        Tailwind Test
      </h1>

      {/* data -> map -> components. keys must be stable, not the array index. */}
      {people.map((person) => (
        <Card key={person.username} username={person.username} role={person.role} />
      ))}
    </>
  );
}

export default App;
