export const BOARD_SIZES = [
  { key: "small", label: "작은 판", cols: 12, rows: 8 },
  { key: "normal", label: "기본 판", cols: 17, rows: 10 }
];
const WEIGHTS = [14.4, 15.8, 12.7, 11.2, 9.8, 8.9, 9.5, 10.7, 7.1];
const PAIR_CHANCE = 0.15;
function weighted(rng) {
  const total = WEIGHTS.reduce((a, b) => a + b, 0);
  let x = rng() * total;
  for (let i = 0; i < WEIGHTS.length; i++) {
    x -= WEIGHTS[i];
    if (x < 0) return i + 1;
  }
  return 9;
}
export function makeBoard(cols, rows, rng = Math.random) {
  const v = new Array(cols * rows).fill(0);
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const nb = [];
      if (x > 0) nb.push(v[y * cols + x - 1]);
      if (y > 0) nb.push(v[(y - 1) * cols + x]);
      v[y * cols + x] = nb.length > 0 && rng() < PAIR_CHANCE ? 10 - nb[Math.floor(rng() * nb.length)] : weighted(rng);
    }
  }
  for (let guard = 0; guard < 300; guard++) {
    const s = v.reduce((a, b) => a + b, 0);
    const need = (10 - s % 10) % 10;
    if (need === 0) break;
    const i = Math.floor(rng() * v.length);
    const nv = v[i] + need;
    if (nv <= 9) v[i] = nv;
    else if (v[i] - (10 - need) >= 1) v[i] = v[i] - (10 - need);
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
export function findMoves(vals, gone, cols, rows) {
  const cur = vals.map((v, i) => gone[i] ? 0 : v);
  const P = Array.from({ length: rows + 1 }, () => new Array(cols + 1).fill(0));
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) P[y + 1][x + 1] = cur[y * cols + x] + P[y][x + 1] + P[y + 1][x] - P[y][x];
  const area = (r1, c1, r2, c2) => P[r2 + 1][c2 + 1] - P[r1][c2 + 1] - P[r2 + 1][c1] + P[r1][c1];
  const out = [];
  for (let r1 = 0; r1 < rows; r1++) for (let r2 = r1; r2 < rows; r2++) for (let c1 = 0; c1 < cols; c1++) for (let c2 = c1; c2 < cols; c2++) {
    if (area(r1, c1, r2, c2) !== 10) continue;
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
