# 05 · Password generator — four hooks working together

This is the first project where hooks depend on each other:

```text
useState options
  -> useCallback generator (depends on the options)
    -> useEffect (depends on the generator)
      -> setPassword
```

It also contains the best off-by-one bug in the repo.

**Deep dive:** [`../docs/02-hooks.md`](../docs/02-hooks.md) and
[`../docs/01-state.md`](../docs/01-state.md)

---

## 30-second revision card

```text
state:        length, numberAllowed, charAllowed, password
ref:          passwordRef -> the <input> DOM node
useCallback:  passwordGenerator, deps [length, numberAllowed, charAllowed]
useEffect:    runs passwordGenerator whenever its identity changes
range input:  event.target.value is a STRING -> Number(...)
checkbox:     checked={bool} + onChange, never defaultChecked
random:       Math.floor(Math.random() * alphabet.length)  -> [0, length)
copy:         select() + setSelectionRange(0, password.length) + clipboard
```

Data flow:

```text
change length / number / character
  -> state updates
  -> render
  -> passwordGenerator is a NEW function (a dependency changed)
  -> effect cleanup (none here) then effect runs
  -> passwordGenerator builds a new string
  -> setPassword
  -> render with the new password
```

Clicking “Generate another” calls the same callback directly, without waiting
for a dependency change.

---

## File map

```text
src/
├── App.jsx     all state, the generator, the effect, the UI
├── App.css     small styles
└── main.jsx    mounts <App />
```

| Name | Comes from |
| --- | --- |
| `useState`, `useCallback`, `useEffect`, `useRef` | `react` |
| `LETTERS`, `NUMBERS`, `SYMBOLS` | module-level constants in `App.jsx` |
| `App` | `./App.jsx` |

---

## Walkthrough: `src/App.jsx`

### Imports and constants

```jsx
import { useCallback, useEffect, useRef, useState } from "react";
import "./App.css";

const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
const NUMBERS = "0123456789";
const SYMBOLS = "!@#$%^&*()-+={}[]~`:;?/<>,./'";
```

- The four hooks are named exports from `react`.
- The character sets are **module constants**. They are created once when the
  module loads, not on every render.
- Keeping them outside the component makes it obvious they are not state.

### The state

```jsx
const [length, setLength] = useState(8);
const [numberAllowed, setNumberAllowed] = useState(false);
const [charAllowed, setCharAllowed] = useState(false);
const [password, setPassword] = useState("");
```

| State | Type | Why it is state |
| --- | --- | --- |
| `length` | number | user changes it with the slider |
| `numberAllowed` | boolean | user toggles it |
| `charAllowed` | boolean | user toggles it |
| `password` | string | output of a side effect (randomness) and can be regenerated |

`password` is technically derivable from the other three, but generating it is a
side effect, and the user can press “Generate another” without changing an
option. Storing it is the pragmatic choice.

### The ref

```jsx
const passwordRef = useRef(null);
```

- `useRef(null)` returns a stable object: `{ current: null }`.
- Attaching it to an input (`ref={passwordRef}`) makes React set
  `passwordRef.current` to the DOM node after mount.
- Changing `ref.current` does **not** trigger a render. That is exactly what we
  want for a DOM handle.
- Do not read `passwordRef.current` during render; use it in event handlers or
  effects.

### The generator callback

```jsx
const passwordGenerator = useCallback(() => {
  let alphabet = LETTERS;
  if (numberAllowed) alphabet += NUMBERS;
  if (charAllowed) alphabet += SYMBOLS;

  let next = "";
  for (let index = 0; index < length; index++) {
    const position = Math.floor(Math.random() * alphabet.length);
    next += alphabet.charAt(position);
  }

  setPassword(next);
}, [length, numberAllowed, charAllowed]);
```

Line by line:

- `useCallback(fn, deps)` returns the same function identity until a dependency
  changes.
- `alphabet` starts as letters and grows based on the two booleans.
- `let next = ""` builds the result locally.
- The loop runs exactly `length` times.
- `Math.random()` returns a number in `[0, 1)`.
- Multiplying by `alphabet.length` gives `[0, alphabet.length)`.
- `Math.floor` gives an integer in `[0, alphabet.length - 1]`.
- `alphabet.charAt(position)` returns the character at that index.
- `setPassword(next)` schedules the render with the new string.
- Dependencies: the callback reads `length`, `numberAllowed`, and `charAllowed`,
  so all three are listed.

The original bug:

```jsx
// wrong: can equal alphabet.length, which is out of range
const position = Math.floor(Math.random() * alphabet.length + 1);
```

`charAt(length)` returns `""`, so the password could silently be shorter than
requested. The correct range is `[0, length)`, never `+1`.

### The effect

```jsx
useEffect(() => {
  passwordGenerator();
}, [passwordGenerator]);
```

- Runs after the first render and after any render where
  `passwordGenerator` has a new identity.
- `passwordGenerator` gets a new identity when `length`, `numberAllowed`, or
  `charAllowed` changes.
- So this is equivalent to depending on those three values, but it keeps the
  dependency list honest: the effect calls the function, so the function is what
  it depends on.
- There is no cleanup because there is no subscription, timer, or request.
- Calling `passwordGenerator()` inside the effect is safe; it only sets state
  after the render has committed.
- Do **not** call it during render: `setPassword` during render causes a render
  loop.

Why not put the generation logic directly in the effect?

```jsx
// possible, but then the button cannot call it
useEffect(() => {
  // build password here
}, [length, numberAllowed, charAllowed]);
```

The callback is reused by the effect **and** by the button, so the logic lives
in one place.

### Copy

```jsx
const copyPasswordToClipboard = useCallback(() => {
  passwordRef.current?.select();
  passwordRef.current?.setSelectionRange(0, password.length);
  window.navigator.clipboard?.writeText(password);
}, [password]);
```

- `passwordRef.current` is the input DOM node, or `null` before mount.
- `?.` (optional chaining) avoids a crash if the ref is empty.
- `select()` highlights the text.
- `setSelectionRange(0, password.length)` selects exactly the password, whatever
  its length. The original hard-coded `25` and broke when the slider changed.
- `navigator.clipboard?.writeText(password)` writes to the clipboard. The `?.`
  guards older browsers and insecure contexts.
- The callback depends on `password`, because it reads it.
- Clipboard access usually needs a secure context (`https` or `localhost`) and a
  user gesture. It returns a promise; this version does not await it or show
  success/failure.

### The input

```jsx
<input
  type="text"
  value={password}
  placeholder="Generated Password"
  readOnly
  ref={passwordRef}
/>
```

- `value={password}` makes it controlled by state.
- `readOnly` prevents typing but still allows selection and copying.
- `ref={passwordRef}` gives the copy handler a DOM handle.
- `placeholder` only shows when the value is empty; the effect fills it on
  mount, so it is rarely seen.

### The slider

```jsx
<input
  type="range"
  min={6}
  max={69}
  value={length}
  onChange={(event) => setLength(Number(event.target.value))}
/>
```

- A range input always reports its value as a **string**, even with `min`/`max`
  numbers.
- `Number(...)` converts `"8"` to `8`.
- Without the conversion, `index < length` would compare a number to a string
  (`"8"`), which mostly works but breaks arithmetic and comparisons in subtle
  ways.
- `value={length}` keeps the thumb in sync with state.

### The checkboxes

```jsx
<input
  type="checkbox"
  checked={charAllowed}
  id="characterInput"
  onChange={() => setCharAllowed((previous) => !previous)}
/>
<label htmlFor="characterInput">Characters</label>
```

- `checked` makes it controlled by state.
- `onChange` uses the updater form to toggle.
- `id` + `htmlFor` connects the label to the input; clicking the label toggles
  it.
- The original used `defaultChecked`, which only sets the initial DOM state.
  After that, the DOM and React state can disagree.

### The generate button

```jsx
<button onClick={passwordGenerator}>Generate another</button>
```

- Pass the function, do not call it during render.
- It produces a new password with the current options even if no option changed.

---

## Why the dependency chain works

```text
setLength(12)
  -> render with length = 12
  -> useCallback sees length changed
  -> returns a NEW passwordGenerator
  -> useEffect sees a new passwordGenerator
  -> runs it
  -> setPassword(newString)
  -> render with the new password
```

If you removed `length` from the `useCallback` dependencies, the callback would
keep the old `length` forever (a stale closure), and the slider would stop
changing the password length.

If you removed `passwordGenerator` from the effect and used `[]`, the effect
would run once with the first callback and never regenerate.

---

## Security note

`Math.random()` is **not** cryptographically secure. It is fine for a learning
project, but a real password generator should use:

```jsx
const values = new Uint32Array(length);
crypto.getRandomValues(values);
const next = Array.from(values, (n) => alphabet[n % alphabet.length]).join("");
```

- `crypto.getRandomValues` is available in browsers and Node.
- `% alphabet.length` maps the random integer into the alphabet. The tiny modulo
  bias is acceptable for this use; a stricter version uses rejection sampling.
- Real password managers also avoid predictable character sets and enforce
  policy rules.

---

## Gotchas

| Gotcha | Symptom | Fix |
| --- | --- | --- |
| `Math.random() * len + 1` | empty character, short password | remove `+1` |
| `setLength(event.target.value)` | string arithmetic bugs | `Number(...)` |
| `defaultChecked` | checkbox UI drifts from state | `checked` + `onChange` |
| `setSelectionRange(0, 25)` | wrong selection after length change | use `password.length` |
| Missing `length` in `useCallback` deps | slider does nothing | list every value read |
| Effect with `[]` | password never regenerates | depend on the callback |
| Calling `passwordGenerator()` in render | infinite render loop | call it in effect/handler |
| `ref.current.value` during render | `null` on first render | use it after mount |
| Clipboard without a secure context | `writeText` is unavailable | guard with `?.`, serve on localhost/https |
| `useCallback` without a reason | no benefit | keep it because the effect depends on identity |

---

## Interview questions

1. Why is `passwordGenerator` wrapped in `useCallback`?
2. What happens if `length` is missing from its dependencies?
3. Why does the effect depend on the callback instead of the three options?
4. Why is `password` state if it can be computed?
5. Why is `useRef` used instead of `useState` for the input?
6. Why does a range input need `Number(...)`?
7. `checked` vs `defaultChecked`?
8. Why `Math.floor(Math.random() * n)` and not `+1`?
9. Why is `Math.random` unsuitable for real passwords?
10. Why is the input `readOnly` instead of `disabled`?
11. What is the difference between `useCallback` and `useMemo` here?
12. What would happen if the effect called `setLength`?

Answers: [`../docs/02-hooks.md`](../docs/02-hooks.md) and
[`../docs/07-interview-questions.md`](../docs/07-interview-questions.md).

---

## Exercises

1. Guarantee at least one number and one symbol when those options are on.
2. Add a strength meter based on length and character classes.
3. Add a “Copied!” message that disappears after two seconds (remember the
   cleanup).
4. Replace `Math.random` with `crypto.getRandomValues`.
5. Add an “exclude ambiguous characters” option (`0/O`, `1/l/I`).
6. Move the generation logic into a custom `usePasswordGenerator(options)` hook
   and compare the component.
7. Add a debounce so dragging the slider does not regenerate on every pixel.
8. Explain why the effect has no cleanup, and what would change if it started a
   timer.

---

## Run it

```bash
cd 05passwordGenerator
npm install
npm run dev
```

Drag the length slider, toggle numbers/characters, and press “Generate
another”. Then inspect the input in DevTools and confirm its `value` matches the
state shown on screen.
