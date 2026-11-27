export const DIR_LABEL = { 0: "북(↑)", 1: "동(→)", 2: "남(↓)", 3: "서(←)" };
export const DIR_ARROW = { 0: "↑", 1: "→", 2: "↓", 3: "←" };
export const DIR_DELTA = {
  0: { dx: 0, dy: -1 },
  1: { dx: 1, dy: 0 },
  2: { dx: 0, dy: 1 },
  3: { dx: -1, dy: 0 }
};
export const LEVEL_SIZE = { l1: 5, l2: 11, l3: 17, l4: 23 };
export const MAX_SIGHT = 5;
export const HINT_COLORS = [
  { hex: "#ef4444", name: "빨강" },
  { hex: "#3b82f6", name: "파랑" },
  { hex: "#22c55e", name: "초록" },
  { hex: "#eab308", name: "노랑" },
  { hex: "#a855f7", name: "보라" },
  { hex: "#f97316", name: "주황" }
];
const rand = (n) => Math.floor(Math.random() * n);
const pick = (arr) => arr[rand(arr.length)];
function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = rand(i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
export function rowLabel(y) {
  let s = "";
  let n = y;
  do {
    s = String.fromCharCode(65 + n % 26) + s;
    n = Math.floor(n / 26) - 1;
  } while (n >= 0);
  return s;
}
export const cellLabel = (x, y) => `${rowLabel(y - 1)}${x}`;
export function generateMaze(inner, hints) {
  const size = inner + 2;
  const cells = Array.from(
    { length: size },
    () => Array.from({ length: size }, () => ({ wall: true }))
  );
  const inBounds = (x, y) => x >= 1 && y >= 1 && x <= inner && y <= inner;
  const stack = [{ x: 1, y: 1 }];
  cells[1][1].wall = false;
  while (stack.length) {
    const cur = stack[stack.length - 1];
    const dirs = shuffle([
      { dx: 0, dy: -2 },
      { dx: 2, dy: 0 },
      { dx: 0, dy: 2 },
      { dx: -2, dy: 0 }
    ]);
    const next = dirs.map((d) => ({ x: cur.x + d.dx, y: cur.y + d.dy, dx: d.dx, dy: d.dy })).find((p) => inBounds(p.x, p.y) && cells[p.y][p.x].wall);
    if (!next) {
      stack.pop();
      continue;
    }
    cells[cur.y + next.dy / 2][cur.x + next.dx / 2].wall = false;
    cells[next.y][next.x].wall = false;
    stack.push({ x: next.x, y: next.y });
  }
  const loops = Math.max(1, Math.floor(inner * inner / 60));
  for (let i = 0; i < loops; i++) {
    const y = 1 + 2 * rand(Math.ceil(inner / 2));
    const x = 1 + 2 * rand(Math.ceil(inner / 2));
    const horizontal = Math.random() < 0.5;
    const wx = horizontal ? x + 1 : x;
    const wy = horizontal ? y : y + 1;
    const ax = horizontal ? x + 2 : x;
    const ay = horizontal ? y : y + 2;
    if (inBounds(wx, wy) && inBounds(ax, ay) && !cells[ay][ax].wall) cells[wy][wx].wall = false;
  }
  const open = [];
  const wallList = [];
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      if (cells[y][x].wall) {
        const touches = [
          [0, -1],
          [1, 0],
          [0, 1],
          [-1, 0]
        ].some(([dx, dy]) => {
          const nx = x + dx;
          const ny = y + dy;
          return nx >= 0 && ny >= 0 && nx < size && ny < size && !cells[ny][nx].wall;
        });
        if (touches) wallList.push({ x, y });
      } else open.push({ x, y });
    }
  const area = size * size;
  if (hints.coloredWalls) {
    const n = Math.max(2, Math.round(area * 0.05));
    for (const w of shuffle(wallList).slice(0, n)) cells[w.y][w.x].wallColor = pick(HINT_COLORS).hex;
  }
  if (hints.floorTiles) {
    const openPool = shuffle(open);
    const n = Math.max(2, Math.round(open.length * 0.18));
    for (const c of openPool.slice(0, n)) cells[c.y][c.x].floorColor = pick(HINT_COLORS).hex;
  }
  const base = { size, cells, start: open[0], dir: 0 };
  const vp = pickViewpoint(base);
  if (vp) {
    base.start = vp.start;
    base.dir = vp.dir;
  } else {
    base.start = pick(open);
    base.dir = rand(4);
  }
  return base;
}
const isWall = (m, x, y) => x < 0 || y < 0 || x >= m.size || y >= m.size || m.cells[y][x].wall;
export function viewSignature(m, x, y, dir) {
  const f = DIR_DELTA[dir];
  const l = DIR_DELTA[(dir + 3) % 4];
  const r = DIR_DELTA[(dir + 1) % 4];
  const desc = (cx2, cy2) => {
    if (isWall(m, cx2, cy2)) {
      const c = cx2 >= 0 && cy2 >= 0 && cx2 < m.size && cy2 < m.size ? m.cells[cy2][cx2].wallColor : void 0;
      return `W${c ?? "-"}`;
    }
    return `O${m.cells[cy2][cx2].floorColor ?? "-"}`;
  };
  const parts = [];
  let cx = x;
  let cy = y;
  for (let d = 0; d <= MAX_SIGHT; d++) {
    if (isWall(m, cx, cy)) {
      parts.push(`${d}|${desc(cx, cy)}`);
      break;
    }
    parts.push(
      `${d}|F${m.cells[cy][cx].floorColor ?? "-"}|L${desc(cx + l.dx, cy + l.dy)}|R${desc(cx + r.dx, cy + r.dy)}`
    );
    cx += f.dx;
    cy += f.dy;
  }
  return parts.join(";");
}
export function openAhead(m, x, y, dir) {
  const f = DIR_DELTA[dir];
  let n = 0;
  let cx = x + f.dx;
  let cy = y + f.dy;
  while (!isWall(m, cx, cy) && n < 20) {
    n++;
    cx += f.dx;
    cy += f.dy;
  }
  return n;
}
export function hasSideOpening(m, x, y, dir) {
  const f = DIR_DELTA[dir];
  const l = DIR_DELTA[(dir + 3) % 4];
  const r = DIR_DELTA[(dir + 1) % 4];
  let cx = x;
  let cy = y;
  for (let d = 0; d <= MAX_SIGHT; d++) {
    if (isWall(m, cx, cy)) return false;
    if (d > 0 && (!isWall(m, cx + l.dx, cy + l.dy) || !isWall(m, cx + r.dx, cy + r.dy))) return true;
    cx += f.dx;
    cy += f.dy;
  }
  return false;
}
export function pickViewpoint(m, exclude = /* @__PURE__ */ new Set()) {
  const all = [];
  const counts = /* @__PURE__ */ new Map();
  for (let y = 0; y < m.size; y++)
    for (let x = 0; x < m.size; x++) {
      if (m.cells[y][x].wall) continue;
      for (const d of [0, 1, 2, 3]) {
        const sig = viewSignature(m, x, y, d);
        counts.set(sig, (counts.get(sig) ?? 0) + 1);
        all.push({
          x,
          y,
          dir: d,
          sig,
          ahead: openAhead(m, x, y, d),
          side: hasSideOpening(m, x, y, d)
        });
      }
    }
  const unique = all.filter((c2) => counts.get(c2.sig) === 1 && !exclude.has(`${c2.x},${c2.y},${c2.dir}`));
  const withSide = unique.filter((c2) => c2.side && c2.ahead <= MAX_SIGHT);
  const best = withSide.filter((c2) => c2.ahead >= 2);
  const pool = best.length ? best : withSide.length ? withSide : unique.filter((c2) => c2.ahead >= 1 && c2.ahead <= MAX_SIGHT);
  if (!pool.length) return null;
  const c = pick(pool);
  return { start: { x: c.x, y: c.y }, dir: c.dir };
}
