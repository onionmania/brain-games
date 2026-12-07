import { Fragment, jsx, jsxs } from "../../../vendor/react.js";
import { C, FloatText, Stamp, Svg, Tap, easeInOut, lerp, pop, seg } from "./kit.js";
const CELL = 38;
const GAP = 5;
const OX = 96;
const OY = 26;
const cx = (c) => OX + c * (CELL + GAP);
const cy = (r) => OY + r * (CELL + GAP);
const CELLS = [
  { r: 0, c: 0, v: "4", blank: true },
  { r: 0, c: 1, v: "+", op: true },
  { r: 0, c: 2, v: "3" },
  { r: 0, c: 3, v: "=", op: true },
  { r: 0, c: 4, v: "7" },
  { r: 1, c: 0, v: "×", op: true },
  { r: 2, c: 0, v: "2" },
  { r: 3, c: 0, v: "=", op: true },
  { r: 4, c: 0, v: "8" }
];
const TILES = ["9", "4", "5"];
const TX = 400;
const TY = (i) => 70 + i * 52;
export const crossmathDemo = {
  steps: [
    { caption: /* @__PURE__ */ jsxs(Fragment, { children: [
      /* @__PURE__ */ jsx("b", { children: "가로줄" }),
      "과 ",
      /* @__PURE__ */ jsx("b", { children: "세로줄" }),
      "의 식이 모두 맞도록 빈칸을 채우는 퍼즐이에요."
    ] }), ms: 4e3 },
    { caption: /* @__PURE__ */ jsxs(Fragment, { children: [
      "빈칸을 누르고 → 아래 ",
      /* @__PURE__ */ jsx("b", { children: "숫자 타일" }),
      "을 고르면 쏙 들어가요. 다시 누르면 빠져요."
    ] }), ms: 3600 },
    { caption: /* @__PURE__ */ jsxs(Fragment, { children: [
      /* @__PURE__ */ jsx("b", { children: "곱셈·나눗셈" }),
      "은 덧셈·뺄셈보다 ",
      /* @__PURE__ */ jsx("b", { children: "먼저" }),
      " 계산해요."
    ] }), ms: 4200 },
    { caption: /* @__PURE__ */ jsxs(Fragment, { children: [
      /* @__PURE__ */ jsx("b", { children: "정답 확인" }),
      "! 맞히면 +1점, 틀리면 −1점과 함께 차례가 넘어가요."
    ] }), ms: 3600 }
  ],
  render: ({ step, t }) => {
    if (step === 2) {
      const hi = seg(t, 700, 400);
      const res = seg(t, 1700, 400);
      const fin = seg(t, 2700, 400);
      const toks = ["2", "+", "3", "×", "4", "=", "14"];
      return /* @__PURE__ */ jsxs(Svg, { children: [
        toks.map((tk, i) => {
          const x = 60 + i * 54;
          const isMul = i >= 2 && i <= 4;
          const isOp = tk === "+" || tk === "×" || tk === "=";
          return /* @__PURE__ */ jsxs("g", { children: [
            /* @__PURE__ */ jsx("rect", { x, y: 96, width: 46, height: 46, rx: 10, fill: isMul && hi > 0 ? "rgba(250,204,21,.35)" : C.card, stroke: isMul && hi > 0 ? C.accent : C.border, strokeWidth: 2 }),
            /* @__PURE__ */ jsx("text", { x: x + 23, y: 128, fontSize: 24, fontWeight: 900, textAnchor: "middle", fill: isOp ? C.primary : C.fg, opacity: i === 6 ? fin : 1, children: tk })
          ] }, i);
        }),
        /* @__PURE__ */ jsxs("g", { opacity: res, children: [
          /* @__PURE__ */ jsx("path", { d: `M${60 + 2 * 54 + 4} 152 Q${60 + 3 * 54 + 23} 178 ${60 + 4 * 54 + 42} 152`, fill: "none", stroke: C.accent, strokeWidth: 3 }),
          /* @__PURE__ */ jsx("text", { x: 60 + 3 * 54 + 23, y: 200, fontSize: 18, fontWeight: 900, textAnchor: "middle", fill: C.accent, children: "① 3 × 4 = 12" })
        ] }),
        /* @__PURE__ */ jsx("text", { x: 60 + 3 * 54 + 23, y: 232, fontSize: 18, fontWeight: 900, textAnchor: "middle", fill: C.fg, opacity: fin, children: "② 2 + 12 = 14" }),
        /* @__PURE__ */ jsx("text", { x: 240, y: 60, fontSize: 15, fontWeight: 800, textAnchor: "middle", fill: C.muted, children: "계산 순서" })
      ] });
    }
    let place = 0;
    let selBlank = false;
    if (step === 1) {
      selBlank = t >= 700;
      place = easeInOut(seg(t, 1900, 500));
    } else if (step === 3) {
      place = 1;
    }
    const rowHi = step === 0 ? seg(t, 500, 300) * (1 - seg(t, 1900, 300)) : 0;
    const colHi = step === 0 ? seg(t, 2100, 300) * (1 - seg(t, 3500, 300)) : 0;
    const ok = step === 3 && t >= 900;
    const tileFrom = { x: TX, y: TY(1) };
    const tileTo = { x: cx(0) + CELL / 2, y: cy(0) + CELL / 2 };
    const tx = lerp(tileFrom.x, tileTo.x, place);
    const ty = lerp(tileFrom.y, tileTo.y, place) - Math.sin(place * Math.PI) * 30;
    return /* @__PURE__ */ jsxs(Svg, { children: [
      /* @__PURE__ */ jsx("rect", { x: cx(0) - 4, y: cy(0) - 4, width: 5 * CELL + 4 * GAP + 8, height: CELL + 8, rx: 10, fill: "none", stroke: ok ? C.ok : C.accent, strokeWidth: 3, opacity: ok ? 1 : rowHi }),
      /* @__PURE__ */ jsx("rect", { x: cx(0) - 4, y: cy(0) - 4, width: CELL + 8, height: 5 * CELL + 4 * GAP + 8, rx: 10, fill: "none", stroke: ok ? C.ok : C.accent, strokeWidth: 3, opacity: ok ? 1 : colHi }),
      CELLS.map((c, i) => {
        const x = cx(c.c);
        const y = cy(c.r);
        if (c.blank) {
          return /* @__PURE__ */ jsx(
            "rect",
            {
              x,
              y,
              width: CELL,
              height: CELL,
              rx: 8,
              fill: selBlank ? "rgba(14,165,233,.12)" : "none",
              stroke: selBlank ? C.primary : C.muted,
              strokeWidth: selBlank ? 3 : 1.6,
              strokeDasharray: selBlank ? void 0 : "5 4"
            },
            i
          );
        }
        return /* @__PURE__ */ jsxs("g", { children: [
          /* @__PURE__ */ jsx("rect", { x, y, width: CELL, height: CELL, rx: 8, fill: c.op ? C.bg : C.card, stroke: C.border, strokeWidth: 1.5 }),
          /* @__PURE__ */ jsx("text", { x: x + CELL / 2, y: y + CELL / 2 + 8, fontSize: 22, fontWeight: 900, textAnchor: "middle", fill: c.op ? C.primary : C.fg, children: c.v })
        ] }, i);
      }),
      /* @__PURE__ */ jsx("text", { x: TX, y: 40, fontSize: 13, fontWeight: 800, textAnchor: "middle", fill: C.muted, children: "숫자 타일" }),
      TILES.map(
        (v, i) => i === 1 ? null : /* @__PURE__ */ jsxs("g", { children: [
          /* @__PURE__ */ jsx("rect", { x: TX - 22, y: TY(i) - 22, width: 44, height: 44, rx: 10, fill: "rgba(14,165,233,.12)", stroke: C.primary, strokeWidth: 2 }),
          /* @__PURE__ */ jsx("text", { x: TX, y: TY(i) + 8, fontSize: 22, fontWeight: 900, textAnchor: "middle", fill: C.primary, children: v })
        ] }, i)
      ),
      /* @__PURE__ */ jsxs("g", { transform: `translate(${tx} ${ty})`, children: [
        /* @__PURE__ */ jsx("rect", { x: -22 + place * 3, y: -22 + place * 3, width: 44 - place * 6, height: 44 - place * 6, rx: 10, fill: place > 0.95 ? C.card : "rgba(14,165,233,.12)", stroke: place > 0.95 ? C.border : C.primary, strokeWidth: 2 }),
        /* @__PURE__ */ jsx("text", { y: 8, fontSize: 22, fontWeight: 900, textAnchor: "middle", fill: place > 0.95 ? C.fg : C.primary, children: "4" })
      ] }),
      step === 1 && /* @__PURE__ */ jsxs(Fragment, { children: [
        /* @__PURE__ */ jsx(Tap, { x: cx(0) + CELL / 2, y: cy(0) + CELL / 2, t, at: 600 }),
        /* @__PURE__ */ jsx(Tap, { x: TX, y: TY(1), t, at: 1700 })
      ] }),
      step === 0 && /* @__PURE__ */ jsxs(Fragment, { children: [
        /* @__PURE__ */ jsx("text", { x: cx(5) + 8, y: cy(0) + 26, fontSize: 14, fontWeight: 800, fill: C.accent, opacity: rowHi, children: "← 가로" }),
        /* @__PURE__ */ jsx("text", { x: cx(1) + 6, y: cy(4) + 26, fontSize: 14, fontWeight: 800, fill: C.accent, opacity: colHi, children: "← 세로" })
      ] }),
      step === 3 && /* @__PURE__ */ jsxs(Fragment, { children: [
        /* @__PURE__ */ jsx("rect", { x: TX - 60, y: 206, width: 120, height: 38, rx: 12, fill: C.primary }),
        /* @__PURE__ */ jsx("text", { x: TX, y: 231, fontSize: 15, fontWeight: 900, textAnchor: "middle", fill: "#fff", children: "정답 확인" }),
        /* @__PURE__ */ jsx(Tap, { x: TX, y: 225, t, at: 500 }),
        /* @__PURE__ */ jsx(Stamp, { x: cx(4) + CELL + 18, y: cy(0) + CELL / 2, t, at: 950, r: 14 }),
        /* @__PURE__ */ jsx(Stamp, { x: cx(0) + CELL / 2, y: cy(4) + CELL + 14, t, at: 1100, r: 14 }),
        /* @__PURE__ */ jsx(FloatText, { x: cx(2) + 20, y: cy(2) + 30, t, at: 1200, text: "+1점", size: 28 }),
        /* @__PURE__ */ jsx("g", { opacity: pop(seg(t, 950, 300)), children: /* @__PURE__ */ jsx("text", { x: cx(2) + 20, y: cy(3) + 40, fontSize: 13, fontWeight: 800, textAnchor: "middle", fill: C.muted, children: "4 + 3 = 7 · 4 × 2 = 8" }) })
      ] })
    ] });
  }
};
