export const DIRS = ["xp", "xm", "yp", "ym"];
export const DIR_DELTA = { xp: [1, 0], xm: [-1, 0], yp: [0, 1], ym: [0, -1] };
export function parseLevel(level) {
  const h = level.rows.length;
  const w = Math.max(...level.rows.map((r) => r.length));
  let start = { x: -1, y: -1 };
  let goal = { x: -1, y: -1 };
  const tiles = [];
  for (let y = 0; y < h; y++) {
    const row = [];
    for (let x = 0; x < w; x++) {
      const c = level.rows[y][x] ?? ".";
      if (c === "S") {
        start = { x, y };
        row.push("o");
      } else if (c === "G") {
        goal = { x, y };
        row.push("G");
      } else if (c === "o") row.push("o");
      else if (c === "f") row.push("f");
      else row.push(null);
    }
    tiles.push(row);
  }
  return { w, h, tiles, start, goal };
}
export function cells(s) {
  if (s.o === 0) return [[s.x, s.y]];
  if (s.o === 1) return [[s.x, s.y], [s.x + 1, s.y]];
  return [[s.x, s.y], [s.x, s.y + 1]];
}
export function roll(s, d) {
  const { x, y, o } = s;
  if (o === 0) {
    if (d === "xp") return { x: x + 1, y, o: 1 };
    if (d === "xm") return { x: x - 2, y, o: 1 };
    if (d === "yp") return { x, y: y + 1, o: 2 };
    return { x, y: y - 2, o: 2 };
  }
  if (o === 1) {
    if (d === "xp") return { x: x + 2, y, o: 0 };
    if (d === "xm") return { x: x - 1, y, o: 0 };
    if (d === "yp") return { x, y: y + 1, o: 1 };
    return { x, y: y - 1, o: 1 };
  }
  if (d === "xp") return { x: x + 1, y, o: 2 };
  if (d === "xm") return { x: x - 1, y, o: 2 };
  if (d === "yp") return { x, y: y + 2, o: 0 };
  return { x, y: y - 1, o: 0 };
}
const tileAt = (b, x, y) => x < 0 || y < 0 || x >= b.w || y >= b.h ? null : b.tiles[y][x];
export function judge(b, s) {
  for (const [cx, cy] of cells(s)) if (!tileAt(b, cx, cy)) return "fall";
  if (s.o === 0) {
    const t = tileAt(b, s.x, s.y);
    if (t === "f") return "break";
    if (t === "G") return "win";
  }
  return "ok";
}
export function planFall(b, to) {
  const cs = cells(to);
  const on = cs.map(([x, y]) => !!tileAt(b, x, y));
  if (cs.length !== 2 || on[0] === on[1]) return { mode: "open" };
  const sg = on[0] ? 1 : -1;
  return to.o === 1 ? { mode: "edge", axis: "y", e: to.x + 1, sg } : { mode: "edge", axis: "x", e: to.y + 1, sg };
}
export const startState = (b) => ({ x: b.start.x, y: b.start.y, o: 0 });
const key = (s) => (s.y * 64 + s.x + 8) * 3 + s.o;
export function solve(b, from = startState(b)) {
  const seen = /* @__PURE__ */ new Map();
  const k0 = key(from);
  seen.set(k0, { prev: -1, d: null, s: from });
  const queue = [from];
  for (let qi = 0; qi < queue.length; qi++) {
    const cur = queue[qi];
    const ck = key(cur);
    for (const d of DIRS) {
      const nx = roll(cur, d);
      const r = judge(b, nx);
      if (r === "fall" || r === "break") continue;
      const nk = key(nx);
      if (seen.has(nk)) continue;
      seen.set(nk, { prev: ck, d, s: nx });
      if (r === "win") {
        const path = [];
        let k = nk;
        while (seen.get(k).prev !== -1) {
          path.push(seen.get(k).d);
          k = seen.get(k).prev;
        }
        return path.reverse();
      }
      queue.push(nx);
    }
  }
  return null;
}
export const DIFFS = [
  { key: "intro", label: "입문", desc: "넓은 길 · 5~9번", w: 7, h: 6, tiles: [20, 32], moves: [5, 9], fragile: [0, 0], mustMatter: false },
  { key: "easy", label: "쉬움", desc: "조금 구불구불 · 9~14번", w: 9, h: 7, tiles: [26, 42], moves: [9, 14], fragile: [0, 0], mustMatter: false },
  { key: "normal", label: "보통", desc: "약한 칸 등장 · 13~21번", w: 11, h: 8, tiles: [34, 56], moves: [13, 21], fragile: [3, 6], mustMatter: false },
  { key: "hard", label: "어려움", desc: "약한 칸 많음 · 20~34번", w: 13, h: 9, tiles: [44, 74], moves: [20, 34], fragile: [6, 12], mustMatter: true }
];
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = a + 1831565813 >>> 0;
    let t = a;
    t = Math.imul(t ^ t >>> 15, t | 1);
    t ^= t + Math.imul(t ^ t >>> 7, t | 61);
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
const ri = (r, a, b) => a + Math.floor(r() * (b - a + 1));
function carve(d, r) {
  const g = Array.from({ length: d.h }, () => Array(d.w).fill(false));
  const put = (x0, y0, w, h) => {
    for (let y = Math.max(0, y0); y < Math.min(d.h, y0 + h); y++) for (let x = Math.max(0, x0); x < Math.min(d.w, x0 + w); x++) g[y][x] = true;
  };
  const count = () => g.flat().filter(Boolean).length;
  const first = ri(r, 2, 3);
  put(ri(r, 0, Math.max(0, d.w - first - 4)), ri(r, 0, Math.max(0, d.h - first - 3)), first, first);
  for (let guard = 0; guard < 80 && count() < d.tiles[1]; guard++) {
    const open = [];
    for (let y = 0; y < d.h; y++) for (let x = 0; x < d.w; x++) if (g[y][x]) open.push([x, y]);
    const [ax, ay] = open[ri(r, 0, open.length - 1)];
    const wide = d.key === "intro" || d.key === "easy" ? ri(r, 2, 3) : ri(r, 1, 3);
    const len = ri(r, 2, d.key === "intro" ? 4 : 6);
    const dir = ri(r, 0, 3);
    if (dir === 0) put(ax + 1, ay - ri(r, 0, wide - 1), len, wide);
    else if (dir === 1) put(ax - len, ay - ri(r, 0, wide - 1), len, wide);
    else if (dir === 2) put(ax - ri(r, 0, wide - 1), ay + 1, wide, len);
    else put(ax - ri(r, 0, wide - 1), ay - len, wide, len);
    if (count() >= d.tiles[0] && r() < 0.12) break;
  }
  const n = count();
  return n >= d.tiles[0] && n <= d.tiles[1] ? g : null;
}
function distances(b, from) {
  const seen = /* @__PURE__ */ new Map();
  const dist = /* @__PURE__ */ new Map();
  seen.set(key(from), 0);
  const q = [from];
  for (let i = 0; i < q.length; i++) {
    const cur = q[i];
    const dc = seen.get(key(cur));
    for (const d of DIRS) {
      const nx = roll(cur, d);
      const r = judge(b, nx);
      if (r === "fall" || r === "break") continue;
      const nk = key(nx);
      if (seen.has(nk)) continue;
      seen.set(nk, dc + 1);
      if (nx.o === 0) {
        const ck = nx.y * 64 + nx.x;
        if (!dist.has(ck)) dist.set(ck, dc + 1);
      }
      q.push(nx);
    }
  }
  return dist;
}
const toRows = (b) => b.tiles.map((row, y) => row.map((t, x) => b.start.x === x && b.start.y === y ? "S" : t === "G" ? "G" : t === "f" ? "f" : t === "o" ? "o" : ".").join(""));
export function makePuzzle(diff, seed) {
  const d = DIFFS.find((x) => x.key === diff);
  const r = mulberry32(seed * 7919 + diff.length * 104729);
  for (let attempt = 0; attempt < 600; attempt++) {
    const g = carve(d, r);
    if (!g) continue;
    const cellsList = [];
    g.forEach((row, y) => row.forEach((v, x) => v && cellsList.push([x, y])));
    const [sx, sy] = cellsList[ri(r, 0, cellsList.length - 1)];
    const base = {
      w: d.w,
      h: d.h,
      tiles: g.map((row) => row.map((v) => v ? "o" : null)),
      start: { x: sx, y: sy },
      goal: { x: -1, y: -1 }
    };
    const dist = distances(base, { x: sx, y: sy, o: 0 });
    const goals = [];
    const lo = d.mustMatter ? Math.max(8, d.moves[0] - 8) : d.moves[0];
    dist.forEach((m, ck) => {
      if (m >= lo && m <= d.moves[1]) goals.push([ck % 64, Math.floor(ck / 64)]);
    });
    if (!goals.length) continue;
    const [gx, gy] = goals[ri(r, 0, goals.length - 1)];
    base.tiles[gy][gx] = "G";
    base.goal = { x: gx, y: gy };
    const plain = solve(base);
    if (!plain) continue;
    const finish = (b) => {
      const path = solve(b);
      if (!path || path.length < d.moves[0] || path.length > d.moves[1]) return null;
      const rows2 = toRows(b);
      return { level: { name: `${d.label} ${seed}`, rows: rows2 }, board: parseLevel({ name: "", rows: rows2 }), min: path.length, seed, diff };
    };
    if (d.fragile[1] === 0) {
      const p = finish(base);
      if (p) return p;
      continue;
    }
    const onPath = [];
    {
      let cur = startState(base);
      for (const dd of plain) {
        cur = roll(cur, dd);
        if (cur.o === 0 && !(cur.x === gx && cur.y === gy)) onPath.push([cur.x, cur.y]);
      }
    }
    for (let t = 0; t < 40; t++) {
      const b = { ...base, tiles: base.tiles.map((row) => row.slice()) };
      const want = ri(r, d.fragile[0], d.fragile[1]);
      let placed = 0;
      const onWant = onPath.length ? Math.min(onPath.length, d.mustMatter ? ri(r, 1, 3) : ri(r, 0, 1), want) : 0;
      for (let guard = 0; guard < 40 && placed < onWant; guard++) {
        const [fx, fy] = onPath[ri(r, 0, onPath.length - 1)];
        if (b.tiles[fy][fx] !== "o" || fx === sx && fy === sy) continue;
        b.tiles[fy][fx] = "f";
        placed++;
      }
      for (let guard = 0; guard < 200 && placed < want; guard++) {
        const [fx, fy] = cellsList[ri(r, 0, cellsList.length - 1)];
        if (b.tiles[fy][fx] !== "o" || fx === sx && fy === sy) continue;
        b.tiles[fy][fx] = "f";
        placed++;
      }
      const p = finish(b);
      if (!p) continue;
      if (d.mustMatter && p.min < plain.length + 2) continue;
      return p;
    }
  }
  const rows = ["ooooo", "oSooo", "ooooo", "oooGo"];
  const board = parseLevel({ name: "", rows });
  return { level: { name: "기본", rows }, board, min: solve(board).length, seed, diff };
}
