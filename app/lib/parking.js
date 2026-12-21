export const N = 6;
export const EXIT_ROW = 2;
export function parse(board) {
  const seen = /* @__PURE__ */ new Map();
  [...board].forEach((ch, i) => {
    if (ch === "o" || ch === ".") return;
    if (!seen.has(ch)) seen.set(ch, []);
    seen.get(ch).push(i);
  });
  const cars = [];
  for (const [id, cells] of seen) {
    const r0 = Math.floor(cells[0] / N);
    const c0 = cells[0] % N;
    const horiz = cells.length > 1 && cells[1] - cells[0] === 1;
    cars.push({ id, row: r0, col: c0, len: cells.length, horiz });
  }
  cars.sort((a, b) => a.id === "A" ? -1 : b.id === "A" ? 1 : a.id < b.id ? -1 : 1);
  return cars;
}
export function occupancy(cars, skip = -1) {
  const g = new Int8Array(N * N).fill(-1);
  cars.forEach((c, k) => {
    if (k === skip) return;
    for (let t = 0; t < c.len; t++) g[(c.row + (c.horiz ? 0 : t)) * N + c.col + (c.horiz ? t : 0)] = k;
  });
  return g;
}
export function range(cars, k) {
  const g = occupancy(cars, k);
  const c = cars[k];
  let lo = c.horiz ? c.col : c.row;
  let hi = lo;
  const free = (p) => (c.horiz ? g[c.row * N + p] : g[p * N + c.col]) === -1;
  while (lo - 1 >= 0 && free(lo - 1)) lo--;
  while (hi + c.len < N && free(hi + c.len)) hi++;
  return [lo, hi];
}
export const key = (cars) => cars.map((c) => c.horiz ? c.col : c.row).join("");
export const isSolved = (cars) => cars[0].col === N - 2;
function moved(cars, k, pos) {
  return cars.map((c, i) => i !== k ? c : c.horiz ? { ...c, col: pos } : { ...c, row: pos });
}
export function neighbors(cars) {
  const out = [];
  cars.forEach((c, k) => {
    const [lo, hi] = range(cars, k);
    const cur = c.horiz ? c.col : c.row;
    for (let p = lo; p <= hi; p++) if (p !== cur) out.push({ k, pos: p, next: moved(cars, k, p) });
  });
  return out;
}
export function solve(cars, limit = 3e5) {
  const start = key(cars);
  const prev = /* @__PURE__ */ new Map([[start, null]]);
  const states = /* @__PURE__ */ new Map([[start, cars]]);
  let frontier = [cars];
  while (frontier.length) {
    const nxt = [];
    for (const s of frontier) {
      const sk = key(s);
      if (isSolved(s)) {
        const path = [];
        let cur = sk;
        while (prev.get(cur)) {
          const p = prev.get(cur);
          path.unshift({ k: p.k, pos: p.pos });
          cur = p.from;
        }
        return path;
      }
      for (const nb of neighbors(s)) {
        const nk = key(nb.next);
        if (prev.has(nk)) continue;
        prev.set(nk, { from: sk, k: nb.k, pos: nb.pos });
        states.set(nk, nb.next);
        nxt.push(nb.next);
      }
      if (prev.size > limit) return null;
    }
    frontier = nxt;
  }
  return null;
}
export function toBoard(cars) {
  const b = Array(N * N).fill("o");
  cars.forEach((c) => {
    for (let t = 0; t < c.len; t++) b[(c.row + (c.horiz ? 0 : t)) * N + c.col + (c.horiz ? t : 0)] = c.id;
  });
  return b.join("");
}
