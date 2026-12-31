# Cube Lab

The original, unbundled HTML/CSS/JavaScript source of the deployed Cube Lab application. This portable export adds a dependency-free local HTTP server and a test suite. No network, external libraries, WebGL, package installation, or API keys are required at runtime.

## Run locally

Requires Node.js 18 or newer.

```sh
cd cube-lab
npm run dev
```

Open http://localhost:5173. To stop the server, press Ctrl+C.

Alternatively, serve the static `dist` directory with Python:
```sh
python3 -m http.server 5173 --directory dist
```

## Run tests

```sh
npm test
```

## Source map

- `dist/index.html`: application layout and controls
- `dist/style.css`: responsive light/dark interface styling
- `dist/model.js`: dimension-agnostic cubie model, notation parser, moves and inverses
- `dist/renderer.js`: 3D perspective geometry drawn on Canvas, animated turns, orbit, layer dragging and piece highlighting
- `dist/algorithms.js`: beginner learning steps and starter formula catalog
- `dist/app.js`: state, playback, UI controls, learning progress, search, favorites and practice
- `server.mjs`: dependency-free local development server
- `tests/cube.test.mjs`: model and catalog regression checks

The interface exposes 3×3 only. Larger cube support in the core model does not yet include a size selector, dedicated curricula or parity algorithms. The CFOP catalog is a starter selection, not exhaustive. Favorites and learning progress are stored in the browser's localStorage.

To deploy the app on any static host, publish the contents of `dist/`.
