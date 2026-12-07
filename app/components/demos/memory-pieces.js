import { Fragment, jsx, jsxs } from "../../../vendor/react.js";
import { C, FloatText, Stamp, Svg, Tap, pop, seg } from "./kit.js";
const PEOPLE = [
  { x: 120, shirt: "#3b82f6", pants: "#334155", glasses: true, hold: "book", hair: "#3f2a1d" },
  { x: 220, shirt: "#ef4444", pants: "#1e3a8a", hold: "none", hair: "#111827" },
  { x: 320, shirt: "#22c55e", pants: "#78350f", hold: "cup", hair: "#a16207" }
];
function Figure({ p, y = 150, s = 1, hiRight = 0 }) {
  return /* @__PURE__ */ jsxs("g", { transform: `translate(${p.x} ${y}) scale(${s})`, children: [
    /* @__PURE__ */ jsx("rect", { x: -14, y: 30, width: 12, height: 46, rx: 5, fill: p.pants }),
    /* @__PURE__ */ jsx("rect", { x: 2, y: 30, width: 12, height: 46, rx: 5, fill: p.pants }),
    /* @__PURE__ */ jsx("rect", { x: -20, y: -14, width: 40, height: 50, rx: 12, fill: p.shirt }),
    /* @__PURE__ */ jsx("rect", { x: -30, y: -10, width: 10, height: 40, rx: 5, fill: p.shirt }),
    /* @__PURE__ */ jsx("rect", { x: 20, y: -10, width: 10, height: 40, rx: 5, fill: p.shirt }),
    /* @__PURE__ */ jsx("circle", { cx: -25, cy: 33, r: 6, fill: "#f2c9a0", stroke: hiRight ? C.accent : "none", strokeWidth: hiRight * 4 }),
    /* @__PURE__ */ jsx("circle", { cx: 25, cy: 33, r: 6, fill: "#f2c9a0" }),
    /* @__PURE__ */ jsx("circle", { cy: -32, r: 17, fill: "#f2c9a0" }),
    /* @__PURE__ */ jsx("path", { d: "M-17 -34 Q0 -58 17 -34 Q12 -44 0 -45 Q-12 -44 -17 -34 Z", fill: p.hair }),
    /* @__PURE__ */ jsx("circle", { cx: -6, cy: -31, r: 1.8, fill: "#111" }),
    /* @__PURE__ */ jsx("circle", { cx: 6, cy: -31, r: 1.8, fill: "#111" }),
    /* @__PURE__ */ jsx("path", { d: "M-5 -23 Q0 -19 5 -23", fill: "none", stroke: "#111", strokeWidth: 1.5, strokeLinecap: "round" }),
    p.glasses && /* @__PURE__ */ jsxs("g", { fill: "none", stroke: "#111", strokeWidth: 1.6, children: [
      /* @__PURE__ */ jsx("circle", { cx: -6, cy: -31, r: 5 }),
      /* @__PURE__ */ jsx("circle", { cx: 6, cy: -31, r: 5 }),
      /* @__PURE__ */ jsx("line", { x1: -1, y1: -31, x2: 1, y2: -31 })
    ] }),
    p.hold === "book" && /* @__PURE__ */ jsx("rect", { x: -36, y: 22, width: 14, height: 18, rx: 2, fill: "#f59e0b", stroke: "#92400e" }),
    p.hold === "cup" && /* @__PURE__ */ jsx("rect", { x: -31, y: 24, width: 11, height: 13, rx: 2, fill: "#fff", stroke: "#64748b" })
  ] });
}
function Room({ opacity = 1 }) {
  return /* @__PURE__ */ jsxs("g", { opacity, children: [
    /* @__PURE__ */ jsx("rect", { x: 30, y: 16, width: 420, height: 150, fill: "#f5e9e4" }),
    /* @__PURE__ */ jsx("rect", { x: 30, y: 166, width: 420, height: 90, fill: "#e8e1da" }),
    /* @__PURE__ */ jsx("rect", { x: 30, y: 16, width: 420, height: 240, fill: "none", stroke: "#c4a49a", strokeWidth: 2 }),
    /* @__PURE__ */ jsx("rect", { x: 60, y: 28, width: 86, height: 22, rx: 3, fill: "#2f4f3e" }),
    /* @__PURE__ */ jsx("text", { x: 103, y: 44, fontSize: 12, fontWeight: 900, textAnchor: "middle", fill: "#fff", children: "어린이 책방" }),
    /* @__PURE__ */ jsx("rect", { x: 370, y: 34, width: 56, height: 46, fill: "#b6c6d6", stroke: "#fff", strokeWidth: 3 }),
    /* @__PURE__ */ jsx("circle", { cx: 400, cy: 110, r: 0 }),
    /* @__PURE__ */ jsx("rect", { x: 370, y: 190, width: 70, height: 30, rx: 8, fill: "#4f83c9" }),
    /* @__PURE__ */ jsx("rect", { x: 364, y: 180, width: 14, height: 40, rx: 6, fill: "#4f83c9" }),
    /* @__PURE__ */ jsx("rect", { x: 432, y: 180, width: 14, height: 40, rx: 6, fill: "#4f83c9" }),
    /* @__PURE__ */ jsx("circle", { cx: 250, cy: 46, r: 16, fill: "#fff", stroke: "#64748b", strokeWidth: 2 }),
    /* @__PURE__ */ jsx("line", { x1: 250, y1: 46, x2: 250, y2: 36, stroke: "#111", strokeWidth: 2 }),
    /* @__PURE__ */ jsx("line", { x1: 250, y1: 46, x2: 258, y2: 46, stroke: "#111", strokeWidth: 2 })
  ] });
}
const CHOICES = ["0명", "1명", "2명", "3명"];
export const memoryPiecesDemo = {
  steps: [
    { caption: /* @__PURE__ */ jsxs(Fragment, { children: [
      "사람과 물건이 가득한 그림을 ",
      /* @__PURE__ */ jsx("b", { children: "정해진 시간 동안 외워요" }),
      "."
    ] }), ms: 3800 },
    { caption: /* @__PURE__ */ jsxs(Fragment, { children: [
      "그림이 사라지면 ",
      /* @__PURE__ */ jsx("b", { children: "기억만으로" }),
      " 퀴즈를 풀어요."
    ] }), ms: 3800 },
    { caption: /* @__PURE__ */ jsxs(Fragment, { children: [
      "오른손·왼손은 ",
      /* @__PURE__ */ jsx("b", { children: "그림 속 사람 기준" }),
      "! 마주 보는 사람의 오른손은 화면에서 ",
      /* @__PURE__ */ jsx("b", { children: "왼쪽" }),
      "이에요."
    ] }), ms: 4600 }
  ],
  render: ({ step, t }) => {
    if (step === 0) {
      const left = Math.max(1, 5 - Math.floor(t / 750));
      return /* @__PURE__ */ jsxs(Svg, { children: [
        /* @__PURE__ */ jsx(Room, {}),
        PEOPLE.map((p2, i) => /* @__PURE__ */ jsx(Figure, { p: p2 }, i)),
        /* @__PURE__ */ jsxs("g", { children: [
          /* @__PURE__ */ jsx("rect", { x: 196, y: 226, width: 88, height: 28, rx: 14, fill: C.accent }),
          /* @__PURE__ */ jsxs("text", { x: 240, y: 245, fontSize: 14, fontWeight: 900, textAnchor: "middle", fill: "#1a1a1a", children: [
            "⏱ ",
            left,
            "초 남음"
          ] })
        ] })
      ] });
    }
    if (step === 1) {
      const fade = seg(t, 0, 500);
      const tapAt = 2e3;
      const chosen = t >= tapAt + 100;
      return /* @__PURE__ */ jsxs(Svg, { children: [
        /* @__PURE__ */ jsx(Room, { opacity: 1 - fade }),
        /* @__PURE__ */ jsx("g", { opacity: 1 - fade, children: PEOPLE.map((p2, i) => /* @__PURE__ */ jsx(Figure, { p: p2 }, i)) }),
        /* @__PURE__ */ jsxs("g", { opacity: fade, children: [
          /* @__PURE__ */ jsx("text", { x: 240, y: 58, fontSize: 20, fontWeight: 900, textAnchor: "middle", fill: C.fg, children: "안경을 쓴 사람은 모두 몇 명?" }),
          CHOICES.map((c, i) => {
            const x = 60 + i * 95;
            const right = chosen && i === 1;
            return /* @__PURE__ */ jsxs("g", { transform: `translate(${x + 40} 130) scale(${pop(seg(t, 500 + i * 120, 300))})`, children: [
              /* @__PURE__ */ jsx("rect", { x: -40, y: -30, width: 80, height: 60, rx: 14, fill: right ? "rgba(16,185,129,.15)" : C.card, stroke: right ? C.ok : C.border, strokeWidth: right ? 3 : 1.5 }),
              /* @__PURE__ */ jsx("text", { y: 8, fontSize: 22, fontWeight: 900, textAnchor: "middle", fill: C.fg, children: c })
            ] }, c);
          }),
          /* @__PURE__ */ jsx(Tap, { x: 60 + 95 + 40, y: 130, t, at: tapAt }),
          /* @__PURE__ */ jsx(Stamp, { x: 60 + 95 + 76, y: 104, t, at: tapAt + 200, r: 14 }),
          /* @__PURE__ */ jsx(FloatText, { x: 240, y: 226, t, at: tapAt + 300, text: "정답!", size: 26 })
        ] })
      ] });
    }
    const p = { ...PEOPLE[0], x: 170 };
    const hi = 0.5 + 0.5 * Math.sin(t / 220);
    return /* @__PURE__ */ jsxs(Svg, { children: [
      /* @__PURE__ */ jsx("rect", { x: 30, y: 16, width: 420, height: 240, rx: 12, fill: "#f5e9e4" }),
      /* @__PURE__ */ jsx(Figure, { p, y: 130, s: 1.35, hiRight: seg(t, 600, 300) * hi }),
      /* @__PURE__ */ jsxs("g", { opacity: seg(t, 900, 300), children: [
        /* @__PURE__ */ jsx("path", { d: `M${170 - 34} ${130 + 52} q-30 30 -60 34`, fill: "none", stroke: C.accent, strokeWidth: 3 }),
        /* @__PURE__ */ jsx("text", { x: 70, y: 232, fontSize: 17, fontWeight: 900, textAnchor: "middle", fill: C.accent, children: "오른손" }),
        /* @__PURE__ */ jsx("text", { x: 70, y: 252, fontSize: 12, fontWeight: 800, textAnchor: "middle", fill: C.muted, children: "(화면 왼쪽)" })
      ] }),
      /* @__PURE__ */ jsxs("g", { opacity: seg(t, 1800, 400), children: [
        /* @__PURE__ */ jsx("text", { x: 340, y: 110, fontSize: 16, fontWeight: 900, textAnchor: "middle", fill: C.fg, children: "Q. 책을 든 손은?" }),
        /* @__PURE__ */ jsx("rect", { x: 290, y: 130, width: 100, height: 42, rx: 12, fill: "rgba(16,185,129,.15)", stroke: C.ok, strokeWidth: 3 }),
        /* @__PURE__ */ jsx("text", { x: 340, y: 157, fontSize: 17, fontWeight: 900, textAnchor: "middle", fill: C.ok, children: "오른손 ✓" })
      ] })
    ] });
  }
};
