import { Fragment, jsx, jsxs } from "../../../vendor/react.js";
import { C, FloatText, Svg, Tap, easeInOut, lerp, pop, seg } from "./kit.js";
const PIECES = [
  { pts: [[0, 0], [4, 0], [2, 2]], color: "#ef4444", from: { x: 360, y: 60, rot: 90 } },
  { pts: [[0, 0], [2, 2], [0, 4]], color: "#3b82f6", from: { x: 440, y: 120, rot: -90 } },
  { pts: [[2, 2], [3, 1], [4, 2], [3, 3]], color: "#facc15", from: { x: 360, y: 200, rot: 45 } },
  { pts: [[3, 1], [4, 0], [4, 2]], color: "#22c55e", from: { x: 425, y: 205, rot: 180 } },
  { pts: [[2, 2], [3, 3], [1, 3]], color: "#a855f7", from: { x: 440, y: 62, rot: -45 } },
  { pts: [[4, 2], [4, 4], [2, 4]], color: "#f97316", from: { x: 320, y: 120, rot: 90 } },
  { pts: [[0, 4], [1, 3], [3, 3], [2, 4]], color: "#ec4899", from: { x: 330, y: 210, rot: 135 } }
];
const U = 44;
const SX = 70;
const SY = 47;
const centroid = (pts) => pts.reduce((a, p) => [a[0] + p[0] / pts.length, a[1] + p[1] / pts.length], [0, 0]);
function Stars({ x, y, n, lost }) {
  return /* @__PURE__ */ jsx("g", { children: Array.from({ length: 5 }).map((_, i) => {
    const gone = i >= n;
    const fading = i === n && lost > 0 && lost < 1;
    return /* @__PURE__ */ jsx("text", { x: x + i * 22, y, fontSize: 20, textAnchor: "middle", opacity: gone && !fading ? 0.2 : fading ? 1 - lost * 0.8 : 1, style: { filter: gone ? "grayscale(1)" : void 0 }, children: "⭐" }, i);
  }) });
}
export const tangramDemo = {
  steps: [
    { caption: /* @__PURE__ */ jsxs(Fragment, { children: [
      "회색 ",
      /* @__PURE__ */ jsx("b", { children: "실루엣" }),
      "이 나와요. ",
      /* @__PURE__ */ jsx("b", { children: "칠교 조각 7개" }),
      "로 똑같은 모양을 만들어 보세요."
    ] }), ms: 3200 },
    { caption: /* @__PURE__ */ jsxs(Fragment, { children: [
      "조각은 ",
      /* @__PURE__ */ jsx("b", { children: "돌리거나 뒤집어도" }),
      " 돼요. 실제 칠교 조각으로 맞춰 봐요!"
    ] }), ms: 5e3 },
    { caption: /* @__PURE__ */ jsxs(Fragment, { children: [
      /* @__PURE__ */ jsx("b", { children: "힌트" }),
      "를 보면 조각 자리가 보이지만, 별이 하나씩 줄어요."
    ] }), ms: 3600 },
    { caption: /* @__PURE__ */ jsxs(Fragment, { children: [
      "완성하면 선생님이 ",
      /* @__PURE__ */ jsx("b", { children: "획득" }),
      " 버튼을 눌러 남은 별만큼 점수를 줘요."
    ] }), ms: 3400 }
  ],
  render: ({ step, t }) => {
    const stars = step === 3 || step === 2 && t >= 1400 ? 4 : 5;
    return /* @__PURE__ */ jsxs(Svg, { children: [
      /* @__PURE__ */ jsx("rect", { x: SX, y: SY, width: 4 * U, height: 4 * U, fill: "#9ca3af", opacity: 0.55 }),
      /* @__PURE__ */ jsx("text", { x: SX + 2 * U, y: 36, fontSize: 13, fontWeight: 800, textAnchor: "middle", fill: C.muted, children: "만들 모양" }),
      (step === 1 || step === 3) && PIECES.map((p, i) => {
        const k = step === 3 ? 1 : easeInOut(seg(t, 300 + i * 550, 700));
        const [ccx, ccy] = centroid(p.pts);
        const tx = SX + ccx * U;
        const ty = SY + ccy * U;
        const x = lerp(p.from.x, tx, k);
        const y = lerp(p.from.y, ty, k);
        const rot = lerp(p.from.rot, 0, k);
        const d = "M" + p.pts.map(([a, b]) => `${(a - ccx) * U} ${(b - ccy) * U}`).join(" L") + " Z";
        return /* @__PURE__ */ jsx("g", { transform: `translate(${x} ${y}) rotate(${rot}) scale(${step === 1 ? 0.8 + 0.2 * k : 1})`, children: /* @__PURE__ */ jsx("path", { d, fill: p.color, stroke: "#fff", strokeWidth: 2, strokeLinejoin: "round" }) }, i);
      }),
      step === 2 && /* @__PURE__ */ jsx("g", { opacity: seg(t, 1500, 400), children: PIECES.map((p, i) => /* @__PURE__ */ jsx(
        "path",
        {
          d: "M" + p.pts.map(([a, b]) => `${SX + a * U} ${SY + b * U}`).join(" L") + " Z",
          fill: "none",
          stroke: i === 0 ? C.accent : "#fff",
          strokeWidth: i === 0 ? 4 : 1.5,
          strokeDasharray: i === 0 ? void 0 : "4 4"
        },
        i
      )) }),
      /* @__PURE__ */ jsxs("g", { opacity: step >= 2 ? 1 : 0, children: [
        /* @__PURE__ */ jsx(Stars, { x: 314, y: 60, n: stars, lost: step === 2 ? seg(t, 1400, 400) : 0 }),
        /* @__PURE__ */ jsxs("text", { x: 385, y: 96, fontSize: 18, fontWeight: 900, textAnchor: "middle", fill: C.primary, children: [
          stars,
          "점"
        ] }),
        step === 2 && /* @__PURE__ */ jsxs(Fragment, { children: [
          /* @__PURE__ */ jsx("rect", { x: 320, y: 170, width: 130, height: 40, rx: 12, fill: "rgba(234,138,0,.15)", stroke: "#ea8a00", strokeWidth: 1.5 }),
          /* @__PURE__ */ jsx("text", { x: 385, y: 196, fontSize: 15, fontWeight: 900, textAnchor: "middle", fill: "#ea8a00", children: "💡 힌트 보기" }),
          /* @__PURE__ */ jsx(Tap, { x: 385, y: 190, t, at: 1e3 })
        ] }),
        step === 3 && /* @__PURE__ */ jsxs(Fragment, { children: [
          /* @__PURE__ */ jsx("rect", { x: 320, y: 170, width: 130, height: 40, rx: 20, fill: "rgba(14,165,233,.15)", stroke: C.primary, strokeWidth: 1.5 }),
          /* @__PURE__ */ jsxs("text", { x: 385, y: 196, fontSize: 15, fontWeight: 900, textAnchor: "middle", fill: C.primary, children: [
            "+",
            stars,
            " 획득"
          ] }),
          /* @__PURE__ */ jsx(Tap, { x: 385, y: 190, t, at: 900 }),
          /* @__PURE__ */ jsx(FloatText, { x: 385, y: 160, t, at: 1200, text: `+${stars}점`, size: 28 })
        ] })
      ] }),
      step === 1 && /* @__PURE__ */ jsx("text", { x: 400, y: 262, fontSize: 12, fontWeight: 700, textAnchor: "middle", fill: C.muted, opacity: pop(seg(t, 4300, 300)), children: "완성!" })
    ] });
  }
};
