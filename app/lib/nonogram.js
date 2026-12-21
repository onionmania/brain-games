export const PICTURES = [
  // 5×5
  { name: "하트", color: "#ef4444", rows: [".#.#.", "#####", "#####", ".###.", "..#.."] },
  { name: "웃는 얼굴", color: "#f59e0b", rows: [".#.#.", ".#.#.", ".....", "#...#", "#####"] },
  { name: "더하기", color: "#3b82f6", rows: ["..#..", "..#..", "#####", "..#..", "..#.."] },
  { name: "나무", color: "#16a34a", rows: ["..#..", ".###.", "#####", "..#..", "..#.."] },
  { name: "화살표", color: "#8b5cf6", rows: ["..#..", ".###.", "#.#.#", "..#..", "..#.."] },
  { name: "컵", color: "#0ea5e9", rows: ["#####", "#####", ".###.", "..#..", ".###."] },
  { name: "배", color: "#0284c7", rows: ["..#..", "..##.", "..#..", "#####", ".###."] },
  { name: "집", color: "#ea580c", rows: ["..#..", ".###.", "#####", ".#.#.", ".###."] },
  { name: "사탕", color: "#ec4899", rows: ["#...#", "##.##", ".###.", "##.##", "#...#"] },
  { name: "버섯", color: "#dc2626", rows: [".###.", "#####", "#.#.#", ".###.", ".#.#."] },
  // 10×10
  {
    name: "하트",
    color: "#ef4444",
    rows: ["..........", ".##....##.", "####..####", "##########", "##########", ".########.", "..######..", "...####...", "....##....", ".........."]
  },
  {
    name: "고양이",
    color: "#f97316",
    rows: [".#......#.", ".##....##.", ".########.", "##.####.##", "##########", "###.##.###", ".########.", "..######..", "..#....#..", ".##....##."]
  },
  {
    name: "나무",
    color: "#16a34a",
    rows: ["....##....", "...####...", "..######..", "...####...", "..######..", ".########.", "##########", "....##....", "....##....", "..######.."]
  },
  {
    name: "물고기",
    color: "#0ea5e9",
    rows: ["..........", "...###...#", ".######.##", "##.#######", "##########", "##########", ".######.##", "...###...#", "..........", ".........."]
  },
  {
    name: "사과",
    color: "#dc2626",
    rows: [".....#....", "....#.....", "..##.###..", ".########.", "##########", "##########", "##########", ".########.", ".########.", "..##..##.."]
  },
  {
    name: "별",
    color: "#eab308",
    rows: ["....##....", "....##....", "...####...", "##########", "##########", ".########.", "..######..", ".###..###.", ".##....##.", "##......##"]
  },
  {
    name: "버섯",
    color: "#dc2626",
    rows: ["...####...", ".########.", "##..##..##", "##########", "#.######.#", "##########", "...#..#...", "...#..#...", "...####...", ".........."]
  },
  {
    name: "로켓",
    color: "#6366f1",
    rows: ["....##....", "...####...", "...####...", "...#..#...", "...####...", "...####...", "..######..", ".##.##.##.", "#...##...#", "....##...."]
  },
  {
    name: "웃는 얼굴",
    color: "#f59e0b",
    rows: ["..######..", ".########.", "##.####.##", "##.####.##", "##########", "##.####.##", "###....###", ".########.", "..######..", ".........."]
  },
  {
    name: "우산",
    color: "#8b5cf6",
    rows: ["....##....", "..######..", ".########.", "##########", "#.#.##.#.#", "....##....", "....##....", "....##....", ".#..##....", "..###....."]
  },
  {
    name: "집",
    color: "#ea580c",
    rows: ["....##....", "...####...", "..######..", ".########.", "##########", ".########.", ".##..#..#.", ".##..####.", ".##..####.", ".########."]
  }
];
export const toGrid = (rows) => rows.map((r) => [...r].map((ch) => ch === "#"));
export function lineClue(line) {
  const out = [];
  let run = 0;
  for (const v of line) {
    if (v) run++;
    else if (run) {
      out.push(run);
      run = 0;
    }
  }
  if (run) out.push(run);
  return out.length ? out : [0];
}
export function clues(g) {
  const h = g.length;
  const w = g[0].length;
  return {
    rows: g.map(lineClue),
    cols: Array.from({ length: w }, (_, c) => lineClue(Array.from({ length: h }, (_2, r) => g[r][c])))
  };
}
export function solveLine(clue, cells) {
  const L = cells.length;
  const blocks = clue[0] === 0 ? [] : clue;
  const canFill = Array(L).fill(false);
  const canEmpty = Array(L).fill(false);
  const path = Array(L).fill(0);
  let any = false;
  const rest = [];
  for (let i = blocks.length - 1, s = 0; i >= 0; i--) {
    s += blocks[i] + (i < blocks.length - 1 ? 1 : 0);
    rest[i] = s;
  }
  const rec = (bi, pos) => {
    if (bi === blocks.length) {
      for (let i = pos; i < L; i++) if (cells[i] === 1) return;
      for (let i = pos; i < L; i++) path[i] = 0;
      any = true;
      for (let i = 0; i < L; i++) (path[i] ? canFill : canEmpty)[i] = true;
      return;
    }
    const len = blocks[bi];
    for (let s = pos; s + rest[bi] <= L; s++) {
      if (s > pos && cells[s - 1] === 1) break;
      let ok = true;
      for (let k = s; k < s + len; k++) if (cells[k] === 0) {
        ok = false;
        break;
      }
      if (!ok) continue;
      if (s + len < L && cells[s + len] === 1) continue;
      for (let k = pos; k < s; k++) path[k] = 0;
      for (let k = s; k < s + len; k++) path[k] = 1;
      if (s + len < L) path[s + len] = 0;
      rec(bi + 1, Math.min(L, s + len + 1));
    }
  };
  rec(0, 0);
  if (!any) return null;
  return cells.map((v, i) => canFill[i] && !canEmpty[i] ? 1 : !canFill[i] && canEmpty[i] ? 0 : v);
}
export function lineSolve(rowClues, colClues) {
  const h = rowClues.length;
  const w = colClues.length;
  const g = Array.from({ length: h }, () => Array(w).fill(-1));
  let changed = true;
  while (changed) {
    changed = false;
    for (let r = 0; r < h; r++) {
      const res = solveLine(rowClues[r], g[r]);
      if (!res) return null;
      for (let c = 0; c < w; c++) if (res[c] !== g[r][c]) {
        g[r][c] = res[c];
        changed = true;
      }
    }
    for (let c = 0; c < w; c++) {
      const col = g.map((row) => row[c]);
      const res = solveLine(colClues[c], col);
      if (!res) return null;
      for (let r = 0; r < h; r++) if (res[r] !== g[r][c]) {
        g[r][c] = res[r];
        changed = true;
      }
    }
  }
  if (g.some((row) => row.includes(-1))) return null;
  return g.map((row) => row.map((v) => v === 1));
}
export const DIFFS = [
  { key: "beginner", label: "입문", size: 5, desc: "5×5" },
  { key: "easy", label: "쉬움", size: 7, desc: "7×7" },
  { key: "normal", label: "보통", size: 10, desc: "10×10" },
  { key: "hard", label: "어려움", size: 15, desc: "15×15" }
];
const RANDOM_COLORS = ["#6366f1", "#0ea5e9", "#10b981", "#f59e0b", "#ec4899", "#8b5cf6"];
export const solvablePictures = (size) => PICTURES.filter((p) => p.rows.length === size).filter((p) => {
  const c = clues(toGrid(p.rows));
  return lineSolve(c.rows, c.cols) !== null;
});
function randomPuzzle(size, r) {
  for (let t = 0; ; t++) {
    const dens = Math.min(0.72, 0.56 + t * 4e-3);
    const g = Array.from({ length: size }, () => Array.from({ length: size }, () => r() < dens));
    const c = clues(g);
    if (c.rows.some((x) => x[0] === 0) || c.cols.some((x) => x[0] === 0)) continue;
    if (lineSolve(c.rows, c.cols)) {
      return { id: "r" + Math.floor(r() * 1e9), size, solution: g, rows: c.rows, cols: c.cols, name: null, color: RANDOM_COLORS[Math.floor(r() * RANDOM_COLORS.length)] };
    }
  }
}
export function makeNono(diff, used = [], r = Math.random) {
  const size = DIFFS.find((d) => d.key === diff).size;
  const pics = solvablePictures(size).filter((p) => !used.includes(`${size}:${p.name}`));
  if (pics.length && r() < 0.8) {
    const p = pics[Math.floor(r() * pics.length)];
    const g = toGrid(p.rows);
    const c = clues(g);
    return { id: `${size}:${p.name}`, size, solution: g, rows: c.rows, cols: c.cols, name: p.name, color: p.color };
  }
  return randomPuzzle(size, r);
}
export function matchesClues(g, rows, cols) {
  const c = clues(g);
  return c.rows.every((x, i) => x.join() === rows[i].join()) && c.cols.every((x, i) => x.join() === cols[i].join());
}
