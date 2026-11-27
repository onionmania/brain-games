function ri(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}
const SPECS = {
  l1: { slotsMin: 2, slotsMax: 2, leftMin: 1, leftMax: 1, valMin: 2, valMax: 20, targetMin: 3, targetMax: 8 },
  l2: { slotsMin: 3, slotsMax: 4, leftMin: 1, leftMax: 2, valMin: 2, valMax: 9, targetMin: 4, targetMax: 6 },
  l3: { slotsMin: 5, slotsMax: 6, leftMin: 2, leftMax: 3, valMin: 2, valMax: 12, targetMin: 5, targetMax: 8 },
  l4: { slotsMin: 7, slotsMax: 8, leftMin: 3, leftMax: 4, valMin: 2, valMax: 15, targetMin: 6, targetMax: 10 }
};
function pickUniqueValues(count, min, max) {
  const pool = [];
  for (let v = min; v <= max; v++) pool.push(v);
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, count);
}
export function generatePuzzle(difficulty) {
  const spec = SPECS[difficulty];
  for (let attempt = 0; attempt < 8e3; attempt++) {
    const total = ri(spec.slotsMin, spec.slotsMax);
    const leftMax = Math.min(spec.leftMax, total - 1);
    const leftMin = Math.min(spec.leftMin, leftMax);
    const leftCount = ri(leftMin, leftMax);
    const rightCount = total - leftCount;
    if (rightCount <= 0) continue;
    const values2 = pickUniqueValues(total, spec.valMin, spec.valMax);
    if (values2.length < total) continue;
    const targetTotal = ri(spec.targetMin, spec.targetMax);
    const allowUnused = total >= 4;
    const counts = Array(total).fill(0);
    if (!allowUnused) {
      for (let i = 0; i < total; i++) counts[i] = 1;
    }
    const remaining = targetTotal - counts.reduce((a, b) => a + b, 0);
    if (remaining < 0) continue;
    for (let k = 0; k < remaining; k++) {
      counts[Math.floor(Math.random() * total)] += 1;
    }
    let leftPieces = 0, rightPieces = 0;
    for (let i = 0; i < total; i++) {
      if (i < leftCount) leftPieces += counts[i];
      else rightPieces += counts[i];
    }
    if (leftPieces === 0 || rightPieces === 0) continue;
    let left = 0, right = 0;
    for (let i = 0; i < total; i++) {
      if (i < leftCount) left += values2[i] * counts[i];
      else right += values2[i] * counts[i];
    }
    if (left === right && left > 0) {
      return { multipliers: values2, leftCount, solution: counts, targetTotal };
    }
  }
  const values = pickUniqueValues(2, spec.valMin, spec.valMax);
  return {
    multipliers: values,
    leftCount: 1,
    solution: [values[1], values[0]],
    targetTotal: values[0] + values[1]
  };
}
export function plateWeight(mults, counts, start, end) {
  let s = 0;
  for (let i = start; i < end; i++) s += mults[i] * counts[i];
  return s;
}
