import { Fragment, jsx, jsxs } from "../../../vendor/react.js";
import { C, FloatText, Stamp, Svg, Tap, pop, seg } from "./kit.js";
const EXPLORE = [
  { e: 3, name: "thousand", num: "1,000" },
  { e: 6, name: "million", num: "1,000,000" },
  { e: 9, name: "billion", num: "1,000,000,000" }
];
const RULE = [
  { pre: "m", rest: "illion", n: 1, e: 6, mean: "1" },
  { pre: "b", rest: "illion", n: 2, e: 9, mean: "2" },
  { pre: "tr", rest: "illion", n: 3, e: 12, mean: "3" }
];
const CHOICES = ["million", "billion", "trillion", "thousand"];
const ANSWER = 1;
function Power({ x, y, e, size = 44, color = C.fg }) {
  return /* @__PURE__ */ jsxs("text", { x, y, fontSize: size, fontWeight: 900, fill: color, textAnchor: "middle", children: [
    "10",
    /* @__PURE__ */ jsx("tspan", { dy: -size * 0.42, fontSize: size * 0.55, children: e })
  ] });
}
export const numberNamesDemo = {
  steps: [
    { caption: /* @__PURE__ */ jsxs(Fragment, { children: [
      /* @__PURE__ */ jsx("b", { children: "탐험 모드" }),
      ": 10을 몇 번 곱했는지(지수)를 바꾸면서 큰 수의 영어 이름을 살펴봐요."
    ] }), ms: 4800 },
    { caption: /* @__PURE__ */ jsxs(Fragment, { children: [
      "이름 속에 ",
      /* @__PURE__ */ jsx("b", { children: "규칙" }),
      "이 숨어 있어요. 앞부분이 1, 2, 3…을 뜻하고 뒤에 ",
      /* @__PURE__ */ jsx("b", { children: "-illion" }),
      "이 붙어요."
    ] }), ms: 4800 },
    { caption: /* @__PURE__ */ jsxs(Fragment, { children: [
      /* @__PURE__ */ jsx("b", { children: "퀴즈 모드" }),
      ": 큰 수를 보고 알맞은 영어 이름을 골라요."
    ] }), ms: 3400 },
    { caption: /* @__PURE__ */ jsxs(Fragment, { children: [
      "맞히면 ",
      /* @__PURE__ */ jsx("b", { children: "+1점" }),
      ", 틀리면 −1점이에요."
    ] }), ms: 2800 }
  ],
  render: ({ step, t }) => {
    if (step === 0) {
      const i = Math.min(2, Math.floor(t / 1500));
      const k = seg(t, i * 1500, 350);
      const it = EXPLORE[i];
      return /* @__PURE__ */ jsxs(Svg, { children: [
        /* @__PURE__ */ jsx("rect", { x: 30, y: 24, width: 96, height: 222, rx: 14, fill: C.card, stroke: C.border, strokeWidth: 1.5 }),
        [15, 12, 9, 6, 3].map((e, r) => {
          const on = e === it.e;
          return /* @__PURE__ */ jsxs("g", { children: [
            on && /* @__PURE__ */ jsx("rect", { x: 34, y: 30 + r * 43, width: 88, height: 40, rx: 8, fill: "rgba(14,165,233,.15)", stroke: C.primary, strokeWidth: 2 }),
            /* @__PURE__ */ jsx(Power, { x: 78, y: 62 + r * 43, e, size: 22, color: on ? C.primary : C.muted })
          ] }, e);
        }),
        /* @__PURE__ */ jsxs("g", { opacity: k, transform: `translate(0 ${(1 - k) * 12})`, children: [
          /* @__PURE__ */ jsx(Power, { x: 250, y: 92, e: it.e, size: 56 }),
          /* @__PURE__ */ jsx("text", { x: 300, y: 160, fontSize: 40, fontWeight: 900, textAnchor: "middle", fill: "#8b5cf6", children: it.name }),
          /* @__PURE__ */ jsx("text", { x: 300, y: 210, fontSize: 20, fontWeight: 700, textAnchor: "middle", fill: C.muted, children: it.num })
        ] }),
        /* @__PURE__ */ jsx(Tap, { x: 78, y: 30 + [15, 12, 9, 6, 3].indexOf(EXPLORE[Math.min(2, i + 1)].e) * 43 + 20, t, at: 1300 + Math.min(1, i) * 1500 })
      ] });
    }
    if (step === 1) {
      return /* @__PURE__ */ jsx(Svg, { children: RULE.map((r, i) => {
        const k = seg(t, 300 + i * 1100, 400);
        const y = 66 + i * 70;
        return /* @__PURE__ */ jsxs("g", { opacity: k, transform: `translate(${(1 - k) * 20} 0)`, children: [
          /* @__PURE__ */ jsx(Power, { x: 80, y: y + 12, e: r.e, size: 30 }),
          /* @__PURE__ */ jsx("text", { x: 140, y: y + 12, fontSize: 30, fontWeight: 900, fill: C.muted, children: "=" }),
          /* @__PURE__ */ jsxs("text", { x: 180, y: y + 12, fontSize: 34, fontWeight: 900, children: [
            /* @__PURE__ */ jsx("tspan", { fill: "#16a34a", children: r.pre }),
            /* @__PURE__ */ jsx("tspan", { fill: "#8b5cf6", children: r.rest })
          ] }),
          /* @__PURE__ */ jsxs("g", { opacity: seg(t, 700 + i * 1100, 300), children: [
            /* @__PURE__ */ jsx("rect", { x: 340, y: y - 16, width: 110, height: 36, rx: 18, fill: "rgba(22,163,74,.12)", stroke: "#16a34a", strokeWidth: 1.5 }),
            /* @__PURE__ */ jsxs("text", { x: 395, y: y + 8, fontSize: 16, fontWeight: 800, textAnchor: "middle", fill: "#16a34a", children: [
              r.pre,
              " = ",
              r.mean
            ] })
          ] })
        ] }, i);
      }) });
    }
    const tapAt = 1700;
    const chosen = step === 3 || t >= tapAt + 100;
    return /* @__PURE__ */ jsxs(Svg, { children: [
      /* @__PURE__ */ jsx("text", { x: 120, y: 46, fontSize: 13, fontWeight: 800, textAnchor: "middle", fill: C.muted, children: "이 수의 이름은?" }),
      /* @__PURE__ */ jsx(Power, { x: 120, y: 150, e: 9, size: 70 }),
      CHOICES.map((c, i) => {
        const x = 250;
        const y = 32 + i * 54;
        const right = chosen && i === ANSWER;
        return /* @__PURE__ */ jsxs("g", { opacity: step === 2 ? seg(t, 200 + i * 150, 300) : 1, children: [
          /* @__PURE__ */ jsx("rect", { x, y, width: 190, height: 44, rx: 12, fill: right ? "rgba(16,185,129,.15)" : C.card, stroke: right ? C.ok : C.border, strokeWidth: right ? 3 : 1.5 }),
          /* @__PURE__ */ jsx("text", { x: x + 95, y: y + 29, fontSize: 20, fontWeight: 800, textAnchor: "middle", fill: C.fg, children: c })
        ] }, c);
      }),
      step === 2 && /* @__PURE__ */ jsx(Tap, { x: 345, y: 32 + ANSWER * 54 + 22, t, at: tapAt }),
      step === 3 && /* @__PURE__ */ jsxs(Fragment, { children: [
        /* @__PURE__ */ jsx(Stamp, { x: 436, y: 32 + ANSWER * 54 + 4, t, at: 200, r: 15 }),
        /* @__PURE__ */ jsx(FloatText, { x: 120, y: 226, t, at: 400, text: "+1점", size: 28 }),
        /* @__PURE__ */ jsx("text", { x: 120, y: 250, fontSize: 14, fontWeight: 700, textAnchor: "middle", fill: C.muted, opacity: pop(seg(t, 600, 300)), children: "1,000,000,000 = 10억" })
      ] })
    ] });
  }
};
