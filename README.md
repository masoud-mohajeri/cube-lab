<div align="center">

🟩 🟨 🟥<br>
🟦 ⬜ 🟧<br>
🟧 🟩 🟦

# Cube Lab · Interactive 3×3 Rubik’s Cube Trainer

Learn how to solve a Rubik’s Cube with animated 3D lessons, a step-by-step beginner solve, and an algorithm player you can pause on any move.

**[Open Cube Lab](https://masoud-mohajeri.github.io/cube-lab/)** · [Run locally](#run-locally) · [Developer guide](#developer-guide)

[![GitHub Pages deployment](https://github.com/masoud-mohajeri/cube-lab/actions/workflows/pages.yml/badge.svg?branch=main)](https://github.com/masoud-mohajeri/cube-lab/actions/workflows/pages.yml)

**7 beginner lessons** · **26 practice cases** · **Zero runtime dependencies**

</div>

## Try your first move

Open **Learn → White cross → Middle edge → top**. Find the white edge outlined in gold and the upper-right slot outlined in violet. Press **Watch** to see the edge rise. Then press **Try** and use the **R** key to make the move yourself.

Look at the side sticker. Does it match the center below it? That second color tells you whether the edge belongs there.

| Mode | What you can do |
| --- | --- |
| **Learn** | Follow one guided solve or choose a case from a gallery of before-and-after cube diagrams. |
| **Algorithms** | Explore CFOP algorithms for F2L, OLL and PLL, plus examples from Roux, ZZ and Petrus. Save favorites and replay moves at your own speed. |
| **Playground** | Scramble the cube, drag a layer or enter a custom sequence such as `R U R' U'`. Undo, redo and inspect all six faces. |
| **Practice** | Recognize last-layer patterns and choose the matching OLL or PLL algorithm. |

## Beginner method · Layer by layer

Choose **Start guided solve** to carry one cube through all seven stages. The guided route uses a reproducible scramble and checks the expected position before advancing. It follows a fixed sequence and cannot generate a solution for an arbitrary scramble.

| Step | Upper center | What to check |
| :--- | :--- | :--- |
| 1 · White cross | ⬜ White | Each white edge also matches its side center. |
| 2 · White corners | ⬜ White | The white face and four adjacent rows are complete. |
| 3 · Middle layer | 🟨 Yellow | Flip the whole cube with `x2` first. Insert the four middle edges above the white layer. |
| 4 · Yellow cross | 🟨 Yellow | All four yellow edges face up. Ignore the corners for now. |
| 5 · Edge permutation | 🟨 Yellow | The four side stickers of the cross line up with their centers. |
| 6 · Corner permutation | 🟨 Yellow | Each corner sits between its three matching centers. It can still be twisted. |
| 7 · Corner orientation | 🟨 Yellow | Keep the front fixed and move between corners with U turns. Finish each trigger, then align the top. |

For individual cases, clear **Use guided solve background** to isolate the moves. Enable **Dim others** to follow the highlighted pieces. The gallery unfolds the cube with U above F, D below F and L, F, R, B across the middle.

## Controls and cube notation

| Input | Action |
| --- | --- |
| Drag · Scroll | Orbit the camera · Zoom |
| Shift + drag a sticker | Turn a layer |
| `R` `L` `U` `D` `F` `B` | Turn right, left, upper, down, front or back clockwise as viewed directly |
| Shift + face key | Turn counterclockwise, written with a prime such as `R'` |
| `F2` | Turn the front face 180° |
| `x` `y` `z` | Rotate the whole cube in the direction of R, U or F |
| Space · ← · → | Play or pause · Previous move · Next move, with focus outside controls |

**UF** means the upper-front edge. **UFR** means the upper-front-right corner. Orbiting the camera leaves notation unchanged. A whole-cube rotation changes which centers occupy those positions.

## Request a feature

What would you like to learn or practice in Cube Lab? Email me at [masoudmohajeri.wd@gmail.com](mailto:masoudmohajeri.wd@gmail.com?subject=Cube%20Lab%20feature%20request) with your idea.

## To-do

- [ ] Add guided lessons, interactive cases and full practice solves for more Rubik’s Cube methods, including CFOP, Roux and ZZ.

## Run locally

Use Node.js 18 or newer. There is no package installation or build step.

```sh
git clone https://github.com/masoud-mohajeri/cube-lab.git
cd cube-lab
npm run dev
```

Open [localhost:5173](http://localhost:5173). Stop the server with Ctrl+C. You can also serve the static files with `python3 -m http.server 5173 --directory dist`.

Once downloaded, the app runs offline through the local server. Progress, favorites and theme preferences stay in the browser’s local storage.

## Developer guide

Start with [AGENTS.md](AGENTS.md) for repository instructions, orientation conventions and the case-generation strategy. The files in [dist/](dist/) are the editable source and the publishable site.

| Task | Entry points |
| --- | --- |
| Change the interface or responsive themes | [index.html](dist/index.html) · [style.css](dist/style.css) |
| Trace playback, history or learning progress | [app.js](dist/app.js) |
| Work on turns, sticker colors or lesson goals | [model.js](dist/model.js) · [orientation.js](dist/orientation.js) |
| Adjust Canvas projection, animation or dragging | [renderer.js](dist/renderer.js) |
| Add a lesson, case or guided action | [lessons.js](dist/lessons.js) · [lesson-view.js](dist/lesson-view.js) |
| Edit the algorithm catalog | [algorithms.js](dist/algorithms.js) |
| Inspect the local server and scripts | [server.mjs](server.mjs) · [package.json](package.json) |
| Review engine and lesson coverage | [cube.test.mjs](tests/cube.test.mjs) · [lessons.test.mjs](tests/lessons.test.mjs) |

The engine supports multiple cube sizes. The interface and beginner validators target 3×3. The test command is `npm test`. Case tests check the advertised starting pattern, prerequisites, intermediate states and final goal.

## GitHub Pages deployment

Select **GitHub Actions** under **[Settings → Pages](https://github.com/masoud-mohajeri/cube-lab/settings/pages) → Build and deployment → Source** once.

Every push to `main` triggers the [Pages workflow](.github/workflows/pages.yml), which publishes only `dist/`. To redeploy the current version, open [Actions → Deploy Cube Lab to GitHub Pages](https://github.com/masoud-mohajeri/cube-lab/actions/workflows/pages.yml) and choose **Run workflow** on `main`.

---

The curriculum draws on the [SolveTheCube beginner guide](https://solvethecube.com/). Cube Lab generates its own diagrams from legal cube states.
