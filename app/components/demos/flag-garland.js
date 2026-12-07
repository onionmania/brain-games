import { Fragment, jsx, jsxs } from "../../../vendor/react.js";
import { DemoFlag } from "./flags.js";
import { C, FloatText, Stamp, Svg, Tap, easeOut, pop, seg } from "./kit.js";
const SHOWN = ["jp", "se", "it", "co"];
const BOARD = [
  ["fr", "de", "se", "pl"],
  ["ua", "ch", "at", "nl"],
  ["th", "co", "dk", "lt"],
  ["ee", "ng", "be", "hu"]
];
const PICKS = [
  { r: 0, c: 2, at: 1700 },
  { r: 2, c: 1, at: 3e3 }
];
const COLS = "ABCD";
const G = { x: 64, y: 36, w: 64, h: 42, gap: 7 };
const cellX = (c) => G.x + c * (G.w + G.gap);
const cellY = (r) => G.y + r * (G.h + G.gap);
const PANEL_X = 410;
const SUBMIT = { x: PANEL_X, y: 206 };
const FIRST = 200;
const EACH = 950;
const FAST = 550;
function BigFlag({ code, t0, t, each, label }) {
  const k = seg(t, t0, 220);
  const out = seg(t, t0 + each - 160, 160);
  const s = 0.85 + 0.15 * easeOut(k);
  return /* @__PURE__ */ jsxs("g", { opacity: k * (1 - out), children: [
    /* @__PURE__ */ jsxs("g", { transform: `translate(240 118) scale(${s}) translate(-84 -56)`, children: [
      /* @__PURE__ */ jsx("rect", { x: -4, y: -4, width: 176, height: 120, rx: 6, fill: "rgba(0,0,0,.12)" }),
      /* @__PURE__ */ jsx(DemoFlag, { code, x: 0, y: 0, w: 168 })
    ] }),
    /* @__PURE__ */ jsx("text", { x: 240, y: 204, fontSize: 15, fontWeight: 800, textAnchor: "middle", fill: C.muted, children: label })
  ] });
}
function Dots({ idx }) {
  return /* @__PURE__ */ jsx("g", { children: SHOWN.map((_, i) => /* @__PURE__ */ jsx("circle", { cx: 240 + (i - 1.5) * 18, cy: 228, r: 5, fill: i <= idx ? C.accent : C.border }, i)) });
}
export const flagGardenDemo = {
  steps: [
    { caption: /* @__PURE__ */ jsxs(Fragment, { children: [
      "국기가 ",
      /* @__PURE__ */ jsx("b", { children: "하나씩 차례로" }),
      " 나타나요. 잘 외워 두세요!"
    ] }), ms: FIRST + EACH * 4 + 300 },
    { caption: /* @__PURE__ */ jsxs(Fragment, { children: [
      "같은 순서로 ",
      /* @__PURE__ */ jsx("b", { children: "몇 번 더" }),
      " 보여 줘요."
    ] }), ms: FIRST + FAST * 4 + 400 },
    { caption: /* @__PURE__ */ jsx(Fragment, { children: "잠깐 기다려요. 머릿속으로 떠올려 보세요." }), ms: 2900 },
    { caption: /* @__PURE__ */ jsxs(Fragment, { children: [
      "보기판에서 ",
      /* @__PURE__ */ jsx("b", { children: "아까 본 국기" }),
      "를 찾아 눌러요. 본 국기 중 ",
      /* @__PURE__ */ jsx("b", { children: "일부만" }),
      " 들어 있어요."
    ] }), ms: 4500 },
    { caption: /* @__PURE__ */ jsxs(Fragment, { children: [
      /* @__PURE__ */ jsx("b", { children: "정답 제출" }),
      "! 맞힌 국기마다 ",
      /* @__PURE__ */ jsx("b", { children: "+1점" }),
      ", 틀린 국기마다 −1점이에요."
    ] }), ms: 3800 }
  ],
  render: ({ step, t }) => {
    if (step === 0 || step === 1) {
      const each = step === 0 ? EACH : FAST;
      const idx = Math.max(0, Math.min(3, Math.floor((t - FIRST) / each)));
      const inRange = t >= FIRST && t < FIRST + each * 4;
      return /* @__PURE__ */ jsxs(Svg, { children: [
        /* @__PURE__ */ jsxs("g", { transform: "translate(240 24)", children: [
          /* @__PURE__ */ jsx("rect", { x: -58, y: -14, width: 116, height: 28, rx: 14, fill: step === 0 ? C.card : C.accent, stroke: C.border }),
          /* @__PURE__ */ jsx("text", { y: 5, fontSize: 14, fontWeight: 800, textAnchor: "middle", fill: step === 0 ? C.fg : "#1a1a1a", children: step === 0 ? "1번째 보기" : "2번째 보기" })
        ] }),
        inRange && /* @__PURE__ */ jsx(BigFlag, { code: SHOWN[idx], t0: FIRST + idx * each, t, each, label: `${idx + 1} / ${SHOWN.length}` }, idx),
        /* @__PURE__ */ jsx(Dots, { idx: inRange ? idx : t >= FIRST ? 3 : -1 })
      ] });
    }
    if (step === 2) {
      const n = 3 - Math.min(2, Math.floor(t / 850));
      const k = t % 850 / 850;
      return /* @__PURE__ */ jsxs(Svg, { children: [
        /* @__PURE__ */ jsx("text", { x: 240, y: 92, fontSize: 48, textAnchor: "middle", transform: `rotate(${Math.sin(t / 260) * 8} 240 76)`, children: "⏳" }),
        /* @__PURE__ */ jsx("text", { x: 240, y: 182, fontSize: 64 * pop(Math.min(1, k * 2.5)), fontWeight: 900, textAnchor: "middle", fill: C.accent, opacity: 1 - k * 0.6, children: n }),
        /* @__PURE__ */ jsx("text", { x: 240, y: 228, fontSize: 14, fontWeight: 700, textAnchor: "middle", fill: C.muted, children: "어떤 국기였더라…?" })
      ] });
    }
    const picked = PICKS.filter((p) => step === 4 || t >= p.at + 120);
    const submitAt = 500;
    const judged = step === 4 && t >= submitAt + 250;
    return /* @__PURE__ */ jsxs(Svg, { children: [
      [0, 1, 2, 3].map((c) => /* @__PURE__ */ jsx("text", { x: cellX(c) + G.w / 2, y: G.y - 8, fontSize: 13, fontWeight: 800, textAnchor: "middle", fill: C.muted, children: COLS[c] }, c)),
      [0, 1, 2, 3].map((r) => /* @__PURE__ */ jsx("text", { x: G.x - 12, y: cellY(r) + G.h / 2 + 5, fontSize: 13, fontWeight: 800, textAnchor: "middle", fill: C.muted, children: r + 1 }, r)),
      BOARD.map(
        (row, r) => row.map((code, c) => {
          const appear = step === 3 ? pop(seg(t, (r * 4 + c) * 35, 260)) : 1;
          const sel = picked.find((p) => p.r === r && p.c === c);
          const x = cellX(c);
          const y = cellY(r);
          return /* @__PURE__ */ jsxs("g", { transform: `translate(${x + G.w / 2} ${y + G.h / 2}) scale(${appear}) translate(${-G.w / 2} ${-G.h / 2})`, children: [
            /* @__PURE__ */ jsx(DemoFlag, { code, x: 1, y: 1, w: G.w - 2, h: G.h - 2 }),
            sel && /* @__PURE__ */ jsx(
              "rect",
              {
                x: -2,
                y: -2,
                width: G.w + 4,
                height: G.h + 4,
                rx: 4,
                fill: "none",
                stroke: judged ? C.ok : C.accent,
                strokeWidth: 4
              }
            )
          ] }, code);
        })
      ),
      judged && PICKS.map((p, i) => /* @__PURE__ */ jsxs("g", { children: [
        /* @__PURE__ */ jsx(Stamp, { x: cellX(p.c) + G.w - 4, y: cellY(p.r) + 4, t, at: submitAt + 250 + i * 150, r: 11 }),
        /* @__PURE__ */ jsx(FloatText, { x: cellX(p.c) + G.w / 2, y: cellY(p.r) + G.h / 2 + 18, t, at: submitAt + 300 + i * 150, text: "+1", size: 20 })
      ] }, i)),
      /* @__PURE__ */ jsxs("g", { children: [
        /* @__PURE__ */ jsx("text", { x: PANEL_X, y: 62, fontSize: 13, fontWeight: 700, textAnchor: "middle", fill: C.muted, children: "찾을 국기" }),
        /* @__PURE__ */ jsx("text", { x: PANEL_X, y: 96, fontSize: 30, fontWeight: 900, textAnchor: "middle", fill: C.fg, children: "2개" }),
        /* @__PURE__ */ jsxs("text", { x: PANEL_X, y: 140, fontSize: 14, fontWeight: 800, textAnchor: "middle", fill: picked.length === 2 ? C.accent : C.muted, opacity: judged ? 0 : 1, children: [
          "선택 ",
          picked.length,
          " / 2"
        ] }),
        /* @__PURE__ */ jsx(
          "rect",
          {
            x: SUBMIT.x - 50,
            y: SUBMIT.y - 18,
            width: 100,
            height: 36,
            rx: 10,
            fill: picked.length === 2 ? C.primary : C.border,
            transform: step === 4 && t > submitAt && t < submitAt + 160 ? `translate(0 2)` : void 0
          }
        ),
        /* @__PURE__ */ jsx("text", { x: SUBMIT.x, y: SUBMIT.y + 5, fontSize: 14, fontWeight: 900, textAnchor: "middle", fill: "#fff", children: "정답 제출" }),
        judged && /* @__PURE__ */ jsx(FloatText, { x: PANEL_X, y: 158, t, at: submitAt + 700, text: "+2점", size: 26 })
      ] }),
      step === 3 && PICKS.map((p, i) => /* @__PURE__ */ jsx(Tap, { x: cellX(p.c) + G.w / 2, y: cellY(p.r) + G.h / 2, t, at: p.at }, i)),
      step === 4 && /* @__PURE__ */ jsx(Tap, { x: SUBMIT.x, y: SUBMIT.y, t, at: submitAt })
    ] });
  }
};
