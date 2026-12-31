import {COLORS} from './model.js';
import {colorName, centers} from './orientation.js';

// Unfold all six faces so lower-layer sources remain visible.
export function diagram(cube) {
  const net = document.createElement('div');
  net.className = 'lesson-net';
  for (const face of 'ULFRBD') {
    const panel = document.createElement('div');
    panel.className = 'netface';
    panel.title = face + ' · ' + colorName[cube.face(face)[4]];
    for (const color of cube.face(face)) {
      const cell = document.createElement('i');
      cell.style.background = COLORS[color];
      panel.append(cell);
    }
    net.append(panel);
  }
  return net;
}

export function gallery(container, entries, current, select) {
  container.replaceChildren();
  for (const {example,start} of entries) {
    const button = document.createElement('button');
    button.append(diagram(start),example.title);
    button.setAttribute('aria-pressed',example === current);
    button.onclick = () => select(example);
    container.append(button);
  }
}

export function holdText(cube, expected) {
  const hold = centers(cube);
  const describe = h => '↑ '+colorName[h.U]+' · ↓ '+colorName[h.D]+' · Front '+colorName[h.F];
  const required = describe(expected);
  return describe(hold) === required ? 'Hold  '+required : 'Required  '+required+' / Current  '+describe(hold);
}
