export const BOARD_W = 11;
export const BOARD_H = 5;
export const PIECES = [
  { id: "A", color: "#f59e0b", cells: [[0, 0], [1, 0], [2, 0], [0, 1]] },
  { id: "B", color: "#ef4444", cells: [[1, 0], [0, 1], [1, 1], [0, 2], [1, 2]] },
  { id: "C", color: "#2563eb", cells: [[3, 0], [0, 1], [1, 1], [2, 1], [3, 1]] },
  { id: "D", color: "#f9a8d4", cells: [[1, 0], [0, 1], [1, 1], [2, 1], [3, 1]] },
  { id: "E", color: "#16a34a", cells: [[2, 0], [3, 0], [0, 1], [1, 1], [2, 1]] },
  { id: "F", color: "#f1f5f9", cells: [[0, 0], [1, 0], [1, 1]] },
  { id: "G", color: "#7dd3fc", cells: [[0, 0], [1, 0], [2, 0], [2, 1], [2, 2]] },
  { id: "H", color: "#db2777", cells: [[0, 0], [1, 0], [1, 1], [2, 1], [2, 2]] },
  { id: "I", color: "#facc15", cells: [[0, 0], [1, 0], [2, 0], [0, 1], [2, 1]] },
  { id: "J", color: "#6d28d9", cells: [[0, 0], [1, 0], [2, 0], [3, 0]] },
  { id: "K", color: "#84cc16", cells: [[0, 0], [1, 0], [0, 1], [1, 1]] },
  { id: "L", color: "#a8a29e", cells: [[1, 0], [0, 1], [1, 1], [2, 1], [1, 2]] }
];
export const PIECE_BY_ID = Object.fromEntries(PIECES.map((p) => [p.id, p]));
export const DIFFICULTIES = [
  { v: 1, label: "입문", preset: 9 },
  { v: 2, label: "쉬움", preset: 7 },
  { v: 3, label: "보통", preset: 5 },
  { v: 4, label: "어려움", preset: 3 }
];
export function normalize(cells) {
  const minX = Math.min(...cells.map((c) => c[0]));
  const minY = Math.min(...cells.map((c) => c[1]));
  return cells.map(([x, y]) => [x - minX, y - minY]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
}
export function orient(cells, rot, flip) {
  let out = cells.map(([x, y]) => flip ? [-x, y] : [x, y]);
  for (let i = 0; i < (rot % 4 + 4) % 4; i++) out = out.map(([x, y]) => [-y, x]);
  return normalize(out);
}
const key = (cells) => cells.map((c) => c.join(",")).join(";");
export function orientations(cells) {
  const seen = /* @__PURE__ */ new Map();
  for (const flip of [false, true]) for (let r = 0; r < 4; r++) {
    const o = orient(cells, r, flip);
    seen.set(key(o), o);
  }
  return [...seen.values()];
}
const ORIENTS = Object.fromEntries(PIECES.map((p) => [p.id, orientations(p.cells)]));
export const emptyBoard = () => Array.from({ length: BOARD_H }, () => Array(BOARD_W).fill(null));
export function boardFrom(placements) {
  const b = emptyBoard();
  for (const p of placements) for (const [x, y] of p.cells) b[y][x] = p.id;
  return b;
}
export const inBoard = (x, y) => x >= 0 && y >= 0 && x < BOARD_W && y < BOARD_H;
export function fits(board, cells) {
  return cells.every(([x, y]) => inBoard(x, y) && board[y][x] === null);
}
function shuffle(arr, rnd) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function hasDeadRegion(board) {
  const seen = emptyBoard().map((r) => r.map(() => false));
  for (let y = 0; y < BOARD_H; y++) for (let x = 0; x < BOARD_W; x++) {
    if (board[y][x] !== null || seen[y][x]) continue;
    let size = 0;
    const stack = [[x, y]];
    seen[y][x] = true;
    while (stack.length) {
      const [cx, cy] = stack.pop();
      size++;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = cx + dx, ny = cy + dy;
        if (inBoard(nx, ny) && board[ny][nx] === null && !seen[ny][nx]) {
          seen[ny][nx] = true;
          stack.push([nx, ny]);
        }
      }
    }
    if (size < 3) return true;
  }
  return false;
}
export function solve(board, pieces, rnd = Math.random, limit = 6e4) {
  const b = board.map((r) => [...r]);
  const out = [];
  let steps = 0;
  const order = shuffle(pieces, rnd);
  const orients = Object.fromEntries(order.map((id) => [id, shuffle(ORIENTS[id], rnd)]));
  const used = /* @__PURE__ */ new Set();
  const firstEmpty = () => {
    for (let x = 0; x < BOARD_W; x++) for (let y = 0; y < BOARD_H; y++) if (b[y][x] === null) return [x, y];
    return null;
  };
  const go = () => {
    if (++steps > limit) return false;
    const target = firstEmpty();
    if (!target) return used.size === order.length;
    const [tx, ty] = target;
    for (const id of order) {
      if (used.has(id)) continue;
      for (const o of orients[id]) {
        const [ax, ay] = o[0];
        const cells = o.map(([x, y]) => [x - ax + tx, y - ay + ty]);
        if (!fits(b, cells)) continue;
        for (const [x, y] of cells) b[y][x] = id;
        used.add(id);
        out.push({ id, cells });
        if (!hasDeadRegion(b) && go()) return true;
        if (steps > limit) return false;
        out.pop();
        used.delete(id);
        for (const [x, y] of cells) b[y][x] = null;
      }
    }
    return false;
  };
  return go() ? out : null;
}
const leftKey = (p) => {
  const minX = Math.min(...p.cells.map((c) => c[0]));
  const avgX = p.cells.reduce((s, c) => s + c[0], 0) / p.cells.length;
  return minX * 100 + avgX;
};
export function makePuzzle(difficulty) {
  const spec = DIFFICULTIES.find((d) => d.v === difficulty) ?? DIFFICULTIES[0];
  let solution = null;
  for (let tries = 0; !solution && tries < 50; tries++) solution = solve(emptyBoard(), PIECES.map((p) => p.id));
  if (!solution) throw new Error("퍼즐을 만들지 못했어요");
  const sorted = [...solution].sort((a, b) => leftKey(a) - leftKey(b));
  return { solution: sorted, preset: sorted.slice(0, spec.preset), remaining: sorted.slice(spec.preset) };
}
