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

// Each pair of stages reduces the number of winning moves or raises the goal.
// A and C count all distinct tiles in the new lines, including intersections once.
const difficulty = {
  // [tiles required, minimum solutions, maximum solutions]
  A: [
    [3, 7, 40],
    [3, 5, 6],
    [3, 4, 4],
    [3, 2, 3],
    [4, 2, 40],
    [4, 1, 1],
  ],
  B: [
    [4, 2, 6],
    [4, 1, 1],
    [5, 1, 5],
    [5, 1, 1],
    [6, 1, 4],
    [6, 1, 1],
  ],
  C: [
    [3, 5, 10],
    [3, 4, 4],
    [3, 3, 3],
    [3, 1, 2],
    [4, 2, 10],
    [4, 1, 1],
  ],
};
const choices = {
  A: positions.flatMap((i) =>
    [i + 1, i + N]
      .filter((j) => j < N * N && adjacent(i, j))
      .map((j) => [i, j]),
  ),
  B: positions.map((i) => [i, null]),
  C: positions.slice(0, N).flatMap((i) => [
    [i, -1],
    [i, 1],
  ]),
};
function fill(mode, random) {
  const board = [];
  for (const i of positions) {
    let v = Math.floor(random() * 5);
    // Filling in row order means only the two previous neighbours on each
    // axis can complete a line. At most two of five tile types are excluded.
    if (mode !== 'B') {
      while (
        (i % N >= 2 && board[i - 1] === v && board[i - 2] === v) ||
        (i >= 2 * N && board[i - N] === v && board[i - 2 * N] === v)
      )
        v = (v + 1) % 5;
    }
    board.push(v);
  }
  return board;
}
function solutions(mode, board, required) {
  const wins = [];
  const seen = new Set();
  for (const [a, b] of choices[mode]) {
    if (mode === 'B' && seen.has(a)) continue;
    const { hits } = move(mode, board, a, b);
    // Every tile of a connected group represents the same solution.
    if (mode === 'B') for (const i of hits) seen.add(i);
    if (hits.length >= required) wins.push({ answer: [a, b], hits });
  }
  return wins;
}

export function generate(mode, seed, stage = 0) {
  const [required, min, max] = difficulty[mode][stage];
  let v = seed ^ Math.imul(stage + 1, 2654435761) ^ (mode.charCodeAt(0) << 20);
  function random() {
    v = (Math.imul(v, 1664525) + 1013904223) >>> 0;
    return v / 4294967296;
  }
  // Bounded search. The reserve layouts have a four-tile line after swapping
  // 1 & 6 (or shifting row 1 left in its transpose), or a six-tile group.
  for (let attempt = 0; attempt <= 128; attempt++) {
    const reserve = attempt === 128;
    let board;
    if (reserve) {
      board = Array.from(
        mode === 'B'
          ? '0001200034123412341234123'
          : '0100210234234013401240123',
        Number,
      );
      if (mode === 'C')
        board = positions.map((i) => board[(i % N) * N + row(i)]);
    } else board = fill(mode, random);
    const wins = solutions(mode, board, required);
    if (!reserve && (wins.length < min || wins.length > max)) continue;
    // In the second level of a pair the group is exactly the target size.
    if (
      !reserve &&
      mode === 'B' &&
      stage % 2 &&
      wins[0].hits.length !== required
    )
      continue;
    const { answer, hits } = wins[Math.floor(random() * wins.length)];
    const hint =
      mode === 'B'
        ? hits
        : mode === 'A'
          ? answer
          : [answer[0] * N + Math.floor(N / 2)];
    return { board, answer, hint, required };
  }
}
