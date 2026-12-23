import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
// Browser modules are .js files in a static site without package.json.
const source = await readFile(new URL('../game/puzzle.js', import.meta.url));
const { generate, move, N } = await import(
  'data:text/javascript;base64,' + source.toString('base64')
);
assert.equal(N, 5);
const thresholds = {
  A: [3, 3, 3, 3, 4, 4],
  B: [4, 4, 5, 5, 6, 6],
  C: [3, 3, 3, 3, 4, 4],
};
let checked = 0;
for (let seed = -10; seed < 190; seed++) {
  const boards = new Set();
  for (const mode of 'ABC') {
    for (let stage = 0; stage < 6; stage++) {
      const { board, answer, hint, required } = generate(mode, seed, stage);
      assert.equal(required, thresholds[mode][stage]);
      assert.equal(board.length, 25);
      assert(board.every((v) => Number.isInteger(v) && v >= 0 && v < 5));
      if (mode !== 'B') {
        for (let i = 0; i < 25; i++) {
          for (const d of [1, N]) {
            if (d === 1 && i % 5 > 2) continue;
            assert(
              !(board[i] === board[i + d] && board[i] === board[i + 2 * d]),
            );
          }
        }
      }
      boards.add(board.join(''));
      const { hits } = move(mode, board, ...answer);
      assert(hits.length >= required);
      assert.equal(new Set(hits).size, hits.length);
      if (mode === 'A') assert.deepEqual(hint, answer);
      if (mode === 'B')
        for (const i of hint)
          assert.equal(move(mode, board, i).hits.length, hits.length);
      if (mode === 'C') assert.equal(Math.floor(hint[0] / 5), answer[0]);
      checked++;
    }
  }
  assert.equal(boards.size, 18);
}
console.log(checked, 'solvable puzzles and hints verified');
