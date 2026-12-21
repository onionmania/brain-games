export const BOX = { 4: [2, 2], 6: [2, 3], 9: [3, 3] };
function shuffle(a, r) {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
export function canPlace(b, n, i, v) {
  const r = Math.floor(i / n);
  const c = i % n;
  const [bh, bw] = BOX[n];
  for (let k = 0; k < n; k++) {
    if (k !== c && b[r * n + k] === v) return false;
    if (k !== r && b[k * n + c] === v) return false;
  }
  const r0 = r - r % bh;
  const c0 = c - c % bw;
  for (let y = r0; y < r0 + bh; y++)
    for (let x = c0; x < c0 + bw; x++) if ((y !== r || x !== c) && b[y * n + x] === v) return false;
  return true;
}
export function countSolutions(start, n, limit = 2) {
  const b = start.slice();
  let count = 0;
  const go = () => {
    let best = -1;
    let bestOpts = [];
    for (let i = 0; i < b.length; i++) {
      if (b[i]) continue;
      const opts = [];
      for (let v = 1; v <= n; v++) if (canPlace(b, n, i, v)) opts.push(v);
      if (opts.length === 0) return false;
      if (best < 0 || opts.length < bestOpts.length) {
        best = i;
        bestOpts = opts;
        if (opts.length === 1) break;
      }
    }
    if (best < 0) {
      count++;
      return count >= limit;
    }
    for (const v of bestOpts) {
      b[best] = v;
      if (go()) return true;
    }
    b[best] = 0;
    return false;
  };
  go();
  return count;
}
function fullBoard(n, r) {
  const b = Array(n * n).fill(0);
  const go = (i) => {
    if (i === b.length) return true;
    for (const v of shuffle(Array.from({ length: n }, (_, k) => k + 1), r)) {
      if (canPlace(b, n, i, v)) {
        b[i] = v;
        if (go(i + 1)) return true;
      }
    }
    b[i] = 0;
    return false;
  };
  go(0);
  return b;
}
export const DIFFS = [
  { key: "beginner", label: "입문" },
  { key: "easy", label: "쉬움" },
  { key: "normal", label: "보통" },
  { key: "hard", label: "어려움" }
];
const GIVENS = {
  4: { beginner: 10, easy: 8, normal: 6, hard: 5 },
  6: { beginner: 24, easy: 20, normal: 16, hard: 13 },
  9: { beginner: 46, easy: 38, normal: 32, hard: 26 }
};
export function makePuzzle(n, diff, r = Math.random) {
  const solution = fullBoard(n, r);
  const puzzle = solution.slice();
  const target = GIVENS[n][diff];
  let filled = n * n;
  for (const i of shuffle(Array.from({ length: n * n }, (_, k) => k), r)) {
    if (filled <= target) break;
    const keep = puzzle[i];
    puzzle[i] = 0;
    if (countSolutions(puzzle, n, 2) !== 1) puzzle[i] = keep;
    else filled--;
  }
  return { n, puzzle, solution };
}
export function conflicts(b, n) {
  const bad = /* @__PURE__ */ new Set();
  for (let i = 0; i < b.length; i++) if (b[i] && !canPlace(b, n, i, b[i])) bad.add(i);
  return bad;
}
