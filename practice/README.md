# Practice

Dependency-free exercises for the logic behind React patterns. No React, no
bundler, no `npm install`.

## Workflow

```bash
# 1. run the exercise; it fails until you implement the TODOs
node practice/basics/01-elements-and-jsx.js

# 2. edit only the function bodies above the TESTS line
# 3. run it again until it prints "N passed, 0 failed"
# 4. compare with the reference solution
node solutions/basics/01-elements-and-jsx.solutions.js
```

Every file uses `../../lib/harness.js`, which provides `test`, `assert`,
`assertEqual`, `assertThrows`, `deepEqual`, `createScheduler`, `createStorage`,
`deferred`, `delay`, and `runTests`.

## Tracks

- `basics/` — elements, state, props, effects, hooks.
- `advanced/` — context/reducers, routing, performance, async/errors, Redux
  Toolkit.

`basics/00-how-to-use.js` is the orientation file. Read it first.

## Rules

- Do not edit the tests. If a test looks wrong, re-read the function comment;
  the contract is in the comment.
- Keep functions pure unless the exercise says otherwise.
- Prefer the simplest implementation that passes. Then ask what would break at
  scale.
- A solution may use newer language features (optional chaining, `??`,
  `Array.prototype.at`). The repo targets Node 18+.
