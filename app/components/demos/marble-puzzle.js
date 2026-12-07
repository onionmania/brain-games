import { Fragment, jsx, jsxs } from "../../../vendor/react.js";
import { C, FloatText, Svg, Tap, easeInOut, lerp, pop, seg } from "./kit.js";
const COLORS = { R: "#ef4444", G: "#84cc16", B: "#38bdf8", P: "#a855f7", O: "#f59e0b" };
const BOARD = ["RRRGG.", "RBBG..", "BBB..."];
const R = 22;
const GAP = 52;
const BX = 70;
const BY = 60;
const at = (c, r) => ({ x: BX + c * GAP, y: BY + r * GAP });
const PIECES = [
  { key: "P", cells: [[5, 0], [5, 1], [5, 2]], tray: [[0, 0], [1, 0], [2, 0]], trayAt: { x: 120, y: 236 } },
  { key: "O", cells: [[4, 1], [4, 2], [3, 2]], tray: [[0, 0], [0, 1], [1, 1]], trayAt: { x: 262, y: 218 }, flip: true }
];
function Marble({ x, y, color, s = 1 }) {
  return /* @__PURE__ */ jsxs("g", { transform: `translate(${x} ${y}) scale(${s})`, children: [
    /* @__PURE__ */ jsx("circle", { r: R, fill: color }),
    /* @__PURE__ */ jsx("circle", { r: R, fill: "url(#mpShine)" })
  ] });
}
function Links({ cells, color, pos }) {
  const out = [];
  for (let i = 0; i < cells.length; i++)
    for (let j = i + 1; j < cells.length; j++) {
      const [a, b] = [cells[i], cells[j]];
      if (Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) === 1) {
        const p = pos(a[0], a[1]);
        const q = pos(b[0], b[1]);
        out.push(/* @__PURE__ */ jsx("line", { x1: p.x, y1: p.y, x2: q.x, y2: q.y, stroke: color, strokeWidth: 14 }, `${i}-${j}`));
      }
    }
  return /* @__PURE__ */ jsx(Fragment, { children: out });
}
function Stars({ n }) {
  return /* @__PURE__ */ jsxs("g", { children: [
    Array.from({ length: 5 }).map((_, i) => /* @__PURE__ */ jsx("text", { x: 388 + i * 19, y: 56, fontSize: 16, textAnchor: "middle", opacity: i < n ? 1 : 0.2, children: "⭐" }, i)),
    /* @__PURE__ */ jsxs("text", { x: 426, y: 86, fontSize: 17, fontWeight: 900, textAnchor: "middle", fill: C.primary, children: [
      n,
      "점"
    ] })
  ] });
}
export const marblePuzzleDemo = {
  steps: [
    { caption: /* @__PURE__ */ jsxs(Fragment, { children: [
      "판에 구슬 조각 몇 개가 ",
      /* @__PURE__ */ jsx("b", { children: "미리 놓여" }),
      " 있어요. 검은 구멍이 빈칸이에요."
    ] }), ms: 3200 },
    { caption: /* @__PURE__ */ jsxs(Fragment, { children: [
      "남은 조각으로 빈칸을 ",
      /* @__PURE__ */ jsx("b", { children: "빈틈없이" }),
      " 채워요. 조각은 ",
      /* @__PURE__ */ jsx("b", { children: "돌리거나 뒤집어도" }),
      " 돼요."
    ] }), ms: 5200 },
    { caption: /* @__PURE__ */ jsxs(Fragment, { children: [
      /* @__PURE__ */ jsx("b", { children: "힌트" }),
      "를 볼 때마다 별이 하나씩 줄어요."
    ] }), ms: 3200 },
    { caption: /* @__PURE__ */ jsxs(Fragment, { children: [
      "완성하면 ",
      /* @__PURE__ */ jsx("b", { children: "남은 별만큼" }),
      " 점수를 받아요."
    ] }), ms: 3e3 }
  ],
  render: ({ step, t }) => {
    const stars = step === 3 || step === 2 && t >= 1300 ? 4 : 5;
    const boardH = 3 * GAP;
    return /* @__PURE__ */ jsxs(Svg, { children: [
      /* @__PURE__ */ jsx("defs", { children: /* @__PURE__ */ jsxs("radialGradient", { id: "mpShine", cx: "35%", cy: "30%", r: "70%", children: [
        /* @__PURE__ */ jsx("stop", { offset: "0%", stopColor: "#fff", stopOpacity: 0.75 }),
        /* @__PURE__ */ jsx("stop", { offset: "35%", stopColor: "#fff", stopOpacity: 0.1 }),
        /* @__PURE__ */ jsx("stop", { offset: "100%", stopColor: "#000", stopOpacity: 0.25 })
      ] }) }),
      /* @__PURE__ */ jsx(Stars, { n: stars }),
      /* @__PURE__ */ jsx("rect", { x: BX - 36, y: BY - 36, width: 6 * GAP + 20, height: boardH + 20, rx: 16, fill: "#1e293b" }),
      Object.keys(COLORS).map((k) => {
        const cells = [];
        BOARD.forEach((row, r) => row.split("").forEach((ch, c) => ch === k && cells.push([c, r])));
        return /* @__PURE__ */ jsx(Links, { cells, color: COLORS[k], pos: at }, k);
      }),
      BOARD.map(
        (row, r) => row.split("").map((ch, c) => {
          const p = at(c, r);
          if (ch === ".") {
            const blink = step === 0 ? 0.5 + 0.5 * Math.sin(t / 180) : 0;
            return /* @__PURE__ */ jsx("circle", { cx: p.x, cy: p.y, r: R - 4, fill: "#0b1220", stroke: C.accent, strokeWidth: blink * 3 }, `${r}${c}`);
          }
          return /* @__PURE__ */ jsx(Marble, { x: p.x, y: p.y, color: COLORS[ch] }, `${r}${c}`);
        })
      ),
      PIECES.map((pc, k) => {
        const start = 400 + k * 2200;
        const flipK = pc.flip ? seg(t, start + 300, 500) : 0;
        const move = step === 1 ? easeInOut(seg(t, start + (pc.flip ? 900 : 300), 900)) : step > 1 ? 1 : 0;
        const traySz = 34;
        const pos = (c, r) => {
          const tcell = pc.tray[pc.cells.findIndex((q) => q[0] === c && q[1] === r)];
          const fx = pc.trayAt.x + tcell[0] * traySz * (pc.flip ? 1 - 2 * flipK : 1);
          const fy = pc.trayAt.y + tcell[1] * traySz;
          const to = at(c, r);
          return { x: lerp(fx, to.x, move), y: lerp(fy, to.y, move) };
        };
        const s = lerp(0.72, 1, move);
        return /* @__PURE__ */ jsxs("g", { children: [
          /* @__PURE__ */ jsx(Links, { cells: pc.cells, color: COLORS[pc.key], pos }),
          pc.cells.map(([c, r], i) => {
            const p = pos(c, r);
            return /* @__PURE__ */ jsx(Marble, { x: p.x, y: p.y, color: COLORS[pc.key], s }, i);
          })
        ] }, pc.key);
      }),
      step === 0 && /* @__PURE__ */ jsx("text", { x: 400, y: 240, fontSize: 13, fontWeight: 800, textAnchor: "middle", fill: C.muted, children: "← 채울 조각" }),
      step === 1 && /* @__PURE__ */ jsx("text", { x: 340, y: 240, fontSize: 13, fontWeight: 800, textAnchor: "middle", fill: C.accent, opacity: seg(t, 2700, 300) * (1 - seg(t, 3600, 300)), children: "↔ 뒤집기" }),
      step === 2 && /* @__PURE__ */ jsxs(Fragment, { children: [
        /* @__PURE__ */ jsx("rect", { x: 378, y: 110, width: 96, height: 34, rx: 10, fill: "rgba(234,138,0,.15)", stroke: "#ea8a00", strokeWidth: 1.5 }),
        /* @__PURE__ */ jsx("text", { x: 426, y: 132, fontSize: 13, fontWeight: 900, textAnchor: "middle", fill: "#ea8a00", children: "💡 힌트" }),
        /* @__PURE__ */ jsx(Tap, { x: 426, y: 127, t, at: 900 }),
        /* @__PURE__ */ jsx(FloatText, { x: 426, y: 40, t, at: 1300, text: "−1 ⭐", color: C.bad, size: 18 })
      ] }),
      step === 3 && /* @__PURE__ */ jsxs("g", { transform: `translate(240 ${BY + GAP}) scale(${pop(seg(t, 300, 400))})`, children: [
        /* @__PURE__ */ jsx("rect", { x: -90, y: -30, width: 180, height: 60, rx: 16, fill: C.card, stroke: C.ok, strokeWidth: 3 }),
        /* @__PURE__ */ jsx("text", { y: 10, fontSize: 26, fontWeight: 900, textAnchor: "middle", fill: C.ok, children: "완성! +4점" })
      ] })
    ] });
  }
};
