// ============================================================================
// 05 - PASSWORD GENERATOR
// ============================================================================
// hooks in this file:
//   useState     -> length, numberAllowed, charAllowed, password
//   useRef       -> select the input so "copy" can highlight it
//   useCallback  -> keep the generator stable so the effect can depend on it
//   useEffect    -> regenerate whenever an option changes
//
// bugs fixed from the first version:
//   - Math.random() * str.length + 1 can return str.length (out of range).
//   - the range input gives a string; Number(...) keeps the loop arithmetic
//     honest.
//   - defaultChecked made the checkbox uncontrolled; checked keeps it in sync.
//   - setSelectionRange(0, 25) assumed a fixed length.
// ============================================================================

import { useCallback, useEffect, useRef, useState } from "react";
import "./App.css";

const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
const NUMBERS = "0123456789";
const SYMBOLS = "!@#$%^&*()-+={}[]~`:;?/<>,./'";

function App() {
  const [length, setLength] = useState(8);
  const [numberAllowed, setNumberAllowed] = useState(false);
  const [charAllowed, setCharAllowed] = useState(false);
  const [password, setPassword] = useState("");

  const passwordRef = useRef(null);

  const passwordGenerator = useCallback(() => {
    let alphabet = LETTERS;
    if (numberAllowed) alphabet += NUMBERS;
    if (charAllowed) alphabet += SYMBOLS;

    let next = "";
    for (let index = 0; index < length; index++) {
      // Math.random() is in [0, 1); floor(... * length) is in [0, length).
      const position = Math.floor(Math.random() * alphabet.length);
      next += alphabet.charAt(position);
    }

    setPassword(next);
  }, [length, numberAllowed, charAllowed]);

  useEffect(() => {
    passwordGenerator();
  }, [passwordGenerator]);

  const copyPasswordToClipboard = useCallback(() => {
    passwordRef.current?.select();
    passwordRef.current?.setSelectionRange(0, password.length);
    window.navigator.clipboard?.writeText(password);
  }, [password]);

  return (
    <>
      <div className="w-full max-w-md mx-auto shadow-lg rounded-xl px-6 py-6 my-10 bg-gray-800">
        <h1 className="text-white text-2xl font-semibold text-center mb-6">
          Password Generator
        </h1>

        <div className="flex shadow rounded-lg overflow-hidden mb-5 bg-white">
          <input
            type="text"
            value={password}
            className="outline-none w-full py-2 px-3 text-green-800 text-base tracking-wide font-semibold"
            placeholder="Generated Password"
            readOnly
            ref={passwordRef}
          />
          <button
            onClick={copyPasswordToClipboard}
            className="outline-none bg-blue-600 hover:bg-blue-700 transition text-white px-4 py-2 text-sm font-medium shrink-0"
          >
            Copy
          </button>
        </div>

        <div className="flex text-sm gap-x-3">
          <div className="flex items-center gap-x-2">
            <input
              type="range"
              min={6}
              max={69}
              value={length}
              className="cursor-pointer"
              onChange={(event) => setLength(Number(event.target.value))}
            />
            <label className="text-white">Length: {length}</label>
          </div>

          <div className="flex items-center gap-x-2">
            <input
              type="checkbox"
              checked={charAllowed}
              id="characterInput"
              onChange={() => setCharAllowed((previous) => !previous)}
            />
            <label htmlFor="characterInput" className="text-white">
              Characters
            </label>
          </div>

          <div className="flex items-center gap-x-2">
            <input
              type="checkbox"
              checked={numberAllowed}
              id="numberInput"
              onChange={() => setNumberAllowed((previous) => !previous)}
            />
            <label htmlFor="numberInput" className="text-white">
              Numbers
            </label>
          </div>
        </div>

        <button
          onClick={passwordGenerator}
          className="mt-5 w-full bg-green-600 hover:bg-green-700 transition text-white px-4 py-2 rounded-lg text-sm font-medium"
        >
          Generate another
        </button>
      </div>
    </>
  );
}

export default App;
