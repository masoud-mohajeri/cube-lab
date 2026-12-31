import test from 'node:test';
import assert from 'node:assert/strict';
import {Cube,parse,invert} from '../dist/model.js';
import {library} from '../dist/algorithms.js';

for (const n of [2,3,4,5,7]) {
  test(`${n}×${n}: moves, inverses and four quarter-turns`, () => {
    const solved = new Cube(n).signature();
    for (const move of parse("R L U D F B Rw Uw x y z")) {
      assert.equal(new Cube(n).apply([move,move,move,move]).signature(), solved);
      assert.equal(new Cube(n).apply([move,...invert([move])]).signature(), solved);
    }
    const a = parse("R U' F2 L D B Rw2 x y' z2");
    assert.equal(new Cube(n).apply([...a,...invert(a)]).signature(), solved);
  });
}
test('Every catalog formula solves its generated practice case', () => {
  for (const a of library) {
    const tokens = parse(a.formula);
    const c = new Cube().apply(invert(tokens));
    assert.equal(c.apply(tokens).isSolved(), true, a.id);
  }
});
