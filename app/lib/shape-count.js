const EPS = 1e-6;
const key = (x, y) => `${Math.round(x * 1e5)},${Math.round(y * 1e5)}`;
function mergeSegs(segs) {
  const groups = /* @__PURE__ */ new Map();
  for (const [x1, y1, x2, y2] of segs) {
    let dx = x2 - x1;
    let dy = y2 - y1;
    const len = Math.hypot(dx, dy);
    if (len < EPS) continue;
    dx /= len;
    dy /= len;
    if (dx < -EPS || Math.abs(dx) < EPS && dy < 0) {
      dx = -dx;
      dy = -dy;
    }
    const a = dy;
    const b = -dx;
    const c = a * x1 + b * y1;
    const k = `${Math.round(a * 1e5)},${Math.round(b * 1e5)},${Math.round(c * 1e5)}`;
    let g = groups.get(k);
    if (!g) {
      g = { dx, dy, ox: x1, oy: y1, iv: [] };
      groups.set(k, g);
    }
    const t1 = (x1 - g.ox) * g.dx + (y1 - g.oy) * g.dy;
    const t2 = (x2 - g.ox) * g.dx + (y2 - g.oy) * g.dy;
    g.iv.push([Math.min(t1, t2), Math.max(t1, t2)]);
  }
  const out = [];
  for (const g of groups.values()) {
    g.iv.sort((p, q) => p[0] - q[0]);
    let cur = g.iv[0];
    const flush = (s, e) => out.push({ x1: g.ox + g.dx * s, y1: g.oy + g.dy * s, x2: g.ox + g.dx * e, y2: g.oy + g.dy * e, dx: g.dx, dy: g.dy, len: e - s });
    for (let i = 1; i < g.iv.length; i++) {
      const n = g.iv[i];
      if (n[0] <= cur[1] + EPS) cur = [cur[0], Math.max(cur[1], n[1])];
      else {
        flush(cur[0], cur[1]);
        cur = n;
      }
    }
    flush(cur[0], cur[1]);
  }
  return out;
}
function intersect(a, b) {
  const det = a.dx * -b.dy - -b.dx * a.dy;
  if (Math.abs(det) < 1e-9) return null;
  const rx = b.x1 - a.x1;
  const ry = b.y1 - a.y1;
  const t = (rx * -b.dy - -b.dx * ry) / det;
  const u = (a.dx * ry - a.dy * rx) / det;
  if (t < -EPS || t > a.len + EPS || u < -EPS || u > b.len + EPS) return null;
  return [a.x1 + a.dx * t, a.y1 + a.dy * t];
}
const area = (p) => {
  let s = 0;
  for (let i = 0; i < p.length; i++) {
    const [x1, y1] = p[i];
    const [x2, y2] = p[(i + 1) % p.length];
    s += x1 * y2 - x2 * y1;
  }
  return Math.abs(s) / 2;
};
export function analyze(fig) {
  const merged = mergeSegs(fig.segs);
  const vmap = /* @__PURE__ */ new Map();
  const add = (p) => {
    const k = key(p[0], p[1]);
    if (!vmap.has(k)) vmap.set(k, p);
  };
  for (const m of merged) {
    add([m.x1, m.y1]);
    add([m.x2, m.y2]);
  }
  for (let i = 0; i < merged.length; i++)
    for (let j = i + 1; j < merged.length; j++) {
      const p = intersect(merged[i], merged[j]);
      if (p) add(p);
    }
  const V = [...vmap.values()];
  const index = /* @__PURE__ */ new Map();
  V.forEach((p, i) => index.set(key(p[0], p[1]), i));
  const onSeg = (m, p) => {
    const rx = p[0] - m.x1;
    const ry = p[1] - m.y1;
    if (Math.abs(rx * m.dy - ry * m.dx) > 1e-5) return false;
    const t = rx * m.dx + ry * m.dy;
    return t >= -1e-5 && t <= m.len + 1e-5;
  };
  const n = V.length;
  const cov = Array.from({ length: n }, () => Array(n).fill(false));
  for (const m of merged) {
    const on = [];
    for (let i = 0; i < n; i++) if (onSeg(m, V[i])) on.push(i);
    for (const a of on) for (const b of on) if (a !== b) cov[a][b] = true;
  }
  const raw = [];
  if (fig.kind === "triangle") {
    for (let a = 0; a < n; a++)
      for (let b = a + 1; b < n; b++) {
        if (!cov[a][b]) continue;
        for (let c = b + 1; c < n; c++) {
          if (!cov[b][c] || !cov[a][c]) continue;
          const cr = (V[b][0] - V[a][0]) * (V[c][1] - V[a][1]) - (V[b][1] - V[a][1]) * (V[c][0] - V[a][0]);
          if (Math.abs(cr) < 1e-6) continue;
          raw.push([V[a], V[b], V[c]]);
        }
      }
  } else {
    const seen = /* @__PURE__ */ new Set();
    for (let a = 0; a < n; a++)
      for (let b = 0; b < n; b++) {
        if (a === b || !cov[a][b]) continue;
        const dx = V[b][0] - V[a][0];
        const dy = V[b][1] - V[a][1];
        const c = index.get(key(V[b][0] - dy, V[b][1] + dx));
        const d = index.get(key(V[a][0] - dy, V[a][1] + dx));
        if (c === void 0 || d === void 0) continue;
        if (!cov[b][c] || !cov[c][d] || !cov[d][a]) continue;
        const id = [a, b, c, d].sort((p, q) => p - q).join("-");
        if (seen.has(id)) continue;
        seen.add(id);
        raw.push([V[a], V[b], V[c], V[d]]);
      }
  }
  const areas = raw.map(area);
  const unit = Math.min(...areas);
  const ratios = areas.map((a) => Math.round(a / unit));
  const kinds = [...new Set(ratios)].sort((p, q) => p - q);
  const shapes = raw.map((pts, i) => ({ pts, area: areas[i], group: kinds.indexOf(ratios[i]) }));
  const groups = kinds.map((r, gi) => ({ label: `${r}조각`, ratio: r, count: shapes.filter((s) => s.group === gi).length }));
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const [x1, y1, x2, y2] of fig.segs) {
    minX = Math.min(minX, x1, x2);
    maxX = Math.max(maxX, x1, x2);
    minY = Math.min(minY, y1, y2);
    maxY = Math.max(maxY, y1, y2);
  }
  return {
    kind: fig.kind,
    name: fig.name,
    segs: fig.segs,
    bbox: { x: minX, y: minY, w: maxX - minX, h: maxY - minY },
    shapes,
    groups,
    answer: shapes.length,
    trap: groups[0]?.count ?? 0
  };
}
const ri = (r, a, b) => a + Math.floor(r() * (b - a + 1));
const pick = (r, arr) => arr[Math.floor(r() * arr.length)];
const SQ3 = Math.sqrt(3) / 2;
export function triGrid(n, remove = 0, r = Math.random) {
  const P = (row, c) => [c - row / 2, row * SQ3];
  const edges = [];
  for (let row = 0; row <= n; row++)
    for (let c = 0; c <= row; c++) {
      const [x, y] = P(row, c);
      if (c < row) edges.push({ s: [x, y, ...P(row, c + 1)], inner: row !== n });
      if (row < n) {
        edges.push({ s: [x, y, ...P(row + 1, c)], inner: c !== 0 });
        edges.push({ s: [x, y, ...P(row + 1, c + 1)], inner: c !== row });
      }
    }
  const inner = edges.filter((e) => e.inner);
  const gone = /* @__PURE__ */ new Set();
  while (gone.size < Math.min(remove, inner.length)) gone.add(Math.floor(r() * inner.length));
  const segs = edges.filter((e) => !e.inner).map((e) => e.s);
  inner.forEach((e, i) => !gone.has(i) && segs.push(e.s));
  return { kind: "triangle", segs, name: `삼각형 격자 ${n}${remove ? `-${remove}` : ""}` };
}
export function triFan(k, m) {
  const W = 1;
  const H = 1.5;
  const segs = [
    [0, 0, -W, H],
    [0, 0, W, H],
    [-W, H, W, H]
  ];
  for (let i = 1; i <= k; i++) segs.push([0, 0, -W + 2 * W * i / (k + 1), H]);
  for (let j = 1; j <= m; j++) {
    const f = j / (m + 1);
    segs.push([-W * f, H * f, W * f, H * f]);
  }
  return { kind: "triangle", segs, name: `부채꼴 삼각형 ${k}-${m}` };
}
export function squareGrid(n, remove = 0, r = Math.random) {
  const edges = [];
  for (let i = 0; i <= n; i++)
    for (let j = 0; j < n; j++) {
      edges.push({ s: [j, i, j + 1, i], inner: i !== 0 && i !== n });
      edges.push({ s: [i, j, i, j + 1], inner: i !== 0 && i !== n });
    }
  const inner = edges.filter((e) => e.inner);
  const gone = /* @__PURE__ */ new Set();
  while (gone.size < Math.min(remove, inner.length)) gone.add(Math.floor(r() * inner.length));
  const segs = edges.filter((e) => !e.inner).map((e) => e.s);
  inner.forEach((e, i) => !gone.has(i) && segs.push(e.s));
  return { kind: "square", segs, name: `정사각형 격자 ${n}${remove ? `-${remove}` : ""}` };
}
export function squareDiamond(level) {
  const segs = [
    [0, 0, 4, 0],
    [4, 0, 4, 4],
    [4, 4, 0, 4],
    [0, 4, 0, 0],
    [2, 0, 2, 4],
    [0, 2, 4, 2],
    [2, 0, 4, 2],
    [4, 2, 2, 4],
    [2, 4, 0, 2],
    [0, 2, 2, 0]
  ];
  if (level === 2) segs.push([1, 1, 3, 1], [3, 1, 3, 3], [3, 3, 1, 3], [1, 3, 1, 1]);
  return { kind: "square", segs, name: `마름모 정사각형 ${level}` };
}
export const DIFFS = [
  { key: "beginner", label: "입문", desc: "작은 그림" },
  { key: "easy", label: "쉬움", desc: "조금 큰 그림" },
  { key: "normal", label: "보통", desc: "큰 그림" },
  { key: "hard", label: "어려움", desc: "선이 빠진 그림" }
];
export function makeFigure(diff, kind, r = Math.random) {
  if (kind === "triangle") {
    switch (diff) {
      case "beginner":
        return pick(r, [() => triGrid(2), () => triGrid(3), () => triFan(ri(r, 2, 3), 0)])();
      case "easy":
        return pick(r, [() => triGrid(3), () => triGrid(4), () => triFan(ri(r, 2, 3), 1)])();
      case "normal":
        return pick(r, [() => triGrid(4), () => triGrid(5), () => triFan(ri(r, 3, 4), ri(r, 1, 2))])();
      default:
        return pick(r, [() => triGrid(5, ri(r, 2, 3), r), () => triGrid(4, 2, r), () => triFan(4, 3)])();
    }
  }
  switch (diff) {
    case "beginner":
      return pick(r, [() => squareGrid(2), () => squareDiamond(1)])();
    case "easy":
      return pick(r, [() => squareGrid(3), () => squareDiamond(1)])();
    case "normal":
      return pick(r, [() => squareGrid(3), () => squareGrid(4), () => squareDiamond(2)])();
    default:
      return pick(r, [() => squareGrid(4, 2, r), () => squareGrid(3, 2, r), () => squareDiamond(2)])();
  }
}
export function makeQuestion(diff, choice, avoid = [], r = Math.random) {
  for (let tries = 0; ; tries++) {
    const kind = choice === "mixed" ? r() < 0.5 ? "triangle" : "square" : choice;
    const q = analyze(makeFigure(diff, kind, r));
    const good = q.answer >= 3 && q.answer <= 60 && q.groups.length >= 1;
    const fresh = !avoid.includes(q.name);
    if (good && (fresh || tries > 12)) return q;
  }
}
export function makeChoices(q, count, r = Math.random) {
  const cand = /* @__PURE__ */ new Set();
  if (q.trap !== q.answer) cand.add(q.trap);
  const sums = q.groups.map((g) => g.count);
  for (let i = 1; i <= sums.length; i++) cand.add(sums.slice(0, i).reduce((a, b) => a + b, 0));
  [-1, 1, -2, 2, 3, -3].forEach((d) => cand.add(q.answer + d));
  cand.delete(q.answer);
  const pool = [...cand].filter((v) => v > 0);
  pool.sort((a, b) => a === q.trap ? -1 : b === q.trap ? 1 : Math.abs(a - q.answer) - Math.abs(b - q.answer) + (r() - 0.5));
  const out = [q.answer, ...pool.slice(0, count - 1)];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
