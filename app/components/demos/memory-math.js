import { Fragment, jsx, jsxs } from "../../../vendor/react.js";
import { C, FloatText, Stamp, Svg, Tap, pop, seg } from "./kit.js";
const TILES = ["3", "+", "1", "÷", "5", "2", "×", "4", "−"];
const BACKS = ["가", "나", "다", "라", "마", "바", "사", "아", "자"];
const isOp = (v) => ["+", "−", "×", "÷"].includes(v);
const SZ = 62;
const GP = 8;
const OX = 46;
const OY = 30;
const pos = (i) => ({ x: OX + i % 3 * (SZ + GP), y: OY + Math.floor(i / 3) * (SZ + GP) });
const PICK = [
  { i: 0, at: 500 },
  { i: 1, at: 1300 },
  { i: 7, at: 2100 }
];
const PX = 370;
function Tile({ i, face, flip, glow }) {
  const { x, y } = pos(i);
  const sx = Math.abs(Math.cos(flip * Math.PI));
  const showFace = flip < 0.5 ? face : !face;
  const v = TILES[i];
  const fill = showFace ? isOp(v) ? "#ec4899" : "#7c5cf2" : C.muted;
  return /* @__PURE__ */ jsxs("g", { transform: `translate(${x + SZ / 2} ${y + SZ / 2}) scale(${Math.max(0.04, sx)} 1)`, children: [
    /* @__PURE__ */ jsx("rect", { x: -SZ / 2, y: -SZ / 2, width: SZ, height: SZ, rx: 10, fill, opacity: showFace ? 1 : 0.35, stroke: glow ?? "rgba(0,0,0,.15)", strokeWidth: glow ? 4 : 1 }),
    /* @__PURE__ */ jsx("text", { y: 10, fontSize: showFace ? 28 : 20, fontWeight: 900, textAnchor: "middle", fill: showFace ? "#fff" : C.fg, children: showFace ? v : BACKS[i] })
  ] });
}
export const memoryMathDemo = {
  steps: [
    { caption: /* @__PURE__ */ jsxs(Fragment, { children: [
      "카드에 적힌 ",
      /* @__PURE__ */ jsx("b", { children: "숫자와 연산 기호" }),
      "의 자리를 잘 외워요!"
    ] }), ms: 3400 },
    { caption: /* @__PURE__ */ jsxs(Fragment, { children: [
      "카드가 모두 덮이고 ",
      /* @__PURE__ */ jsx("b", { children: "목표 숫자" }),
      "가 나타나요."
    ] }), ms: 2800 },
    { caption: /* @__PURE__ */ jsxs(Fragment, { children: [
      /* @__PURE__ */ jsx("b", { children: "숫자 → 기호 → 숫자" }),
      " 순서로 카드를 뒤집어 목표 숫자를 만들어요."
    ] }), ms: 3600 },
    { caption: /* @__PURE__ */ jsxs(Fragment, { children: [
      "맞으면 ",
      /* @__PURE__ */ jsx("b", { children: "+1점" }),
      "! 틀리면 카드가 다시 덮이고 다음 사람 차례예요."
    ] }), ms: 3600 }
  ],
  render: ({ step, t }) => {
    const target = step >= 1 ? "7" : "???";
    const picked = step === 2 ? PICK.filter((p) => t >= p.at + 100) : step === 3 ? PICK : [];
    return /* @__PURE__ */ jsxs(Svg, { children: [
      TILES.map((_, i) => {
        if (step === 0) return /* @__PURE__ */ jsx(Tile, { i, face: true, flip: 0 }, i);
        if (step === 1) return /* @__PURE__ */ jsx(Tile, { i, face: true, flip: seg(t, 200 + i * 60, 400) }, i);
        const p = picked.find((q) => q.i === i);
        if (!p) return /* @__PURE__ */ jsx(Tile, { i, face: false, flip: 0 }, i);
        const done = step === 3 && t >= 300;
        return /* @__PURE__ */ jsx(Tile, { i, face: false, flip: step === 2 ? seg(t, p.at + 100, 350) : 1, glow: done ? C.ok : C.accent }, i);
      }),
      /* @__PURE__ */ jsx("rect", { x: PX - 80, y: 30, width: 160, height: 92, rx: 16, fill: C.card, stroke: C.border, strokeWidth: 1.5 }),
      /* @__PURE__ */ jsx("text", { x: PX, y: 56, fontSize: 12, fontWeight: 800, textAnchor: "middle", fill: C.muted, children: step === 0 ? "암기 시간" : "목표 숫자" }),
      /* @__PURE__ */ jsx(
        "text",
        {
          x: PX,
          y: 104,
          fontSize: step === 0 ? 40 : 46 * (step === 1 ? pop(seg(t, 900, 400)) : 1),
          fontWeight: 900,
          textAnchor: "middle",
          fill: step === 0 ? C.accent : C.primary,
          children: step === 0 ? `${Math.max(1, 3 - Math.floor(t / 1100))}s` : target
        }
      ),
      step >= 2 && /* @__PURE__ */ jsxs("g", { children: [
        /* @__PURE__ */ jsx("rect", { x: PX - 80, y: 140, width: 160, height: 52, rx: 12, fill: C.bg, stroke: C.border, strokeWidth: 1.5 }),
        /* @__PURE__ */ jsxs("text", { x: PX, y: 174, fontSize: 24, fontWeight: 900, textAnchor: "middle", fill: step === 3 ? C.ok : C.fg, children: [
          picked.map((p) => TILES[p.i]).join(" "),
          step === 3 ? " = 7" : ""
        ] })
      ] }),
      step === 2 && PICK.map((p, k) => /* @__PURE__ */ jsx(Tap, { x: pos(p.i).x + SZ / 2, y: pos(p.i).y + SZ / 2, t, at: p.at }, k)),
      step === 3 && /* @__PURE__ */ jsxs(Fragment, { children: [
        /* @__PURE__ */ jsx(Stamp, { x: PX + 78, y: 142, t, at: 400, r: 15 }),
        /* @__PURE__ */ jsx(FloatText, { x: PX, y: 236, t, at: 600, text: "+1점", size: 28 })
      ] })
    ] });
  }
};
