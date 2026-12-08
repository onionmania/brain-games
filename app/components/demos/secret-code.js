import { Fragment, jsx, jsxs } from "../../../vendor/react.js";
import { CodeCardG, ShapeGlyph } from "../SecretCodeCard.js";
import { colorOf } from "../../lib/secret-code.js";
import { C, FloatText, Stamp, Svg, Tap, easeOut, lerp, pop, seg } from "./kit.js";
const mk = (i, color, shape) => ({ letter: String.fromCharCode(65 + i), num: i + 1, color, shape });
const CARDS = [
  mk(0, "green", "star"),
  mk(1, "purple", "square"),
  mk(2, "yellow", "triangle"),
  mk(3, "blue", "circle"),
  mk(4, "green", "diamond"),
  mk(5, "pink", "star"),
  mk(6, "purple", "triangle"),
  mk(7, "yellow", "star")
];
const ANSWER = [1, 4, 7];
const CW = 44;
const CH = CW * 80 / 60;
const card = (i) => ({ x: 22 + i % 4 * (CW + 8), y: 40 + Math.floor(i / 4) * (CH + 10) });
const CONDS = [
  ["카드 3장 숫자의 합은 15"],
  ["카드의 색은 모두 다르다"],
  [{ shape: "star" }, " 별 카드는 1장"],
  ["가장 큰 숫자 카드의 색은 ", { color: "yellow" }, " 노랑"]
];
const PX = 248;
const PW = 220;
const rowY = (i) => 58 + i * 34;
function CondRow({ parts, x, y }) {
  let cx = x;
  return /* @__PURE__ */ jsx("g", { children: parts.map((p, i) => {
    if (typeof p === "string") {
      const w = [...p].reduce((a, ch) => a + (/[ㄱ-힝]/.test(ch) ? 11.2 : ch === " " ? 3.4 : 6.6), 0);
      const el = /* @__PURE__ */ jsx("text", { x: cx, y, fontSize: 11.5, fontWeight: 700, fill: C.fg, children: p }, i);
      cx += w;
      return el;
    }
    const at = cx + 6;
    cx += 13;
    return "color" in p ? /* @__PURE__ */ jsx("rect", { x: at - 5.5, y: y - 10, width: 11, height: 11, rx: 2, fill: colorOf(p.color).fill, stroke: colorOf(p.color).ink }, i) : /* @__PURE__ */ jsx("g", { children: /* @__PURE__ */ jsx(ShapeGlyph, { shape: p.shape, cx: at, cy: y - 4.5, r: 5.2, fill: "currentColor" }) }, i);
  }) });
}
export const secretCodeDemo = {
  steps: [
    { caption: /* @__PURE__ */ jsxs(Fragment, { children: [
      "카드마다 ",
      /* @__PURE__ */ jsx("b", { children: "알파벳·숫자·색·도형" }),
      "이 있어요. 숫자는 알파벳 순서와 같아요 (A=1, B=2 …)."
    ] }), ms: 3400 },
    { caption: /* @__PURE__ */ jsxs(Fragment, { children: [
      "화면의 ",
      /* @__PURE__ */ jsx("b", { children: "조건을 모두 만족하는 카드" }),
      "를 찾아야 해요. (난이도에 따라 3장 또는 4장)"
    ] }), ms: 4200 },
    { caption: /* @__PURE__ */ jsxs(Fragment, { children: [
      "찾았다면 ",
      /* @__PURE__ */ jsx("b", { children: "버저!" }),
      " 10초 안에 카드를 골라요. 조건을 하나씩 확인해요."
    ] }), ms: 4600 },
    { caption: /* @__PURE__ */ jsxs(Fragment, { children: [
      "고른 카드의 알파벳을 순서대로 늘어놓으면 ",
      /* @__PURE__ */ jsx("b", { children: "비밀 코드 BEH" }),
      "! 틀리면 그 문제는 다시 도전할 수 없어요."
    ] }), ms: 4400 }
  ],
  render: ({ step, t }) => {
    const picked = (i) => {
      if (step === 3) return ANSWER.includes(i);
      if (step !== 2) return false;
      const k = ANSWER.indexOf(i);
      return k >= 0 && t >= 1300 + k * 700;
    };
    const checks = step === 3 ? 4 : step === 2 ? Math.max(0, Math.min(4, Math.floor((t - 3200) / 300) + 1)) : 0;
    const condShown = step === 0 ? 0 : step === 1 ? Math.min(4, Math.floor(t / 750) + 1) : 4;
    const done = step === 3;
    return /* @__PURE__ */ jsxs(Svg, { children: [
      /* @__PURE__ */ jsx("rect", { x: 10, y: 28, width: 214, height: 2 * CH + 26, rx: 12, fill: "#1d1a2b" }),
      CARDS.map((c, i) => {
        const p = card(i);
        const appear = step === 0 ? pop(seg(t, i * 160, 380)) : 1;
        if (appear <= 0) return null;
        const sel = picked(i);
        const dim = done && !ANSWER.includes(i) ? 0.3 : 1;
        const lift = sel ? -4 : 0;
        const cx = p.x + CW / 2;
        const cy = p.y + CH / 2;
        return /* @__PURE__ */ jsxs("g", { transform: `translate(${cx} ${cy + lift}) scale(${appear}) translate(${-cx} ${-cy})`, children: [
          sel && /* @__PURE__ */ jsx("rect", { x: p.x - 3, y: p.y - 3, width: CW + 6, height: CH + 6, rx: 6, fill: "none", stroke: done ? "#fbbf24" : C.primary, strokeWidth: 3.5 }),
          /* @__PURE__ */ jsx(CodeCardG, { card: c, x: p.x, y: p.y, w: CW, opacity: dim })
        ] }, i);
      }),
      step === 0 && t > 1700 && /* @__PURE__ */ jsx("g", { opacity: seg(t, 1700, 300), children: /* @__PURE__ */ jsx("text", { x: 117, y: 22, textAnchor: "middle", fontSize: 12, fontWeight: 800, fill: C.fg, children: "A=1 · B=2 · C=3 · … · H=8" }) }),
      /* @__PURE__ */ jsx("rect", { x: PX - 8, y: 28, width: PW + 14, height: 158, rx: 12, fill: C.card, stroke: C.border, strokeWidth: 1.5 }),
      /* @__PURE__ */ jsx("text", { x: PX, y: 44, fontSize: 10.5, fontWeight: 700, fill: C.muted, children: "조건을 모두 만족하는 세 글자 코드" }),
      CONDS.map((parts, i) => {
        if (i >= condShown) return null;
        const k = step === 1 ? easeOut(seg(t, i * 750, 350)) : 1;
        return /* @__PURE__ */ jsxs("g", { opacity: k, transform: `translate(${(1 - k) * 16} 0)`, style: { color: "var(--foreground)" }, children: [
          /* @__PURE__ */ jsx("rect", { x: PX - 2, y: rowY(i) - 6, width: PW, height: 28, rx: 7, fill: "var(--secondary)", opacity: 0.55 }),
          /* @__PURE__ */ jsx("circle", { cx: PX + 9, cy: rowY(i) + 8, r: 7.5, fill: "none", stroke: C.muted, strokeWidth: 1.2 }),
          /* @__PURE__ */ jsx("text", { x: PX + 9, y: rowY(i) + 11.5, textAnchor: "middle", fontSize: 9.5, fontWeight: 900, fill: C.muted, children: i + 1 }),
          /* @__PURE__ */ jsx(CondRow, { parts, x: PX + 22, y: rowY(i) + 12 }),
          i < checks && /* @__PURE__ */ jsx(Stamp, { x: PX + PW - 14, y: rowY(i) + 8, t: step === 3 ? 99999 : t, at: step === 3 ? 0 : 3200 + i * 300, r: 8 })
        ] }, i);
      }),
      step === 2 && /* @__PURE__ */ jsxs("g", { transform: `translate(392 222) scale(${t < 900 ? 1 + 0.12 * Math.sin(t / 45) * (1 - seg(t, 0, 900)) : 1})`, children: [
        /* @__PURE__ */ jsx("circle", { r: 22, fill: "#fbbf24", stroke: "#b45309", strokeWidth: 2 }),
        /* @__PURE__ */ jsx("text", { y: 7, textAnchor: "middle", fontSize: 20, children: "🔔" })
      ] }),
      step === 2 && /* @__PURE__ */ jsxs("g", { children: [
        /* @__PURE__ */ jsx("rect", { x: 312, y: 252, width: 160, height: 14, rx: 7, fill: C.border, opacity: 0.6 }),
        /* @__PURE__ */ jsx("rect", { x: 312, y: 252, width: 160 * (1 - seg(t, 600, 4e3) * 0.4), height: 14, rx: 7, fill: C.primary }),
        /* @__PURE__ */ jsxs("text", { x: 392, y: 263, textAnchor: "middle", fontSize: 10, fontWeight: 900, fill: "#fff", children: [
          Math.max(6, 10 - Math.floor(seg(t, 600, 4e3) * 4)),
          "초"
        ] })
      ] }),
      step === 2 && /* @__PURE__ */ jsx(Tap, { x: 392, y: 222, t, at: 250 }),
      step === 2 && ANSWER.map((i, k) => /* @__PURE__ */ jsx(Tap, { x: card(i).x + CW / 2, y: card(i).y + CH / 2, t, at: 1300 + k * 700, size: 0.8 }, i)),
      [0, 1, 2].map((k) => {
        const i = ANSWER[k];
        const filled = picked(i);
        const x = 22 + k * 54;
        const y = 202;
        const fly = done ? easeOut(seg(t, 200 + k * 250, 500)) : 1;
        return /* @__PURE__ */ jsxs("g", { children: [
          /* @__PURE__ */ jsx("rect", { x, y, width: 44, height: 50, rx: 9, fill: filled ? done ? "rgba(251,191,36,0.18)" : "transparent" : "transparent", stroke: filled ? done ? "#fbbf24" : C.primary : C.muted, strokeDasharray: filled ? void 0 : "5 4", strokeWidth: 2.2 }),
          filled && /* @__PURE__ */ jsx("text", { x: x + 22, y: lerp(y + 18, y + 37, fly), opacity: fly, textAnchor: "middle", fontSize: 28, fontWeight: 900, fill: C.fg, fontFamily: "Georgia, 'Times New Roman', serif", children: CARDS[i].letter }),
          !filled && /* @__PURE__ */ jsx("text", { x: x + 22, y: y + 34, textAnchor: "middle", fontSize: 20, fontWeight: 800, fill: C.muted, children: "?" })
        ] }, k);
      }),
      done && /* @__PURE__ */ jsx(FloatText, { x: 214, y: 236, t, at: 1100, text: "+1점" }),
      done && t > 2300 && /* @__PURE__ */ jsxs("g", { opacity: seg(t, 2300, 300), children: [
        /* @__PURE__ */ jsx("rect", { x: 262, y: 204, width: 206, height: 46, rx: 10, fill: C.card, stroke: C.bad, strokeWidth: 1.5 }),
        /* @__PURE__ */ jsx("text", { x: 366, y: 223, textAnchor: "middle", fontSize: 11.5, fontWeight: 800, fill: C.bad, children: "틀리면? 그 문제는 🔒" }),
        /* @__PURE__ */ jsx("text", { x: 366, y: 240, textAnchor: "middle", fontSize: 10.5, fontWeight: 700, fill: C.muted, children: "다른 모둠만 도전할 수 있어요" })
      ] })
    ] });
  }
};
