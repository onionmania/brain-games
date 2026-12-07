import { Fragment, jsx, jsxs } from "../../../vendor/react.js";
import { CubeView, LAYER_COLORS } from "../CubeView.js";
import { useTheme } from "../../hooks/use-theme.js";
import { C, FloatText, Stamp, Tap, pop, seg } from "./kit.js";
const HEIGHTS = [
  [3, 1, 0],
  [2, 1, 0],
  [1, 0, 0]
];
const LAYERS = [5, 2, 1];
const ANSWER = 8;
function IsoCube({ x, y, s, color = "#94a3b8", dashed = false, opacity = 1 }) {
  const h = s * 0.5;
  const top = `M${x} ${y - h} L${x + s} ${y} L${x} ${y + h} L${x - s} ${y} Z`;
  const left = `M${x - s} ${y} L${x} ${y + h} L${x} ${y + h + s} L${x - s} ${y + s} Z`;
  const right = `M${x + s} ${y} L${x} ${y + h} L${x} ${y + h + s} L${x + s} ${y + s} Z`;
  const st = dashed ? { stroke: C.muted, strokeWidth: 1.6, strokeDasharray: "4 3", fill: "none" } : { stroke: "rgba(0,0,0,.35)", strokeWidth: 1 };
  return /* @__PURE__ */ jsxs("g", { opacity, children: [
    /* @__PURE__ */ jsx("path", { d: left, ...st, fill: dashed ? "none" : color, style: { filter: dashed ? void 0 : "brightness(.78)" } }),
    /* @__PURE__ */ jsx("path", { d: right, ...st, fill: dashed ? "none" : color, style: { filter: dashed ? void 0 : "brightness(.62)" } }),
    /* @__PURE__ */ jsx("path", { d: top, ...st, fill: dashed ? "none" : color })
  ] });
}
function Panel({ step, t }) {
  if (step === 0) {
    const k = pop(seg(t, 600, 400));
    return /* @__PURE__ */ jsxs(Fragment, { children: [
      /* @__PURE__ */ jsx("text", { x: 105, y: 150, fontSize: 96 * k, fontWeight: 900, textAnchor: "middle", fill: C.accent, children: "?" }),
      /* @__PURE__ */ jsx("text", { x: 105, y: 196, fontSize: 16, fontWeight: 800, textAnchor: "middle", fill: C.fg, opacity: seg(t, 1100, 300), children: "모두 몇 개일까?" })
    ] });
  }
  if (step === 1) {
    const s = 26;
    const x = 70;
    const base = 190;
    const fill1 = seg(t, 1500, 400);
    const fill2 = seg(t, 2100, 400);
    return /* @__PURE__ */ jsxs(Fragment, { children: [
      /* @__PURE__ */ jsx(IsoCube, { x, y: base, s, dashed: true, opacity: 1 - fill1 }),
      /* @__PURE__ */ jsx(IsoCube, { x, y: base, s, opacity: fill1 }),
      /* @__PURE__ */ jsx(IsoCube, { x, y: base - s, s, dashed: true, opacity: 1 - fill2 }),
      /* @__PURE__ */ jsx(IsoCube, { x, y: base - s, s, opacity: fill2 }),
      /* @__PURE__ */ jsx(IsoCube, { x, y: base - 2 * s, s, color: "#60a5fa" }),
      /* @__PURE__ */ jsx("text", { x: x + 34, y: base - 2 * s + 4, fontSize: 13, fontWeight: 800, fill: C.fg, children: "← 보이는 큐브" }),
      /* @__PURE__ */ jsx("text", { x: x + 34, y: base + s * 0.5 + 4, fontSize: 13, fontWeight: 800, fill: C.ok, opacity: seg(t, 1500, 300), children: "← 숨은 큐브" }),
      /* @__PURE__ */ jsx("text", { x: 105, y: 42, fontSize: 15, fontWeight: 800, textAnchor: "middle", fill: C.muted, opacity: seg(t, 600, 300), children: "아래가 안 보여도…" }),
      /* @__PURE__ */ jsx("text", { x: 105, y: 250, fontSize: 16, fontWeight: 900, textAnchor: "middle", fill: C.ok, opacity: seg(t, 2600, 300), children: "꽉 차 있어요!" })
    ] });
  }
  if (step === 2) {
    const rows = LAYERS.map((n, i) => ({ n, i, at: 900 + i * 900 }));
    const sumAt = 900 + 3 * 900;
    return /* @__PURE__ */ jsxs(Fragment, { children: [
      rows.map(({ n, i, at }) => {
        const k = seg(t, at, 300);
        const y = 70 + i * 44;
        return /* @__PURE__ */ jsxs("g", { opacity: k, transform: `translate(${(1 - k) * 20} 0)`, children: [
          /* @__PURE__ */ jsx("rect", { x: 22, y: y - 16, width: 22, height: 22, rx: 4, fill: LAYER_COLORS[i] }),
          /* @__PURE__ */ jsxs("text", { x: 54, y: y + 1, fontSize: 17, fontWeight: 800, fill: C.fg, children: [
            i + 1,
            "층"
          ] }),
          /* @__PURE__ */ jsxs("text", { x: 186, y: y + 1, fontSize: 20, fontWeight: 900, textAnchor: "end", fill: C.fg, children: [
            n,
            "개"
          ] })
        ] }, i);
      }),
      /* @__PURE__ */ jsxs("g", { opacity: seg(t, sumAt, 300), children: [
        /* @__PURE__ */ jsx("line", { x1: 22, y1: 194, x2: 188, y2: 194, stroke: C.border, strokeWidth: 2 }),
        /* @__PURE__ */ jsx("text", { x: 54, y: 226, fontSize: 17, fontWeight: 800, fill: C.fg, children: "모두" }),
        /* @__PURE__ */ jsxs("text", { x: 186, y: 228, fontSize: 26 * pop(seg(t, sumAt, 400)), fontWeight: 900, textAnchor: "end", fill: C.accent, children: [
          ANSWER,
          "개"
        ] })
      ] })
    ] });
  }
  const typed = t >= 700;
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx("text", { x: 105, y: 74, fontSize: 14, fontWeight: 800, textAnchor: "middle", fill: C.muted, children: "큐브 개수" }),
    /* @__PURE__ */ jsx("rect", { x: 45, y: 88, width: 120, height: 56, rx: 12, fill: C.card, stroke: typed ? C.accent : C.border, strokeWidth: 2.5 }),
    /* @__PURE__ */ jsx("text", { x: 105, y: 128, fontSize: 32, fontWeight: 900, textAnchor: "middle", fill: C.fg, children: typed ? ANSWER : "" }),
    /* @__PURE__ */ jsx("rect", { x: 55, y: 162, width: 100, height: 36, rx: 10, fill: C.primary }),
    /* @__PURE__ */ jsx("text", { x: 105, y: 186, fontSize: 15, fontWeight: 900, textAnchor: "middle", fill: "#fff", children: "확인" }),
    /* @__PURE__ */ jsx(Tap, { x: 105, y: 180, t, at: 1200 }),
    /* @__PURE__ */ jsx(Stamp, { x: 170, y: 92, t, at: 1400, r: 15 }),
    /* @__PURE__ */ jsx(FloatText, { x: 105, y: 240, t, at: 1500, text: "+1점", size: 26 })
  ] });
}
function CubeDemoStage({ step, t }) {
  const { theme } = useTheme();
  return /* @__PURE__ */ jsxs("div", { className: "absolute inset-0 flex", children: [
    /* @__PURE__ */ jsx("div", { className: "relative h-full", style: { width: "56%" }, children: /* @__PURE__ */ jsx(CubeView, { heights: HEIGHTS, speed: 0.6, interactive: false, showGrid: true, layerColors: step === 2 && t >= 600, dark: theme === "dark" }) }),
    /* @__PURE__ */ jsx("svg", { viewBox: "0 0 210 270", className: "h-full flex-1 select-none", "aria-hidden": "true", children: /* @__PURE__ */ jsx(Panel, { step, t }) })
  ] });
}
export const cubeCountDemo = {
  steps: [
    { caption: /* @__PURE__ */ jsxs(Fragment, { children: [
      "턴테이블 위 쌓기나무가 빙글빙글 돌아가요. 큐브는 ",
      /* @__PURE__ */ jsx("b", { children: "모두 몇 개" }),
      "일까요?"
    ] }), ms: 3800 },
    { caption: /* @__PURE__ */ jsxs(Fragment, { children: [
      /* @__PURE__ */ jsx("b", { children: "공중에 뜬 큐브는 없어요." }),
      " 위에 큐브가 있으면 그 아래도 꽉 차 있어요."
    ] }), ms: 4600 },
    { caption: /* @__PURE__ */ jsxs(Fragment, { children: [
      /* @__PURE__ */ jsx("b", { children: "층마다 나눠 세면" }),
      " 쉬워요. 1층, 2층, 3층을 차례로 더해요."
    ] }), ms: 5400 },
    { caption: /* @__PURE__ */ jsxs(Fragment, { children: [
      "개수를 입력해요. 맞히면 ",
      /* @__PURE__ */ jsx("b", { children: "+1점" }),
      ", 틀리면 −1점!"
    ] }), ms: 3800 }
  ],
  render: ({ step, t }) => /* @__PURE__ */ jsx(CubeDemoStage, { step, t })
};
