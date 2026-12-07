import { Fragment, jsx, jsxs } from "../../../vendor/react.js";
import { C, FloatText, Stamp, Svg, Tap, easeInOut, seg } from "./kit.js";
const P = "#a855f7";
const G = "#22c55e";
const R = "#ef4444";
const B = "#3b82f6";
const O = "#f97316";
const Y = "#facc15";
const GRID = [
  [P, G, B, R, O],
  [B, O, G, P, Y],
  [G, R, Y, O, B],
  [O, Y, R, G, P]
];
const ANS = { r: 1, c: 2 };
const CELL = 44;
const GP = 5;
const OX = 54;
const OY = 40;
const cell = (r, c) => ({ x: OX + c * (CELL + GP), y: OY + r * (CELL + GP) });
const TX = 395;
const TY = 110;
const SCAN = [
  { r: 0, c: 0 },
  { r: 2, c: 1 },
  { r: 0, c: 3 },
  { r: 1, c: 2 }
];
export const colorCodeDemo = {
  steps: [
    { caption: /* @__PURE__ */ jsxs(Fragment, { children: [
      "오른쪽 ",
      /* @__PURE__ */ jsx("b", { children: "2×2 색 카드" }),
      "는 색판의 어느 자리에서 왔을까요?"
    ] }), ms: 3200 },
    { caption: /* @__PURE__ */ jsxs(Fragment, { children: [
      "카드가 ",
      /* @__PURE__ */ jsx("b", { children: "돌아가" }),
      " 있을 수 있어요. ",
      /* @__PURE__ */ jsx("b", { children: "회전" }),
      " 버튼으로 돌려 비교해요."
    ] }), ms: 3600 },
    { caption: /* @__PURE__ */ jsxs(Fragment, { children: [
      "같은 ",
      /* @__PURE__ */ jsx("b", { children: "2×2 자리" }),
      "를 찾아 눌러요. (손가락을 대면 2×2 칸이 표시돼요)"
    ] }), ms: 4400 },
    { caption: /* @__PURE__ */ jsxs(Fragment, { children: [
      "정답이면 ",
      /* @__PURE__ */ jsx("b", { children: "+1점" }),
      "! 다음 카드로 넘어가요."
    ] }), ms: 2800 }
  ],
  render: ({ step, t }) => {
    const rot = step === 0 ? -90 : step === 1 ? -90 + 90 * easeInOut(seg(t, 1100, 600)) : 0;
    const block = [GRID[ANS.r][ANS.c], GRID[ANS.r][ANS.c + 1], GRID[ANS.r + 1][ANS.c], GRID[ANS.r + 1][ANS.c + 1]];
    let hover = null;
    if (step === 2) {
      const k = Math.min(SCAN.length - 1, Math.floor(t / 850));
      hover = SCAN[k];
    }
    if (step === 3) hover = ANS;
    const solved = step === 3 || step === 2 && t >= 3500;
    return /* @__PURE__ */ jsxs(Svg, { children: [
      [1, 2, 3, 4, 5].map((n, c) => /* @__PURE__ */ jsx("text", { x: cell(0, c).x + CELL / 2, y: OY - 8, fontSize: 12, fontWeight: 800, textAnchor: "middle", fill: C.muted, children: n }, n)),
      "ABCD".split("").map((l, r) => /* @__PURE__ */ jsx("text", { x: OX - 14, y: cell(r, 0).y + CELL / 2 + 5, fontSize: 12, fontWeight: 800, textAnchor: "middle", fill: C.muted, children: l }, l)),
      GRID.map(
        (row, r) => row.map((col, c) => {
          const p = cell(r, c);
          return /* @__PURE__ */ jsx("rect", { x: p.x, y: p.y, width: CELL, height: CELL, rx: 8, fill: col }, `${r}${c}`);
        })
      ),
      hover && /* @__PURE__ */ jsx(
        "rect",
        {
          x: cell(hover.r, hover.c).x - 4,
          y: cell(hover.r, hover.c).y - 4,
          width: 2 * CELL + GP + 8,
          height: 2 * CELL + GP + 8,
          rx: 10,
          fill: "none",
          stroke: solved ? C.ok : C.fg,
          strokeWidth: 4,
          strokeDasharray: solved ? void 0 : "8 5"
        }
      ),
      /* @__PURE__ */ jsx("text", { x: TX, y: 40, fontSize: 13, fontWeight: 800, textAnchor: "middle", fill: C.muted, children: "목표 카드" }),
      /* @__PURE__ */ jsx("g", { transform: `translate(${TX} ${TY}) rotate(${rot})`, children: block.map((col, i) => /* @__PURE__ */ jsx("rect", { x: i % 2 * 42 - 41, y: Math.floor(i / 2) * 42 - 41, width: 40, height: 40, rx: 7, fill: col }, i)) }),
      /* @__PURE__ */ jsx("rect", { x: TX - 50, y: 176, width: 100, height: 36, rx: 10, fill: C.card, stroke: C.border, strokeWidth: 1.5 }),
      /* @__PURE__ */ jsx("text", { x: TX, y: 200, fontSize: 14, fontWeight: 900, textAnchor: "middle", fill: C.fg, children: "↻ 회전" }),
      step === 1 && /* @__PURE__ */ jsx(Tap, { x: TX, y: 194, t, at: 900 }),
      step === 1 && /* @__PURE__ */ jsx("text", { x: TX, y: 240, fontSize: 13, fontWeight: 800, textAnchor: "middle", fill: C.ok, opacity: seg(t, 1800, 300), children: "이제 비교하기 쉬워요!" }),
      step === 2 && /* @__PURE__ */ jsx(Tap, { x: cell(ANS.r, ANS.c).x + CELL, y: cell(ANS.r, ANS.c).y + CELL, t, at: 3300 }),
      (step === 3 || step === 2 && t >= 3500) && /* @__PURE__ */ jsxs(Fragment, { children: [
        /* @__PURE__ */ jsx(Stamp, { x: cell(ANS.r, ANS.c + 1).x + CELL + 4, y: cell(ANS.r, ANS.c).y - 2, t: step === 3 ? t + 1e3 : t, at: 3500, r: 15 }),
        step === 3 && /* @__PURE__ */ jsx(FloatText, { x: TX, y: 262, t, at: 200, text: "+1점", size: 26 })
      ] })
    ] });
  }
};
