import { Fragment, jsx, jsxs } from "../../../vendor/react.js";
import { C, FloatText, Stamp, Svg, Tap, easeInOut, lerp, pop, seg } from "./kit.js";
const LV = 3;
const RV = 2;
const TOTAL = 5;
const TAPS = [
  { at: 500, side: "L" },
  { at: 1500, side: "R" },
  { at: 2500, side: "R" },
  { at: 3500, side: "L" },
  { at: 4500, side: "R" }
];
const APPLY = 120;
const PIVOT = { x: 240, y: 64 };
const ARM = 130;
const CARD = { L: 130, R: 350, y: 228 };
const tiltOf = (l, r) => {
  const lw = l * LV;
  const rw = r * RV;
  const max = Math.max(lw, rw, 1);
  return Math.max(-12, Math.min(12, -(lw - rw) / max * 12));
};
function countsAt(t) {
  let l = 0;
  let r = 0;
  let pl = 0;
  let pr = 0;
  let changed = -1e9;
  const born = [];
  for (const tap of TAPS) {
    if (t >= tap.at + APPLY) {
      pl = l;
      pr = r;
      if (tap.side === "L") l++;
      else r++;
      changed = tap.at + APPLY;
      born.push({ side: tap.side, at: tap.at + APPLY });
    }
  }
  return { l, r, pl, pr, changed, born };
}
function Weight({ x, y, v, color, s = 1 }) {
  return /* @__PURE__ */ jsxs("g", { transform: `translate(${x} ${y}) scale(${s})`, children: [
    /* @__PURE__ */ jsx("path", { d: "M-11 -20 L11 -20 L14 0 L-14 0 Z", fill: color, stroke: "rgba(0,0,0,.25)", strokeWidth: 1 }),
    /* @__PURE__ */ jsx("rect", { x: -5, y: -25, width: 10, height: 6, rx: 2, fill: color, stroke: "rgba(0,0,0,.25)", strokeWidth: 1 }),
    /* @__PURE__ */ jsx("text", { y: -5, fontSize: 13, fontWeight: 900, textAnchor: "middle", fill: "#fff", children: v })
  ] });
}
const LCOL = "#3b82f6";
const RCOL = "#f59e0b";
export const scaleDemo = {
  steps: [
    { caption: "왼쪽과 오른쪽 접시에 올릴 수 있는 무게 추가 정해져 있어요.", ms: 3400 },
    { caption: /* @__PURE__ */ jsxs(Fragment, { children: [
      "추는 ",
      /* @__PURE__ */ jsx("b", { children: "정해진 개수를 모두" }),
      " 써야 해요. 이번 문제는 ",
      /* @__PURE__ */ jsx("b", { children: "5개" }),
      "!"
    ] }), ms: 3e3 },
    { caption: /* @__PURE__ */ jsxs(Fragment, { children: [
      /* @__PURE__ */ jsx("b", { children: "+" }),
      " 버튼으로 추를 하나씩 올려요. 더 무거운 쪽이 아래로 기울어요."
    ] }), ms: 5800 },
    { caption: /* @__PURE__ */ jsxs(Fragment, { children: [
      "양쪽 무게가 같아지면 정답! ",
      /* @__PURE__ */ jsx("b", { children: "3×2 = 2×3 = 6" })
    ] }), ms: 4e3 }
  ],
  render: ({ step, t }) => {
    let l = 0;
    let r = 0;
    let angle = 0;
    let born = [];
    if (step === 2) {
      const c = countsAt(t);
      l = c.l;
      r = c.r;
      born = c.born;
      angle = lerp(tiltOf(c.pl, c.pr), tiltOf(l, r), easeInOut(seg(t, c.changed, 550)));
      if (l + r === 0) angle = 0;
    } else if (step === 3) {
      l = 2;
      r = 3;
    }
    const placed = l + r;
    const rad = angle * Math.PI / 180;
    const end = (dir) => ({ x: PIVOT.x + dir * ARM * Math.cos(rad), y: PIVOT.y + dir * ARM * Math.sin(rad) });
    const le = end(-1);
    const re = end(1);
    const PAN_DROP = 46;
    const pan = (e, side, n, v, color) => {
      const py = e.y + PAN_DROP;
      const sum = n * v;
      const done = step === 3;
      return /* @__PURE__ */ jsxs("g", { children: [
        /* @__PURE__ */ jsx("line", { x1: e.x, y1: e.y, x2: e.x - 40, y2: py, stroke: C.muted, strokeWidth: 1.5 }),
        /* @__PURE__ */ jsx("line", { x1: e.x, y1: e.y, x2: e.x + 40, y2: py, stroke: C.muted, strokeWidth: 1.5 }),
        Array.from({ length: n }).map((_, i) => {
          const b = born.filter((q) => q.side === side)[i];
          const s = step === 2 && b ? pop(seg(t, b.at, 300)) : 1;
          const x = e.x + (i - (n - 1) / 2) * 27;
          return /* @__PURE__ */ jsx(Weight, { x, y: py, v, color, s }, i);
        }),
        /* @__PURE__ */ jsx("path", { d: `M${e.x - 48} ${py} Q${e.x} ${py + 18} ${e.x + 48} ${py} Z`, fill: C.card, stroke: C.muted, strokeWidth: 2 }),
        /* @__PURE__ */ jsxs(
          "text",
          {
            x: e.x,
            y: py + 34,
            fontSize: done ? 17 : 13,
            fontWeight: 800,
            textAnchor: "middle",
            fill: done ? C.ok : C.muted,
            children: [
              "무게 ",
              sum
            ]
          }
        )
      ] });
    };
    const card = (side) => {
      const cx = CARD[side];
      const v = side === "L" ? LV : RV;
      const n = side === "L" ? l : r;
      const color = side === "L" ? LCOL : RCOL;
      const hiAt = side === "L" ? 400 : 1500;
      const hi = step === 0 ? seg(t, hiAt, 300) * (1 - seg(t, hiAt + 1300, 300)) : 0;
      const y = CARD.y;
      return /* @__PURE__ */ jsxs("g", { children: [
        /* @__PURE__ */ jsx("rect", { x: cx - 78, y: y - 26, width: 156, height: 52, rx: 12, fill: C.card, stroke: hi > 0 ? C.accent : C.border, strokeWidth: 2 + hi * 2 }),
        /* @__PURE__ */ jsx(Weight, { x: cx - 52, y: y + 12, v, color, s: 1 + hi * 0.25 }),
        /* @__PURE__ */ jsx("circle", { cx: cx - 2, cy: y, r: 12, fill: C.bg, stroke: C.border, strokeWidth: 1.5 }),
        /* @__PURE__ */ jsx("text", { x: cx - 2, y: y + 5, fontSize: 16, fontWeight: 900, textAnchor: "middle", fill: C.muted, children: "−" }),
        /* @__PURE__ */ jsx("text", { x: cx + 26, y: y + 6, fontSize: 18, fontWeight: 900, textAnchor: "middle", fill: C.fg, children: n }),
        /* @__PURE__ */ jsx("circle", { cx: cx + 54, cy: y, r: 12, fill: C.primary }),
        /* @__PURE__ */ jsx("text", { x: cx + 54, y: y + 5.5, fontSize: 17, fontWeight: 900, textAnchor: "middle", fill: "#fff", children: "+" })
      ] });
    };
    const counterHi = step === 1 ? Math.sin(Math.min(1, t / 2600) * Math.PI * 4) ** 2 : 0;
    const full = placed === TOTAL;
    return /* @__PURE__ */ jsxs(Svg, { children: [
      /* @__PURE__ */ jsxs("g", { transform: `translate(240 22) scale(${1 + counterHi * 0.18})`, children: [
        /* @__PURE__ */ jsx("rect", { x: -62, y: -16, width: 124, height: 32, rx: 16, fill: C.card, stroke: counterHi > 0.1 ? C.accent : C.border, strokeWidth: 2 }),
        /* @__PURE__ */ jsxs("text", { y: 6, fontSize: 15, fontWeight: 800, textAnchor: "middle", fill: full ? C.ok : C.fg, children: [
          "추 ",
          placed,
          " / ",
          TOTAL,
          "개"
        ] })
      ] }),
      /* @__PURE__ */ jsx("path", { d: `M${PIVOT.x - 46} 184 L${PIVOT.x + 46} 184 L${PIVOT.x + 30} 170 L${PIVOT.x - 30} 170 Z`, fill: C.muted, opacity: 0.6 }),
      /* @__PURE__ */ jsx("rect", { x: PIVOT.x - 4, y: PIVOT.y, width: 8, height: 108, fill: C.muted, opacity: 0.6 }),
      /* @__PURE__ */ jsx("line", { x1: le.x, y1: le.y, x2: re.x, y2: re.y, stroke: C.fg, strokeWidth: 6, strokeLinecap: "round" }),
      /* @__PURE__ */ jsx("circle", { cx: PIVOT.x, cy: PIVOT.y, r: 7, fill: C.accent }),
      pan(le, "L", l, LV, LCOL),
      pan(re, "R", r, RV, RCOL),
      card("L"),
      card("R"),
      step === 2 && TAPS.map((tap, i) => /* @__PURE__ */ jsx(Tap, { x: CARD[tap.side] + 54, y: CARD.y, t, at: tap.at }, i)),
      step === 3 && /* @__PURE__ */ jsxs(Fragment, { children: [
        /* @__PURE__ */ jsx(Stamp, { x: PIVOT.x, y: PIVOT.y + 44, t, at: 250, r: 18 }),
        /* @__PURE__ */ jsx(FloatText, { x: PIVOT.x, y: PIVOT.y + 104, t, at: 450, text: "+1점", size: 26 })
      ] })
    ] });
  }
};
