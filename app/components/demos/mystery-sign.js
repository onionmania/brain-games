import { Fragment, jsx, jsxs } from "../../../vendor/react.js";
import { C, FloatText, Stamp, Svg, Tap, pop, seg } from "./kit.js";
const HINTS = [
  { a: 24, b: 28, r: 24, at: 600 },
  { a: 21, b: 43, r: 21, at: 2400 }
];
function Eq({ x, y, a, b, r, size, hi = 0, qColor = C.primary }) {
  const w = size * 0.62;
  const parts = [
    { s: a, c: C.fg, hiOn: hi > 0 },
    { s: "?", c: qColor },
    { s: b, c: C.fg },
    { s: "=", c: C.muted },
    { s: r, c: C.primary, hiOn: hi > 0 }
  ];
  let cx = x;
  return /* @__PURE__ */ jsx("g", { children: parts.map((p, i) => {
    const wd = Math.max(1, p.s.length) * w + size * 0.3;
    const mid = cx + wd / 2;
    cx += wd;
    return /* @__PURE__ */ jsxs("g", { children: [
      p.hiOn && /* @__PURE__ */ jsx("rect", { x: mid - wd / 2 + 2, y: y - size * 0.82, width: wd - 4, height: size * 1.05, rx: 8, fill: "rgba(250,204,21,.35)", opacity: hi }),
      /* @__PURE__ */ jsx("text", { x: mid, y, fontSize: size, fontWeight: 900, textAnchor: "middle", fill: p.c, children: p.s })
    ] }, i);
  }) });
}
export const mysterySignDemo = {
  steps: [
    { caption: /* @__PURE__ */ jsxs(Fragment, { children: [
      /* @__PURE__ */ jsx("b", { children: "?" }),
      " 기호 뒤에는 ",
      /* @__PURE__ */ jsx("b", { children: "비밀 규칙" }),
      "이 숨어 있어요. 무슨 계산일까요?"
    ] }), ms: 3200 },
    { caption: /* @__PURE__ */ jsxs(Fragment, { children: [
      /* @__PURE__ */ jsx("b", { children: "힌트 탐색기" }),
      "에 숫자 두 개를 넣으면, 규칙대로 계산한 결과를 알려 줘요."
    ] }), ms: 4400 },
    { caption: /* @__PURE__ */ jsxs(Fragment, { children: [
      "힌트를 비교하며 규칙을 추리해요. 어? ",
      /* @__PURE__ */ jsx("b", { children: "더 작은 수" }),
      "가 답이네!"
    ] }), ms: 3400 },
    { caption: /* @__PURE__ */ jsxs(Fragment, { children: [
      /* @__PURE__ */ jsx("b", { children: "정답을 제출" }),
      "해요. 맞히면 점수 획득, 틀리면 −1점!"
    ] }), ms: 3600 }
  ],
  render: ({ step, t }) => {
    const shownHints = step === 1 ? HINTS.filter((h) => t >= h.at + 900) : step >= 2 ? HINTS : [];
    const solved = step === 3 && t >= 1300;
    return /* @__PURE__ */ jsxs(Svg, { children: [
      /* @__PURE__ */ jsx("rect", { x: 24, y: 18, width: 432, height: 78, rx: 16, fill: C.card, stroke: C.border, strokeWidth: 1.5 }),
      /* @__PURE__ */ jsx(Eq, { x: 70, y: 74, a: "29", b: "33", r: solved ? "29" : "?", size: 46, qColor: C.primary }),
      step === 0 && /* @__PURE__ */ jsx("circle", { cx: 70 + 2 * 46 * 0.62 + 46 * 0.3 + (46 * 0.62 + 46 * 0.3) / 2, cy: 58, r: 30 + 6 * Math.sin(t / 200), fill: "none", stroke: C.accent, strokeWidth: 3, opacity: seg(t, 400, 300) }),
      shownHints.map((h, i) => {
        const k = step === 1 ? pop(seg(t, h.at + 900, 300)) : 1;
        const hi = step === 2 ? seg(t, 500 + i * 500, 300) : 0;
        return /* @__PURE__ */ jsxs("g", { transform: `translate(${30 + i * 214 + 100} 138) scale(${k}) translate(-100 -20)`, children: [
          /* @__PURE__ */ jsx("rect", { width: 200, height: 48, rx: 12, fill: C.bg, stroke: C.border, strokeWidth: 1.5 }),
          /* @__PURE__ */ jsxs("text", { x: 10, y: 20, fontSize: 10, fontWeight: 800, fill: C.muted, children: [
            "#",
            i + 1
          ] }),
          /* @__PURE__ */ jsx(Eq, { x: 26, y: 34, a: String(h.a), b: String(h.b), r: String(h.r), size: 22, hi, qColor: C.accent })
        ] }, i);
      }),
      step === 1 && /* @__PURE__ */ jsxs("g", { children: [
        (() => {
          const cur = t < HINTS[1].at ? HINTS[0] : HINTS[1];
          const typedA = t >= cur.at + 100;
          const typedB = t >= cur.at + 400;
          return /* @__PURE__ */ jsxs("g", { children: [
            /* @__PURE__ */ jsx("text", { x: 130, y: 210, fontSize: 12, fontWeight: 800, fill: C.muted, children: "힌트 탐색기" }),
            /* @__PURE__ */ jsx("rect", { x: 130, y: 218, width: 56, height: 40, rx: 10, fill: C.card, stroke: C.border }),
            /* @__PURE__ */ jsx("text", { x: 158, y: 245, fontSize: 20, fontWeight: 900, textAnchor: "middle", fill: C.fg, children: typedA ? cur.a : "A" }),
            /* @__PURE__ */ jsx("text", { x: 206, y: 245, fontSize: 22, fontWeight: 900, textAnchor: "middle", fill: C.accent, children: "?" }),
            /* @__PURE__ */ jsx("rect", { x: 226, y: 218, width: 56, height: 40, rx: 10, fill: C.card, stroke: C.border }),
            /* @__PURE__ */ jsx("text", { x: 254, y: 245, fontSize: 20, fontWeight: 900, textAnchor: "middle", fill: C.fg, children: typedB ? cur.b : "B" }),
            /* @__PURE__ */ jsx("rect", { x: 296, y: 220, width: 84, height: 36, rx: 18, fill: C.accent }),
            /* @__PURE__ */ jsx("text", { x: 338, y: 243, fontSize: 13, fontWeight: 900, textAnchor: "middle", fill: "#1a1a1a", children: "힌트 확인" })
          ] });
        })(),
        HINTS.map((h, i) => /* @__PURE__ */ jsx(Tap, { x: 338, y: 238, t, at: h.at + 650 }, i))
      ] }),
      step === 2 && /* @__PURE__ */ jsx("text", { x: 240, y: 232, fontSize: 20, fontWeight: 900, textAnchor: "middle", fill: C.accent, opacity: seg(t, 1700, 400), children: "규칙: 두 수 중 더 작은 수!" }),
      step === 3 && /* @__PURE__ */ jsxs("g", { children: [
        /* @__PURE__ */ jsx("rect", { x: 130, y: 206, width: 130, height: 44, rx: 12, fill: C.card, stroke: solved ? C.ok : C.border, strokeWidth: 2 }),
        /* @__PURE__ */ jsx("text", { x: 195, y: 236, fontSize: 22, fontWeight: 900, textAnchor: "middle", fill: C.fg, children: t >= 400 ? "29" : "" }),
        /* @__PURE__ */ jsx("rect", { x: 272, y: 208, width: 80, height: 40, rx: 12, fill: C.primary }),
        /* @__PURE__ */ jsx("text", { x: 312, y: 234, fontSize: 15, fontWeight: 900, textAnchor: "middle", fill: "#fff", children: "제출" }),
        /* @__PURE__ */ jsx(Tap, { x: 312, y: 228, t, at: 1e3 }),
        /* @__PURE__ */ jsx(Stamp, { x: 400, y: 228, t, at: 1300, r: 16 }),
        /* @__PURE__ */ jsx(FloatText, { x: 240, y: 56, t, at: 1500, text: "정답!", size: 28 })
      ] })
    ] });
  }
};
