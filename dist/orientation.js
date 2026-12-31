import {VECTORS} from './model.js';

// Color keys are permanent. Slot names describe positions in the current hold.
export const colorName = {U:'Yellow', D:'White', F:'Green', B:'Blue', R:'Red', L:'Orange'};
export function centers(cube) {
  if (cube.n % 2 === 0) throw Error('A fixed center requires an odd cube size.');
  const middle = (cube.n ** 2 - 1) / 2;
  return Object.fromEntries(Object.keys(VECTORS).map(face => [face, cube.face(face)[middle]]));
}

export function slotOf(piece) {
  return [...'UDFBRL'].filter(face => VECTORS[face].some((v,i) => v && piece.p[i] === v)).join('');
}

export function at(cube, slot) {
  return cube.pieces.find(piece => slotOf(piece) === slot);
}

export function sticker(piece, face) {
  return piece.stickers.find(s => s.normal.every((v,i) => v === VECTORS[face][i]))?.color;
}

export function placed(piece, hold) {
  const colors = [...slotOf(piece)].map(face => hold[face]);
  return piece.stickers.every(s => colors.includes(s.color));
}

export function aligned(piece, hold) {
  return [...slotOf(piece)].every(face => sticker(piece, face) === hold[face]);
}

export const edges = ['UF','UR','UB','UL'];
export const corners = ['UFR','UBR','UBL','UFL'];

export function goalMet(cube, goal) {
  if (cube.n !== 3) return false;
  const hold = centers(cube);
  const whiteUp = hold.U === 'D' && hold.D === 'U';
  const yellowUp = hold.U === 'U' && hold.D === 'D';
  const layer = y => cube.pieces.every(p => p.p[1] !== y || aligned(p, hold));
  const matches = slot => aligned(at(cube, slot), hold);
  if (goal === 'whiteCross') return whiteUp && edges.every(matches);
  if (goal === 'firstLayer') return whiteUp && layer(1);
  if (!yellowUp || !layer(-1)) return false;
  if (goal === 'flipped') return true;
  if (!layer(0)) return false;
  if (goal === 'twoLayers') return true;
  if (goal === 'yellowCross') return edges.every(slot => sticker(at(cube,slot),'U') === hold.U);
  if (!edges.every(matches)) return false;
  if (goal === 'edgesPlaced') return true;
  if (goal === 'cornersPlaced') return corners.every(slot => placed(at(cube,slot),hold));
  return goal === 'solved' && cube.isSolved();
}
