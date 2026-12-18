import { Fragment, jsx, jsxs } from "../../../vendor/react.js";
import { blockFaces, projectPoint, tileFaces } from "../../lib/block-render.js";
import { Svg, easeInOut, seg } from "./kit.js";
const S = 32;
const OX = 109;
const OY = 84;
const toPts = (f) => f.pts.map(([x, y]) => `${(OX + x * S).toFixed(1)},${(OY + y * S).toFixed(1)}`).join(" ");
const col = (base, k) => `rgb(${Math.min(255, Math.round(base[0] * k))},${Math.min(255, Math.round(base[1] * k))},${Math.min(255, Math.round(base[2] * k))})`;
function Tile({ x, y, kind }) {
  const base = kind === "f" ? [226, 150, 72] : kind === "G" ? [112, 116, 124] : [206, 209, 214];
  const k = (x + y) % 2 === 0 ? 1 : 0.94;
  return /* @__PURE__ */ jsxs("g", { children: [
    tileFaces(x, y).map((f, i) => /* @__PURE__ */ jsx("polygon", { points: toPts(f), fill: col(base, f.shade * k), stroke: "rgba(0,0,0,0.25)", strokeWidth: 1, strokeLinejoin: "round" }, i)),
    kind === "G" && /* @__PURE__ */ jsx(
      "polygon",
      {
        points: [[x + 0.1, y + 0.1], [x + 0.9, y + 0.1], [x + 0.9, y + 0.9], [x + 0.1, y + 0.9]].map(([a, b]) => {
          const [px, py] = projectPoint(a, b, 0);
          return `${OX + px * S},${OY + py * S}`;
        }).join(" "),
        fill: "#0b0402",
        stroke: "#2a1109",
        strokeWidth: 2
      }
    )
  ] });
}
function Block({ state, roll, dz = 0, opacity = 1 }) {
  return /* @__PURE__ */ jsx("g", { opacity, children: blockFaces({ state, roll, dz }).map((f, i) => /* @__PURE__ */ jsx("polygon", { points: toPts(f), fill: col([166, 150, 134], f.shade), stroke: "rgba(40,30,24,0.55)", strokeWidth: 1.2, strokeLinejoin: "round" }, i)) });
}
const row = (kinds) => kinds.map((k, x) => ({ x, k }));
export const blockRollDemo = {
  aspect: 16 / 9,
  steps: [
    { caption: /* @__PURE__ */ jsxs(Fragment, { children: [
      "블록을 ",
      /* @__PURE__ */ jsx("b", { children: "굴려서" }),
      " 움직여요. 세워 있다가 눕고, 다시 서요."
    ] }), ms: 3600 },
    { caption: /* @__PURE__ */ jsxs(Fragment, { children: [
      "구멍에 ",
      /* @__PURE__ */ jsx("b", { children: "똑바로 세워서" }),
      " 넣으면 성공!"
    ] }), ms: 2800 },
    { caption: /* @__PURE__ */ jsxs(Fragment, { children: [
      "주황색 ",
      /* @__PURE__ */ jsx("b", { children: "약한 칸" }),
      "은 세워서 올라가면 부서져요. 눕혀서 지나가요."
    ] }), ms: 3600 }
  ],
  render: ({ step, t }) => {
    if (step === 0 || step === 1) {
      const tiles2 = row(["o", "o", "o", "G"]);
      let state2 = { x: 0, y: 0, o: 0 };
      let roll2;
      let dz = 0;
      let op = 1;
      if (step === 0) {
        const a = seg(t, 600, 700);
        const b = seg(t, 1800, 700);
        if (b > 0) {
          state2 = { x: 1, y: 0, o: 1 };
          roll2 = { dir: "xp", p: easeInOut(b) };
          if (b >= 1) {
            state2 = { x: 3, y: 0, o: 0 };
            roll2 = void 0;
          }
        } else if (a > 0) {
          roll2 = { dir: "xp", p: easeInOut(a) };
          if (a >= 1) {
            state2 = { x: 1, y: 0, o: 1 };
            roll2 = void 0;
          }
        }
      } else {
        state2 = { x: 3, y: 0, o: 0 };
        const q = seg(t, 500, 900);
        dz = -q * 2.4;
        op = 1 - q * q;
      }
      return /* @__PURE__ */ jsxs(Svg, { w: 300, h: 180, children: [
        tiles2.map((c) => /* @__PURE__ */ jsx(Tile, { x: c.x, y: 0, kind: c.k }, c.x)),
        /* @__PURE__ */ jsx(Block, { state: state2, roll: roll2, dz, opacity: op }),
        step === 1 && seg(t, 1200, 400) > 0 && /* @__PURE__ */ jsx("text", { x: 150, y: 28, textAnchor: "middle", fontSize: 26, fontWeight: 900, fill: "#fbbf24", opacity: seg(t, 1200, 400), children: "★ 성공!" })
      ] });
    }
    const tiles = row(["o", "f", "f", "o"]);
    const p = seg(t, 400, 1400);
    let state = { x: 0, y: 0, o: 0 };
    let roll;
    if (p >= 1) state = { x: 1, y: 0, o: 1 };
    else if (p > 0) roll = { dir: "xp", p: easeInOut(p) };
    return /* @__PURE__ */ jsxs(Svg, { w: 300, h: 180, children: [
      tiles.map((c) => /* @__PURE__ */ jsx(Tile, { x: c.x, y: 0, kind: c.k }, c.x)),
      /* @__PURE__ */ jsx(Block, { state, roll }),
      seg(t, 1900, 300) > 0 && /* @__PURE__ */ jsx("text", { x: 150, y: 28, textAnchor: "middle", fontSize: 22, fontWeight: 900, fill: "#34d399", opacity: seg(t, 1900, 300), children: "눕혀서 지나가면 괜찮아요" })
    ] });
  }
};
