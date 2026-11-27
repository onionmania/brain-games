export function presetSettings(id) {
  const cfg = DIFFICULTIES.find((d) => d.id === id) ?? DIFFICULTIES[0];
  return {
    numberRange: cfg.maxOperand === 99 ? 0 : cfg.maxOperand,
    operandLimit: cfg.maxOperand,
    maxResult: cfg.maxResult,
    ops: [...cfg.ops],
    carryBorrow: true,
    inference: cfg.crossRatio,
    hideOperators: false,
    allowNegatives: false,
    extraTiles: false
  };
}
export function needsCarryBorrow(a, op, b) {
  if (op !== "+" && op !== "-") return false;
  const adding = op === "+" ? Math.sign(a) === Math.sign(b) : Math.sign(a) !== Math.sign(b);
  let x = Math.abs(a), y = Math.abs(b);
  if (!adding && x < y) [x, y] = [y, x];
  while (x || y) {
    if (adding ? x % 10 + y % 10 >= 10 : x % 10 < y % 10) return true;
    x = Math.floor(x / 10);
    y = Math.floor(y / 10);
  }
  return false;
}
export const DIFFICULTIES = [
  {
    id: "intro",
    label: "입문",
    desc: "작은 수 · 덧셈/뺄셈\n교차 빈칸 없음",
    ops: ["+", "-"],
    maxOperand: 10,
    maxResult: 20,
    equations: 4,
    blanks: [3, 4],
    crossRatio: 0
  },
  {
    id: "easy",
    label: "쉬움",
    desc: "조금 큰 수 · 덧셈/뺄셈\n교차 빈칸 없음",
    ops: ["+", "-"],
    maxOperand: 30,
    maxResult: 50,
    equations: 5,
    blanks: [4, 6],
    crossRatio: 0
  },
  {
    id: "normal",
    label: "보통",
    desc: "큰 수 · 사칙연산\n일부 동시 추론",
    ops: ["+", "-", "*", "/"],
    maxOperand: 99,
    maxResult: 99,
    equations: 6,
    blanks: [6, 8],
    crossRatio: 0.45
  },
  {
    id: "hard",
    label: "어려움",
    desc: "큰 수 · 사칙연산\n다수 동시 추론",
    ops: ["+", "-", "*", "/"],
    maxOperand: 99,
    maxResult: 99,
    equations: 8,
    blanks: [9, 12],
    crossRatio: 1
  }
];
const rand = (n) => Math.floor(Math.random() * n);
const pick = (arr) => arr[rand(arr.length)];
export function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = rand(i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
export function apply(a, op, b) {
  if (op === "+") return a + b;
  if (op === "-") return a - b;
  if (op === "*") return a * b;
  if (b === 0 || a % b !== 0) return null;
  return a / b;
}
const tripleCache = /* @__PURE__ */ new Map();
function triplesFor(cfg) {
  const cacheKey = JSON.stringify([cfg.ops, cfg.maxOperand, cfg.maxResult, cfg.carryBorrow, cfg.allowNegatives]);
  const hit = tripleCache.get(cacheKey);
  if (hit) return hit;
  const out = [];
  for (const op of cfg.ops) {
    for (let a = cfg.allowNegatives ? -cfg.maxOperand : 1; a <= cfg.maxOperand; a++) {
      for (let b = cfg.allowNegatives ? -cfg.maxOperand : 1; b <= cfg.maxOperand; b++) {
        const c = apply(a, op, b);
        if (c === null) continue;
        if (!cfg.allowNegatives && c <= 0 || Math.abs(c) > cfg.maxResult) continue;
        if (cfg.carryBorrow === false && needsCarryBorrow(a, op, b)) continue;
        if (!Number.isInteger(c)) continue;
        out.push({ a, b, c, op });
      }
    }
  }
  tripleCache.set(cacheKey, out);
  return out;
}
const NUM_SLOTS = [0, 2, 4];
function buildLayout(cfg) {
  const triples = triplesFor(cfg);
  const byField = /* @__PURE__ */ new Map();
  for (const triple of triples) {
    for (const field of ["a", "b", "c"]) {
      const key2 = `${field}:${triple[field]}`;
      const group = byField.get(key2) ?? [];
      group.push(triple);
      byField.set(key2, group);
    }
  }
  const occupied = /* @__PURE__ */ new Map();
  const key = (r, c) => `${r}:${c}`;
  const placed = [];
  const slotCoords = (r, c, horizontal) => Array.from(
    { length: 5 },
    (_, i) => horizontal ? [r, c + i] : [r + i, c]
  );
  const placeEquation = (coords, triple, horizontal) => {
    coords.forEach(([r, c], i) => {
      occupied.set(key(r, c), i % 2 === 0 ? "num" : "sym");
    });
    placed.push({ coords, triple, horizontal });
  };
  const first = pick(triples);
  placeEquation(slotCoords(0, 0, true), first, true);
  let guard = 0;
  while (placed.length < cfg.equations && guard < 800) {
    guard++;
    const vertical = placed.filter((eq) => !eq.horizontal);
    const base = vertical.length && Math.random() < 0.7 ? pick(vertical) : pick(placed);
    const slot = pick([...NUM_SLOTS]);
    const [br, bc] = base.coords[slot];
    const fixedValue = slot === 0 ? base.triple.a : slot === 2 ? base.triple.b : base.triple.c;
    const horizontal = !base.horizontal;
    const newSlot = pick([...NUM_SLOTS]);
    const start = horizontal ? [br, bc - newSlot] : [br - newSlot, bc];
    const coords = slotCoords(start[0], start[1], horizontal);
    let ok = true;
    for (let i = 0; i < coords.length && ok; i++) {
      const [r, c] = coords[i];
      const k = key(r, c);
      if (i === newSlot) {
        if (occupied.get(k) !== "num") ok = false;
        continue;
      }
      if (occupied.has(k)) ok = false;
      const around = horizontal ? [
        [r - 1, c],
        [r + 1, c]
      ] : [
        [r, c - 1],
        [r, c + 1]
      ];
      for (const [nr, nc] of around) if (occupied.has(key(nr, nc))) ok = false;
    }
    if (ok) {
      const before = horizontal ? [coords[0][0], coords[0][1] - 1] : [coords[0][0] - 1, coords[0][1]];
      const after = horizontal ? [coords[4][0], coords[4][1] + 1] : [coords[4][0] + 1, coords[4][1]];
      if (occupied.has(key(...before)) || occupied.has(key(...after))) ok = false;
    }
    if (!ok) continue;
    const field = newSlot === 0 ? "a" : newSlot === 2 ? "b" : "c";
    const candidates = byField.get(`${field}:${fixedValue}`) ?? [];
    if (candidates.length === 0) continue;
    if (cfg.crossRatio === 0) {
      const numberCoords = [...placed.map((eq) => eq.coords), coords];
      const counts = /* @__PURE__ */ new Map();
      for (const line of numberCoords) for (const i of NUM_SLOTS) {
        const k = key(...line[i]);
        counts.set(k, (counts.get(k) ?? 0) + 1);
      }
      if (numberCoords.some((line) => NUM_SLOTS.every((i) => counts.get(key(...line[i])) !== 1))) continue;
    }
    placeEquation(coords, pick(candidates), horizontal);
  }
  return placed;
}
export function generatePuzzle(difficulty, settings) {
  const preset = DIFFICULTIES.find((d) => d.id === difficulty) ?? DIFFICULTIES[0];
  const cfg = settings ? {
    ...preset,
    ops: settings.ops,
    maxOperand: settings.operandLimit ?? (settings.numberRange || 100 + rand(150)),
    maxResult: settings.maxResult,
    crossRatio: settings.inference,
    carryBorrow: settings.carryBorrow,
    allowNegatives: settings.allowNegatives
  } : preset;
  if (!cfg.ops.length || !triplesFor(cfg).length) throw new Error("연산을 한 가지 이상 선택해 주세요.");
  const bounds = (layout) => {
    const rows2 = layout.flatMap((eq) => eq.coords.map(([r]) => r));
    const cols2 = layout.flatMap((eq) => eq.coords.map(([, c]) => c));
    return {
      height: Math.max(...rows2) - Math.min(...rows2) + 1,
      width: Math.max(...cols2) - Math.min(...cols2) + 1
    };
  };
  let placed;
  const hasLineWithoutUniqueNumber = (layout) => {
    const counts = /* @__PURE__ */ new Map();
    for (const eq of layout) for (const i of NUM_SLOTS) {
      const k = eq.coords[i].join(":");
      counts.set(k, (counts.get(k) ?? 0) + 1);
    }
    return layout.some((eq) => NUM_SLOTS.every((i) => counts.get(eq.coords[i].join(":")) !== 1));
  };
  let attempts = 0;
  do {
    if (++attempts > 300) throw new Error("이 설정의 문제를 만들지 못했습니다. 숫자 범위나 연산을 바꿔 주세요.");
    placed = buildLayout(cfg);
  } while (placed.length < cfg.equations || bounds(placed).width === bounds(placed).height || cfg.crossRatio === 0 && hasLineWithoutUniqueNumber(placed));
  if (bounds(placed).height > bounds(placed).width) {
    placed = placed.map((eq) => ({
      ...eq,
      horizontal: !eq.horizontal,
      coords: eq.coords.map(([r, c]) => [c, r])
    }));
  }
  let minR = Infinity, maxR = -Infinity, minC = Infinity, maxC = -Infinity;
  for (const eq of placed)
    for (const [r, c] of eq.coords) {
      minR = Math.min(minR, r);
      maxR = Math.max(maxR, r);
      minC = Math.min(minC, c);
      maxC = Math.max(maxC, c);
    }
  const rows = maxR - minR + 1;
  const cols = maxC - minC + 1;
  const cells = Array.from(
    { length: rows },
    () => Array.from({ length: cols }, () => ({ kind: "empty" }))
  );
  const valueOf = /* @__PURE__ */ new Map();
  const useCount = /* @__PURE__ */ new Map();
  const equations = [];
  for (const eq of placed) {
    const ids = [];
    eq.coords.forEach(([r0, c0], i) => {
      const r = r0 - minR;
      const c = c0 - minC;
      const k = `${r}-${c}`;
      if (i % 2 === 0) {
        const value = i === 0 ? eq.triple.a : i === 2 ? eq.triple.b : eq.triple.c;
        valueOf.set(k, value);
        useCount.set(k, (useCount.get(k) ?? 0) + 1);
        ids.push(k);
        cells[r][c] = { kind: "num", id: k, value, blank: false, cross: false };
      } else if (i === 1) {
        cells[r][c] = { kind: "op", op: eq.triple.op, id: k, blank: settings?.hideOperators ?? false };
      } else {
        cells[r][c] = { kind: "eq" };
      }
    });
    equations.push({ ids, op: eq.triple.op });
  }
  for (const [k, n] of useCount) {
    if (n < 2) continue;
    const [r, c] = k.split("-").map(Number);
    const cell = cells[r][c];
    if (cell.kind === "num") cell.cross = true;
  }
  const allNums = [...valueOf.keys()];
  const crossIds = shuffle(allNums.filter((k) => (useCount.get(k) ?? 0) > 1));
  const plainIds = shuffle(allNums.filter((k) => (useCount.get(k) ?? 0) === 1));
  const [bMin, bMax] = cfg.blanks;
  const want = Math.min(
    bMin + rand(bMax - bMin + 1),
    plainIds.length + crossIds.length
  );
  const wantCross = Math.min(
    Math.round(want * cfg.crossRatio),
    crossIds.length
  );
  const pickedCross = crossIds.slice(0, wantCross);
  if (difficulty === "hard") {
    const hot = new Set(pickedCross);
    const score = (k) => equations.filter((e) => e.ids.includes(k) && e.ids.some((i) => hot.has(i))).length;
    plainIds.sort((a, b) => score(b) - score(a));
  }
  const chosen = [...pickedCross, ...plainIds.slice(0, want - wantCross)];
  if (chosen.length < want) {
    for (const k of [...crossIds, ...plainIds]) {
      if (chosen.length >= want) break;
      if (!chosen.includes(k) && (cfg.crossRatio > 0 || (useCount.get(k) ?? 0) === 1))
        chosen.push(k);
    }
  }
  while (true) {
    const uncovered = equations.filter((eq) => !eq.ids.some((id) => chosen.includes(id)));
    if (!uncovered.length) break;
    const candidates = (cfg.crossRatio === 0 ? plainIds : [...crossIds, ...plainIds]).filter((id) => !chosen.includes(id) && uncovered.some((eq) => eq.ids.includes(id)));
    candidates.sort((a, b) => uncovered.filter((eq) => eq.ids.includes(b)).length - uncovered.filter((eq) => eq.ids.includes(a)).length);
    if (!candidates.length) break;
    chosen.push(candidates[0]);
  }
  const solution = {};
  for (const k of chosen) {
    const [r, c] = k.split("-").map(Number);
    const cell = cells[r][c];
    if (cell.kind !== "num") continue;
    cell.blank = true;
    solution[k] = cell.value;
  }
  const blanks = chosen.slice().sort((x, y) => {
    const [xr, xc] = x.split("-").map(Number);
    const [yr, yc] = y.split("-").map(Number);
    return xr - yr || xc - yc;
  });
  const answers = blanks.map((id) => solution[id]);
  const extras = [];
  const wantExtras = settings ? settings.extraTiles ? Math.ceil(blanks.length * 1.5) - blanks.length : 0 : difficulty === "hard" ? 3 : 0;
  if (wantExtras > 0) {
    const pool = shuffle(answers.flatMap((v) => [v - 1, v + 1, v - 2, v + 2, v + 10, v - 10, v + 3, v - 3, v + 5, v - 5])).filter((v) => v > 0 && v <= cfg.maxResult);
    for (const v of pool) {
      if (extras.length >= wantExtras) break;
      if (!extras.includes(v) && !answers.includes(v)) extras.push(v);
    }
  }
  const dock = shuffle([...answers, ...extras]);
  return { rows, cols, size: cols, cells, equations, blanks, dock, solution };
}
export function checkPuzzle(puzzle, filled, filledOps = {}) {
  const badIds = puzzle.blanks.filter(
    (id) => filled[id] != null && filled[id] !== puzzle.solution[id]
  );
  const badOps = puzzle.cells.flat().filter((c) => c.kind === "op" && c.blank && c.id && filledOps[c.id] && filledOps[c.id] !== c.op).map((c) => c.kind === "op" ? c.id : "");
  const valueAt = (id) => {
    const [r, c] = id.split("-").map(Number);
    const cell = puzzle.cells[r]?.[c];
    if (!cell || cell.kind !== "num") return null;
    return cell.blank ? filled[id] ?? null : cell.value;
  };
  let ok = true;
  for (const eq of puzzle.equations) {
    const [ia, ib, ic] = eq.ids;
    const a = valueAt(ia);
    const b = valueAt(ib);
    const c = valueAt(ic);
    const [ar, ac] = ia.split("-").map(Number);
    const [br, bc] = ib.split("-").map(Number);
    const operator = puzzle.cells[(ar + br) / 2][(ac + bc) / 2];
    const op = operator.kind === "op" && operator.blank ? filledOps[operator.id ?? ""] : eq.op;
    if (a === null || b === null || c === null || !op || apply(a, op, b) !== c) ok = false;
  }
  return { ok, badIds, badOps };
}
export const opSymbol = (op) => op === "*" ? "×" : op === "/" ? "÷" : op;
export const OP_CYCLE = ["+", "-", "*", "/"];
export const nextHiddenOp = (current, ops) => {
  const list = OP_CYCLE.filter((op) => ops.includes(op));
  if (!list.length) return null;
  const i = current ? list.indexOf(current) : -1;
  return i === list.length - 1 ? null : list[i + 1];
};
