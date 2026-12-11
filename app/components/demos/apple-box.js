import { Fragment, jsx, jsxs } from "../../../vendor/react.js";
import { C, FloatText, Svg, Tap, easeOut, pop, seg } from "./kit.js";
const COLS = 6;
const ROWS = 4;
const VALS = [
  [3, 7, 5, 6, 2, 1],
  [4, 6, 1, 9, 3, 4],
  [2, 8, 6, 4, 7, 5],
  [9, 1, 3, 5, 2, 6]
];
const CS = 52;
const OX = 84;
const OY = 40;
const px = (c) => OX + c * CS;
const py = (r) => OY + r * CS;
const A = { r1: 0, c1: 0, r2: 0, c2: 1 };
const B = { r1: 0, c1: 4, r2: 1, c2: 5 };
const inR = (r, c, q) => r >= q.r1 && r <= q.r2 && c >= q.c1 && c <= q.c2;
function Apple({ x, y, v, s = 1, lit = false }) {
  if (s <= 0.01) return null;
  const cx = x + CS / 2;
  const cy = y + CS / 2;
  return /* @__PURE__ */ jsxs("g", { transform: `translate(${cx} ${cy}) scale(${s * (lit ? 1.08 : 1)}) translate(${-cx} ${-cy})`, children: [
    /* @__PURE__ */ jsx("path", { d: `M${cx} ${cy - 17} q1 -7 8 -9`, stroke: "#6b4423", strokeWidth: 2.2, fill: "none", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx("path", { d: `M${cx + 2} ${cy - 20} q8 -7 13 -2 q-5 6 -13 2z`, fill: "#4ade80", stroke: "#15803d", strokeWidth: 1 }),
    /* @__PURE__ */ jsx("circle", { cx, cy: cy + 2, r: 19.5, fill: lit ? "#ff5a4f" : "#e5484d", stroke: "#7f1d1d", strokeWidth: 2 }),
    /* @__PURE__ */ jsx("ellipse", { cx: cx - 8, cy: cy - 8, rx: 4.5, ry: 2.8, fill: "#fff", opacity: 0.35, transform: `rotate(-35 ${cx - 8} ${cy - 8})` }),
    /* @__PURE__ */ jsx("text", { x: cx, y: cy + 9.5, textAnchor: "middle", fontSize: 24, fontWeight: 900, fill: "#fff", stroke: "#7f1d1d", strokeWidth: 0.8, paintOrder: "stroke", children: v })
  ] });
}
function Sel({ q, k, ok }) {
  const x1 = px(q.c1);
  const y1 = py(q.r1);
  const w = (q.c2 - q.c1 + 1) * CS;
  const h = (q.r2 - q.r1 + 1) * CS;
  const e = easeOut(k);
  const col = ok ? "#10b981" : "#2563eb";
  return /* @__PURE__ */ jsx("g", { children: /* @__PURE__ */ jsx("rect", { x: x1 + 2, y: y1 + 2, width: Math.max(CS - 4, (w - 4) * e), height: Math.max(CS - 4, (h - 4) * e), rx: 9, fill: ok ? "rgba(16,185,129,0.22)" : "rgba(37,99,235,0.14)", stroke: col, strokeWidth: 3.5 }) });
}
export const appleBoxDemo = {
  steps: [
    { caption: /* @__PURE__ */ jsxs(Fragment, { children: [
      "사과마다 ",
      /* @__PURE__ */ jsx("b", { children: "1~9 숫자" }),
      "가 적혀 있어요."
    ] }), ms: 3e3 },
    { caption: /* @__PURE__ */ jsxs(Fragment, { children: [
      "손가락이나 마우스로 ",
      /* @__PURE__ */ jsx("b", { children: "직사각형" }),
      "을 드래그해요. 안의 합이 ",
      /* @__PURE__ */ jsx("b", { children: "10" }),
      "이면 초록색! 놓으면 지워져요."
    ] }), ms: 4400 },
    { caption: /* @__PURE__ */ jsxs(Fragment, { children: [
      "여러 줄을 한꺼번에 묶어도 돼요. ",
      /* @__PURE__ */ jsx("b", { children: "합이 10" }),
      "이기만 하면 OK!"
    ] }), ms: 4400 },
    { caption: /* @__PURE__ */ jsxs(Fragment, { children: [
      "지운 사과 ",
      /* @__PURE__ */ jsx("b", { children: "1개 = 1점" }),
      ". 제한 시간 안에 최대한 많이 지워요. 다 지우면 퍼펙트!"
    ] }), ms: 4200 }
  ],
  render: ({ step, t }) => {
    const goneA = step === 1 ? seg(t, 2600, 400) : step >= 2 ? 1 : 0;
    const goneB = step === 2 ? seg(t, 2500, 400) : step === 3 ? 1 : 0;
    const score = step === 1 ? t > 2700 ? 2 : 0 : step === 2 ? t > 2600 ? 6 : 2 : step === 3 ? 6 : 0;
    let selQ = null;
    let k = 0;
    let sum = 0;
    let ok = false;
    if (step === 1 && t > 500 && t < 2600) {
      selQ = A;
      k = seg(t, 700, 900);
      sum = k < 0.5 ? 3 : 10;
      ok = k >= 0.99;
    }
    if (step === 2 && t > 500 && t < 2500) {
      selQ = B;
      k = seg(t, 700, 1100);
      sum = k < 0.34 ? 2 : k < 0.67 ? 3 : k < 0.99 ? 6 : 10;
      ok = k >= 0.99;
    }
    const timeFrac = step === 3 ? 1 - seg(t, 300, 3600) * 0.45 : 1;
    return /* @__PURE__ */ jsxs(Svg, { children: [
      /* @__PURE__ */ jsxs("text", { x: OX, y: 26, fontSize: 15, fontWeight: 800, fill: C.fg, children: [
        "점수 ",
        score
      ] }),
      step === 3 && /* @__PURE__ */ jsxs("g", { children: [
        /* @__PURE__ */ jsxs("text", { x: OX + 74, y: 26, fontSize: 13, fontWeight: 800, fill: C.muted, children: [
          "⏱ ",
          Math.max(0, Math.round(120 * timeFrac)),
          "초"
        ] }),
        /* @__PURE__ */ jsx("rect", { x: OX + 150, y: 14, width: 162, height: 12, rx: 6, fill: C.border, opacity: 0.6 }),
        /* @__PURE__ */ jsx("rect", { x: OX + 150, y: 14, width: 162 * timeFrac, height: 12, rx: 6, fill: C.primary })
      ] }),
      /* @__PURE__ */ jsx("rect", { x: OX - 8, y: OY - 6, width: COLS * CS + 16, height: ROWS * CS + 12, rx: 14, fill: "#dff3d4", opacity: 0.95 }),
      VALS.map(
        (row, r) => row.map((v, c) => {
          const appear = step === 0 ? pop(seg(t, (r * COLS + c) * 90, 380)) : 1;
          let s = appear;
          if (inR(r, c, A)) s *= 1 - goneA;
          if (inR(r, c, B)) s *= 1 - goneB;
          const lit = !!selQ && inR(r, c, selQ) && k > 0.05;
          return /* @__PURE__ */ jsx(Apple, { x: px(c), y: py(r), v, s, lit }, `${r}-${c}`);
        })
      ),
      selQ && /* @__PURE__ */ jsx(Sel, { q: selQ, k, ok }),
      selQ && /* @__PURE__ */ jsxs("g", { children: [
        /* @__PURE__ */ jsx("rect", { x: px(selQ.c1) + 2, y: py(selQ.r2) + CS + 3, width: 72, height: 20, rx: 10, fill: ok ? "#059669" : "#2563eb" }),
        /* @__PURE__ */ jsxs("text", { x: px(selQ.c1) + 38, y: py(selQ.r2) + CS + 17, textAnchor: "middle", fontSize: 12, fontWeight: 900, fill: "#fff", children: [
          "합 ",
          sum,
          ok ? " ✓" : ""
        ] })
      ] }),
      step === 1 && /* @__PURE__ */ jsx(Tap, { x: px(0) + CS / 2, y: py(0) + CS / 2, t, at: 600 }),
      step === 2 && /* @__PURE__ */ jsx(Tap, { x: px(4) + CS / 2, y: py(0) + CS / 2, t, at: 600 }),
      step === 1 && /* @__PURE__ */ jsx(FloatText, { x: px(1), y: py(0) + 20, t, at: 2600, text: "+2점" }),
      step === 2 && /* @__PURE__ */ jsx(FloatText, { x: px(5) - 20, y: py(1) + 10, t, at: 2500, text: "+4점" }),
      step === 3 && t > 3e3 && /* @__PURE__ */ jsx("g", { opacity: seg(t, 3e3, 400), children: /* @__PURE__ */ jsx("text", { x: px(3), y: OY + ROWS * CS + 26, textAnchor: "middle", fontSize: 13, fontWeight: 800, fill: C.ok, children: "🍎 170개를 모두 지우면 퍼펙트 클리어!" }) })
    ] });
  }
};
