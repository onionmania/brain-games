export const DIFFICULTIES = [
  { v: 1, label: "입문", size: 3, maxHeight: 3, min: 5, max: 12, patterns: ["stairs", "pyramid", "box", "stripes", "cross"] },
  { v: 2, label: "쉬움", size: 4, maxHeight: 4, min: 12, max: 28, patterns: ["stairs", "corner", "pyramid", "box", "stripes", "cross"] },
  { v: 3, label: "보통", size: 5, maxHeight: 5, min: 25, max: 50, patterns: ["stairs", "corner", "pyramid", "box", "symmetric", "stripes", "cross"] },
  { v: 4, label: "어려움", size: 6, maxHeight: 6, min: 45, max: 90, patterns: ["stairs", "corner", "pyramid", "box", "symmetric", "stripes", "cross"] }
];
const CARVE_FROM = 4;
export const PATTERN_INFO = {
  stairs: { name: "계단", tip: "옆에서 본 한 줄을 먼저 세고, 똑같은 줄이 몇 개인지 곱하세요." },
  corner: { name: "모서리 계단", tip: "높은 모서리에서 멀어질수록 낮아져요. 줄마다 기둥 높이를 더한 뒤 모두 합하세요." },
  pyramid: { name: "피라미드", tip: "층별로 세세요. 위층부터 아래층으로 갈수록 정사각형이 한 겹씩 커져요." },
  box: { name: "직육면체 빼기", tip: "꽉 찬 직육면체(가로 × 세로 × 높이)를 먼저 계산하고, 빠진 큐브 수를 빼세요." },
  symmetric: { name: "대칭 모양", tip: "위에서 보면 좌우·앞뒤가 같아요. 한 구역만 세어 곱하고, 가운데 줄은 따로 더하세요." },
  stripes: { name: "줄무늬 벽", tip: "한 줄 안에서는 높이가 모두 같아요. 줄마다 (칸 수 × 높이)를 구해 더하세요." },
  cross: { name: "십자 탑", tip: "가운데 탑을 먼저 세고, 똑같은 팔은 하나만 세어 개수만큼 곱하세요." }
};
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const empty = (n) => Array.from({ length: n }, () => Array(n).fill(0));
export const totalOf = (h) => h.reduce((sum, row) => sum + row.reduce((a, b) => a + b, 0), 0);
export const maxOf = (h) => Math.max(0, ...h.flat());
export function layerCounts(h) {
  const top = maxOf(h);
  return Array.from({ length: top }, (_, level) => h.flat().filter((v) => v > level).length);
}
function randomOrient(h) {
  const n = h.length;
  let out = h.map((r) => [...r]);
  const turns = rnd(0, 3);
  for (let t = 0; t < turns; t++) out = out[0].map((_, x) => out.map((row) => row[x]).reverse());
  if (Math.random() < 0.5) out = out.map((r) => [...r].reverse());
  return out.length === n ? out : h;
}
function place(n, small, centered = false) {
  const out = empty(n);
  const sh = small.length;
  const sw = small[0]?.length ?? 0;
  const oz = centered ? Math.floor((n - sh) / 2) : rnd(0, n - sh);
  const ox = centered ? Math.floor((n - sw) / 2) : rnd(0, n - sw);
  for (let z = 0; z < sh; z++) for (let x = 0; x < sw; x++) out[z + oz][x + ox] = small[z][x];
  return out;
}
const GENERATORS = {
  // 한 방향 계단(또는 가운데가 높은 산 모양)을 여러 줄 나란히
  stairs: (n, hMax) => {
    const mountain = n >= 4 && Math.random() < 0.35;
    let profile;
    if (mountain) {
      const peak = rnd(2, hMax);
      const half = Array.from({ length: Math.min(peak, Math.ceil(n / 2)) }, (_, i) => peak - i).reverse();
      profile = [...half, ...half.slice(0, -1).reverse()].slice(0, n);
    } else {
      const top = rnd(2, hMax);
      const len = rnd(2, Math.min(n, top));
      const step = top >= len * 2 && Math.random() < 0.3 ? 2 : 1;
      profile = Array.from({ length: len }, (_, i) => top - i * step).filter((v) => v > 0);
    }
    const rows = rnd(Math.max(1, n - 2), n);
    const small = Array.from({ length: rows }, () => [...profile]);
    return randomOrient(place(n, small));
  },
  // 한 모서리가 가장 높고 앞·옆으로 갈수록 낮아짐 (위로 갈수록 좁아지는 계단)
  corner: (n, hMax) => {
    const h = empty(n);
    for (let z = 0; z < n; z++) {
      for (let x = 0; x < n; x++) {
        const limit = Math.min(z > 0 ? h[z - 1][x] : hMax, x > 0 ? h[z][x - 1] : hMax);
        if (z === 0 && x === 0) h[z][x] = rnd(hMax - 1, hMax);
        else h[z][x] = Math.max(0, limit - (Math.random() < 0.55 ? 1 : Math.random() < 0.5 ? 0 : 2));
      }
    }
    return randomOrient(h);
  },
  // 정사각형 층(또는 다이아몬드 층)이 위로 갈수록 작아짐
  pyramid: (n, hMax) => {
    const diamond = n % 2 === 1 && n >= 5 && Math.random() < 0.35;
    const out = empty(n);
    if (diamond) {
      const c = (n - 1) / 2;
      const peak = rnd(3, Math.min(hMax, c + 1));
      for (let z = 0; z < n; z++) for (let x = 0; x < n; x++) out[z][x] = Math.max(0, peak - (Math.abs(x - c) + Math.abs(z - c)));
      return out;
    }
    const top = Math.random() < 0.5 ? 1 : 2;
    const maxLayers = Math.floor((n - top) / 2) + 1;
    const layers = rnd(Math.min(2, maxLayers), maxLayers);
    const base = top + 2 * (layers - 1);
    const tall = Math.random() < 0.3 && layers * 2 <= hMax ? 2 : 1;
    const small = Array.from(
      { length: base },
      (_, z) => Array.from({ length: base }, (_2, x) => {
        const ring = Math.min(z, x, base - 1 - z, base - 1 - x);
        return (ring + 1) * tall;
      })
    );
    return place(n, small, true);
  },
  // 꽉 찬 직육면체에서 몇 개를 덜어 냄 (가장자리부터)
  box: (n, hMax) => {
    const w = rnd(2, n);
    const d = rnd(2, n);
    const c = rnd(2, hMax);
    const small = Array.from({ length: d }, () => Array(w).fill(c));
    const removals = rnd(1, Math.max(2, Math.floor(w * d / 3)));
    for (let k = 0; k < removals; k++) {
      const edge = Math.random() < 0.8;
      const z = edge ? pick([0, d - 1, rnd(0, d - 1)]) : rnd(0, d - 1);
      const x = edge && z !== 0 && z !== d - 1 ? pick([0, w - 1]) : rnd(0, w - 1);
      small[z][x] = Math.max(0, small[z][x] - rnd(1, Math.min(2, c)));
    }
    return randomOrient(place(n, small));
  },
  // 좌우·앞뒤 대칭: 한 구역을 만들고 거울처럼 복사
  symmetric: (n, hMax) => {
    const q = Math.ceil(n / 2);
    const peak = rnd(Math.max(2, hMax - 2), hMax);
    const fall = pick([1, 1.5, 2]);
    const quad = Array.from(
      { length: q },
      (_, z) => Array.from({ length: q }, (_2, x) => {
        const dist = q - 1 - z + (q - 1 - x);
        return Math.max(0, Math.min(hMax, Math.round(peak - dist * fall) + rnd(-1, 0)));
      })
    );
    const out = empty(n);
    for (let z = 0; z < n; z++) {
      for (let x = 0; x < n; x++) {
        const qz = z < q ? z : n - 1 - z;
        const qx = x < q ? x : n - 1 - x;
        out[z][x] = quad[qz][qx];
      }
    }
    return out;
  },
  // 줄마다 높이가 같은 벽 여러 줄
  stripes: (n, hMax) => {
    const rows = rnd(2, n);
    const len = rnd(Math.max(2, n - 1), n);
    const kind = pick(["alternate", "rising", "random"]);
    const a = rnd(1, hMax);
    const b = rnd(1, hMax);
    const rowHeights = Array.from(
      { length: rows },
      (_, i) => kind === "alternate" ? i % 2 === 0 ? a : b : kind === "rising" ? Math.min(hMax, i + 1) : rnd(1, hMax)
    );
    const small = rowHeights.map((v) => Array(len).fill(v));
    return randomOrient(place(n, small));
  },
  // 가운데 탑 + 똑같은 팔 4개 (짝수 판이면 가운데 2×2)
  cross: (n, hMax) => {
    const out = empty(n);
    const odd = n % 2 === 1;
    const c0 = odd ? (n - 1) / 2 : n / 2 - 1;
    const c1 = odd ? c0 : c0 + 1;
    const tower = rnd(Math.max(2, hMax - 1), hMax);
    const armLen = rnd(1, c0);
    const slope = Math.random() < 0.5;
    const armBase = rnd(1, Math.max(1, tower - 1));
    for (let z = c0; z <= c1; z++) for (let x = c0; x <= c1; x++) out[z][x] = tower;
    for (let i = 1; i <= armLen; i++) {
      const v = Math.max(1, slope ? tower - i : armBase);
      for (let k = c0; k <= c1; k++) {
        out[c0 - i][k] = v;
        out[c1 + i][k] = v;
        out[k][c0 - i] = v;
        out[k][c1 + i] = v;
      }
    }
    if (n >= 5 && Math.random() < 0.4) {
      for (let z = 0; z < n; z++) for (let x = 0; x < n; x++) if (out[z][x] === 0 && Math.abs(z - (c0 + c1) / 2) <= armLen && Math.abs(x - (c0 + c1) / 2) <= armLen) out[z][x] = 1;
    }
    return out;
  }
};
export const DEFAULT_ELEVATION = 35 * Math.PI / 180;
const AZIMUTHS = 24;
const MIN_VISIBLE_VIEWS = 3;
function isVisible(h, cx, cz, azimuth, elevation, topY) {
  const n = h.length;
  const dx = Math.sin(azimuth) * Math.cos(elevation);
  const dy = Math.sin(elevation);
  const dz = Math.cos(azimuth) * Math.cos(elevation);
  const px = cx + 0.5;
  const pz = cz + 0.5;
  const py = (h[cz][cx] || 0) + 1e-3;
  for (let t = 0.05; ; t += 0.05) {
    const y = py + dy * t;
    if (y > topY) return true;
    const gx = Math.floor(px + dx * t);
    const gz = Math.floor(pz + dz * t);
    if (gx < 0 || gz < 0 || gx >= n || gz >= n) return true;
    if (y < h[gz][gx]) return false;
  }
}
export function hiddenCells(h, elevation = DEFAULT_ELEVATION) {
  const n = h.length;
  const topY = maxOf(h) + 0.01;
  const hidden = [];
  for (let z = 0; z < n; z++) {
    for (let x = 0; x < n; x++) {
      let seen = 0;
      for (let a = 0; a < AZIMUTHS && seen < MIN_VISIBLE_VIEWS; a++) {
        if (isVisible(h, x, z, a / AZIMUTHS * Math.PI * 2, elevation, topY)) seen++;
      }
      if (seen < MIN_VISIBLE_VIEWS) hidden.push([x, z]);
    }
  }
  return hidden;
}
const rotate = (h) => h[0].map((_, x) => h.map((row) => row[x]).reverse());
const mirror = (h) => h.map((r) => [...r].reverse());
export function shapeKey(h) {
  let best = "";
  let cur = h;
  for (let f = 0; f < 2; f++) {
    for (let r = 0; r < 4; r++) {
      const key = cur.map((row) => row.join(",")).join("/");
      if (best === "" || key < best) best = key;
      cur = rotate(cur);
    }
    cur = mirror(cur);
  }
  return best;
}
export function isExtruded(h) {
  return h.every((r) => r.join() === h[0].join()) || h[0].every((_, x) => h.every((row) => row[x] === h[0][x]));
}
const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
function carve(base) {
  const n = base.length;
  const h = base.map((r) => [...r]);
  const touched = /* @__PURE__ */ new Set();
  const key = (z, x) => `${z},${x}`;
  const occ = (z, x) => z >= 0 && x >= 0 && z < n && x < n && h[z][x] > 0;
  const all = [];
  for (let z = 0; z < n; z++) for (let x = 0; x < n; x++) if (h[z][x] > 0) all.push([z, x]);
  if (all.length < 6) return null;
  const want = rnd(2, 3);
  const kinds = shuffle(["edge", "notch", "pit", "top"]);
  let done = 0;
  let removed = 0;
  for (let t = 0; t < 40 && done < want; t++) {
    const kind = kinds[t % kinds.length];
    const free = all.filter(([z, x]) => !touched.has(key(z, x)) && h[z][x] > 0);
    if (kind === "edge") {
      const c = free.filter(([z2, x2]) => DIRS.some(([dz, dx]) => !occ(z2 + dz, x2 + dx)) && h[z2][x2] >= 2);
      if (!c.length) continue;
      const [z, x] = pick(c);
      const r = rnd(1, Math.min(2, h[z][x]));
      h[z][x] -= r;
      removed += r;
      touched.add(key(z, x));
      done++;
    } else if (kind === "notch") {
      const pairs = [];
      for (const [z3, x3] of free) {
        for (const [dz, dx] of [[1, 0], [0, 1]]) {
          const z22 = z3 + dz;
          const x22 = x3 + dx;
          if (occ(z22, x22) && !touched.has(key(z22, x22)) && h[z3][x3] >= 2 && h[z22][x22] >= 2) pairs.push([[z3, x3], [z22, x22]]);
        }
      }
      if (!pairs.length) continue;
      const [[z, x], [z2, x2]] = pick(pairs);
      const r = rnd(1, Math.min(2, h[z][x], h[z2][x2]));
      h[z][x] -= r;
      h[z2][x2] -= r;
      removed += 2 * r;
      touched.add(key(z, x));
      touched.add(key(z2, x2));
      done++;
    } else if (kind === "pit") {
      const c = free.filter(([z2, x2]) => DIRS.every(([dz, dx]) => occ(z2 + dz, x2 + dx)) && h[z2][x2] >= 2);
      if (!c.length) continue;
      const [z, x] = pick(c);
      const r = h[z][x] >= 4 ? rnd(1, 2) : 1;
      h[z][x] -= r;
      removed += r;
      touched.add(key(z, x));
      done++;
    } else {
      const top = Math.max(...free.map(([z2, x2]) => h[z2][x2]));
      const c = free.filter(([z2, x2]) => h[z2][x2] === top && top >= 2);
      if (!c.length) continue;
      const [z, x] = pick(c);
      h[z][x] -= 1;
      removed += 1;
      touched.add(key(z, x));
      done++;
    }
  }
  if (done < 2 || removed < 3) return null;
  return { heights: h, removed };
}
export function makePuzzle(difficulty, history = []) {
  const spec = DIFFICULTIES.find((d) => d.v === difficulty) ?? DIFFICULTIES[0];
  const seen = new Set(history.map((p) => shapeKey(p.heights)));
  const window = Math.max(4, Math.floor((spec.max - spec.min + 1) / 2));
  const recentTotals = new Set(history.slice(-window).map((p) => p.total));
  const used = (id) => history.filter((p) => p.pattern === id).length;
  const order = shuffle(spec.patterns).sort((a, b) => used(a) - used(b));
  const last = history[history.length - 1]?.pattern;
  if (last && order.length > 1 && order[0] === last) order.push(order.shift());
  const ATTEMPTS = 120;
  for (const pattern of order) {
    for (let attempt = 0; attempt < ATTEMPTS; attempt++) {
      const base = GENERATORS[pattern](spec.size, spec.maxHeight);
      let heights2 = base;
      let removed = 0;
      if (spec.v >= CARVE_FROM) {
        const cut = carve(base);
        if (!cut) continue;
        heights2 = cut.heights;
        removed = cut.removed;
        if (isExtruded(heights2)) continue;
      }
      const total2 = totalOf(heights2);
      if (total2 < spec.min || total2 > spec.max) continue;
      if (maxOf(heights2) > spec.maxHeight) continue;
      if (hiddenCells(heights2).length) continue;
      if (seen.has(shapeKey(heights2))) continue;
      if (attempt < 60 && recentTotals.has(total2)) continue;
      return { heights: heights2, size: spec.size, total: total2, maxHeight: maxOf(heights2), pattern, full: total2 + removed, removed };
    }
  }
  if (history.length) return makePuzzle(difficulty, []);
  const c = Math.min(spec.maxHeight, Math.max(1, Math.ceil(spec.min / (spec.size * spec.size))));
  const heights = Array.from({ length: spec.size }, () => Array(spec.size).fill(c));
  const total = totalOf(heights);
  return { heights, size: spec.size, total, maxHeight: c, pattern: "box", full: total, removed: 0 };
}
function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
