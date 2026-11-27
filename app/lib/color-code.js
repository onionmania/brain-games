export const ROWS = 6;
export const COLS = 9;
export const COLORS = [
  { key: "red", label: "빨강", hex: "#ef4444" },
  { key: "orange", label: "주황", hex: "#f97316" },
  { key: "yellow", label: "노랑", hex: "#facc15" },
  { key: "green", label: "초록", hex: "#22c55e" },
  { key: "blue", label: "파랑", hex: "#3b82f6" },
  { key: "purple", label: "보라", hex: "#a855f7" }
];
export const COLOR_HEX = COLORS.reduce(
  (acc, c) => ({ ...acc, [c.key]: c.hex }),
  {}
);
function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
const NEIGHBORS = [
  [-1, -1],
  [-1, 0],
  [-1, 1],
  [0, -1],
  [0, 1],
  [1, -1],
  [1, 0],
  [1, 1]
];
function conflicts(board, r, c, color, rows, cols) {
  for (const [dr, dc] of NEIGHBORS) {
    const nr = r + dr, nc = c + dc;
    if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;
    if (board[nr][nc] === color) return true;
  }
  return false;
}
export function generateBoard(rows = ROWS, cols = COLS, colorCount = COLORS.length) {
  const grid = Array.from(
    { length: rows },
    () => Array.from({ length: cols }, () => null)
  );
  const keys = COLORS.slice(0, Math.max(4, Math.min(COLORS.length, colorCount))).map((c) => c.key);
  const solve = (idx) => {
    if (idx === rows * cols) return true;
    const r = Math.floor(idx / cols);
    const c = idx % cols;
    for (const color of shuffle(keys)) {
      if (conflicts(grid, r, c, color, rows, cols)) continue;
      grid[r][c] = color;
      if (solve(idx + 1)) return true;
      grid[r][c] = null;
    }
    return false;
  };
  solve(0);
  return grid;
}
export function rotateCard(card) {
  return [
    [card[1][0], card[0][0]],
    [card[1][1], card[0][1]]
  ];
}
export function rotateCardTimes(card, times) {
  let out = card;
  for (let i = 0; i < (times % 4 + 4) % 4; i++) out = rotateCard(out);
  return out;
}
export function extract2x2(board, row, col) {
  return [
    [board[row][col], board[row][col + 1]],
    [board[row + 1][col], board[row + 1][col + 1]]
  ];
}
export function pickTarget(board) {
  const rows = board.length;
  const cols = board[0].length;
  const row = Math.floor(Math.random() * (rows - 1));
  const col = Math.floor(Math.random() * (cols - 1));
  const original = extract2x2(board, row, col);
  const rotation = Math.floor(Math.random() * 4);
  return { card: rotateCardTimes(original, rotation), rotation, row, col };
}
export function sameCard(a, b) {
  for (let r = 0; r < 2; r++) for (let c = 0; c < 2; c++) if (a[r][c] !== b[r][c]) return false;
  return true;
}
export function isCorrectGuess(board, row, col, target) {
  const original = rotateCardTimes(target.card, 4 - target.rotation % 4);
  return sameCard(extract2x2(board, row, col), original);
}
let audioCtx = null;
function ctx() {
  if (typeof window === "undefined") return null;
  const AC = window.AudioContext ?? window.webkitAudioContext;
  if (!AC) return null;
  if (!audioCtx) audioCtx = new AC();
  return audioCtx;
}
function tone(freq, start, dur, gain = 0.08) {
  const ac = ctx();
  if (!ac) return;
  const t0 = ac.currentTime + start;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = "sine";
  osc.frequency.value = freq;
  g.gain.setValueAtTime(1e-4, t0);
  g.gain.exponentialRampToValueAtTime(gain, t0 + 0.02);
  g.gain.exponentialRampToValueAtTime(1e-4, t0 + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}
export function playSuccess() {
  tone(660, 0, 0.14);
  tone(880, 0.1, 0.18);
  tone(1180, 0.2, 0.22);
}
export function playError() {
  tone(220, 0, 0.18, 0.06);
  tone(160, 0.12, 0.26, 0.06);
}
export function matchesAnyRotation(board, row, col, card) {
  const area = extract2x2(board, row, col);
  for (let t = 0; t < 4; t++) if (sameCard(area, rotateCardTimes(card, t))) return true;
  return false;
}
export function countMatches(board, card) {
  let n = 0;
  for (let r = 0; r < board.length - 1; r++)
    for (let c = 0; c < board[0].length - 1; c++) if (matchesAnyRotation(board, r, c, card)) n++;
  return n;
}
export function sameCardAnyRotation(a, b) {
  for (let t = 0; t < 4; t++) if (sameCard(a, rotateCardTimes(b, t))) return true;
  return false;
}
export function pickUniqueTarget(board, allowRotation = true, exclude = []) {
  const rows = board.length;
  const cols = board[0]?.length ?? 0;
  if (rows < 2 || cols < 2) return null;
  const spots = [];
  for (let r = 0; r < rows - 1; r++) for (let c = 0; c < cols - 1; c++) spots.push([r, c]);
  for (const [row, col] of shuffle(spots)) {
    const original = extract2x2(board, row, col);
    if (countMatches(board, original) !== 1) continue;
    if (exclude.some((e) => sameCardAnyRotation(original, e))) continue;
    const rotation = allowRotation ? Math.floor(Math.random() * 4) : 0;
    return { card: rotateCardTimes(original, rotation), rotation, row, col };
  }
  return null;
}
export function generateBoardWithUniqueTarget(rows, cols, colorCount, allowRotation = true, exclude = []) {
  for (let i = 0; i < 40; i++) {
    const board2 = generateBoard(rows, cols, colorCount);
    const target = pickUniqueTarget(board2, allowRotation, exclude);
    if (target) return { board: board2, target };
  }
  for (let i = 0; i < 20; i++) {
    const board2 = generateBoard(rows, cols, colorCount);
    const target = pickUniqueTarget(board2, allowRotation);
    if (target) return { board: board2, target };
  }
  const board = generateBoard(rows, cols, colorCount);
  return { board, target: pickTarget(board) };
}
export function originalCard(target) {
  return rotateCardTimes(target.card, (4 - target.rotation % 4) % 4);
}
