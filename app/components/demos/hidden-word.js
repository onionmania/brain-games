import { Fragment, jsx, jsxs } from "../../../vendor/react.js";
import { C, FloatText, Svg, pop, seg } from "./kit.js";
const HINTS = [
  { w: "여행", p: "83.00", at: 300 },
  { w: "도시락", p: "55.45", at: 1300 },
  { w: "지하철", p: "92.21", at: 2300 },
  { w: "철도", p: "96.48", at: 3300 }
];
function Bar({ x, y, w, pct, k, hot }) {
  return /* @__PURE__ */ jsxs("g", { children: [
    /* @__PURE__ */ jsx("rect", { x, y, width: w, height: 10, rx: 5, fill: C.border }),
    /* @__PURE__ */ jsx("rect", { x, y, width: w * pct * k / 100, height: 10, rx: 5, fill: hot ? C.ok : "#f59e0b" })
  ] });
}
export const hiddenWordDemo = {
  steps: [
    { caption: /* @__PURE__ */ jsxs(Fragment, { children: [
      "출제자만 화면을 보고 ",
      /* @__PURE__ */ jsx("b", { children: "숨은 단어" }),
      "를 골라요. (예: 기차)"
    ] }), ms: 3e3 },
    { caption: /* @__PURE__ */ jsxs(Fragment, { children: [
      "숨은 단어와 비슷한 ",
      /* @__PURE__ */ jsx("b", { children: "힌트 단어" }),
      "를 내면 AI가 ",
      /* @__PURE__ */ jsx("b", { children: "유사도 %" }),
      "를 알려 줘요. ",
      /* @__PURE__ */ jsx("b", { children: "95%" }),
      "를 넘으면 그 힌트가 공개돼요."
    ] }), ms: 5200 },
    { caption: /* @__PURE__ */ jsxs(Fragment, { children: [
      "모두 공개된 힌트를 보고 ",
      /* @__PURE__ */ jsx("b", { children: "숨은 단어" }),
      "를 종이에 적어요. 맞히면 맞힌 사람이, 아무도 못 맞히면 ",
      /* @__PURE__ */ jsx("b", { children: "출제자" }),
      "가 점수!"
    ] }), ms: 4800 }
  ],
  render: ({ step, t }) => /* @__PURE__ */ jsxs(Svg, { children: [
    step === 0 && /* @__PURE__ */ jsxs("g", { children: [
      /* @__PURE__ */ jsx("text", { x: 240, y: 70, textAnchor: "middle", fontSize: 16, fontWeight: 800, fill: C.muted, children: "단어 봉투에서 하나 고르기" }),
      ["바다", "기차", "피아노", "펭귄", "겨울"].map((w, i) => {
        const chosen = w === "기차" && t > 1600;
        const x = 40 + i * 82;
        return /* @__PURE__ */ jsxs("g", { opacity: pop(seg(t, i * 150, 400)), children: [
          /* @__PURE__ */ jsx("rect", { x, y: 100, width: 72, height: 60, rx: 12, fill: chosen ? "rgba(16,185,129,.18)" : C.card, stroke: chosen ? C.ok : C.border, strokeWidth: chosen ? 3 : 1.5 }),
          /* @__PURE__ */ jsx("text", { x: x + 36, y: 137, textAnchor: "middle", fontSize: 18, fontWeight: 800, fill: C.fg, children: w })
        ] }, w);
      }),
      t > 1800 && /* @__PURE__ */ jsx("text", { x: 240, y: 210, textAnchor: "middle", fontSize: 20, fontWeight: 900, fill: C.ok, opacity: pop(seg(t, 1800, 400)), children: "🔒 숨은 단어: 기차" })
    ] }),
    step === 1 && /* @__PURE__ */ jsxs("g", { children: [
      /* @__PURE__ */ jsx("text", { x: 36, y: 32, fontSize: 14, fontWeight: 800, fill: C.muted, children: "🔒 기차 · 출제자만 보는 화면" }),
      HINTS.map((h, i) => {
        const k = seg(t, h.at, 600);
        if (t < h.at) return null;
        const y = 52 + i * 48;
        const pct = Number(h.p);
        const hot = pct >= 95;
        return /* @__PURE__ */ jsxs("g", { opacity: pop(seg(t, h.at, 300)), children: [
          /* @__PURE__ */ jsx("rect", { x: 30, y, width: 420, height: 40, rx: 10, fill: hot ? "rgba(16,185,129,.14)" : C.card, stroke: hot ? C.ok : C.border, strokeWidth: hot ? 2.5 : 1 }),
          /* @__PURE__ */ jsx("text", { x: 48, y: y + 26, fontSize: 17, fontWeight: 800, fill: C.fg, children: h.w }),
          /* @__PURE__ */ jsx(Bar, { x: 150, y: y + 15, w: 190, pct, k, hot }),
          /* @__PURE__ */ jsxs("text", { x: 432, y: y + 26, textAnchor: "end", fontSize: 17, fontWeight: 900, fill: hot ? C.ok : C.fg, children: [
            (pct * k).toFixed(2),
            "%"
          ] })
        ] }, h.w);
      }),
      /* @__PURE__ */ jsx(FloatText, { x: 300, y: 210, t, at: 3900, text: "95% 넘음! 힌트 공개" })
    ] }),
    step === 2 && /* @__PURE__ */ jsxs("g", { children: [
      /* @__PURE__ */ jsx("text", { x: 240, y: 44, textAnchor: "middle", fontSize: 15, fontWeight: 800, fill: C.muted, children: "공개된 힌트" }),
      /* @__PURE__ */ jsx("rect", { x: 150, y: 58, width: 180, height: 56, rx: 14, fill: "rgba(16,185,129,.14)", stroke: C.ok, strokeWidth: 2.5 }),
      /* @__PURE__ */ jsx("text", { x: 240, y: 94, textAnchor: "middle", fontSize: 24, fontWeight: 900, fill: C.fg, children: "철도 96.48%" }),
      ["민지: 기차", "준호: 지하철", "서연: 기차"].map((s, i) => {
        const ok = s.endsWith("기차");
        const show = seg(t, 900 + i * 400, 300);
        return /* @__PURE__ */ jsxs("g", { opacity: show, children: [
          /* @__PURE__ */ jsx("rect", { x: 40 + i * 140, y: 150, width: 120, height: 44, rx: 10, fill: C.card, stroke: t > 2600 ? ok ? C.ok : C.bad : C.border, strokeWidth: 2 }),
          /* @__PURE__ */ jsxs("text", { x: 100 + i * 140, y: 178, textAnchor: "middle", fontSize: 16, fontWeight: 800, fill: C.fg, children: [
            "📝 ",
            s
          ] })
        ] }, s);
      }),
      t > 2600 && /* @__PURE__ */ jsx("text", { x: 240, y: 232, textAnchor: "middle", fontSize: 17, fontWeight: 900, fill: C.ok, opacity: pop(seg(t, 2600, 400)), children: "정답 기차! 민지·서연 +1점" })
    ] })
  ] })
};
