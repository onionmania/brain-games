import { Fragment, jsx, jsxs } from "../../../vendor/react.js";
import { KR_BOX, KR_PROVINCES } from "./geo-data.js";
import { C, FloatText, Stamp, Svg, Tap, pop, seg } from "./kit.js";
const MAP = { x: 30, y: 12, s: 2.45 };
const TARGET = "38";
const CLICK = "36";
const CHOICES = ["대전광역시", "경상북도", "경상남도", "인천광역시"];
const ANSWER = 2;
const SEA = "#cfe8f8";
const CENTER = { "38": [52, 69], "36": [30, 78] };
const scr = (p) => ({ x: MAP.x + p[0] * MAP.s, y: MAP.y + p[1] * MAP.s });
function KoreaMap({ fills }) {
  return /* @__PURE__ */ jsx("g", { transform: `translate(${MAP.x} ${MAP.y}) scale(${MAP.s})`, children: KR_PROVINCES.map((p) => /* @__PURE__ */ jsx("path", { d: p.d, fill: fills[p.code] ?? "#f8fafc", stroke: "#334155", strokeWidth: 0.35, strokeLinejoin: "round" }, p.code)) });
}
const SCOPES = ["전국 17개 시·도", "전국 시·군 전체", "특정 도의 시·군", "광역시의 구·군"];
export const koreaExplorerDemo = {
  steps: [
    { caption: /* @__PURE__ */ jsxs(Fragment, { children: [
      "지도에서 ",
      /* @__PURE__ */ jsx("b", { children: "노란색으로 깜빡이는 지역" }),
      "을 찾아요."
    ] }), ms: 3200 },
    { caption: /* @__PURE__ */ jsxs(Fragment, { children: [
      "보기에서 지역 이름을 골라요. 맞히면 ",
      /* @__PURE__ */ jsx("b", { children: "+1점" }),
      ", 틀리면 −1점이고 다시 도전해요."
    ] }), ms: 3800 },
    { caption: /* @__PURE__ */ jsxs(Fragment, { children: [
      /* @__PURE__ */ jsx("b", { children: "지도 직접 클릭" }),
      " 방식에서는 이름을 보고 지도에서 그 지역을 눌러요."
    ] }), ms: 3800 },
    { caption: /* @__PURE__ */ jsxs(Fragment, { children: [
      "17개 시·도부터 시·군·구까지, ",
      /* @__PURE__ */ jsx("b", { children: "원하는 범위" }),
      "를 골라 도전해요."
    ] }), ms: 3400 }
  ],
  render: ({ step, t }) => {
    const blink = 0.55 + 0.45 * Math.sin(t / 170);
    const fills = {};
    if (step === 0) fills[TARGET] = `rgba(250,204,21,${blink})`;
    if (step === 1) fills[TARGET] = t >= 1700 ? "#86efac" : "#fde047";
    if (step === 2 && t >= 1700) fills[CLICK] = "#86efac";
    const w = KR_BOX.w * MAP.s;
    return /* @__PURE__ */ jsxs(Svg, { children: [
      /* @__PURE__ */ jsx("rect", { x: 0, y: 0, width: 480, height: 270, fill: SEA }),
      /* @__PURE__ */ jsx(KoreaMap, { fills }),
      step === 1 && CHOICES.map((c, i) => {
        const right = t >= 1700 && i === ANSWER;
        const y = 40 + i * 50;
        return /* @__PURE__ */ jsxs("g", { opacity: seg(t, 200 + i * 120, 300), children: [
          /* @__PURE__ */ jsx("rect", { x: 300, y, width: 160, height: 40, rx: 12, fill: right ? "#dcfce7" : "#fff", stroke: right ? C.ok : "#cbd5e1", strokeWidth: right ? 3 : 1.5 }),
          /* @__PURE__ */ jsx("text", { x: 380, y: y + 26, fontSize: 16, fontWeight: 800, textAnchor: "middle", fill: "#0f172a", children: c })
        ] }, c);
      }),
      step === 1 && /* @__PURE__ */ jsxs(Fragment, { children: [
        /* @__PURE__ */ jsx(Tap, { x: 380, y: 40 + ANSWER * 50 + 20, t, at: 1500 }),
        /* @__PURE__ */ jsx(Stamp, { x: 456, y: 40 + ANSWER * 50 + 2, t, at: 1800, r: 14 }),
        /* @__PURE__ */ jsx(FloatText, { x: scr(CENTER[TARGET]).x, y: scr(CENTER[TARGET]).y, t, at: 1900, text: "+1점", size: 24 })
      ] }),
      step === 2 && /* @__PURE__ */ jsxs(Fragment, { children: [
        /* @__PURE__ */ jsx("rect", { x: 300, y: 60, width: 160, height: 70, rx: 14, fill: "#fff", stroke: "#cbd5e1" }),
        /* @__PURE__ */ jsx("text", { x: 380, y: 86, fontSize: 12, fontWeight: 800, textAnchor: "middle", fill: "#64748b", children: "이 지역을 눌러요" }),
        /* @__PURE__ */ jsx("text", { x: 380, y: 114, fontSize: 20, fontWeight: 900, textAnchor: "middle", fill: "#0f172a", children: "전라남도" }),
        /* @__PURE__ */ jsx(Tap, { x: scr(CENTER[CLICK]).x, y: scr(CENTER[CLICK]).y, t, at: 1500 }),
        /* @__PURE__ */ jsx(FloatText, { x: scr(CENTER[CLICK]).x, y: scr(CENTER[CLICK]).y, t, at: 1900, text: "+1점", size: 24 })
      ] }),
      step === 3 && SCOPES.map((s, i) => /* @__PURE__ */ jsxs("g", { transform: `translate(380 ${52 + i * 50}) scale(${pop(seg(t, 200 + i * 250, 300))})`, children: [
        /* @__PURE__ */ jsx("rect", { x: -84, y: -19, width: 168, height: 38, rx: 19, fill: i === 0 ? "#0284c7" : "#fff", stroke: "#0284c7", strokeWidth: 1.5 }),
        /* @__PURE__ */ jsx("text", { y: 6, fontSize: 14, fontWeight: 800, textAnchor: "middle", fill: i === 0 ? "#fff" : "#0369a1", children: s })
      ] }, s)),
      step === 0 && /* @__PURE__ */ jsx("text", { x: MAP.x + w + 40, y: 140, fontSize: 15, fontWeight: 900, fill: "#0f172a", opacity: seg(t, 900, 300), children: "여기는 어디일까?" })
    ] });
  }
};
