export function creditedBlanks(puzzle, filled, hinted, credited) {
  return puzzle.blanks.filter((id) => !hinted.includes(id) && !credited.includes(id) && filled[id] === puzzle.solution[id]);
}
export function hintChoice(puzzle, id, usedDock, hinted) {
  const candidates = puzzle.dock.map((n, i) => n === puzzle.solution[id] ? i : -1).filter((i) => i >= 0);
  const free = candidates.find((i) => !Object.values(usedDock).includes(i));
  if (free != null) return { index: free, source: null };
  for (const [source, index] of Object.entries(usedDock)) {
    if (candidates.includes(index) && !hinted.includes(source)) return { index, source };
  }
  return null;
}
