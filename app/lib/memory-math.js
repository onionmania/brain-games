const HANGUL = ["가", "나", "다", "라", "마", "바", "사", "아", "자", "차", "카", "타", "파", "하", "거", "너", "더", "러", "머", "버", "서", "어", "저", "처", "커", "터", "퍼", "허", "고", "노", "도", "로", "모", "보", "소", "오"];
const ENGLISH = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
export function opLabel(op) {
  if (op === "*") return "×";
  if (op === "/") return "÷";
  return op;
}
export function isUnary(op) {
  return op === "√" || op === "!";
}
function opsForSize(size, specialOps) {
  const basic = ["+", "-", "*", "/"];
  if (size === 3) return basic;
  if (!specialOps) return basic;
  return ["+", "-", "*", "/", "%", "^", "√", "!"];
}
export function generateBoard(size, specialOps = false) {
  const total = size * size;
  const ops = opsForSize(size, specialOps);
  const numCount = total - ops.length;
  const tiles = [];
  let id = 0;
  for (let n = 1; n <= numCount; n++) {
    tiles.push({ id: id++, kind: "num", value: n, label: String(n) });
  }
  for (const op of ops) {
    tiles.push({ id: id++, kind: "op", op, label: opLabel(op) });
  }
  for (let i = tiles.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [tiles[i], tiles[j]] = [tiles[j], tiles[i]];
  }
  return tiles;
}
export function evaluate(a, op, b) {
  if (op === "+") return a + b;
  if (op === "-") return a - b;
  if (op === "*") return a * b;
  if (op === "/") {
    if (b === 0) return null;
    if (a % b !== 0) return null;
    return a / b;
  }
  if (op === "%") {
    if (b === 0) return null;
    return a % b;
  }
  if (op === "^") {
    if (b < 0 || b > 6) return null;
    const r = Math.pow(a, b);
    if (!Number.isFinite(r) || r > 1e5) return null;
    return r;
  }
  return null;
}
export function evalUnary(op, x) {
  if (op === "√") {
    if (x < 0) return null;
    const r = Math.sqrt(x);
    if (!Number.isInteger(r)) return null;
    return r;
  }
  if (op === "!") {
    if (x < 0 || x > 8 || !Number.isInteger(x)) return null;
    let r = 1;
    for (let i = 2; i <= x; i++) r *= i;
    return r;
  }
  return null;
}
export function pickTarget(tiles, exclude) {
  const nums = tiles.filter((t) => t.kind === "num");
  const ops = tiles.filter((t) => t.kind === "op");
  const bag = [];
  for (const a of nums) for (const b of nums) {
    if (a.id === b.id) continue;
    for (const o of ops) {
      if (isUnary(o.op)) continue;
      const r = evaluate(a.value, o.op, b.value);
      if (r === null || !Number.isFinite(r) || r < 0 || r > 999) continue;
      const weight = a.value <= 12 && b.value <= 12 ? 8 : 1;
      for (let w = 0; w < weight; w++) bag.push(r);
    }
  }
  for (const o of ops) {
    if (!isUnary(o.op)) continue;
    for (const a of nums) {
      const r = evalUnary(o.op, a.value);
      if (r === null || r < 0 || r > 999) continue;
      const weight = a.value <= 12 ? 4 : 1;
      for (let w = 0; w < weight; w++) bag.push(r);
    }
  }
  const filtered = bag.filter((r) => r !== exclude);
  if (filtered.length === 0) return 0;
  return filtered[Math.floor(Math.random() * filtered.length)];
}
export function findEquations(tiles, target) {
  const nums = tiles.filter((t) => t.kind === "num");
  const ops = tiles.filter((t) => t.kind === "op");
  const out = /* @__PURE__ */ new Set();
  for (const a of nums) for (const b of nums) {
    if (a.id === b.id) continue;
    for (const o of ops) {
      if (isUnary(o.op)) continue;
      const r = evaluate(a.value, o.op, b.value);
      if (r === target) out.add(`${a.value} ${opLabel(o.op)} ${b.value} = ${r}`);
    }
  }
  for (const o of ops) {
    if (!isUnary(o.op)) continue;
    for (const a of nums) {
      const r = evalUnary(o.op, a.value);
      if (r === target) out.add(`${o.op === "√" ? `√${a.value}` : `${a.value}!`} = ${r}`);
    }
  }
  for (const un of ops) {
    if (un.op !== "√") continue;
    for (const a of nums) {
      const ua = evalUnary("√", a.value);
      if (ua === null) continue;
      for (const b of nums) {
        if (b.id === a.id) continue;
        for (const o of ops) {
          if (isUnary(o.op)) continue;
          const r = evaluate(ua, o.op, b.value);
          if (r === target) out.add(`√${a.value} ${opLabel(o.op)} ${b.value} = ${r}`);
        }
      }
    }
  }
  for (const un of ops) {
    if (un.op !== "!") continue;
    for (const a of nums) {
      const ua = evalUnary("!", a.value);
      if (ua === null) continue;
      for (const b of nums) {
        if (b.id === a.id) continue;
        for (const o of ops) {
          if (isUnary(o.op)) continue;
          const r = evaluate(ua, o.op, b.value);
          if (r === target) out.add(`${a.value}! ${opLabel(o.op)} ${b.value} = ${r}`);
        }
      }
    }
  }
  return [...out].sort();
}
export function tileLetter(idx, _hangul = true, shuffledOrder) {
  const effective = shuffledOrder ? shuffledOrder[idx] ?? idx : idx;
  if (effective < 26) return ENGLISH[effective];
  return HANGUL[(effective - 26) % HANGUL.length];
}
