import { Fragment, jsx, jsxs } from "../../../vendor/react.js";
import { C, FloatText, Stamp, Svg, Tap, seg } from "./kit.js";
const ALL = ["a", "b", "c", "d", "e", "f", "g"];
const PIECE1 = [["f", "g"], ["a"]];
const PIECE2 = [["b", "c"], ["b", "c"]];
const COL1 = "#0ea5e9";
const COL2 = "#f97316";
function Digit({ x, y, s, on }) {
  const w = 40 * s;
  const h = 76 * s;
  const th = 9 * s;
  const H = (sx, sy) => `M${sx + th / 2} ${sy} L${sx + w - th / 2} ${sy} L${sx + w} ${sy + th / 2} L${sx + w - th / 2} ${sy + th} L${sx + th / 2} ${sy + th} L${sx} ${sy + th / 2} Z`;
  const V = (sx, sy, len) => `M${sx} ${sy + th / 2} L${sx + th / 2} ${sy} L${sx + th} ${sy + th / 2} L${sx + th} ${sy + len - th / 2} L${sx + th / 2} ${sy + len} L${sx} ${sy + len - th / 2} Z`;
  const half = h / 2;
  const paths = {
    a: H(x, y - th / 2),
    g: H(x, y + half - th / 2),
    d: H(x, y + h - th / 2),
    f: V(x - th / 2, y, half),
    b: V(x + w - th / 2, y, half),
    e: V(x - th / 2, y + half, half),
    c: V(x + w - th / 2, y + half, half)
  };
  return /* @__PURE__ */ jsx("g", { children: ALL.map((k) => /* @__PURE__ */ jsx("path", { d: paths[k], fill: on[k] ?? C.muted, opacity: on[k] ? 1 : 0.15 }, k)) });
}
const pieceOn = (piece, col, digit) => Object.fromEntries(piece[digit].map((k) => [k, col]));
export const mixMatchDemo = {
  steps: [
    { caption: /* @__PURE__ */ jsxs(Fragment, { children: [
      "디지털 숫자가 ",
      /* @__PURE__ */ jsx("b", { children: "여러 조각" }),
      "으로 나뉘어 ",
      /* @__PURE__ */ jsx("b", { children: "차례대로" }),
      " 깜빡여요."
    ] }), ms: 3800 },
    { caption: /* @__PURE__ */ jsxs(Fragment, { children: [
      "조각들을 ",
      /* @__PURE__ */ jsx("b", { children: "머릿속에서 겹쳐" }),
      " 보세요. 어떤 숫자가 될까요?"
    ] }), ms: 3400 },
    { caption: /* @__PURE__ */ jsxs(Fragment, { children: [
      "숫자를 입력해요. 맞히면 ",
      /* @__PURE__ */ jsx("b", { children: "+1점" }),
      ", 틀리면 −1점이고 차례가 넘어가요."
    ] }), ms: 3600 }
  ],
  render: ({ step, t }) => {
    const DX = [90, 170];
    const DY = 70;
    const S = 1.35;
    let on = [{}, {}];
    let label = "";
    if (step === 0) {
      if (t > 300 && t < 1600) on = [pieceOn(PIECE1, COL1, 0), pieceOn(PIECE1, COL1, 1)], label = "조각 1 / 2";
      else if (t > 1900 && t < 3200) on = [pieceOn(PIECE2, COL2, 0), pieceOn(PIECE2, COL2, 1)], label = "조각 2 / 2";
    } else if (step === 1) {
      const merge = seg(t, 1600, 600);
      const c1 = merge > 0.5 ? C.primary : COL1;
      const c2 = merge > 0.5 ? C.primary : COL2;
      on = [0, 1].map((d) => ({ ...pieceOn(PIECE1, c1, d), ...pieceOn(PIECE2, c2, d) }));
      label = merge > 0.5 ? "= 47" : "조각 1 + 조각 2";
    }
    const typed = step === 2 ? t >= 900 ? "47" : t >= 500 ? "4" : "" : "";
    return /* @__PURE__ */ jsxs(Svg, { children: [
      /* @__PURE__ */ jsx("rect", { x: 40, y: 24, width: 230, height: 200, rx: 18, fill: C.card, stroke: C.border, strokeWidth: 1.5 }),
      step < 2 ? /* @__PURE__ */ jsxs(Fragment, { children: [
        DX.map((x, d) => /* @__PURE__ */ jsx(Digit, { x, y: DY, s: S, on: on[d] }, d)),
        /* @__PURE__ */ jsx("text", { x: 155, y: 250, fontSize: 18, fontWeight: 900, textAnchor: "middle", fill: label.startsWith("=") ? C.primary : label.includes("2 /") ? COL2 : COL1, children: label })
      ] }) : t >= 1700 ? DX.map((x, d) => /* @__PURE__ */ jsx(Digit, { x, y: DY, s: S, on: { ...pieceOn(PIECE1, C.ok, d), ...pieceOn(PIECE2, C.ok, d) } }, d)) : /* @__PURE__ */ jsx("text", { x: 155, y: 140, fontSize: 60, fontWeight: 900, textAnchor: "middle", fill: C.muted, children: "?" }),
      /* @__PURE__ */ jsxs("g", { opacity: step === 2 ? 1 : 0.35, children: [
        /* @__PURE__ */ jsx("rect", { x: 300, y: 24, width: 150, height: 44, rx: 12, fill: C.card, stroke: typed.length === 2 ? C.accent : C.border, strokeWidth: 2 }),
        /* @__PURE__ */ jsx("text", { x: 375, y: 55, fontSize: 24, fontWeight: 900, textAnchor: "middle", fill: C.fg, children: typed || "?" }),
        [1, 2, 3, 4, 5, 6, 7, 8, 9].map((n, i) => {
          const x = 300 + i % 3 * 52;
          const y = 78 + Math.floor(i / 3) * 44;
          return /* @__PURE__ */ jsxs("g", { children: [
            /* @__PURE__ */ jsx("rect", { x, y, width: 46, height: 38, rx: 9, fill: C.card, stroke: C.border, strokeWidth: 1.2 }),
            /* @__PURE__ */ jsx("text", { x: x + 23, y: y + 26, fontSize: 17, fontWeight: 800, textAnchor: "middle", fill: C.fg, children: n })
          ] }, n);
        }),
        /* @__PURE__ */ jsx("rect", { x: 300, y: 212, width: 150, height: 36, rx: 10, fill: C.primary }),
        /* @__PURE__ */ jsx("text", { x: 375, y: 236, fontSize: 15, fontWeight: 900, textAnchor: "middle", fill: "#fff", children: "✓ 확인" })
      ] }),
      step === 2 && /* @__PURE__ */ jsxs(Fragment, { children: [
        /* @__PURE__ */ jsx(Tap, { x: 300 + 23, y: 78 + 44 + 19, t, at: 400 }),
        /* @__PURE__ */ jsx(Tap, { x: 300 + 23, y: 78 + 88 + 19, t, at: 800 }),
        /* @__PURE__ */ jsx(Tap, { x: 375, y: 230, t, at: 1400 }),
        /* @__PURE__ */ jsx(Stamp, { x: 446, y: 30, t, at: 1700, r: 15 }),
        /* @__PURE__ */ jsx(FloatText, { x: 155, y: 250, t, at: 1800, text: "+1점", size: 26 })
      ] })
    ] });
  }
};
