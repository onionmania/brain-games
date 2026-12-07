import { Fragment, jsx, jsxs } from "../../../vendor/react.js";
import { C, FloatText, Stamp, Svg, Tap, pop, seg } from "./kit.js";
const MAP = [
  "#######",
  "#.....#",
  "#.##.##",
  "#....##",
  "#.###.#",
  "#.....#",
  "#######"
];
const ANS = { x: 2, y: 3 };
const DIRS = [
  { k: "up", dx: 0, dy: -1, a: "↑" },
  { k: "right", dx: 1, dy: 0, a: "→" },
  { k: "down", dx: 0, dy: 1, a: "↓" },
  { k: "left", dx: -1, dy: 0, a: "←" }
];
const S = 28;
const MX = 30;
const MY = 30;
const mc = (x, y) => ({ x: MX + x * S, y: MY + y * S });
const label = (x, y) => `${"ABCDE"[y - 1]}${x}`;
function View({ x, y, w, h }) {
  const cx = x + w / 2;
  const cy = y + h / 2;
  const depth = [1, 0.62, 0.4, 0.27];
  const rect = (d) => ({ x0: cx - w / 2 * d, x1: cx + w / 2 * d, y0: cy - h / 2 * d, y1: cy + h / 2 * d });
  const r = depth.map(rect);
  const wall = "#94a3b8";
  const wallD = "#64748b";
  return /* @__PURE__ */ jsxs("g", { children: [
    /* @__PURE__ */ jsx("rect", { x, y, width: w, height: h / 2, fill: "#cbd5e1" }),
    /* @__PURE__ */ jsx("rect", { x, y: cy, width: w, height: h / 2, fill: "#e2e8f0" }),
    /* @__PURE__ */ jsx("path", { d: `M${r[0].x0} ${r[0].y0} L${r[1].x0} ${r[1].y0} L${r[1].x0} ${r[1].y1} L${r[0].x0} ${r[0].y1} Z`, fill: wall, stroke: wallD }),
    /* @__PURE__ */ jsx("path", { d: `M${r[0].x1} ${r[0].y0} L${r[1].x1} ${r[1].y0} L${r[1].x1} ${r[1].y1} L${r[0].x1} ${r[0].y1} Z`, fill: wall, stroke: wallD }),
    /* @__PURE__ */ jsx("path", { d: `M${r[1].x0} ${r[1].y0} L${r[2].x0} ${r[2].y0} L${r[2].x0} ${r[2].y1} L${r[1].x0} ${r[1].y1} Z`, fill: wall, stroke: wallD }),
    /* @__PURE__ */ jsx("path", { d: `M${r[1].x1} ${r[1].y0} L${r[2].x1} ${r[2].y0} L${r[2].x1} ${r[2].y1} L${r[1].x1} ${r[1].y1} Z`, fill: wall, stroke: wallD }),
    /* @__PURE__ */ jsx("rect", { x: r[2].x0 - 0, y: r[2].y0, width: r[3].x0 - r[2].x0, height: r[2].y1 - r[2].y0, fill: "#e2e8f0", opacity: 0 }),
    /* @__PURE__ */ jsx("path", { d: `M${r[2].x0} ${r[3].y0} L${r[3].x0} ${r[3].y0} L${r[3].x0} ${r[3].y1} L${r[2].x0} ${r[3].y1} Z`, fill: wallD, stroke: wallD }),
    /* @__PURE__ */ jsx("path", { d: `M${r[2].x1} ${r[2].y0} L${r[3].x1} ${r[3].y0} L${r[3].x1} ${r[3].y1} L${r[2].x1} ${r[2].y1} Z`, fill: wall, stroke: wallD }),
    /* @__PURE__ */ jsx("rect", { x: r[3].x0, y: r[3].y0, width: r[3].x1 - r[3].x0, height: r[3].y1 - r[3].y0, fill: wallD }),
    /* @__PURE__ */ jsx("rect", { x, y, width: w, height: h, fill: "none", stroke: C.border, strokeWidth: 2, rx: 6 })
  ] });
}
export const mazeCodeDemo = {
  steps: [
    { caption: /* @__PURE__ */ jsxs(Fragment, { children: [
      "오른쪽 화면은 미로 속 ",
      /* @__PURE__ */ jsx("b", { children: "어느 한 곳에서 한 방향" }),
      "을 바라본 모습이에요."
    ] }), ms: 3800 },
    { caption: /* @__PURE__ */ jsxs(Fragment, { children: [
      "왼쪽 ",
      /* @__PURE__ */ jsx("b", { children: "미로 지도" }),
      "에서 그 자리를 찾아 칸을 눌러요."
    ] }), ms: 3400 },
    { caption: /* @__PURE__ */ jsxs(Fragment, { children: [
      /* @__PURE__ */ jsx("b", { children: "바라보는 방향" }),
      " 화살표까지 고르면 답이 완성돼요."
    ] }), ms: 3200 },
    { caption: /* @__PURE__ */ jsxs(Fragment, { children: [
      "맞히면 ",
      /* @__PURE__ */ jsx("b", { children: "+1점" }),
      ", 틀리면 −1점이고 다른 참가자가 다시 도전해요."
    ] }), ms: 3200 }
  ],
  render: ({ step, t }) => {
    const picked = step === 1 ? t >= 1500 : step >= 2;
    const dirOn = step === 2 ? t >= 1600 : step === 3;
    const p = mc(ANS.x, ANS.y);
    return /* @__PURE__ */ jsxs(Svg, { children: [
      [1, 2, 3, 4, 5].map((n) => /* @__PURE__ */ jsx("text", { x: mc(n, 0).x + S / 2, y: MY - 6, fontSize: 11, fontWeight: 800, textAnchor: "middle", fill: C.muted, children: n }, n)),
      "ABCDE".split("").map((l, i) => /* @__PURE__ */ jsx("text", { x: MX - 10, y: mc(0, i + 1).y + S / 2 + 4, fontSize: 11, fontWeight: 800, textAnchor: "middle", fill: C.muted, children: l }, l)),
      MAP.map(
        (row, y) => row.split("").map((ch, x) => {
          const q = mc(x, y);
          return /* @__PURE__ */ jsx("rect", { x: q.x, y: q.y, width: S, height: S, fill: ch === "#" ? "#475569" : "#fff", stroke: "#cbd5e1", strokeWidth: 0.5 }, `${x}${y}`);
        })
      ),
      picked && /* @__PURE__ */ jsx("rect", { x: p.x + 2, y: p.y + 2, width: S - 4, height: S - 4, rx: 4, fill: step === 3 ? "rgba(16,185,129,.35)" : "rgba(14,165,233,.3)", stroke: step === 3 ? C.ok : C.primary, strokeWidth: 3 }),
      step === 2 && DIRS.map((d) => {
        const k = pop(seg(t, 300, 300));
        const on = dirOn && d.k === "right";
        return /* @__PURE__ */ jsxs("g", { transform: `translate(${p.x + S / 2 + d.dx * 30} ${p.y + S / 2 + d.dy * 30}) scale(${k})`, children: [
          /* @__PURE__ */ jsx("circle", { r: 12, fill: on ? C.primary : C.card, stroke: C.primary, strokeWidth: 1.5 }),
          /* @__PURE__ */ jsx("text", { y: 5, fontSize: 14, fontWeight: 900, textAnchor: "middle", fill: on ? "#fff" : C.primary, children: d.a })
        ] }, d.k);
      }),
      step === 3 && /* @__PURE__ */ jsx("text", { x: p.x + S / 2, y: p.y + S / 2 + 7, fontSize: 20, fontWeight: 900, textAnchor: "middle", fill: C.ok, children: "→" }),
      step >= 1 && /* @__PURE__ */ jsx("text", { x: MX + 3.5 * S, y: MY + 7 * S + 22, fontSize: 15, fontWeight: 900, textAnchor: "middle", fill: step === 3 ? C.ok : C.fg, children: picked ? `답: ${label(ANS.x, ANS.y)}${dirOn ? " · 오른쪽 →" : ""}` : "칸을 골라요" }),
      /* @__PURE__ */ jsx(View, { x: 262, y: 34, w: 196, h: 150 }),
      /* @__PURE__ */ jsx("text", { x: 360, y: 208, fontSize: 12, fontWeight: 800, textAnchor: "middle", fill: C.muted, children: "3D 1인칭 화면" }),
      step === 0 && /* @__PURE__ */ jsx("g", { opacity: seg(t, 1200, 300), children: /* @__PURE__ */ jsx("text", { x: 360, y: 236, fontSize: 13, fontWeight: 800, textAnchor: "middle", fill: C.accent, children: "양옆 벽, 멀리 왼쪽 갈림길, 막다른 벽" }) }),
      step === 1 && /* @__PURE__ */ jsx(Tap, { x: p.x + S / 2, y: p.y + S / 2, t, at: 1300 }),
      step === 2 && /* @__PURE__ */ jsx(Tap, { x: p.x + S / 2 + 30, y: p.y + S / 2, t, at: 1400 }),
      step === 3 && /* @__PURE__ */ jsxs(Fragment, { children: [
        /* @__PURE__ */ jsx(Stamp, { x: 440, y: 44, t, at: 300, r: 16 }),
        /* @__PURE__ */ jsx(FloatText, { x: 360, y: 250, t, at: 500, text: "+1점", size: 28 })
      ] })
    ] });
  }
};
