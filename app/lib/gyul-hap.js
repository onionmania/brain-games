export const SHAPES = ["●", "▲", "■"];
export const SHAPE_COLORS = ["#ef4444", "#facc15", "#3b82f6"];
export const SHAPE_COLOR_NAMES = ["Red", "Yellow", "Blue"];
export const BG_COLORS = ["#ffffff", "#9ca3af", "#111827"];
export const BG_COLOR_NAMES = ["White", "Gray", "Black"];
function allSameOrAllDifferent(a, b, c) {
  if (a === b && b === c) return true;
  if (a !== b && b !== c && a !== c) return true;
  return false;
}
export function isHap(a, b, c) {
  return allSameOrAllDifferent(a.shape, b.shape, c.shape) && allSameOrAllDifferent(a.shapeColor, b.shapeColor, c.shapeColor) && allSameOrAllDifferent(a.bgColor, b.bgColor, c.bgColor);
}
export function generateBoard() {
  const all = [];
  for (let s = 0; s < 3; s++)
    for (let c = 0; c < 3; c++)
      for (let b = 0; b < 3; b++)
        all.push({
          shape: s,
          shapeColor: c,
          bgColor: b
        });
  for (let i = all.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [all[i], all[j]] = [all[j], all[i]];
  }
  return all.slice(0, 9).map((c, i) => ({ ...c, id: i + 1 }));
}
export function findAllHaps(board) {
  const out = [];
  for (let i = 0; i < board.length; i++)
    for (let j = i + 1; j < board.length; j++)
      for (let k = j + 1; k < board.length; k++) {
        if (isHap(board[i], board[j], board[k])) {
          out.push([board[i].id, board[j].id, board[k].id]);
        }
      }
  return out;
}
export function generateSolvableBoard() {
  for (let i = 0; i < 50; i++) {
    const b = generateBoard();
    if (findAllHaps(b).length > 0) return b;
  }
  return generateBoard();
}
export function tripleKey(a, b, c) {
  return [a, b, c].sort((x, y) => x - y).join("-");
}
