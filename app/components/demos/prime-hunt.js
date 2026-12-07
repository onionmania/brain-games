import { Fragment, jsx, jsxs } from "../../../vendor/react.js";
import { C, FloatText, Svg, Tap, pop, seg } from "./kit.js";
const N = 20;
const COLS = 5;
const SZ = 46;
const GP = 6;
const OX = 40;
const OY = 26;
const PRIMES = [2, 3, 5, 7, 11, 13, 17, 19];
const pos = (n) => ({ x: OX + (n - 1) % COLS * (SZ + GP), y: OY + Math.floor((n - 1) / COLS) * (SZ + GP) });
const PX = 390;
const STEP1 = [
  { n: 7, at: 500 },
  { n: 13, at: 1600 }
];
const STEP2 = { n: 15, at: 500 };
export const primeHuntDemo = {
  steps: [
    { caption: /* @__PURE__ */ jsxs(Fragment, { children: [
      "숫자판에서 ",
      /* @__PURE__ */ jsx("b", { children: "소수" }),
      "만 찾아 눌러요. 소수는 1과 자기 자신으로만 나누어떨어지는 수예요."
    ] }), ms: 3600 },
    { caption: /* @__PURE__ */ jsxs(Fragment, { children: [
      "소수를 누르면 ",
      /* @__PURE__ */ jsx("b", { children: "초록색" }),
      "으로 바뀌고 ",
      /* @__PURE__ */ jsx("b", { children: "+1점" }),
      "!"
    ] }), ms: 3e3 },
    { caption: /* @__PURE__ */ jsxs(Fragment, { children: [
      "합성수를 누르면 ",
      /* @__PURE__ */ jsx("b", { children: "빨간색 −1점" }),
      ", 왜 소수가 아닌지 알려 줘요."
    ] }), ms: 3400 },
    { caption: /* @__PURE__ */ jsxs(Fragment, { children: [
      "숫자판의 소수를 모두 찾으면 ",
      /* @__PURE__ */ jsx("b", { children: "다음 숫자판" }),
      "으로 넘어가요."
    ] }), ms: 3600 }
  ],
  render: ({ step, t }) => {
    const green = /* @__PURE__ */ new Set();
    const greenAt = /* @__PURE__ */ new Map();
    if (step === 1) STEP1.forEach((p) => t >= p.at + 100 && (green.add(p.n), greenAt.set(p.n, p.at + 100)));
    if (step === 2) STEP1.forEach((p) => green.add(p.n));
    if (step === 3) {
      green.add(7);
      green.add(13);
      PRIMES.filter((p) => p !== 7 && p !== 13).forEach((p, i) => {
        const at = 300 + i * 280;
        if (t >= at) green.add(p), greenAt.set(p, at);
      });
    }
    const red = step === 2 && t >= STEP2.at + 100;
    const found = green.size;
    return /* @__PURE__ */ jsxs(Svg, { children: [
      Array.from({ length: N }, (_, k) => k + 1).map((n) => {
        const { x, y } = pos(n);
        const g = green.has(n);
        const r = red && n === STEP2.n;
        const s = g && greenAt.has(n) ? pop(seg(t, greenAt.get(n), 300)) : 1;
        const appear = step === 0 ? pop(seg(t, n * 40, 250)) : 1;
        return /* @__PURE__ */ jsxs("g", { transform: `translate(${x + SZ / 2} ${y + SZ / 2}) scale(${appear * (g ? 0.92 + 0.08 * s : 1)})`, children: [
          /* @__PURE__ */ jsx("rect", { x: -SZ / 2, y: -SZ / 2, width: SZ, height: SZ, rx: 10, fill: g ? "#22c55e" : r ? "#f43f5e" : C.card, stroke: g || r ? "transparent" : C.border, strokeWidth: 1.5 }),
          /* @__PURE__ */ jsx("text", { y: 8, fontSize: 20, fontWeight: 900, textAnchor: "middle", fill: g || r ? "#fff" : C.fg, children: n })
        ] }, n);
      }),
      /* @__PURE__ */ jsx("rect", { x: PX - 72, y: 28, width: 144, height: 70, rx: 14, fill: C.card, stroke: C.border, strokeWidth: 1.5 }),
      /* @__PURE__ */ jsx("text", { x: PX, y: 52, fontSize: 12, fontWeight: 800, textAnchor: "middle", fill: C.muted, children: "찾은 소수" }),
      /* @__PURE__ */ jsxs("text", { x: PX, y: 84, fontSize: 26, fontWeight: 900, textAnchor: "middle", fill: found === PRIMES.length ? C.ok : C.fg, children: [
        found,
        " / ",
        PRIMES.length
      ] }),
      step === 0 && /* @__PURE__ */ jsxs("g", { opacity: seg(t, 1200, 400), children: [
        /* @__PURE__ */ jsx("text", { x: PX, y: 140, fontSize: 14, fontWeight: 800, textAnchor: "middle", fill: C.muted, children: "예) 7 = 1 × 7" }),
        /* @__PURE__ */ jsx("text", { x: PX, y: 164, fontSize: 14, fontWeight: 800, textAnchor: "middle", fill: C.ok, children: "→ 소수!" }),
        /* @__PURE__ */ jsx("text", { x: PX, y: 200, fontSize: 14, fontWeight: 800, textAnchor: "middle", fill: C.muted, children: "예) 6 = 2 × 3" }),
        /* @__PURE__ */ jsx("text", { x: PX, y: 224, fontSize: 14, fontWeight: 800, textAnchor: "middle", fill: C.bad, children: "→ 소수 아님" })
      ] }),
      step === 1 && STEP1.map((p, i) => /* @__PURE__ */ jsxs("g", { children: [
        /* @__PURE__ */ jsx(Tap, { x: pos(p.n).x + SZ / 2, y: pos(p.n).y + SZ / 2, t, at: p.at }),
        /* @__PURE__ */ jsx(FloatText, { x: pos(p.n).x + SZ / 2, y: pos(p.n).y, t, at: p.at + 150, text: "+1", size: 20 })
      ] }, i)),
      step === 2 && /* @__PURE__ */ jsxs(Fragment, { children: [
        /* @__PURE__ */ jsx(Tap, { x: pos(15).x + SZ / 2, y: pos(15).y + SZ / 2, t, at: STEP2.at }),
        /* @__PURE__ */ jsx(FloatText, { x: pos(15).x + SZ / 2, y: pos(15).y, t, at: STEP2.at + 150, text: "−1", color: C.bad, size: 20 }),
        /* @__PURE__ */ jsxs("g", { opacity: seg(t, 800, 300), children: [
          /* @__PURE__ */ jsx("rect", { x: PX - 72, y: 130, width: 144, height: 66, rx: 12, fill: "rgba(244,63,94,.1)", stroke: C.bad, strokeWidth: 1.5 }),
          /* @__PURE__ */ jsx("text", { x: PX, y: 159, fontSize: 20, fontWeight: 900, textAnchor: "middle", fill: C.bad, children: "15 = 3 × 5" }),
          /* @__PURE__ */ jsx("text", { x: PX, y: 182, fontSize: 12, fontWeight: 700, textAnchor: "middle", fill: C.muted, children: "3으로도 나누어져요" })
        ] })
      ] }),
      step === 3 && /* @__PURE__ */ jsxs("g", { opacity: seg(t, 2800, 300), children: [
        /* @__PURE__ */ jsx("rect", { x: PX - 72, y: 200, width: 144, height: 40, rx: 12, fill: C.primary }),
        /* @__PURE__ */ jsx("text", { x: PX, y: 226, fontSize: 14, fontWeight: 900, textAnchor: "middle", fill: "#fff", children: "다음 숫자로 ▶" })
      ] })
    ] });
  }
};
