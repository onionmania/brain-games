export const MAX_LEVEL = 20;
export function oklch(L, C, hDeg) {
  const h = hDeg * Math.PI / 180;
  const a = C * Math.cos(h);
  const b = C * Math.sin(h);
  const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = L - 0.0894841775 * a - 1.291485548 * b;
  const l = l_ ** 3, m = m_ ** 3, s = s_ ** 3;
  const rgb = [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s
  ].map((v) => {
    const c = Math.max(0, Math.min(1, v));
    const g = c <= 31308e-7 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055;
    return Math.round(g * 255).toString(16).padStart(2, "0");
  });
  return "#" + rgb.join("");
}
export function packDots(r, count = 900) {
  const out = [];
  const cell = 0.06;
  const grid = /* @__PURE__ */ new Map();
  const gk = (x, y) => `${Math.floor(x / cell)},${Math.floor(y / cell)}`;
  const sizes = [0.034, 0.028, 0.023, 0.019, 0.015, 0.012];
  for (const base of sizes) {
    for (let t = 0; t < 2600 && out.length < count; t++) {
      const rad = base * (0.85 + r() * 0.3);
      const ang = r() * Math.PI * 2;
      const dist = Math.sqrt(r()) * (0.985 - rad);
      const x = Math.cos(ang) * dist;
      const y = Math.sin(ang) * dist;
      const cx = Math.floor(x / cell);
      const cy = Math.floor(y / cell);
      let ok = true;
      for (let i = -2; i <= 2 && ok; i++)
        for (let j = -2; j <= 2 && ok; j++) {
          for (const k of grid.get(`${cx + i},${cy + j}`) ?? []) {
            const d = out[k];
            if (Math.hypot(d.x - x, d.y - y) < d.r + rad + 6e-3) {
              ok = false;
              break;
            }
          }
        }
      if (!ok) continue;
      grid.set(gk(x, y), [...grid.get(gk(x, y)) ?? [], out.length]);
      out.push({ x, y, r: rad });
    }
  }
  return out;
}
export function levelParams(level) {
  const t = (Math.min(MAX_LEVEL, Math.max(1, level)) - 1) / (MAX_LEVEL - 1);
  const ease = t ** 1.1;
  return {
    hueGap: 150 - 136 * ease,
    // 배경과 숫자의 색상 차이 (도)
    lightGap: 0.2 * (1 - ease) ** 1.4,
    // 밝기 차이
    jitterL: 0.035 + 0.07 * t,
    // 점마다 밝기 흔들림
    jitterH: 5 + 11 * t,
    // 점마다 색상 흔들림
    twoDigits: level >= 6
  };
}
const THEMES = [
  { bg: 55, dir: 1 },
  // 주황 바탕 → 초록 쪽 숫자
  { bg: 105, dir: -1 },
  // 올리브 바탕 → 빨강 쪽 숫자
  { bg: 30, dir: 1 },
  // 분홍·주황 바탕 → 노랑초록 숫자
  { bg: 150, dir: -1 },
  // 초록 바탕 → 주황 숫자
  { bg: 250, dir: 1 }
  // 파랑 바탕 → 보라·분홍 숫자
];
export function makeAnswer(level, r) {
  const two = levelParams(level).twoDigits && r() < 0.75;
  if (!two) return String(1 + Math.floor(r() * 9));
  return String(10 + Math.floor(r() * 90));
}
export function makePlate(level, answer, mask, r = Math.random) {
  const p = levelParams(level);
  const th = THEMES[Math.floor(r() * THEMES.length)];
  const bgH = th.bg + (r() - 0.5) * 10;
  const fgH = bgH + th.dir * p.hueGap;
  const baseL = 0.7 + (r() - 0.5) * 0.06;
  const sign = r() < 0.5 ? -1 : 1;
  const bgL = baseL + sign * p.lightGap / 2;
  const fgL = baseL - sign * p.lightGap / 2;
  const C = 0.13;
  const dots = packDots(r).map((d) => ({ ...d, inside: mask(d.x, d.y) }));
  const jit = dots.map(() => ({ l: (r() - 0.5) * 2, h: (r() - 0.5) * 2, c: (r() - 0.5) * 2 }));
  const colorOf = (d, i, boost = false) => {
    const j = jit[i];
    if (boost) return d.inside ? oklch(0.55, 0.2, 145) : oklch(0.86, 0.03, bgH);
    const H = (d.inside ? fgH : bgH) + j.h * p.jitterH;
    const L = (d.inside ? fgL : bgL) + j.l * p.jitterL;
    return oklch(L, C + j.c * 0.025, H);
  };
  return { dots, answer, bg: [oklch(bgL, C, bgH)], fg: [oklch(fgL, C, fgH)], colorOf };
}
const LOOKALIKE = {
  "0": ["8", "6", "9"],
  "1": ["7", "4"],
  "2": ["7", "3", "5"],
  "3": ["8", "5", "2"],
  "4": ["1", "9", "7"],
  "5": ["6", "3", "2"],
  "6": ["5", "8", "0"],
  "7": ["1", "2", "4"],
  "8": ["3", "0", "6"],
  "9": ["4", "0", "8"]
};
export function makeChoices(answer, r = Math.random) {
  const set = /* @__PURE__ */ new Set([answer]);
  let guard = 0;
  while (set.size < 4 && guard++ < 50) {
    const digits = [...answer];
    const k = Math.floor(r() * digits.length);
    const opts = LOOKALIKE[digits[k]];
    digits[k] = r() < 0.8 ? opts[Math.floor(r() * opts.length)] : String(Math.floor(r() * 10));
    const v = digits.join("");
    if (v[0] !== "0") set.add(v);
  }
  while (set.size < 4) set.add(String(answer.length === 1 ? 1 + Math.floor(r() * 9) : 10 + Math.floor(r() * 90)));
  const out = [...set];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
