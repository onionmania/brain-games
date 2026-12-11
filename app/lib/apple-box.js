export const BOARD_SIZES = [
  { key: "beginner", label: "입문", cols: 9, rows: 6 },
  { key: "easy", label: "쉬움", cols: 12, rows: 8 },
  { key: "normal", label: "보통", cols: 15, rows: 10 },
  { key: "hard", label: "어려움", cols: 18, rows: 11 }
];
const WEIGHTS = {
  10: [14.4, 15.8, 12.7, 11.2, 9.8, 8.9, 9.5, 10.7, 7.1],
  // 20은 숫자 두 개로는 만들 수 없어서(최대 9+9=18) 작은 숫자를 더 많이 넣어 지울 곳이 10 만들기만큼 나오게 했다.
  20: [18, 18, 15, 12, 9, 8, 7, 6, 5]
};
const PAIR_CHANCE = 0.15;
function weighted(rng, w) {
  const total = w.reduce((a, b) => a + b, 0);
  let x = rng() * total;
  for (let i = 0; i < w.length; i++) {
    x -= w[i];
    if (x < 0) return i + 1;
  }
  return 9;
}
export function makeBoard(cols, rows, rng = Math.random, target = 10) {
  const w = WEIGHTS[target];
  const v = new Array(cols * rows).fill(0);
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const nb = [];
      if (x > 0) nb.push(v[y * cols + x - 1]);
      if (y > 0) nb.push(v[(y - 1) * cols + x]);
      v[y * cols + x] = target === 10 && nb.length > 0 && rng() < PAIR_CHANCE ? 10 - nb[Math.floor(rng() * nb.length)] : weighted(rng, w);
    }
  }
  for (let guard = 0; guard < 600; guard++) {
    const r = v.reduce((a, b) => a + b, 0) % target;
    if (r === 0) break;
    const i = Math.floor(rng() * v.length);
    const up = target - r;
    if (v[i] + up <= 9) v[i] += up;
    else if (v[i] - r >= 1) v[i] -= r;
    else if (v[i] < 9 && up <= r) v[i] = Math.min(9, v[i] + up);
    else if (v[i] > 1) v[i] = Math.max(1, v[i] - r);
  }
  return v;
}
export function rectSum(vals, gone, cols, r) {
  let s = 0;
  for (let y = r.r1; y <= r.r2; y++) for (let x = r.c1; x <= r.c2; x++) {
    const i = y * cols + x;
    if (!gone[i]) s += vals[i];
  }
  return s;
}
export function rectCells(cols, r) {
  const out = [];
  for (let y = r.r1; y <= r.r2; y++) for (let x = r.c1; x <= r.c2; x++) out.push(y * cols + x);
  return out;
}
export function findMoves(vals, gone, cols, rows, target = 10) {
  const cur = vals.map((v, i) => gone[i] ? 0 : v);
  const P = Array.from({ length: rows + 1 }, () => new Array(cols + 1).fill(0));
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) P[y + 1][x + 1] = cur[y * cols + x] + P[y][x + 1] + P[y + 1][x] - P[y][x];
  const area = (r1, c1, r2, c2) => P[r2 + 1][c2 + 1] - P[r1][c2 + 1] - P[r2 + 1][c1] + P[r1][c1];
  const out = [];
  for (let r1 = 0; r1 < rows; r1++) for (let r2 = r1; r2 < rows; r2++) for (let c1 = 0; c1 < cols; c1++) for (let c2 = c1; c2 < cols; c2++) {
    if (area(r1, c1, r2, c2) !== target) continue;
    if (area(r1, c1, r1, c2) === 0 || area(r2, c1, r2, c2) === 0 || area(r1, c1, r2, c1) === 0 || area(r1, c2, r2, c2) === 0) continue;
    out.push({ r1, c1, r2, c2 });
  }
  return out;
}
export function pickHint(moves, rng = Math.random) {
  if (moves.length === 0) return null;
  const sorted = [...moves].sort((a, b) => (a.r2 - a.r1 + 1) * (a.c2 - a.c1 + 1) - (b.r2 - b.r1 + 1) * (b.c2 - b.c1 + 1));
  const pool = sorted.slice(0, Math.max(1, Math.ceil(sorted.length / 4)));
  return pool[Math.floor(rng() * pool.length)];
}
