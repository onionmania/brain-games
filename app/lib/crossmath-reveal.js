export function revealCrossmath(puzzle) {
  const filled = {};
  const usedDock = {};
  const claimed = /* @__PURE__ */ new Set();
  for (const id of puzzle.blanks) {
    const value = puzzle.solution[id];
    filled[id] = value;
    const index = puzzle.dock.findIndex((n, i) => n === value && !claimed.has(i));
    if (index >= 0) {
      usedDock[id] = index;
      claimed.add(index);
    }
  }
  return { filled, usedDock };
}
