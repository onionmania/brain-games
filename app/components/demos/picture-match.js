import { Fragment, jsx, jsxs } from "../../../vendor/react.js";
import { C, FloatText, Svg, Tap, seg } from "./kit.js";
const FACES = ["🍎", "🐶", "🚗", "🌙", "🐱", "🍎", "⚽", "🌙", "🚗", "⚽", "🐶", "🐱"];
const CW = 62;
const CH = 52;
const GP = 8;
const OX = 90;
const OY = 40;
const pos = (i) => ({ x: OX + i % 4 * (CW + GP), y: OY + Math.floor(i / 4) * (CH + GP) });
const GOOD = [
  { i: 0, at: 400 },
  { i: 5, at: 1300 }
];
const BAD = [
  { i: 1, at: 400 },
  { i: 4, at: 1300 }
];
function PCard({ i, open, state }) {
  const { x, y } = pos(i);
  const sx = Math.abs(Math.cos(open * Math.PI));
  const face = open >= 0.5;
  return /* @__PURE__ */ jsxs("g", { transform: `translate(${x + CW / 2} ${y + CH / 2}) scale(${Math.max(0.04, sx)} 1)`, children: [
    /* @__PURE__ */ jsx("defs", { children: /* @__PURE__ */ jsxs("linearGradient", { id: "pmBack", x1: "0", y1: "0", x2: "1", y2: "1", children: [
      /* @__PURE__ */ jsx("stop", { offset: "0%", stopColor: "#0891b2" }),
      /* @__PURE__ */ jsx("stop", { offset: "100%", stopColor: "#d97706" })
    ] }) }),
    /* @__PURE__ */ jsx(
      "rect",
      {
        x: -CW / 2,
        y: -CH / 2,
        width: CW,
        height: CH,
        rx: 9,
        fill: face ? C.card : "url(#pmBack)",
        stroke: state === "ok" ? C.ok : state === "bad" ? C.bad : face ? C.border : "transparent",
        strokeWidth: state ? 4 : 1.5
      }
    ),
    /* @__PURE__ */ jsx("text", { y: face ? 11 : 8, fontSize: face ? 30 : 22, fontWeight: 900, textAnchor: "middle", fill: "#fff", children: face ? FACES[i] : "?" })
  ] });
}
export const pictureMatchDemo = {
  steps: [
    { caption: /* @__PURE__ */ jsxs(Fragment, { children: [
      "카드를 ",
      /* @__PURE__ */ jsx("b", { children: "두 장씩" }),
      " 뒤집어 ",
      /* @__PURE__ */ jsx("b", { children: "같은 그림 짝" }),
      "을 찾아요."
    ] }), ms: 2600 },
    { caption: /* @__PURE__ */ jsxs(Fragment, { children: [
      "짝이 맞으면 ",
      /* @__PURE__ */ jsx("b", { children: "+1점" }),
      "! 카드는 열린 채로 남고 ",
      /* @__PURE__ */ jsx("b", { children: "한 번 더" }),
      " 해요."
    ] }), ms: 3400 },
    { caption: /* @__PURE__ */ jsxs(Fragment, { children: [
      "짝이 다르면 카드가 다시 덮이고 ",
      /* @__PURE__ */ jsx("b", { children: "다음 사람" }),
      " 차례예요. 위치를 잘 기억해 두세요!"
    ] }), ms: 4e3 }
  ],
  render: ({ step, t }) => {
    return /* @__PURE__ */ jsxs(Svg, { children: [
      "ABCD".split("").map((l, c) => /* @__PURE__ */ jsx("text", { x: pos(c).x + CW / 2, y: OY - 10, fontSize: 13, fontWeight: 800, textAnchor: "middle", fill: C.muted, children: l }, l)),
      [1, 2, 3].map((n, r) => /* @__PURE__ */ jsx("text", { x: OX - 16, y: pos(r * 4).y + CH / 2 + 5, fontSize: 13, fontWeight: 800, textAnchor: "middle", fill: C.muted, children: n }, n)),
      FACES.map((_, i) => {
        let open = 0;
        let state;
        if (step === 1) {
          const g = GOOD.find((q) => q.i === i);
          if (g) open = seg(t, g.at + 100, 300);
          if (g && t >= 1800) state = "ok";
        } else if (step === 2) {
          if (GOOD.some((q) => q.i === i)) open = 1, state = "ok";
          const b = BAD.find((q) => q.i === i);
          if (b) {
            open = seg(t, b.at + 100, 300) * (1 - seg(t, 2900, 300));
            if (t >= 1800 && t < 2900) state = "bad";
          }
        }
        const shake = state === "bad" ? Math.sin(t / 30) * 3 : 0;
        return /* @__PURE__ */ jsx("g", { transform: `translate(${shake} 0)`, children: /* @__PURE__ */ jsx(PCard, { i, open, state }) }, i);
      }),
      step === 1 && /* @__PURE__ */ jsxs(Fragment, { children: [
        GOOD.map((g, k) => /* @__PURE__ */ jsx(Tap, { x: pos(g.i).x + CW / 2, y: pos(g.i).y + CH / 2, t, at: g.at }, k)),
        /* @__PURE__ */ jsx(FloatText, { x: 400, y: 130, t, at: 1900, text: "+1점", size: 26 })
      ] }),
      step === 2 && /* @__PURE__ */ jsxs(Fragment, { children: [
        BAD.map((g, k) => /* @__PURE__ */ jsx(Tap, { x: pos(g.i).x + CW / 2, y: pos(g.i).y + CH / 2, t, at: g.at }, k)),
        /* @__PURE__ */ jsx("text", { x: 240, y: 240, fontSize: 16, fontWeight: 900, textAnchor: "middle", fill: C.bad, opacity: seg(t, 1800, 200) * (1 - seg(t, 3e3, 300)), children: "🐶 ≠ 🐱  다음 사람 차례!" })
      ] })
    ] });
  }
};
