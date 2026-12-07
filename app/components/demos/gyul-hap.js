import { Fragment, jsx, jsxs } from "../../../vendor/react.js";
import { C, FloatText, Stamp, Svg, Tap, pop, seg } from "./kit.js";
const RED = "#ef4444";
const BLUE = "#3b82f6";
const YEL = "#facc15";
const WHITE = "#ffffff";
const GRAY = "#9ca3af";
const DARK = "#111827";
const CARDS = [
  { shape: "circle", color: RED, bg: DARK },
  { shape: "square", color: RED, bg: WHITE },
  { shape: "circle", color: BLUE, bg: WHITE },
  { shape: "triangle", color: BLUE, bg: WHITE },
  { shape: "triangle", color: BLUE, bg: GRAY },
  { shape: "square", color: BLUE, bg: WHITE },
  { shape: "triangle", color: YEL, bg: GRAY },
  { shape: "square", color: RED, bg: GRAY },
  { shape: "circle", color: BLUE, bg: GRAY }
];
const HAP = [2, 3, 5];
const NOT = [1, 7, 5];
function ShapeMark({ shape, color, r }) {
  if (shape === "circle") return /* @__PURE__ */ jsx("circle", { r, fill: color });
  if (shape === "square") return /* @__PURE__ */ jsx("rect", { x: -r * 0.9, y: -r * 0.9, width: r * 1.8, height: r * 1.8, rx: r * 0.15, fill: color });
  return /* @__PURE__ */ jsx("path", { d: `M0 ${-r} L${r} ${r * 0.75} L${-r} ${r * 0.75} Z`, fill: color });
}
function GCard({ x, y, s, i, sel, scale = 1 }) {
  const c = CARDS[i];
  return /* @__PURE__ */ jsxs("g", { transform: `translate(${x + s / 2} ${y + s / 2}) scale(${scale})`, children: [
    /* @__PURE__ */ jsx("rect", { x: -s / 2, y: -s / 2, width: s, height: s, rx: s * 0.12, fill: c.bg, stroke: sel ?? "rgba(0,0,0,.2)", strokeWidth: sel ? 4 : 1 }),
    /* @__PURE__ */ jsx(ShapeMark, { shape: c.shape, color: c.color, r: s * 0.24 }),
    /* @__PURE__ */ jsx("circle", { cx: -s / 2 + s * 0.16, cy: -s / 2 + s * 0.16, r: s * 0.11, fill: "#fff", stroke: "rgba(0,0,0,.25)" }),
    /* @__PURE__ */ jsx("text", { x: -s / 2 + s * 0.16, y: -s / 2 + s * 0.16 + s * 0.055, fontSize: s * 0.14, fontWeight: 900, textAnchor: "middle", fill: "#111", children: i + 1 })
  ] });
}
const SZ = 64;
const GP = 8;
const OX = 40;
const OY = 26;
const gp = (i) => ({ x: OX + i % 3 * (SZ + GP), y: OY + Math.floor(i / 3) * (SZ + GP) });
const BTN = { hap: { x: 330, y: 200 }, gyul: { x: 420, y: 200 } };
function Compare({ ids, t, ok }) {
  const rows = [
    { label: "모양", same: (a) => a.shape },
    { label: "도형 색", same: (a) => a.color },
    { label: "배경색", same: (a) => a.bg }
  ];
  return /* @__PURE__ */ jsxs("g", { children: [
    ids.map((id, k) => /* @__PURE__ */ jsx(GCard, { x: 36 + k * 78, y: 60, s: 66, i: id, scale: pop(seg(t, 100 + k * 150, 300)) }, id)),
    rows.map((r, k) => {
      const vals = ids.map((id) => r.same(CARDS[id]));
      const uniq = new Set(vals).size;
      const word = uniq === 1 ? "모두 같음" : uniq === 3 ? "모두 다름" : "2개만 같음";
      const vis = seg(t, 800 + k * 700, 300);
      const y = 72 + k * 48;
      return /* @__PURE__ */ jsxs("g", { opacity: vis, children: [
        /* @__PURE__ */ jsx("text", { x: 290, y: y + 14, fontSize: 15, fontWeight: 800, fill: C.muted, children: r.label }),
        /* @__PURE__ */ jsx("text", { x: 360, y: y + 14, fontSize: 16, fontWeight: 900, fill: ok[k] ? C.ok : C.bad, children: word }),
        /* @__PURE__ */ jsx(Stamp, { x: 460, y: y + 9, t, at: 1e3 + k * 700, ok: ok[k], r: 11 })
      ] }, k);
    })
  ] });
}
export const gyulHapDemo = {
  steps: [
    { caption: /* @__PURE__ */ jsxs(Fragment, { children: [
      "카드마다 ",
      /* @__PURE__ */ jsx("b", { children: "도형 모양·도형 색·배경색" }),
      " 3가지가 달라요."
    ] }), ms: 3600 },
    { caption: /* @__PURE__ */ jsxs(Fragment, { children: [
      "세 장이 속성마다 ",
      /* @__PURE__ */ jsx("b", { children: "모두 같거나 모두 다르면" }),
      " ‘합’이에요."
    ] }), ms: 4600 },
    { caption: /* @__PURE__ */ jsxs(Fragment, { children: [
      /* @__PURE__ */ jsx("b", { children: "두 장만 같고 한 장만 다르면" }),
      " 합이 아니에요!"
    ] }), ms: 4e3 },
    { caption: /* @__PURE__ */ jsxs(Fragment, { children: [
      "합을 찾으면 카드 3장을 고르고 ",
      /* @__PURE__ */ jsx("b", { children: "합!" }),
      " → +1점, 틀리면 −1점."
    ] }), ms: 4400 },
    { caption: /* @__PURE__ */ jsxs(Fragment, { children: [
      "판에 합이 더 없다고 생각되면 ",
      /* @__PURE__ */ jsx("b", { children: "결!" }),
      " → 맞으면 ",
      /* @__PURE__ */ jsx("b", { children: "+3점" }),
      ", 틀리면 −1점."
    ] }), ms: 3400 }
  ],
  render: ({ step, t }) => {
    if (step === 1) return /* @__PURE__ */ jsxs(Svg, { children: [
      /* @__PURE__ */ jsx(Compare, { ids: HAP, t, ok: [true, true, true] }),
      /* @__PURE__ */ jsx("text", { x: 240, y: 240, fontSize: 20, fontWeight: 900, textAnchor: "middle", fill: C.ok, opacity: seg(t, 3200, 300), children: "합!" })
    ] });
    if (step === 2) return /* @__PURE__ */ jsxs(Svg, { children: [
      /* @__PURE__ */ jsx(Compare, { ids: NOT, t, ok: [true, false, false] }),
      /* @__PURE__ */ jsx("text", { x: 240, y: 240, fontSize: 20, fontWeight: 900, textAnchor: "middle", fill: C.bad, opacity: seg(t, 3e3, 300), children: "합이 아니에요" })
    ] });
    const taps = HAP.map((i, k) => ({ i, at: 500 + k * 700 }));
    const sel = step === 3 ? taps.filter((p) => t >= p.at + 100).map((p) => p.i) : [];
    const hapAt = 2800;
    const hapOk = step === 3 && t >= hapAt + 150;
    const zoom = step === 0 ? seg(t, 1200, 400) * (1 - seg(t, 3200, 300)) : 0;
    return /* @__PURE__ */ jsxs(Svg, { children: [
      CARDS.map((_, i) => {
        const { x, y } = gp(i);
        return /* @__PURE__ */ jsx(GCard, { x, y, s: SZ, i, sel: sel.includes(i) ? hapOk ? C.ok : C.accent : void 0, scale: step === 0 ? pop(seg(t, i * 60, 250)) : 1 }, i);
      }),
      step === 0 && /* @__PURE__ */ jsxs("g", { opacity: zoom, children: [
        /* @__PURE__ */ jsx(GCard, { x: 290, y: 30, s: 110, i: 0 }),
        /* @__PURE__ */ jsx("text", { x: 410, y: 62, fontSize: 14, fontWeight: 800, fill: C.fg, children: "모양: 원" }),
        /* @__PURE__ */ jsx("text", { x: 410, y: 90, fontSize: 14, fontWeight: 800, fill: RED, children: "색: 빨강" }),
        /* @__PURE__ */ jsx("text", { x: 410, y: 118, fontSize: 14, fontWeight: 800, fill: C.fg, children: "배경: 검정" })
      ] }),
      /* @__PURE__ */ jsxs("g", { opacity: step === 0 ? 0.3 : 1, children: [
        /* @__PURE__ */ jsx("rect", { x: BTN.hap.x - 40, y: BTN.hap.y - 22, width: 80, height: 44, rx: 12, fill: step === 3 && sel.length === 3 ? C.primary : "rgba(14,165,233,.35)" }),
        /* @__PURE__ */ jsx("text", { x: BTN.hap.x, y: BTN.hap.y + 7, fontSize: 18, fontWeight: 900, textAnchor: "middle", fill: "#fff", children: "합!" }),
        /* @__PURE__ */ jsx("rect", { x: BTN.gyul.x - 40, y: BTN.gyul.y - 22, width: 80, height: 44, rx: 12, fill: "#ea8a00" }),
        /* @__PURE__ */ jsx("text", { x: BTN.gyul.x, y: BTN.gyul.y + 7, fontSize: 18, fontWeight: 900, textAnchor: "middle", fill: "#fff", children: "결!" })
      ] }),
      step === 3 && /* @__PURE__ */ jsxs(Fragment, { children: [
        taps.map((p, k) => /* @__PURE__ */ jsx(Tap, { x: gp(p.i).x + SZ / 2, y: gp(p.i).y + SZ / 2, t, at: p.at }, k)),
        /* @__PURE__ */ jsx(Tap, { x: BTN.hap.x, y: BTN.hap.y, t, at: hapAt }),
        /* @__PURE__ */ jsx("text", { x: 375, y: 80, fontSize: 14, fontWeight: 800, textAnchor: "middle", fill: C.muted, children: "고른 카드" }),
        /* @__PURE__ */ jsx("text", { x: 375, y: 116, fontSize: 26, fontWeight: 900, textAnchor: "middle", fill: hapOk ? C.ok : C.fg, children: sel.map((i) => i + 1).join(" · ") || "—" }),
        /* @__PURE__ */ jsx(FloatText, { x: 375, y: 160, t, at: hapAt + 300, text: "+1점", size: 28 })
      ] }),
      step === 4 && /* @__PURE__ */ jsxs(Fragment, { children: [
        /* @__PURE__ */ jsx(Tap, { x: BTN.gyul.x, y: BTN.gyul.y, t, at: 700 }),
        /* @__PURE__ */ jsx("text", { x: 375, y: 96, fontSize: 15, fontWeight: 800, textAnchor: "middle", fill: C.muted, opacity: seg(t, 200, 300), children: "더 이상 합이 없어!" }),
        /* @__PURE__ */ jsx(FloatText, { x: 375, y: 150, t, at: 1100, text: "결 정답 +3점", color: C.ok, size: 24 })
      ] })
    ] });
  }
};
