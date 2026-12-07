import { Fragment, jsx, jsxs } from "../../../vendor/react.js";
import { C, FloatText, Svg, Tap, pop, seg } from "./kit.js";
const A = [
  { e: "🐬", x: -50, y: -40, s: 1 },
  { e: "🦀", x: 10, y: -62, s: 0.9 },
  { e: "🐘", x: -58, y: 22, s: 1.1 },
  { e: "🐢", x: 46, y: 6, s: 1 },
  { e: "🐵", x: -6, y: 62, s: 0.9 },
  { e: "🦐", x: 8, y: -6, s: 0.85 }
];
const B = [
  { e: "🐞", x: -48, y: -48, s: 0.9 },
  { e: "🐴", x: 20, y: -60, s: 1 },
  { e: "🐧", x: -60, y: 18, s: 1 },
  { e: "🐻", x: 10, y: 54, s: 1.05 },
  { e: "🐢", x: -6, y: -2, s: 0.8 },
  { e: "🦈", x: 56, y: 8, s: 0.9 }
];
const NEXT_A = [
  { e: "🦒", x: -40, y: -40, s: 1 },
  { e: "🐙", x: 30, y: -30, s: 1 },
  { e: "🦋", x: -30, y: 40, s: 1 },
  { e: "🐳", x: 40, y: 40, s: 1 }
];
const NEXT_B = [
  { e: "🦉", x: -40, y: -30, s: 1 },
  { e: "🦒", x: 36, y: -40, s: 1 },
  { e: "🐝", x: -20, y: 46, s: 1 },
  { e: "🐸", x: 44, y: 30, s: 1 }
];
const CA = { x: 130, y: 128 };
const CB = { x: 350, y: 128 };
const RAD = 100;
function Card({ cx, cy, items, hi, rot }) {
  return /* @__PURE__ */ jsxs("g", { transform: `translate(${cx} ${cy}) rotate(${rot})`, children: [
    /* @__PURE__ */ jsx("circle", { r: RAD, fill: C.card, stroke: C.border, strokeWidth: 3 }),
    items.map((it, i) => /* @__PURE__ */ jsxs("g", { transform: `translate(${it.x} ${it.y})`, children: [
      hi === it.e && /* @__PURE__ */ jsx("circle", { r: 24 * it.s, fill: "none", stroke: C.ok, strokeWidth: 4 }),
      /* @__PURE__ */ jsx("text", { y: 11 * it.s, fontSize: 30 * it.s, textAnchor: "middle", transform: `rotate(${-rot})`, children: it.e })
    ] }, i))
  ] });
}
export const dobbleDemo = {
  steps: [
    { caption: /* @__PURE__ */ jsxs(Fragment, { children: [
      "두 카드에는 ",
      /* @__PURE__ */ jsx("b", { children: "똑같은 그림이 딱 하나" }),
      " 들어 있어요. 무엇일까요?"
    ] }), ms: 3600 },
    { caption: /* @__PURE__ */ jsxs(Fragment, { children: [
      "찾았다! 같은 그림을 ",
      /* @__PURE__ */ jsx("b", { children: "누르세요" }),
      ". 크기와 방향이 달라도 같은 그림이에요."
    ] }), ms: 3400 },
    { caption: /* @__PURE__ */ jsxs(Fragment, { children: [
      "맞히면 ",
      /* @__PURE__ */ jsx("b", { children: "+1점" }),
      ", 틀리면 −1점! 바로 다음 카드가 나와요."
    ] }), ms: 3400 }
  ],
  render: ({ step, t }) => {
    const found = step === 1 ? t >= 1500 : step === 2;
    const slide = step === 2 ? seg(t, 1400, 600) : 0;
    const scan = step === 0 ? t / 600 % (2 * Math.PI) : 0;
    const a = A.find((q) => q.e === "🐢");
    const b = B.find((q) => q.e === "🐢");
    return /* @__PURE__ */ jsxs(Svg, { children: [
      /* @__PURE__ */ jsxs("g", { opacity: 1 - slide, transform: `translate(${-slide * 60} 0)`, children: [
        /* @__PURE__ */ jsx(Card, { cx: CA.x, cy: CA.y, items: A, hi: found ? "🐢" : void 0, rot: 0 }),
        /* @__PURE__ */ jsx(Card, { cx: CB.x, cy: CB.y, items: B, hi: found ? "🐢" : void 0, rot: 0 }),
        found && /* @__PURE__ */ jsx(
          "line",
          {
            x1: CA.x + a.x,
            y1: CA.y + a.y,
            x2: CB.x + b.x,
            y2: CB.y + b.y,
            stroke: C.ok,
            strokeWidth: 3,
            strokeDasharray: "6 5",
            opacity: step === 1 ? seg(t, 1600, 300) : 1
          }
        )
      ] }),
      step === 0 && /* @__PURE__ */ jsxs("g", { opacity: seg(t, 400, 300), children: [
        /* @__PURE__ */ jsx("text", { x: 240, y: 258, fontSize: 14, fontWeight: 800, textAnchor: "middle", fill: C.muted, children: "🔍 두 카드를 번갈아 살펴보기…" }),
        /* @__PURE__ */ jsx("circle", { cx: CA.x + Math.cos(scan) * 50, cy: CA.y + Math.sin(scan) * 50, r: 26, fill: "none", stroke: C.accent, strokeWidth: 2, opacity: 0.6 }),
        /* @__PURE__ */ jsx("circle", { cx: CB.x + Math.cos(-scan) * 50, cy: CB.y + Math.sin(-scan) * 50, r: 26, fill: "none", stroke: C.accent, strokeWidth: 2, opacity: 0.6 })
      ] }),
      step === 1 && /* @__PURE__ */ jsx(Tap, { x: CB.x + b.x, y: CB.y + b.y, t, at: 1300 }),
      step === 2 && /* @__PURE__ */ jsxs(Fragment, { children: [
        /* @__PURE__ */ jsx(FloatText, { x: 240, y: 60, t, at: 200, text: "+1점", size: 30 }),
        /* @__PURE__ */ jsxs("g", { opacity: slide, transform: `translate(${(1 - slide) * 60} 0)`, children: [
          /* @__PURE__ */ jsx(Card, { cx: CA.x, cy: CA.y, items: NEXT_A, rot: 0 }),
          /* @__PURE__ */ jsx(Card, { cx: CB.x, cy: CB.y, items: NEXT_B, rot: 0 })
        ] })
      ] }),
      step === 1 && /* @__PURE__ */ jsx("text", { x: 240, y: 258, fontSize: 15, fontWeight: 900, textAnchor: "middle", fill: C.ok, opacity: pop(seg(t, 1700, 300)), children: "🐢 거북이!" })
    ] });
  }
};
