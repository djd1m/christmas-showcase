// Each round starts with a new solvable board. Positions are row-major.
export const N = 5;
export const row = (i) => Math.floor(i / N);
const positions = Array.from({ length: N * N }, (_, i) => i);
export const adjacent = (i, j) =>
  Math.abs((i % N) - (j % N)) + Math.abs(row(i) - row(j)) === 1;
function group(board, i) {
  const found = new Set([i]);
  for (const a of found) {
    for (const j of positions)
      if (board[i] === board[j] && adjacent(a, j)) found.add(j);
  }
  return [...found];
}
function matches(board, vertical) {
  const found = new Set();
  for (const i of positions) {
    for (const step of vertical ? [N] : [1, N]) {
      if (step === 1 && i % N > N - 3) continue;
      if (board[i] === board[i + step] && board[i] === board[i + 2 * step]) {
        found
          .add(i)
          .add(i + step)
          .add(i + 2 * step);
      }
    }
  }
  return [...found];
}
export function move(mode, board, a, b) {
  const next = [...board];
  if (mode === 'B') {
    const connected = group(board, a);
    return { next, hits: connected.length >= 4 ? connected : [] };
  }
  if (mode === 'A') {
    if (!adjacent(a, b)) return { next, hits: [] };
    [next[a], next[b]] = [board[b], board[a]];
  } else {
    const first = a * N;
    for (let c = 0; c < N; c++)
      next[first + ((c + b + N) % N)] = board[first + c];
  }
  return { next, hits: matches(next, mode === 'C') };
}
export function generate(mode, seed) {
  let v = seed;
  function random() {
    v = (Math.imul(v, 1664525) + 1013904223) >>> 0;
    return v / 4294967296;
  }
  for (;;) {
    const board = positions.map(() => Math.floor(random() * 5));
    if (mode !== 'B' && matches(board, false).length) continue;
    for (const i of positions) {
      const choices =
        mode === 'B' ? [null] : mode === 'A' ? [i + 1, i + N] : [-1, 1];
      if (mode === 'C' && i >= N) break;
      for (const j of choices) {
        if (j >= N * N) continue;
        const { hits } = move(mode, board, i, j);
        if (hits.length)
          return {
            board,
            answer: [i, j],
            hint:
              mode === 'B'
                ? hits
                : mode === 'A'
                  ? [i, j]
                  : [i * N + Math.floor(N / 2)],
          };
      }
    }
  }
}
