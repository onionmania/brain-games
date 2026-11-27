const S = Math.SQRT2;
const C = {
  lt1: "oklch(0.7 0.2 25)",
  lt2: "oklch(0.75 0.18 145)",
  mt: "oklch(0.78 0.18 75)",
  st1: "oklch(0.72 0.18 285)",
  st2: "oklch(0.72 0.18 195)",
  sq: "oklch(0.78 0.18 55)",
  par: "oklch(0.7 0.18 330)"
};
export const PIECES = [
  {
    id: "lt1",
    label: "Large Triangle",
    color: C.lt1,
    size: 4,
    base: [[0, 0], [2, 0], [0, 2]]
  },
  {
    id: "lt2",
    label: "Large Triangle",
    color: C.lt2,
    size: 4,
    base: [[0, 0], [2, 0], [0, 2]]
  },
  {
    id: "mt",
    label: "Medium Triangle",
    color: C.mt,
    size: 2,
    base: [[0, 0], [S, 0], [0, S]]
  },
  {
    id: "sq",
    label: "Square",
    color: C.sq,
    size: 2,
    base: [[0, 0], [1, 0], [1, 1], [0, 1]]
  },
  {
    id: "par",
    label: "Parallelogram",
    color: C.par,
    size: 2,
    base: [[0, 0], [S, 0], [S + S / 2, S / 2], [S / 2, S / 2]],
    allowFlip: true
  },
  {
    id: "st1",
    label: "Small Triangle",
    color: C.st1,
    size: 1,
    base: [[0, 0], [1, 0], [0, 1]]
  },
  {
    id: "st2",
    label: "Small Triangle",
    color: C.st2,
    size: 1,
    base: [[0, 0], [1, 0], [0, 1]]
  }
];
const EPS = 1e-4;
function rotate(p, angle) {
  const c = Math.cos(angle), s = Math.sin(angle);
  return [p[0] * c - p[1] * s, p[0] * s + p[1] * c];
}
function transformPiece(base, angle, tx, ty, flip) {
  return base.map((v) => {
    const f = flip ? [-v[0], v[1]] : v;
    const r = rotate(f, angle);
    return [r[0] + tx, r[1] + ty];
  });
}
function sharedEdgeLength(A, B) {
  let total = 0;
  for (let i = 0; i < A.length; i++) {
    const a1 = A[i], a2 = A[(i + 1) % A.length];
    const ax = a2[0] - a1[0], ay = a2[1] - a1[1];
    const aLen = Math.hypot(ax, ay);
    if (aLen < EPS) continue;
    const dx = ax / aLen, dy = ay / aLen;
    const nx = -dy, ny = dx;
    for (let j = 0; j < B.length; j++) {
      const b1 = B[j], b2 = B[(j + 1) % B.length];
      const bx = b2[0] - b1[0], by = b2[1] - b1[1];
      const bLen = Math.hypot(bx, by);
      if (bLen < EPS) continue;
      const cross = bx * dy - by * dx;
      if (Math.abs(cross) > EPS) continue;
      const offset = (b1[0] - a1[0]) * nx + (b1[1] - a1[1]) * ny;
      if (Math.abs(offset) > EPS) continue;
      const ta1 = 0, ta2 = aLen;
      const tb1 = (b1[0] - a1[0]) * dx + (b1[1] - a1[1]) * dy;
      const tb2 = (b2[0] - a1[0]) * dx + (b2[1] - a1[1]) * dy;
      const lo = Math.max(Math.min(ta1, ta2), Math.min(tb1, tb2));
      const hi = Math.min(Math.max(ta1, ta2), Math.max(tb1, tb2));
      const overlap = hi - lo;
      if (overlap > EPS) total += overlap;
    }
  }
  return total;
}
function ensureCCW(poly) {
  let a = 0;
  for (let i = 0; i < poly.length; i++) {
    const [x1, y1] = poly[i];
    const [x2, y2] = poly[(i + 1) % poly.length];
    a += x1 * y2 - x2 * y1;
  }
  return a >= 0 ? poly : poly.slice().reverse();
}
function polygonArea(poly) {
  if (poly.length < 3) return 0;
  let a = 0;
  for (let i = 0; i < poly.length; i++) {
    const [x1, y1] = poly[i];
    const [x2, y2] = poly[(i + 1) % poly.length];
    a += x1 * y2 - x2 * y1;
  }
  return Math.abs(a) / 2;
}
function clipPolygon(subject, clip) {
  let output = subject.slice();
  for (let i = 0; i < clip.length; i++) {
    if (output.length === 0) break;
    const input = output;
    output = [];
    const [ax, ay] = clip[i];
    const [bx, by] = clip[(i + 1) % clip.length];
    const ex = bx - ax, ey = by - ay;
    const sideOf = (p) => ex * (p[1] - ay) - ey * (p[0] - ax);
    const intersect = (p1, p2) => {
      const dx = p2[0] - p1[0], dy = p2[1] - p1[1];
      const denom = ex * dy - ey * dx;
      if (Math.abs(denom) < 1e-12) return p1;
      const t = (ex * (p1[1] - ay) - ey * (p1[0] - ax)) / -denom;
      return [p1[0] + t * dx, p1[1] + t * dy];
    };
    for (let j = 0; j < input.length; j++) {
      const curr = input[j];
      const prev = input[(j + input.length - 1) % input.length];
      const cs = sideOf(curr), ps = sideOf(prev);
      const cIn = cs >= -EPS, pIn = ps >= -EPS;
      if (cIn) {
        if (!pIn) output.push(intersect(prev, curr));
        output.push(curr);
      } else if (pIn) {
        output.push(intersect(prev, curr));
      }
    }
  }
  return output;
}
function hasInteriorOverlap(A, B) {
  const inter = clipPolygon(ensureCCW(A), ensureCCW(B));
  return polygonArea(inter) > 1e-3;
}
function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function tryPlacement(piece, placed, vary = false) {
  const angles = [0, 1, 2, 3, 4, 5, 6, 7].map((k) => k * Math.PI / 4);
  const flips = piece.allowFlip ? [false, true] : [false];
  const seen = /* @__PURE__ */ new Set();
  const candidates = [];
  for (const ep of placed) {
    for (const [ex, ey] of ep.points) {
      for (let pa = 0; pa < piece.base.length; pa++) {
        for (const angle of angles) {
          for (const flip of flips) {
            const tmp = transformPiece(piece.base, angle, 0, 0, flip);
            const tx = ex - tmp[pa][0];
            const ty = ey - tmp[pa][1];
            const pts = transformPiece(piece.base, angle, tx, ty, flip);
            const key = pts.map(([x, y]) => `${Math.round(x * 1e3)},${Math.round(y * 1e3)}`).sort().join("|");
            if (seen.has(key)) continue;
            seen.add(key);
            let ok = true;
            let totalShared = 0;
            for (const op of placed) {
              if (hasInteriorOverlap(pts, op.points)) {
                ok = false;
                break;
              }
              totalShared += sharedEdgeLength(pts, op.points);
            }
            if (!ok) continue;
            if (totalShared < EPS) continue;
            candidates.push({ pts, score: totalShared, key });
          }
        }
      }
    }
  }
  if (candidates.length === 0) return null;
  candidates.sort((a, b) => b.score - a.score);
  const best = candidates[0].score;
  const threshold = vary ? best * 0.4 : best - 0.05;
  const top = candidates.filter((c) => c.score >= threshold);
  const pick = top[Math.floor(Math.random() * top.length)];
  return {
    id: piece.id,
    label: piece.label,
    color: piece.color,
    size: piece.size,
    points: pick.pts
  };
}
export function generateShape(maxRestarts = 80) {
  for (let attempt = 0; attempt < maxRestarts; attempt++) {
    const order = shuffle(PIECES).sort((a, b) => b.size - a.size);
    const placed2 = [];
    const first = order[0];
    const angle = Math.floor(Math.random() * 8) * Math.PI / 4;
    placed2.push({
      id: first.id,
      label: first.label,
      color: first.color,
      size: first.size,
      points: transformPiece(first.base, angle, 0, 0, false)
    });
    let failed = false;
    for (let i = 1; i < order.length; i++) {
      const useVary = i === 1 && order[i].size === 4 && order[0].size === 4;
      const next = tryPlacement(order[i], placed2, useVary);
      if (!next) {
        failed = true;
        break;
      }
      placed2.push(next);
    }
    if (failed) continue;
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (const p of placed2) {
      for (const [x2, y] of p.points) {
        if (x2 < minX) minX = x2;
        if (y < minY) minY = y;
        if (x2 > maxX) maxX = x2;
        if (y > maxY) maxY = y;
      }
    }
    const pad = 0.6;
    const vb = `${minX - pad} ${minY - pad} ${maxX - minX + pad * 2} ${maxY - minY + pad * 2}`;
    return { pieces: placed2, viewBox: vb };
  }
  let x = 0;
  const placed = PIECES.map((p) => {
    const pts = transformPiece(p.base, 0, x, 0, false);
    x += 2.2;
    return { id: p.id, label: p.label, color: p.color, size: p.size, points: pts };
  });
  return { pieces: placed, viewBox: `-0.5 -0.5 ${x + 0.5} 3` };
}
export function pointsToSvg(pts) {
  return pts.map(([x, y]) => `${x.toFixed(4)},${y.toFixed(4)}`).join(" ");
}
function color(id) {
  return C[id];
}
function P(id, label, size, points) {
  return { id, label, color: color(id), size, points };
}
function presetRectangle() {
  const pieces = [
    // Left 2x2 square (0,0)-(2,2): two large triangles split along the main diagonal.
    P("lt1", "Large Triangle", 4, [[0, 0], [2, 0], [2, 2]]),
    P("lt2", "Large Triangle", 4, [[0, 0], [2, 2], [0, 2]]),
    // Right 2x2 square (2,0)-(4,2):
    P("mt", "Medium Triangle", 2, [[2, 0], [4, 0], [3, 1]]),
    P("st1", "Small Triangle", 1, [[2, 0], [3, 1], [2, 1]]),
    P("sq", "Square", 2, [[2, 1], [3, 1], [3, 2], [2, 2]]),
    P("par", "Parallelogram", 2, [[3, 1], [4, 0], [4, 1], [3, 2]]),
    P("st2", "Small Triangle", 1, [[3, 2], [4, 2], [4, 1]])
  ];
  const pad = 0.6;
  return { pieces, viewBox: `${-pad} ${-pad} ${4 + pad * 2} ${2 + pad * 2}` };
}
function presetSquare() {
  const pieces = [
    P("lt1", "Large Triangle", 4, [[0, 0], [4, 0], [2, 2]]),
    P("lt2", "Large Triangle", 4, [[0, 0], [2, 2], [0, 4]]),
    P("mt", "Medium Triangle", 2, [[4, 4], [4, 2], [2, 4]]),
    P("st2", "Small Triangle", 1, [[0, 4], [1, 3], [2, 4]]),
    P("sq", "Square", 2, [[2, 2], [3, 3], [2, 4], [1, 3]]),
    P("st1", "Small Triangle", 1, [[2, 2], [3, 3], [3, 1]]),
    P("par", "Parallelogram", 2, [[4, 0], [4, 2], [3, 3], [3, 1]])
  ];
  const pad = 0.6;
  return { pieces, viewBox: `${-pad} ${-pad} ${4 + pad * 2} ${4 + pad * 2}` };
}
function presetTriangle() {
  const pieces = [
    P("lt1", "Large Triangle", 4, [[0, 4], [4, 4], [2, 2]]),
    P("lt2", "Large Triangle", 4, [[4, 4], [8, 4], [6, 2]]),
    P("mt", "Medium Triangle", 2, [[2, 2], [4, 4], [4, 2]]),
    P("sq", "Square", 2, [[4, 2], [5, 1], [6, 2], [5, 3]]),
    P("st1", "Small Triangle", 1, [[4, 4], [5, 3], [4, 2]]),
    P("st2", "Small Triangle", 1, [[4, 0], [5, 1], [3, 1]]),
    P("par", "Parallelogram", 2, [[2, 2], [3, 1], [5, 1], [4, 2]])
  ];
  const pad = 0.6;
  return { pieces, viewBox: `${-pad} ${-pad} ${8 + pad * 2} ${4 + pad * 2}` };
}
export function presetShape(index) {
  if (index === 0) return presetSquare();
  if (index === 1) return presetRectangle();
  if (index === 2) return presetTriangle();
  return null;
}
