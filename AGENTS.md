# Cube Lab development

## Workflow

- Be concise. State assumptions, risks and gaps. Plan non-trivial work and keep scope tight.
- Inspect relevant sources first. Respect existing boundaries and reuse patterns. Keep code readable, dependencies explicit and side effects clear. Verify unfamiliar APIs.
- Ask for approval before refactoring or adding or modifying tests. Before running validations, list the proposed checks and wait for the user's selection.
- Fix root causes. Preserve offline operation and avoid adding dependencies.

## Architecture

- Edit the unbundled source in `dist/`. The static server is `server.mjs`. Layout and responsive theme styles live in `index.html` and `style.css`.
- `model.js` owns NxN pieces, notation, moves and face projection. `renderer.js` owns Canvas geometry, camera, animation and hit testing. Animation commits one model turn when finished.
- `orientation.js` maps current spatial faces to center colors and owns 3×3 slot, placement and stage checks.
- `lessons.js` owns original teaching content, cases, the guided route and expected playback frames. `lesson-view.js` creates the gallery, nets and hold labels. Keep DOM logic out of case generation.
- `algorithms.js` is the independent formula catalog. Preserve advanced formulas and stable IDs used by favorites and quizzes.
- `app.js` owns the live cube, timeline base, move cursor, undo/redo, mode and localStorage. Keep guided boundaries on the live cube. Seeking reconstructs a prefix from the current stage base.

## Orientation

Color keys identify original stickers permanently. U is yellow, D white, F green, B blue, R red and L orange in the canonical solved cube. Spatial faces follow the axes R = +X, U = +Y, F = +Z. Derive the current hold from center stickers. Never recolor pieces. Camera orbit only changes projection. Whole-cube x/y/z turns move every layer.

Steps 1–2 require white up. The explicit x2 action puts white down before step 3. Validate side rows against current centers. Placement compares the set of colors, while alignment checks each sticker normal. Stage 6 accepts twisted corners. Stage 7 permits temporary disruption and requires a solved cube at the end.

## Adding cases

Give each case a stable ID, recognition cue, target slots and ordered actions. Use Singmaster notation. Action targets resolve at the end of that action. Case targets resolve at the final state. Track permanent IDs between turns. Include regrips and setup turns in the timeline.

The route is constructed backwards using legal inverse moves from solved, including the flip. The resulting stage boundaries supply reproducible practice backgrounds. Isolated cases use an oriented solved endpoint. Never edit stickers or replace the live cube to advance a guided stage. A zero-action example teaches recognition of an already-complete goal.

## Verification and roadmap

When approved, run `npm test` and `git diff --check`. Include independent assertions for advertised starting patterns, prerequisites, intermediate results, layer preservation, orientation, negative cases, and the uninterrupted solve. Retain the existing NxN and library checks. For UI changes use `npm run dev` to check Watch, Try, mistakes, undo/redo, seeking, the flip, guided advancement, camera, mobile layout, themes and non-lesson modes.

Future work can add varied guided routes, recovery from alternative solutions and more algorithm families. Before exposing larger sizes, define size-specific slots, orientation for even cubes, center and wing handling, and parity lessons. Keep the current 3×3 validators scoped to 3×3.
