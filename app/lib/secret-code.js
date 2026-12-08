export const COLORS = [
  { key: "green", name: "초록", fill: "#c6e2a4", ink: "#3f6b1f" },
  { key: "purple", name: "보라", fill: "#bba5dd", ink: "#4c2f86" },
  { key: "yellow", name: "노랑", fill: "#f2de86", ink: "#806300" },
  { key: "blue", name: "파랑", fill: "#a6d7e8", ink: "#1d5f7a" },
  { key: "pink", name: "분홍", fill: "#f3c0cf", ink: "#8f2f4c" }
];
export const SHAPES = [
  { key: "star", name: "별" },
  { key: "square", name: "네모" },
  { key: "triangle", name: "세모" },
  { key: "diamond", name: "마름모" },
  { key: "circle", name: "동그라미" }
];
export const colorOf = (k) => COLORS.find((c) => c.key === k);
export const shapeOf = (k) => SHAPES.find((s) => s.key === k);
export const SECRET_DIFFICULTIES = [
  {
    key: "beginner",
    label: "입문",
    cards: 12,
    pick: 3,
    colors: 4,
    shapes: 4,
    kinds: ["sum", "colorKinds", "shapeKinds", "colorCount", "shapeCount", "biggest", "smallest", "maxColor", "minShape"],
    minConds: 3,
    maxConds: 4
  },
  {
    key: "easy",
    label: "쉬움",
    cards: 16,
    pick: 4,
    colors: 5,
    shapes: 5,
    kinds: ["sum", "colorKinds", "shapeKinds", "colorCount", "shapeCount", "biggest", "smallest", "maxColor", "minShape", "parity"],
    minConds: 3,
    maxConds: 5
  },
  {
    key: "normal",
    label: "보통",
    cards: 20,
    pick: 4,
    colors: 5,
    shapes: 5,
    kinds: ["sum", "colorKinds", "shapeKinds", "colorCount", "shapeCount", "maxColor", "minShape", "parity", "spread", "diff", "posShape", "posColor"],
    minConds: 4,
    maxConds: 5
  },
  {
    key: "hard",
    label: "어려움",
    cards: 26,
    pick: 4,
    colors: 5,
    shapes: 5,
    kinds: ["sum", "colorKinds", "shapeKinds", "colorCount", "shapeCount", "parity", "spread", "diff", "posShape", "posColor", "rankColor"],
    minConds: 4,
    maxConds: 6
  }
];
const CATEGORY = {
  sum: "num",
  biggest: "num",
  smallest: "num",
  spread: "num",
  diff: "num",
  parity: "num",
  colorKinds: "color",
  colorCount: "color",
  maxColor: "color",
  posColor: "color",
  rankColor: "color",
  shapeKinds: "shape",
  shapeCount: "shape",
  minShape: "shape",
  posShape: "shape"
};
const ORD = ["첫", "두", "세", "네"];
const ordinal = (i) => `${ORD[i]} 번째`;
function shuffle(arr, rng) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
export function makeCards(n, colors, shapes, rng = Math.random) {
  const cs = shuffle(COLORS, rng).slice(0, colors).map((c) => c.key);
  const ss = shuffle(SHAPES, rng).slice(0, shapes).map((s) => s.key);
  const colorBag = shuffle([...cs, ...Array.from({ length: n - cs.length }, () => cs[Math.floor(rng() * cs.length)])], rng);
  const shapeBag = shuffle([...ss, ...Array.from({ length: n - ss.length }, () => ss[Math.floor(rng() * ss.length)])], rng);
  return Array.from({ length: n }, (_, i) => ({
    letter: String.fromCharCode(65 + i),
    num: i + 1,
    color: colorBag[i],
    shape: shapeBag[i]
  }));
}
const comboCache = /* @__PURE__ */ new Map();
export function combos(n, k) {
  const key = `${n}:${k}`;
  const hit = comboCache.get(key);
  if (hit) return hit;
  const out = [];
  const cur = [];
  const rec = (start) => {
    if (cur.length === k) {
      out.push(cur.slice());
      return;
    }
    for (let i = start; i < n; i++) {
      cur.push(i);
      rec(i + 1);
      cur.pop();
    }
  };
  rec(0);
  comboCache.set(key, out);
  return out;
}
const distinct = (xs) => new Set(xs).size;
function candidates(cards, sel, kinds, usedColors, usedShapes, rng) {
  const k = sel.length;
  const out = [];
  const has = (kind) => kinds.includes(kind);
  const nums = sel.map((c) => c.num);
  const sum = nums.reduce((a, b) => a + b, 0);
  const max = sel[k - 1];
  const min = sel[0];
  if (has("sum")) out.push({ kind: "sum", text: [`카드 ${k}장에 적힌 숫자의 합은 ${sum}`], test: (s) => s.reduce((a, c) => a + c.num, 0) === sum });
  if (has("colorKinds")) {
    const v = distinct(sel.map((c) => c.color));
    out.push({ kind: "colorKinds", text: [v === 1 ? "카드의 색은 모두 같다" : v === k ? "카드의 색은 모두 다르다" : `사용된 색은 모두 ${v}가지`], test: (s) => distinct(s.map((c) => c.color)) === v });
  }
  if (has("shapeKinds")) {
    const v = distinct(sel.map((c) => c.shape));
    out.push({ kind: "shapeKinds", text: [v === 1 ? "카드의 도형은 모두 같다" : v === k ? "카드의 도형은 모두 다르다" : `사용된 도형은 모두 ${v}가지`], test: (s) => distinct(s.map((c) => c.shape)) === v });
  }
  if (has("colorCount")) {
    for (const col of usedColors) {
      const m = sel.filter((c) => c.color === col).length;
      out.push({
        kind: "colorCount",
        text: m === 0 ? [{ color: col }, ` ${colorOf(col).name} 카드는 없다`] : [{ color: col }, ` ${colorOf(col).name} 카드는 ${m}장`],
        test: (s) => s.filter((c) => c.color === col).length === m
      });
    }
  }
  if (has("shapeCount")) {
    for (const sh of usedShapes) {
      const m = sel.filter((c) => c.shape === sh).length;
      out.push({
        kind: "shapeCount",
        text: m === 0 ? [{ shape: sh }, ` ${shapeOf(sh).name} 카드는 없다`] : [{ shape: sh }, ` ${shapeOf(sh).name} 카드는 ${m}장`],
        test: (s) => s.filter((c) => c.shape === sh).length === m
      });
    }
  }
  if (has("maxColor")) out.push({ kind: "maxColor", text: ["숫자가 가장 큰 카드의 색은 ", { color: max.color }, ` ${colorOf(max.color).name}`], test: (s) => s[s.length - 1].color === max.color });
  if (has("minShape")) out.push({ kind: "minShape", text: ["숫자가 가장 작은 카드의 도형은 ", { shape: min.shape }, ` ${shapeOf(min.shape).name}`], test: (s) => s[0].shape === min.shape });
  if (has("biggest")) out.push({ kind: "biggest", text: [`가장 큰 숫자는 ${max.num}`], test: (s) => s[s.length - 1].num === max.num });
  if (has("smallest")) out.push({ kind: "smallest", text: [`가장 작은 숫자는 ${min.num}`], test: (s) => s[0].num === min.num });
  if (has("parity")) {
    const m = sel.filter((c) => c.num % 2 === 1).length;
    out.push({ kind: "parity", text: [m === 0 ? "홀수가 적힌 카드는 없다" : m === k ? "모든 카드의 숫자가 홀수" : `홀수가 적힌 카드는 ${m}장`], test: (s) => s.filter((c) => c.num % 2 === 1).length === m });
  }
  if (has("spread")) out.push({ kind: "spread", text: [`가장 큰 숫자와 가장 작은 숫자의 차는 ${max.num - min.num}`], test: (s) => s[s.length - 1].num - s[0].num === max.num - min.num });
  if (has("diff")) {
    for (let i = 0; i < k; i++)
      for (let j = i + 1; j < k; j++) {
        if (i === 0 && j === k - 1) continue;
        const d = sel[j].num - sel[i].num;
        out.push({ kind: "diff", text: [`${ordinal(i)} 카드와 ${ordinal(j)} 카드의 숫자 차는 ${d}`], test: (s) => s[j].num - s[i].num === d });
      }
  }
  if (has("posShape")) {
    for (let i = 1; i < k - 1; i++) {
      const sh = sel[i].shape;
      out.push({ kind: "posShape", text: [`${ordinal(i)} 카드의 도형은 `, { shape: sh }, ` ${shapeOf(sh).name}`], test: (s) => s[i].shape === sh });
    }
  }
  if (has("posColor")) {
    for (let i = 1; i < k - 1; i++) {
      const col = sel[i].color;
      out.push({ kind: "posColor", text: [`${ordinal(i)} 카드의 색은 `, { color: col }, ` ${colorOf(col).name}`], test: (s) => s[i].color === col });
    }
  }
  if (has("rankColor")) {
    const count = /* @__PURE__ */ new Map();
    for (const c of cards) count.set(c.color, (count.get(c.color) ?? 0) + 1);
    const ranked = [...count.entries()].sort((a, b) => a[1] - b[1]);
    const unique = (i) => ranked.filter((r) => r[1] === ranked[i][1]).length === 1;
    const words = ["가장 적은", "두 번째로 적은", "세 번째로 적은", "두 번째로 많은", "가장 많은"];
    const idx = ranked.findIndex((r) => r[0] === max.color);
    const n = ranked.length;
    const word = idx === 0 ? words[0] : idx === 1 ? words[1] : idx === n - 1 ? words[4] : idx === n - 2 ? words[3] : idx === 2 ? words[2] : null;
    if (word && unique(idx)) {
      const col = max.color;
      out.push({ kind: "rankColor", text: [`숫자가 가장 큰 카드의 색은 판 전체에서 ${word} 색`], test: (s) => s[s.length - 1].color === col });
    }
  }
  return shuffle(out, rng);
}
export function solutions(cards, pick, conds) {
  return combos(cards.length, pick).filter((idx) => {
    const sel = idx.map((i) => cards[i]);
    return conds.every((c) => c.test(sel));
  });
}
export function makePuzzle(diff, rng = Math.random) {
  const cfg = SECRET_DIFFICULTIES.find((d) => d.key === diff);
  const all = combos(cfg.cards, cfg.pick);
  for (let attempt = 0; attempt < 300; attempt++) {
    const cards = makeCards(cfg.cards, cfg.colors, cfg.shapes, rng);
    const answer = all[Math.floor(rng() * all.length)];
    const sel = answer.map((i) => cards[i]);
    const usedColors = [...new Set(cards.map((c) => c.color))];
    const usedShapes = [...new Set(cards.map((c) => c.shape))];
    const pool = candidates(cards, sel, cfg.kinds, usedColors, usedShapes, rng);
    const byCat = /* @__PURE__ */ new Map();
    for (const c of pool) byCat.set(CATEGORY[c.kind], [...byCat.get(CATEGORY[c.kind]) ?? [], c]);
    const lanes = shuffle([...byCat.values()], rng);
    const order = [];
    const sumCond = pool.find((c) => c.kind === "sum");
    if (sumCond && rng() < 0.8) order.push(sumCond);
    for (let i = 0; lanes.some((l) => i < l.length); i++) for (const l of lanes) if (i < l.length && !order.includes(l[i])) order.push(l[i]);
    let alive = all.map((idx) => idx.map((i) => cards[i]));
    const chosen = [];
    for (const c of order) {
      if (alive.length === 1) break;
      const next = alive.filter((s) => c.test(s));
      if (next.length === alive.length) continue;
      if (chosen.length === 0 && next.length < 4) continue;
      alive = next;
      chosen.push(c);
    }
    if (alive.length !== 1) continue;
    for (let i = chosen.length - 1; i >= 0; i--) {
      const rest = chosen.filter((_, j) => j !== i);
      if (solutions(cards, cfg.pick, rest).length === 1) chosen.splice(i, 1);
    }
    if (chosen.length < cfg.minConds || chosen.length > cfg.maxConds) continue;
    const kindCount = /* @__PURE__ */ new Map();
    for (const c of chosen) kindCount.set(c.kind, (kindCount.get(c.kind) ?? 0) + 1);
    if ([...kindCount.values()].some((v) => v > 2)) continue;
    const cat = (x) => chosen.filter((c) => CATEGORY[c.kind] === x).length;
    if (cat("color") === 0 || cat("shape") === 0) continue;
    if (cat("num") > (cfg.pick === 3 ? 2 : 3)) continue;
    return { cards, answer, code: sel.map((c) => c.letter).join(""), conditions: sortConds(chosen) };
  }
  throw new Error("비밀 코드 문제를 만들지 못했어요");
}
const KIND_ORDER = ["sum", "biggest", "smallest", "spread", "diff", "parity", "colorKinds", "colorCount", "maxColor", "posColor", "rankColor", "shapeKinds", "shapeCount", "minShape", "posShape"];
function sortConds(cs) {
  return cs.slice().sort((a, b) => KIND_ORDER.indexOf(a.kind) - KIND_ORDER.indexOf(b.kind));
}
export function isAnswer(p, picked) {
  if (picked.length !== p.answer.length) return false;
  const a = [...picked].sort((x, y) => x - y);
  return a.every((v, i) => v === p.answer[i]);
}
export function checkEach(p, picked) {
  const sel = [...picked].sort((x, y) => x - y).map((i) => p.cards[i]);
  return p.conditions.map((c) => c.test(sel));
}
export function condText(c) {
  return c.text.map((p) => typeof p === "string" ? p : "").join("").trim();
}
