import { jsx, jsxs } from "../../vendor/react.js";
import { COLORS, PERSON_H } from "../lib/memory-scene.js";
const INK = "#2a2622";
const hex = (c) => c === "gray" ? "#cfcac3" : COLORS[c].hex;
const SKIN_LINE = "#7a5a48";
const INK_CSS = `.ink-scene path,.ink-scene rect,.ink-scene circle,.ink-scene ellipse,.ink-scene line,.ink-scene polygon,.ink-scene polyline{vector-effect:non-scaling-stroke;stroke-linejoin:round;stroke-linecap:round}`;
const L = { stroke: INK, strokeWidth: 1.3 };
const Lt = { stroke: INK, strokeWidth: 0.9 };
function Item({ k }) {
  switch (k) {
    case "apple":
      return /* @__PURE__ */ jsxs("g", { children: [
        /* @__PURE__ */ jsx("circle", { r: 7, cy: 1, fill: "#d1543f", ...L }),
        /* @__PURE__ */ jsx("path", { d: "M0 -5 L1 -10", ...L }),
        /* @__PURE__ */ jsx("path", { d: "M1 -8 Q6 -11 7 -7 Q3 -6 1 -8 Z", fill: "#5f9e4f", ...Lt })
      ] });
    case "banana":
      return /* @__PURE__ */ jsx("path", { d: "M-10 -6 Q-2 12 12 -4 Q9 0 3 3 Q-5 4 -8 -6 Z", fill: "#ecc94b", ...L });
    case "flowers":
      return /* @__PURE__ */ jsxs("g", { children: [
        /* @__PURE__ */ jsx("path", { d: "M-2 -4 L-4 6 M0 -6 L0 6 M3 -4 L4 6", ...Lt }),
        /* @__PURE__ */ jsx("circle", { cx: -5, cy: -7, r: 4, fill: "#d1543f", ...Lt }),
        /* @__PURE__ */ jsx("circle", { cx: 5, cy: -8, r: 4, fill: "#ee9fb7", ...Lt }),
        /* @__PURE__ */ jsx("circle", { cx: 0, cy: -12, r: 4, fill: "#ecc94b", ...Lt }),
        /* @__PURE__ */ jsx("path", { d: "M-7 3 L7 3 L1 16 L-1 16 Z", fill: "#f2e3b3", ...L })
      ] });
    case "balloon":
      return /* @__PURE__ */ jsxs("g", { children: [
        /* @__PURE__ */ jsx("path", { d: "M0 0 Q-4 -12 0 -24", fill: "none", ...Lt }),
        /* @__PURE__ */ jsx("ellipse", { cy: -34, rx: 9, ry: 11, fill: "#d1543f", ...L }),
        /* @__PURE__ */ jsx("path", { d: "M-3 -38 Q-2 -42 1 -42", fill: "none", stroke: "#fff", strokeWidth: 1.2 })
      ] });
    case "umbrella":
      return /* @__PURE__ */ jsxs("g", { children: [
        /* @__PURE__ */ jsx("path", { d: "M0 -30 L0 10 Q0 14 -4 13", fill: "none", ...L }),
        /* @__PURE__ */ jsx("path", { d: "M0 -29 Q7 -12 3 4 L-3 4 Q-7 -12 0 -29 Z", fill: "#4a80c0", ...L })
      ] });
    case "book":
      return /* @__PURE__ */ jsxs("g", { children: [
        /* @__PURE__ */ jsx("rect", { x: -8, y: -10, width: 16, height: 20, rx: 1, fill: "#4a80c0", ...L }),
        /* @__PURE__ */ jsx("path", { d: "M-5 -10 V10", ...Lt })
      ] });
    case "phone":
      return /* @__PURE__ */ jsxs("g", { children: [
        /* @__PURE__ */ jsx("rect", { x: -5, y: -9, width: 10, height: 18, rx: 2, fill: "#34343a", ...L }),
        /* @__PURE__ */ jsx("rect", { x: -3.5, y: -7, width: 7, height: 12, fill: "#9cc3e6" })
      ] });
    case "cup":
      return /* @__PURE__ */ jsxs("g", { children: [
        /* @__PURE__ */ jsx("path", { d: "M5 -4 Q11 -4 11 1 Q11 6 5 5", fill: "none", ...L }),
        /* @__PURE__ */ jsx("path", { d: "M-7 -7 H6 L5 8 H-6 Z", fill: "#f6f3ec", ...L }),
        /* @__PURE__ */ jsx("path", { d: "M-3 -10 Q-1 -13 -3 -16 M2 -10 Q4 -13 2 -16", fill: "none", ...Lt })
      ] });
    case "teddy":
      return /* @__PURE__ */ jsxs("g", { fill: "#a86f3f", ...Lt, children: [
        /* @__PURE__ */ jsx("circle", { cx: -5, cy: -12, r: 3 }),
        /* @__PURE__ */ jsx("circle", { cx: 5, cy: -12, r: 3 }),
        /* @__PURE__ */ jsx("circle", { cy: 4, r: 7.5 }),
        /* @__PURE__ */ jsx("circle", { cy: -7, r: 6 }),
        /* @__PURE__ */ jsx("circle", { cy: -5, r: 2.2, fill: "#ecd3a6" })
      ] });
    case "bag":
      return /* @__PURE__ */ jsxs("g", { children: [
        /* @__PURE__ */ jsx("path", { d: "M-5 -1 Q-5 -10 0 -10 Q5 -10 5 -1", fill: "none", ...L }),
        /* @__PURE__ */ jsx("rect", { x: -9, y: -2, width: 18, height: 14, rx: 2, fill: "#b44d6e", ...L })
      ] });
    case "icecream":
      return /* @__PURE__ */ jsxs("g", { children: [
        /* @__PURE__ */ jsx("path", { d: "M-6 -1 L6 -1 L0 15 Z", fill: "#d9a05b", ...L }),
        /* @__PURE__ */ jsx("path", { d: "M-5 4 L3 0 M-3 9 L5 4", ...Lt }),
        /* @__PURE__ */ jsx("circle", { cy: -6, r: 7, fill: "#ee9fb7", ...L })
      ] });
    case "clipboard":
      return /* @__PURE__ */ jsxs("g", { children: [
        /* @__PURE__ */ jsx("rect", { x: -8, y: -11, width: 16, height: 22, rx: 1, fill: "#a8794e", ...L }),
        /* @__PURE__ */ jsx("rect", { x: -6, y: -7, width: 12, height: 16, fill: "#fff", ...Lt }),
        /* @__PURE__ */ jsx("rect", { x: -3, y: -13, width: 6, height: 4, fill: "#a3a3a3", ...Lt }),
        /* @__PURE__ */ jsx("path", { d: "M-4 -3 H4 M-4 1 H4 M-4 5 H2", ...Lt })
      ] });
    case "thermometer":
      return /* @__PURE__ */ jsxs("g", { children: [
        /* @__PURE__ */ jsx("rect", { x: -2.2, y: -14, width: 4.4, height: 24, rx: 2.2, fill: "#fff", ...L }),
        /* @__PURE__ */ jsx("path", { d: "M0 -5 V9", stroke: "#d1543f", strokeWidth: 1.6 }),
        /* @__PURE__ */ jsx("circle", { cy: 10, r: 3.2, fill: "#d1543f", ...Lt })
      ] });
    case "medicine":
      return /* @__PURE__ */ jsxs("g", { children: [
        /* @__PURE__ */ jsx("rect", { x: -8, y: -10, width: 16, height: 20, rx: 1, fill: "#fff", ...L }),
        /* @__PURE__ */ jsx("path", { d: "M0 -4 V6 M-5 1 H5", stroke: "#5f9e4f", strokeWidth: 2.4 })
      ] });
    case "key":
      return /* @__PURE__ */ jsxs("g", { fill: "none", stroke: "#b8902e", strokeWidth: 2.2, children: [
        /* @__PURE__ */ jsx("circle", { cx: -5, r: 4 }),
        /* @__PURE__ */ jsx("path", { d: "M-1 0 H11 M8 0 V4 M11 0 V3" })
      ] });
    case "pencil":
      return /* @__PURE__ */ jsxs("g", { transform: "rotate(-35)", children: [
        /* @__PURE__ */ jsx("rect", { x: -2.5, y: -13, width: 5, height: 20, fill: "#ecc94b", ...L }),
        /* @__PURE__ */ jsx("path", { d: "M-2.5 7 L2.5 7 L0 13 Z", fill: "#f2deb8", ...L }),
        /* @__PURE__ */ jsx("rect", { x: -2.5, y: -16, width: 5, height: 3, fill: "#ee9fb7", ...Lt })
      ] });
    case "suitcase":
      return /* @__PURE__ */ jsxs("g", { children: [
        /* @__PURE__ */ jsx("path", { d: "M-4 -2 V-8 H4 V-2", fill: "none", ...L }),
        /* @__PURE__ */ jsx("rect", { x: -10, y: -2, width: 20, height: 22, rx: 3, fill: "#4a80c0", ...L }),
        /* @__PURE__ */ jsx("path", { d: "M-4 -2 V20 M4 -2 V20", ...Lt }),
        /* @__PURE__ */ jsx("circle", { cx: -6, cy: 22, r: 2, fill: INK }),
        /* @__PURE__ */ jsx("circle", { cx: 6, cy: 22, r: 2, fill: INK })
      ] });
    case "ball":
      return /* @__PURE__ */ jsxs("g", { children: [
        /* @__PURE__ */ jsx("circle", { r: 8, fill: "#fff", ...L }),
        /* @__PURE__ */ jsx("path", { d: "M0 -3 L3 -1 L2 3 L-2 3 L-3 -1 Z", fill: INK }),
        /* @__PURE__ */ jsx("path", { d: "M0 -3 V-8 M3 -1 L8 -2 M2 3 L5 7 M-2 3 L-5 7 M-3 -1 L-8 -2", ...Lt })
      ] });
    case "basket":
      return /* @__PURE__ */ jsxs("g", { children: [
        /* @__PURE__ */ jsx("path", { d: "M-6 -2 Q0 -14 6 -2", fill: "none", ...L }),
        /* @__PURE__ */ jsx("path", { d: "M-10 -2 H10 L8 10 H-8 Z", fill: "#d1543f", ...L }),
        /* @__PURE__ */ jsx("path", { d: "M-6 -2 L-5 10 M0 -2 V10 M6 -2 L5 10 M-9 4 H9", ...Lt })
      ] });
    case "newspaper":
      return /* @__PURE__ */ jsxs("g", { children: [
        /* @__PURE__ */ jsx("rect", { x: -9, y: -11, width: 18, height: 22, fill: "#eeeae0", ...L }),
        /* @__PURE__ */ jsx("path", { d: "M-6 -7 H6 M-6 -3 H6 M-6 1 H0 M-6 5 H6 M-6 8 H3", ...Lt })
      ] });
    case "camera":
      return /* @__PURE__ */ jsxs("g", { children: [
        /* @__PURE__ */ jsx("rect", { x: -10, y: -6, width: 20, height: 13, rx: 2, fill: "#34343a", ...L }),
        /* @__PURE__ */ jsx("rect", { x: -4, y: -9, width: 8, height: 4, fill: "#34343a", ...Lt }),
        /* @__PURE__ */ jsx("circle", { cy: 0.5, r: 4.5, fill: "#9cc3e6", ...L })
      ] });
    case "bread":
      return /* @__PURE__ */ jsxs("g", { children: [
        /* @__PURE__ */ jsx("path", { d: "M-11 4 Q-12 -6 0 -7 Q12 -6 11 4 Z", fill: "#d9a05b", ...L }),
        /* @__PURE__ */ jsx("path", { d: "M-5 -4 L-3 1 M0 -5 L2 0 M5 -4 L7 1", ...Lt })
      ] });
    case "whistle":
      return /* @__PURE__ */ jsxs("g", { children: [
        /* @__PURE__ */ jsx("path", { d: "M-8 -3 H6 Q10 -3 10 2 Q10 7 4 7 Q-1 7 -1 3 H-8 Z", fill: "#a3a3a3", ...L }),
        /* @__PURE__ */ jsx("path", { d: "M-6 -3 Q-10 -12 -2 -14", fill: "none", stroke: "#d1543f", strokeWidth: 1.4 })
      ] });
    case "flashlight":
      return /* @__PURE__ */ jsxs("g", { transform: "rotate(-20)", children: [
        /* @__PURE__ */ jsx("rect", { x: -3, y: -6, width: 6, height: 18, rx: 1, fill: "#34343a", ...L }),
        /* @__PURE__ */ jsx("path", { d: "M-5 -12 H5 L3 -6 H-3 Z", fill: "#ecc94b", ...L })
      ] });
    case "microphone":
      return /* @__PURE__ */ jsxs("g", { children: [
        /* @__PURE__ */ jsx("rect", { x: -2, y: -2, width: 4, height: 14, rx: 1, fill: "#34343a", ...L }),
        /* @__PURE__ */ jsx("circle", { cy: -6, r: 5, fill: "#a3a3a3", ...L })
      ] });
    case "broom":
      return /* @__PURE__ */ jsxs("g", { children: [
        /* @__PURE__ */ jsx("path", { d: "M0 -26 V14", stroke: "#8a5a35", strokeWidth: 2.4 }),
        /* @__PURE__ */ jsx("path", { d: "M-7 14 H7 L10 28 H-10 Z", fill: "#ecc94b", ...L }),
        /* @__PURE__ */ jsx("path", { d: "M-5 16 L-7 28 M0 16 V28 M5 16 L7 28", ...Lt })
      ] });
    case "tray":
      return /* @__PURE__ */ jsxs("g", { children: [
        /* @__PURE__ */ jsx("ellipse", { cy: -2, rx: 14, ry: 4, fill: "#c9c4bb", ...L }),
        /* @__PURE__ */ jsx("path", { d: "M-5 -2 V-9 H3 V-2", fill: "#f6f3ec", ...L })
      ] });
    case "map":
      return /* @__PURE__ */ jsxs("g", { children: [
        /* @__PURE__ */ jsx("path", { d: "M-11 -8 L-4 -10 L4 -8 L11 -10 V8 L4 10 L-4 8 L-11 10 Z", fill: "#efe3bd", ...L }),
        /* @__PURE__ */ jsx("path", { d: "M-4 -10 V8 M4 -8 V10", ...Lt }),
        /* @__PURE__ */ jsx("path", { d: "M-8 2 Q-2 -6 7 0", fill: "none", stroke: "#d1543f", strokeWidth: 1.2, strokeDasharray: "2 2" })
      ] });
    case "ladle":
      return /* @__PURE__ */ jsxs("g", { children: [
        /* @__PURE__ */ jsx("path", { d: "M0 -24 V4", stroke: "#a3a3a3", strokeWidth: 2.4 }),
        /* @__PURE__ */ jsx("path", { d: "M-7 4 Q-7 12 0 12 Q7 12 7 4 Z", fill: "#c9c4bb", ...L })
      ] });
    case "extinguisher":
      return /* @__PURE__ */ jsxs("g", { children: [
        /* @__PURE__ */ jsx("rect", { x: -6, y: -8, width: 12, height: 24, rx: 4, fill: "#d1543f", ...L }),
        /* @__PURE__ */ jsx("path", { d: "M-2 -8 V-12 H6 L10 -6", fill: "none", ...L }),
        /* @__PURE__ */ jsx("rect", { x: -4, y: -1, width: 8, height: 6, fill: "#fff", ...Lt })
      ] });
    case "racket":
      return /* @__PURE__ */ jsxs("g", { transform: "rotate(-25)", children: [
        /* @__PURE__ */ jsx("path", { d: "M0 2 V16", stroke: "#8a5a35", strokeWidth: 3 }),
        /* @__PURE__ */ jsx("ellipse", { cy: -8, rx: 8, ry: 10, fill: "#d1543f", ...L })
      ] });
    case "shovel":
      return /* @__PURE__ */ jsxs("g", { children: [
        /* @__PURE__ */ jsx("path", { d: "M0 -22 V0", stroke: "#ecc94b", strokeWidth: 2.4 }),
        /* @__PURE__ */ jsx("path", { d: "M-6 0 H6 L4 12 Q0 15 -4 12 Z", fill: "#d1543f", ...L })
      ] });
    case "fish":
      return /* @__PURE__ */ jsxs("g", { children: [
        /* @__PURE__ */ jsx("path", { d: "M-12 0 Q-2 -9 8 0 Q-2 9 -12 0 Z", fill: "#7fb3d5", ...L }),
        /* @__PURE__ */ jsx("path", { d: "M8 0 L14 -5 L14 5 Z", fill: "#7fb3d5", ...L }),
        /* @__PURE__ */ jsx("circle", { cx: -7, cy: -1, r: 1, fill: INK })
      ] });
    case "leash":
      return /* @__PURE__ */ jsx("path", { d: "M0 0 Q14 10 10 30 Q8 40 20 44", fill: "none", stroke: "#d1543f", strokeWidth: 1.8 });
  }
}
function Hair({ p, part }) {
  const c = hex(p.hair.color);
  const cap = /* @__PURE__ */ jsx("path", { d: "M22.5 27 Q19 2 40 2 Q61 2 57.5 27 Q55 11 40 11 Q25 11 22.5 27 Z", fill: c, ...L });
  switch (p.hair.style) {
    case "long":
      return part === "back" ? /* @__PURE__ */ jsx("path", { d: "M22 16 Q16 50 19 74 Q40 80 61 74 Q64 50 58 16 Z", fill: c, ...L }) : cap;
    case "bun":
      return part === "back" ? /* @__PURE__ */ jsx("circle", { cx: 40, cy: -1, r: 8.5, fill: c, ...L }) : cap;
    case "ponytail":
      return part === "back" ? /* @__PURE__ */ jsx("path", { d: "M53 9 Q72 16 66 52 Q60 32 51 15 Z", fill: c, ...L }) : cap;
    case "pigtails":
      return part === "back" ? /* @__PURE__ */ jsxs("g", { fill: c, ...L, children: [
        /* @__PURE__ */ jsx("path", { d: "M24 20 Q9 28 13 54 Q21 38 26 29 Z" }),
        /* @__PURE__ */ jsx("path", { d: "M56 20 Q71 28 67 54 Q59 38 54 29 Z" })
      ] }) : cap;
    case "curly":
      return part === "back" ? null : /* @__PURE__ */ jsx("g", { fill: c, ...Lt, children: [190, 215, 240, 270, 300, 325, 350].map((a) => /* @__PURE__ */ jsx("circle", { cx: 40 + 18 * Math.cos(a * Math.PI / 180), cy: 22 + 19 * Math.sin(a * Math.PI / 180), r: 7.5 }, a)) });
    case "bald":
      return part === "back" ? null : /* @__PURE__ */ jsxs("g", { fill: c, ...Lt, children: [
        /* @__PURE__ */ jsx("path", { d: "M23 17 Q20 26 24 33 L26 24 Z" }),
        /* @__PURE__ */ jsx("path", { d: "M57 17 Q60 26 56 33 L54 24 Z" })
      ] });
    default:
      return part === "back" ? null : cap;
  }
}
function Hat({ p }) {
  if (!p.hat) return null;
  const c = hex(p.hat.color);
  switch (p.hat.type) {
    case "cap":
      return /* @__PURE__ */ jsxs("g", { children: [
        /* @__PURE__ */ jsx("path", { d: "M25 15 Q25 -1 40 -1 Q55 -1 55 15 Z", fill: c, ...L }),
        /* @__PURE__ */ jsx("path", { d: "M40 13 Q58 11 66 16 Q56 18 40 17 Z", fill: c, ...L })
      ] });
    case "beanie":
      return /* @__PURE__ */ jsxs("g", { children: [
        /* @__PURE__ */ jsx("circle", { cx: 40, cy: -6, r: 4.5, fill: "#f6f3ec", ...L }),
        /* @__PURE__ */ jsx("path", { d: "M24.5 18 Q24 -3 40 -3 Q56 -3 55.5 18 Z", fill: c, ...L }),
        /* @__PURE__ */ jsx("rect", { x: 23.5, y: 13, width: 33, height: 7, rx: 3, fill: c, ...L })
      ] });
    case "ribbon":
      return /* @__PURE__ */ jsxs("g", { fill: c, ...L, children: [
        /* @__PURE__ */ jsx("path", { d: "M50 6 L43 1 L43 12 Z M50 6 L57 1 L57 12 Z" }),
        /* @__PURE__ */ jsx("circle", { cx: 50, cy: 6, r: 2.4 })
      ] });
    case "nurse":
      return /* @__PURE__ */ jsxs("g", { children: [
        /* @__PURE__ */ jsx("path", { d: "M31 6 L33 -3 L47 -3 L49 6 Z", fill: "#fff", ...L }),
        /* @__PURE__ */ jsx("path", { d: "M40 -1 V5 M37 2 H43", stroke: "#d1543f", strokeWidth: 1.8 })
      ] });
    case "surgical":
      return /* @__PURE__ */ jsx("path", { d: "M23.5 20 Q21 -5 40 -5 Q59 -5 56.5 20 Q48 14 40 15 Q32 14 23.5 20 Z", fill: c, ...L });
    case "police":
    case "pilot":
      return /* @__PURE__ */ jsxs("g", { children: [
        /* @__PURE__ */ jsx("path", { d: "M23 9 Q24 -8 40 -8 Q56 -8 57 9 Z", fill: c, ...L }),
        /* @__PURE__ */ jsx("rect", { x: 25, y: 6, width: 30, height: 6, fill: p.hat.type === "pilot" ? "#c9a23a" : "#34343a", ...L }),
        /* @__PURE__ */ jsx("path", { d: "M26 12 Q40 19 54 12 Z", fill: "#1d1d20", ...L }),
        /* @__PURE__ */ jsx("circle", { cx: 40, cy: 1, r: 2.6, fill: "#ecc94b", ...Lt })
      ] });
    case "helmet":
      return /* @__PURE__ */ jsxs("g", { children: [
        /* @__PURE__ */ jsx("path", { d: "M23 17 Q22 -7 40 -7 Q58 -7 57 17 Q64 17 66 21 L14 21 Q16 17 23 17 Z", fill: c, ...L }),
        /* @__PURE__ */ jsx("path", { d: "M40 -7 V17", ...Lt }),
        /* @__PURE__ */ jsx("rect", { x: 35, y: 2, width: 10, height: 8, fill: "#f6f3ec", ...Lt })
      ] });
    case "toque":
      return /* @__PURE__ */ jsx("path", { d: "M27 13 L27 -2 Q19 -10 27 -16 Q33 -25 40 -19 Q47 -25 53 -16 Q61 -10 53 -2 L53 13 Z", fill: "#fff", ...L });
    case "beret":
      return /* @__PURE__ */ jsxs("g", { children: [
        /* @__PURE__ */ jsx("ellipse", { cx: 42, cy: 5, rx: 18, ry: 7, fill: c, transform: "rotate(-8 42 5)", ...L }),
        /* @__PURE__ */ jsx("path", { d: "M42 -2 V-5", ...L })
      ] });
    case "straw":
      return /* @__PURE__ */ jsxs("g", { children: [
        /* @__PURE__ */ jsx("ellipse", { cx: 40, cy: 10, rx: 27, ry: 6, fill: "#e3c77a", ...L }),
        /* @__PURE__ */ jsx("path", { d: "M27 10 Q27 -6 40 -6 Q53 -6 53 10 Z", fill: "#e3c77a", ...L }),
        /* @__PURE__ */ jsx("path", { d: "M27.5 6 Q40 9 52.5 6 L53 10 Q40 13 27 10 Z", fill: c, ...Lt })
      ] });
  }
}
const TORSO = "M16 54 Q40 47 64 54 L67 70 L63 132 Q40 136 17 132 L13 70 Z";
const ARM_R = "M16 55 Q7 68 5 96 L6 130 L15 130 L16 98 Q18 78 22 64 Z";
const ARM_L = "M64 55 Q73 68 75 96 L74 130 L65 130 L64 98 Q62 78 58 64 Z";
const SLEEVE_SHORT_R = "M16 55 Q8 66 7 84 L17 86 Q18 74 22 64 Z";
const SLEEVE_SHORT_L = "M64 55 Q72 66 73 84 L63 86 Q62 74 58 64 Z";
const LEG_R = "M18 128 L39.5 128 L38 180 L37 228 L24 228 L22 180 Z";
const LEG_L = "M40.5 128 L62 128 L58 180 L56 228 L43 228 L42 180 Z";
function Body({ p, patternId }) {
  const top = hex(p.top);
  const bottom = hex(p.bottom);
  const o = p.outfit;
  const skin = p.skin;
  const pantsFill = o === "scrubs" || o === "sport" || o === "firefighter" ? top : o === "patient" ? `url(#${patternId})` : o === "uniform" || o === "suit" ? "#3b3f46" : o === "chef" ? "#6d6d72" : o === "coat" || o === "apron" ? bottom : bottom;
  const shirt = o === "coat" ? top : o === "patient" ? `url(#${patternId})` : o === "apron" || o === "chef" ? "#f6f3ec" : o === "suit" ? "#3b3f46" : o === "student" ? "#2f3b5a" : o === "swim" ? skin : top;
  const sleeve = o === "coat" ? "#fbfaf6" : o === "apron" ? "#f6f3ec" : shirt;
  const shortSleeve = o === "swim" || o === "sport" && p.stripes === false;
  return /* @__PURE__ */ jsxs("g", { children: [
    o === "swim" ? /* @__PURE__ */ jsxs("g", { fill: skin, ...L, children: [
      /* @__PURE__ */ jsx("path", { d: LEG_R }),
      /* @__PURE__ */ jsx("path", { d: LEG_L }),
      /* @__PURE__ */ jsx("path", { d: "M17 126 H63 L64 152 H42 L40 142 L38 152 H16 Z", fill: top, ...L })
    ] }) : p.skirt ? /* @__PURE__ */ jsxs("g", { children: [
      /* @__PURE__ */ jsx("path", { d: "M26 172 L37 172 L36 228 L27 228 Z", fill: skin, ...L }),
      /* @__PURE__ */ jsx("path", { d: "M43 172 L54 172 L53 228 L44 228 Z", fill: skin, ...L }),
      /* @__PURE__ */ jsx("path", { d: "M17 126 L63 126 L70 176 L10 176 Z", fill: bottom, ...L })
    ] }) : /* @__PURE__ */ jsxs("g", { fill: pantsFill, ...L, children: [
      /* @__PURE__ */ jsx("path", { d: LEG_R }),
      /* @__PURE__ */ jsx("path", { d: LEG_L }),
      o === "sport" && /* @__PURE__ */ jsx("path", { d: "M20 134 L23 224 M60 134 L57 224", stroke: "#fff", strokeWidth: 1.6 }),
      o === "firefighter" && /* @__PURE__ */ jsx("path", { d: "M23 200 H38 M42 200 H57", stroke: "#ecc94b", strokeWidth: 3 })
    ] }),
    /* @__PURE__ */ jsx("path", { d: "M23 226 H38 Q42 227 42 234 V239 H20 Z", fill: o === "swim" ? "#5d8fb0" : "#3a302a", ...L }),
    /* @__PURE__ */ jsx("path", { d: "M42 226 H57 Q62 227 62 234 V239 H40 Z", fill: o === "swim" ? "#5d8fb0" : "#3a302a", ...L }),
    /* @__PURE__ */ jsx("path", { d: ARM_R, fill: shortSleeve ? skin : sleeve, ...L }),
    /* @__PURE__ */ jsx("path", { d: ARM_L, fill: shortSleeve ? skin : sleeve, ...L }),
    shortSleeve && o !== "swim" && /* @__PURE__ */ jsxs("g", { fill: sleeve, ...L, children: [
      /* @__PURE__ */ jsx("path", { d: SLEEVE_SHORT_R }),
      /* @__PURE__ */ jsx("path", { d: SLEEVE_SHORT_L })
    ] }),
    o === "sport" && !shortSleeve && /* @__PURE__ */ jsx("path", { d: "M12 60 L8 126 M68 60 L72 126", stroke: "#fff", strokeWidth: 1.6 }),
    o === "firefighter" && /* @__PURE__ */ jsx("path", { d: "M6 112 H16 M64 112 H74", stroke: "#ecc94b", strokeWidth: 3 }),
    o === "swim" ? p.gender === "f" ? /* @__PURE__ */ jsx("path", { d: "M20 64 Q40 60 60 64 L63 132 H17 Z", fill: top, ...L }) : /* @__PURE__ */ jsx("path", { d: TORSO, fill: skin, ...L }) : /* @__PURE__ */ jsx("path", { d: TORSO, fill: shirt, ...L }),
    o === "casual" && p.stripes && /* @__PURE__ */ jsx("g", { stroke: "#fff", strokeWidth: 2.2, opacity: 0.85, children: [70, 82, 94, 106, 118].map((y) => /* @__PURE__ */ jsx("line", { x1: 15, y1: y, x2: 65, y2: y }, y)) }),
    o === "sport" && p.stripes && /* @__PURE__ */ jsx("path", { d: "M14 86 H66", stroke: "#fff", strokeWidth: 4 }),
    (o === "casual" || o === "sport") && /* @__PURE__ */ jsx("path", { d: "M33 52 Q40 60 47 52", fill: "none", ...Lt }),
    o === "coat" && /* @__PURE__ */ jsxs("g", { children: [
      /* @__PURE__ */ jsx("path", { d: "M16 54 L36 54 L40 74 L39 186 L12 184 L13 70 Z", fill: "#fbfaf6", ...L }),
      /* @__PURE__ */ jsx("path", { d: "M64 54 L44 54 L40 74 L41 186 L68 184 L67 70 Z", fill: "#fbfaf6", ...L }),
      /* @__PURE__ */ jsx("path", { d: "M36 54 L31 70 L39 80 M44 54 L49 70 L41 80", fill: "none", ...Lt }),
      /* @__PURE__ */ jsx("rect", { x: 50, y: 96, width: 10, height: 11, fill: "none", ...Lt }),
      p.role === "의사" && /* @__PURE__ */ jsx("path", { d: "M33 60 Q26 90 37 102 Q44 104 46 98 M47 60 Q51 80 46 98", fill: "none", stroke: "#5b6470", strokeWidth: 1.5 })
    ] }),
    o === "scrubs" && /* @__PURE__ */ jsx("path", { d: "M32 52 L40 70 L48 52", fill: "none", stroke: "#fff", strokeWidth: 1.6 }),
    o === "apron" && /* @__PURE__ */ jsxs("g", { children: [
      /* @__PURE__ */ jsx("path", { d: "M28 70 H52 L55 160 H25 Z", fill: top, ...L }),
      /* @__PURE__ */ jsx("path", { d: "M28 70 L33 52 M52 70 L47 52", ...Lt }),
      /* @__PURE__ */ jsx("rect", { x: 33, y: 104, width: 14, height: 10, fill: "none", ...Lt })
    ] }),
    o === "suit" && /* @__PURE__ */ jsxs("g", { children: [
      /* @__PURE__ */ jsx("path", { d: "M33 52 L40 68 L47 52 Z", fill: "#fbfaf6", ...Lt }),
      /* @__PURE__ */ jsx("path", { d: "M38.5 58 L41.5 58 L43 90 L40 96 L37 90 Z", fill: top, ...Lt }),
      /* @__PURE__ */ jsx("path", { d: "M33 52 L30 76 L40 98 M47 52 L50 76 L40 98", fill: "none", ...Lt })
    ] }),
    o === "student" && /* @__PURE__ */ jsxs("g", { children: [
      /* @__PURE__ */ jsx("path", { d: "M33 52 L40 68 L47 52 Z", fill: "#fbfaf6", ...Lt }),
      /* @__PURE__ */ jsx("path", { d: "M38.5 57 L41.5 57 L42.5 80 L40 85 L37.5 80 Z", fill: top, ...Lt }),
      /* @__PURE__ */ jsx("path", { d: "M33 52 L30 76 L40 98 M47 52 L50 76 L40 98", fill: "none", ...Lt }),
      /* @__PURE__ */ jsx("circle", { cx: 34, cy: 104, r: 1.6, fill: "#ecc94b" }),
      /* @__PURE__ */ jsx("circle", { cx: 34, cy: 118, r: 1.6, fill: "#ecc94b" })
    ] }),
    o === "uniform" && /* @__PURE__ */ jsxs("g", { children: [
      /* @__PURE__ */ jsx("path", { d: "M32 52 L40 62 L48 52", fill: "none", ...Lt }),
      /* @__PURE__ */ jsx("rect", { x: 22, y: 74, width: 11, height: 10, fill: "none", ...Lt }),
      /* @__PURE__ */ jsx("rect", { x: 47, y: 74, width: 11, height: 10, fill: "none", ...Lt }),
      /* @__PURE__ */ jsx("rect", { x: 16, y: 122, width: 48, height: 7, fill: "#2a2622" }),
      /* @__PURE__ */ jsx("path", { d: "M52 66 l2.5 -3.5 2.5 3.5 -2.5 3.5 Z", fill: "#ecc94b" })
    ] }),
    o === "chef" && /* @__PURE__ */ jsxs("g", { children: [
      /* @__PURE__ */ jsx("path", { d: "M32 52 Q40 62 48 52 L46 61 Q40 65 34 61 Z", fill: top, ...Lt }),
      [76, 90, 104].map((y) => /* @__PURE__ */ jsxs("g", { children: [
        /* @__PURE__ */ jsx("circle", { cx: 33, cy: y, r: 1.4, fill: INK }),
        /* @__PURE__ */ jsx("circle", { cx: 47, cy: y, r: 1.4, fill: INK })
      ] }, y))
    ] }),
    o === "firefighter" && /* @__PURE__ */ jsx("path", { d: "M14 104 H66", stroke: "#ecc94b", strokeWidth: 4 }),
    o === "patient" && /* @__PURE__ */ jsx("path", { d: "M32 52 L40 64 L48 52", fill: "none", ...Lt }),
    /* @__PURE__ */ jsx("ellipse", { cx: 10.5, cy: 134, rx: 5.2, ry: 6.2, fill: skin, stroke: SKIN_LINE, strokeWidth: 1 }),
    /* @__PURE__ */ jsx("ellipse", { cx: 69.5, cy: 134, rx: 5.2, ry: 6.2, fill: skin, stroke: SKIN_LINE, strokeWidth: 1 })
  ] });
}
function Head({ p }) {
  const skin = p.skin;
  return /* @__PURE__ */ jsxs("g", { children: [
    /* @__PURE__ */ jsx("path", { d: "M35 40 H45 V55 H35 Z", fill: skin, stroke: SKIN_LINE, strokeWidth: 1 }),
    /* @__PURE__ */ jsx("ellipse", { cx: 23, cy: 27, rx: 3.4, ry: 4.6, fill: skin, stroke: SKIN_LINE, strokeWidth: 1 }),
    /* @__PURE__ */ jsx("ellipse", { cx: 57, cy: 27, rx: 3.4, ry: 4.6, fill: skin, stroke: SKIN_LINE, strokeWidth: 1 }),
    /* @__PURE__ */ jsx("ellipse", { cx: 40, cy: 24, rx: 17, ry: 20, fill: skin, stroke: SKIN_LINE, strokeWidth: 1.1 }),
    /* @__PURE__ */ jsx(Hair, { p, part: "front" }),
    /* @__PURE__ */ jsx("path", { d: "M30.5 19 H37 M43 19 H49.5", stroke: INK, strokeWidth: 1 }),
    /* @__PURE__ */ jsx("circle", { cx: 34, cy: 24, r: 1.6, fill: INK }),
    /* @__PURE__ */ jsx("circle", { cx: 46, cy: 24, r: 1.6, fill: INK }),
    /* @__PURE__ */ jsx("path", { d: "M40 26 L38.6 31 H41", fill: "none", stroke: SKIN_LINE, strokeWidth: 0.9 }),
    p.mustache && /* @__PURE__ */ jsx("path", { d: "M34 34 Q40 30.5 46 34 Q40 36 34 34 Z", fill: hex(p.hair.color === "gray" ? "gray" : p.hair.color), stroke: INK, strokeWidth: 0.8 }),
    /* @__PURE__ */ jsx("path", { d: "M36 37.5 Q40 40 44 37.5", fill: "none", stroke: "#8c3a32", strokeWidth: 1 }),
    p.elder && /* @__PURE__ */ jsx("path", { d: "M27 30 Q28 33 27 36 M53 30 Q52 33 53 36", fill: "none", stroke: SKIN_LINE, strokeWidth: 0.8 }),
    p.glasses && /* @__PURE__ */ jsxs("g", { fill: "rgba(255,255,255,0.18)", stroke: INK, strokeWidth: 1.2, children: [
      /* @__PURE__ */ jsx("rect", { x: 28, y: 20, width: 10.5, height: 8, rx: 2.8 }),
      /* @__PURE__ */ jsx("rect", { x: 41.5, y: 20, width: 10.5, height: 8, rx: 2.8 }),
      /* @__PURE__ */ jsx("path", { d: "M38.5 23 H41.5" })
    ] }),
    /* @__PURE__ */ jsx("g", { transform: "translate(40 0) scale(1.2 1.1) translate(-40 0)", children: /* @__PURE__ */ jsx(Hat, { p }) })
  ] });
}
function PersonShape({ p }) {
  const s = p.scale;
  const tx = p.x - 40 * s;
  const ty = p.y - PERSON_H * s;
  const patternId = `chk-${p.top}`;
  return /* @__PURE__ */ jsxs("g", { transform: `translate(${tx.toFixed(1)} ${ty.toFixed(1)}) scale(${s.toFixed(3)})`, children: [
    /* @__PURE__ */ jsx("ellipse", { cx: 40, cy: 239, rx: 28, ry: 4, fill: "rgba(0,0,0,0.12)" }),
    /* @__PURE__ */ jsx("g", { transform: p.kid ? "translate(40 52) scale(1.2) translate(-40 -52)" : void 0, children: /* @__PURE__ */ jsx(Hair, { p, part: "back" }) }),
    /* @__PURE__ */ jsx(Body, { p, patternId }),
    /* @__PURE__ */ jsx("g", { transform: p.kid ? "translate(40 52) scale(1.2) translate(-40 -52)" : void 0, children: /* @__PURE__ */ jsx(Head, { p }) }),
    p.right && /* @__PURE__ */ jsx("g", { transform: "translate(10.5 137) scale(1.35)", children: /* @__PURE__ */ jsx(Item, { k: p.right }) }),
    p.left && /* @__PURE__ */ jsx("g", { transform: "translate(69.5 137) scale(1.35)", children: /* @__PURE__ */ jsx(Item, { k: p.left }) })
  ] });
}
function inBox(b, draw) {
  const k = b.w / 100;
  return /* @__PURE__ */ jsx("g", { transform: `translate(${b.x.toFixed(1)} ${b.y.toFixed(1)}) scale(${k.toFixed(4)})`, children: draw(b.h / k) });
}
function StarShape({ cx, cy, r, fill }) {
  const pts = Array.from({ length: 10 }, (_, i) => {
    const a = Math.PI / 5 * i - Math.PI / 2;
    const rr = i % 2 ? r * 0.45 : r;
    return `${(cx + rr * Math.cos(a)).toFixed(1)},${(cy + rr * Math.sin(a)).toFixed(1)}`;
  }).join(" ");
  return /* @__PURE__ */ jsx("polygon", { points: pts, fill, ...L });
}
function Cloud({ x, y, s = 1, fill = "#fff" }) {
  return /* @__PURE__ */ jsx(
    "path",
    {
      transform: `translate(${x} ${y}) scale(${s})`,
      d: "M0 10 Q-8 10 -6 2 Q-6 -6 4 -5 Q8 -14 18 -10 Q26 -14 30 -5 Q38 -4 36 4 Q36 10 28 10 Z",
      fill,
      ...Lt
    }
  );
}
function PropShape({ pr }) {
  const b = pr.bbox;
  switch (pr.kind) {
    case "clock":
      return inBox(b, () => /* @__PURE__ */ jsxs("g", { children: [
        /* @__PURE__ */ jsx("circle", { cx: 50, cy: 50, r: 46, fill: "#fbfaf6", ...L }),
        /* @__PURE__ */ jsx("circle", { cx: 50, cy: 50, r: 40, fill: "none", ...Lt }),
        Array.from({ length: 12 }).map((_, i) => {
          const a = i * Math.PI / 6;
          return /* @__PURE__ */ jsx("line", { x1: 50 + 32 * Math.sin(a), y1: 50 - 32 * Math.cos(a), x2: 50 + 38 * Math.sin(a), y2: 50 - 38 * Math.cos(a), stroke: INK, strokeWidth: i % 3 ? 1 : 2 }, i);
        }),
        /* @__PURE__ */ jsx("line", { x1: 50, y1: 50, x2: 50 + 20 * Math.sin(pr.hour * Math.PI / 6), y2: 50 - 20 * Math.cos(pr.hour * Math.PI / 6), stroke: INK, strokeWidth: 3 }),
        /* @__PURE__ */ jsx("line", { x1: 50, y1: 50, x2: 50, y2: 18, stroke: INK, strokeWidth: 1.8 }),
        /* @__PURE__ */ jsx("circle", { cx: 50, cy: 50, r: 3, fill: "#d1543f" })
      ] }));
    case "window": {
      const sky = { sun: "#a9d4ef", rain: "#a3adb8", snow: "#c4ccd4", cloud: "#b4c2cf", moon: "#2f3557" }[pr.weather];
      return inBox(b, (vh) => /* @__PURE__ */ jsxs("g", { children: [
        /* @__PURE__ */ jsx("rect", { x: 0, y: 0, width: 100, height: vh, fill: sky, ...L }),
        pr.weather === "sun" && /* @__PURE__ */ jsxs("g", { children: [
          /* @__PURE__ */ jsx("circle", { cx: 66, cy: vh * 0.38, r: 12, fill: "#f2cf4e", ...Lt }),
          Array.from({ length: 8 }).map((_, i) => {
            const a = i * Math.PI / 4;
            return /* @__PURE__ */ jsx("line", { x1: 66 + 16 * Math.cos(a), y1: vh * 0.38 + 16 * Math.sin(a), x2: 66 + 22 * Math.cos(a), y2: vh * 0.38 + 22 * Math.sin(a), stroke: "#e0b53a", strokeWidth: 1.6 }, i);
          })
        ] }),
        pr.weather === "rain" && /* @__PURE__ */ jsxs("g", { children: [
          /* @__PURE__ */ jsx(Cloud, { x: 20, y: vh * 0.25, s: 1.3, fill: "#e4e7eb" }),
          [18, 32, 46, 60, 74].map((x, i) => /* @__PURE__ */ jsx("line", { x1: x, y1: vh * 0.55 + i % 2 * 6, x2: x - 4, y2: vh * 0.7 + i % 2 * 6, stroke: "#3a63a0", strokeWidth: 1.4 }, x))
        ] }),
        pr.weather === "snow" && /* @__PURE__ */ jsxs("g", { children: [
          /* @__PURE__ */ jsx(Cloud, { x: 20, y: vh * 0.25, s: 1.3, fill: "#f4f5f7" }),
          [[18, 0.6], [36, 0.74], [54, 0.62], [72, 0.76], [28, 0.88], [64, 0.9]].map(([x, y]) => /* @__PURE__ */ jsx("circle", { cx: x, cy: vh * y, r: 2.6, fill: "#fff", ...Lt }, `${x}${y}`))
        ] }),
        pr.weather === "cloud" && /* @__PURE__ */ jsxs("g", { children: [
          /* @__PURE__ */ jsx(Cloud, { x: 10, y: vh * 0.35, s: 1.1, fill: "#e8eaed" }),
          /* @__PURE__ */ jsx(Cloud, { x: 50, y: vh * 0.62, s: 1.2, fill: "#f2f3f5" })
        ] }),
        pr.weather === "moon" && /* @__PURE__ */ jsxs("g", { children: [
          /* @__PURE__ */ jsx("path", { d: `M70 ${vh * 0.22} A14 14 0 1 0 74 ${vh * 0.58} A11 11 0 1 1 70 ${vh * 0.22} Z`, fill: "#f2e19a", ...Lt }),
          /* @__PURE__ */ jsx("circle", { cx: 24, cy: vh * 0.3, r: 1.6, fill: "#fff" }),
          /* @__PURE__ */ jsx("circle", { cx: 38, cy: vh * 0.62, r: 1.4, fill: "#fff" })
        ] }),
        /* @__PURE__ */ jsx("path", { d: `M50 0 V${vh} M0 ${vh / 2} H100`, stroke: "#f6f3ec", strokeWidth: 5 }),
        /* @__PURE__ */ jsx("rect", { x: 0, y: 0, width: 100, height: vh, fill: "none", stroke: "#f6f3ec", strokeWidth: 7 }),
        /* @__PURE__ */ jsx("rect", { x: -2, y: -2, width: 104, height: vh + 4, fill: "none", ...L })
      ] }));
    }
    case "poster": {
      const c = hex(pr.color);
      return inBox(b, (vh) => /* @__PURE__ */ jsxs("g", { children: [
        /* @__PURE__ */ jsx("rect", { x: 4, y: 4, width: 92, height: vh - 8, fill: "#fbf6e6", ...L }),
        /* @__PURE__ */ jsx("rect", { x: 36, y: 0, width: 28, height: 9, fill: "#cfe0ee", opacity: 0.85 }),
        /* @__PURE__ */ jsxs("g", { transform: `translate(0 ${(vh - 100) / 2})`, children: [
          pr.shape === "heart" && /* @__PURE__ */ jsx("path", { d: "M50 78 C10 52 22 22 50 38 C78 22 90 52 50 78 Z", fill: c, ...L }),
          pr.shape === "star" && /* @__PURE__ */ jsx(StarShape, { cx: 50, cy: 52, r: 32, fill: c }),
          pr.shape === "circle" && /* @__PURE__ */ jsx("circle", { cx: 50, cy: 52, r: 28, fill: c, ...L }),
          pr.shape === "triangle" && /* @__PURE__ */ jsx("path", { d: "M50 22 L82 80 L18 80 Z", fill: c, ...L })
        ] })
      ] }));
    }
    case "calendar":
      return inBox(b, (vh) => /* @__PURE__ */ jsxs("g", { children: [
        /* @__PURE__ */ jsx("rect", { x: 2, y: 8, width: 96, height: vh - 10, fill: "#fbfaf6", ...L }),
        /* @__PURE__ */ jsx("rect", { x: 2, y: 8, width: 96, height: 22, fill: "#d1543f", ...L }),
        /* @__PURE__ */ jsx("circle", { cx: 28, cy: 8, r: 4, fill: INK }),
        /* @__PURE__ */ jsx("circle", { cx: 72, cy: 8, r: 4, fill: INK }),
        /* @__PURE__ */ jsx("text", { x: 50, y: vh * 0.78, fontSize: 46, fontWeight: 900, textAnchor: "middle", fill: INK, children: pr.day })
      ] }));
    case "tv":
      return inBox(b, (vh) => /* @__PURE__ */ jsxs("g", { children: [
        /* @__PURE__ */ jsx("rect", { x: 0, y: 0, width: 100, height: vh - 6, rx: 3, fill: "#2c2c30", ...L }),
        /* @__PURE__ */ jsx("rect", { x: 5, y: 5, width: 90, height: vh - 16, fill: pr.show === "fish" ? "#7fb3d5" : pr.show === "soccer" ? "#7fb069" : pr.show === "news" ? "#d9dde3" : "#f4d58d" }),
        pr.show === "soccer" && /* @__PURE__ */ jsxs("g", { children: [
          /* @__PURE__ */ jsx("path", { d: `M50 5 V${vh - 11}`, stroke: "#fff", strokeWidth: 1.2 }),
          /* @__PURE__ */ jsx("circle", { cx: 50, cy: (vh - 6) / 2, r: 10, fill: "none", stroke: "#fff", strokeWidth: 1.2 }),
          /* @__PURE__ */ jsx("circle", { cx: 66, cy: (vh - 6) / 2 + 6, r: 4, fill: "#fff", ...Lt })
        ] }),
        pr.show === "news" && /* @__PURE__ */ jsxs("g", { children: [
          /* @__PURE__ */ jsx("circle", { cx: 38, cy: vh * 0.36, r: 8, fill: "#eec4a1", ...Lt }),
          /* @__PURE__ */ jsx("path", { d: `M24 ${vh - 11} Q38 ${vh * 0.45} 52 ${vh - 11} Z`, fill: "#3b3f46", ...Lt }),
          /* @__PURE__ */ jsx("rect", { x: 56, y: vh * 0.25, width: 32, height: vh * 0.3, fill: "#4a80c0", ...Lt }),
          /* @__PURE__ */ jsx("rect", { x: 5, y: vh - 22, width: 90, height: 7, fill: "#d1543f" })
        ] }),
        pr.show === "fish" && /* @__PURE__ */ jsxs("g", { children: [
          /* @__PURE__ */ jsx("path", { d: `M30 ${vh * 0.42} Q42 ${vh * 0.3} 54 ${vh * 0.42} Q42 ${vh * 0.54} 30 ${vh * 0.42} Z M54 ${vh * 0.42} L62 ${vh * 0.34} L62 ${vh * 0.5} Z`, fill: "#e48a3c", ...Lt }),
          /* @__PURE__ */ jsx("circle", { cx: 74, cy: vh * 0.3, r: 2.5, fill: "none", stroke: "#fff" })
        ] }),
        pr.show === "cartoon" && /* @__PURE__ */ jsxs("g", { children: [
          /* @__PURE__ */ jsx("circle", { cx: 50, cy: (vh - 6) / 2, r: 14, fill: "#ecc94b", ...Lt }),
          /* @__PURE__ */ jsx("circle", { cx: 45, cy: (vh - 6) / 2 - 3, r: 2, fill: INK }),
          /* @__PURE__ */ jsx("circle", { cx: 55, cy: (vh - 6) / 2 - 3, r: 2, fill: INK }),
          /* @__PURE__ */ jsx("path", { d: `M43 ${(vh - 6) / 2 + 5} Q50 ${(vh - 6) / 2 + 11} 57 ${(vh - 6) / 2 + 5}`, fill: "none", ...Lt })
        ] }),
        /* @__PURE__ */ jsx("path", { d: `M40 ${vh - 6} L36 ${vh} M60 ${vh - 6} L64 ${vh}`, ...L })
      ] }));
    case "frame":
      return inBox(b, (vh) => /* @__PURE__ */ jsxs("g", { children: [
        /* @__PURE__ */ jsx("rect", { x: 0, y: 0, width: 100, height: vh, fill: "#b98a56", ...L }),
        /* @__PURE__ */ jsx("rect", { x: 8, y: 8, width: 84, height: vh - 16, fill: pr.scene === "sea" ? "#a9d4ef" : "#dfeef5", ...Lt }),
        pr.scene === "mountain" && /* @__PURE__ */ jsx("path", { d: `M8 ${vh - 8} L36 ${vh * 0.3} L52 ${vh * 0.55} L66 ${vh * 0.35} L92 ${vh - 8} Z`, fill: "#7fa36a", ...Lt }),
        pr.scene === "sea" && /* @__PURE__ */ jsxs("g", { children: [
          /* @__PURE__ */ jsx("rect", { x: 8, y: vh * 0.55, width: 84, height: vh * 0.45 - 8, fill: "#4a80c0" }),
          /* @__PURE__ */ jsx("path", { d: `M14 ${vh * 0.65} q6 -4 12 0 t12 0 t12 0`, fill: "none", stroke: "#fff", strokeWidth: 1.2 }),
          /* @__PURE__ */ jsx("path", { d: `M62 ${vh * 0.55} L72 ${vh * 0.25} L72 ${vh * 0.55} Z`, fill: "#fff", ...Lt })
        ] }),
        pr.scene === "flower" && /* @__PURE__ */ jsxs("g", { children: [
          /* @__PURE__ */ jsx("path", { d: `M50 ${vh - 8} V${vh * 0.45}`, stroke: "#5f9e4f", strokeWidth: 2 }),
          [0, 72, 144, 216, 288].map((a) => /* @__PURE__ */ jsx("circle", { cx: 50 + 8 * Math.cos(a * Math.PI / 180), cy: vh * 0.38 + 8 * Math.sin(a * Math.PI / 180), r: 6, fill: "#ee9fb7", ...Lt }, a)),
          /* @__PURE__ */ jsx("circle", { cx: 50, cy: vh * 0.38, r: 4, fill: "#ecc94b" })
        ] })
      ] }));
    case "numberSign":
      return inBox(b, (vh) => /* @__PURE__ */ jsxs("g", { children: [
        /* @__PURE__ */ jsx("rect", { x: 0, y: 0, width: 100, height: vh, rx: 6, fill: hex(pr.color), ...L }),
        /* @__PURE__ */ jsxs("text", { x: 50, y: vh * 0.74, fontSize: vh * 0.68, fontWeight: 900, textAnchor: "middle", fill: "#fff", stroke: INK, strokeWidth: 0.6, children: [
          pr.number,
          "번"
        ] })
      ] }));
    case "board":
      return inBox(b, (vh) => /* @__PURE__ */ jsxs("g", { children: [
        /* @__PURE__ */ jsx("rect", { x: 0, y: 0, width: 100, height: vh, fill: "#3f5f4a", stroke: "#8a5a35", strokeWidth: 3 }),
        /* @__PURE__ */ jsx("text", { x: 50, y: vh * 0.7, fontSize: vh * 0.55, fontWeight: 800, textAnchor: "middle", fill: "#f6f3ec", children: pr.number }),
        /* @__PURE__ */ jsx("rect", { x: 10, y: vh - 4, width: 18, height: 3, fill: "#fff" })
      ] }));
    case "plant":
      return inBox(b, (vh) => /* @__PURE__ */ jsxs("g", { children: [
        /* @__PURE__ */ jsx("path", { d: `M50 ${vh * 0.62} V${vh * 0.18}`, stroke: "#4f8a43", strokeWidth: 2 }),
        /* @__PURE__ */ jsx("path", { d: `M50 ${vh * 0.45} Q30 ${vh * 0.38} 26 ${vh * 0.46} Q38 ${vh * 0.52} 50 ${vh * 0.45} Z M50 ${vh * 0.36} Q70 ${vh * 0.28} 74 ${vh * 0.36} Q62 ${vh * 0.42} 50 ${vh * 0.36} Z`, fill: "#5f9e4f", ...Lt }),
        [0, 72, 144, 216, 288].map((a) => /* @__PURE__ */ jsx("circle", { cx: 50 + 9 * Math.cos(a * Math.PI / 180), cy: vh * 0.16 + 9 * Math.sin(a * Math.PI / 180), r: 8, fill: hex(pr.flower), ...Lt }, a)),
        /* @__PURE__ */ jsx("circle", { cx: 50, cy: vh * 0.16, r: 5, fill: "#ecc94b", ...Lt }),
        /* @__PURE__ */ jsx("path", { d: `M24 ${vh * 0.62} H76 L70 ${vh} H30 Z`, fill: hex(pr.pot), ...L })
      ] }));
    case "bed":
      return inBox(b, (vh) => /* @__PURE__ */ jsxs("g", { children: [
        /* @__PURE__ */ jsx("path", { d: `M4 ${vh * 0.15} V${vh}`, stroke: "#8d939b", strokeWidth: 3 }),
        /* @__PURE__ */ jsx("path", { d: `M96 ${vh * 0.4} V${vh}`, stroke: "#8d939b", strokeWidth: 3 }),
        /* @__PURE__ */ jsx("rect", { x: 4, y: vh * 0.5, width: 92, height: vh * 0.18, fill: "#fbfaf6", ...L }),
        /* @__PURE__ */ jsx("rect", { x: 8, y: vh * 0.34, width: 22, height: vh * 0.18, rx: 5, fill: "#fbfaf6", ...L }),
        /* @__PURE__ */ jsx("path", { d: `M28 ${vh * 0.44} H94 V${vh * 0.72} H30 Z`, fill: hex(pr.blanket), ...L }),
        /* @__PURE__ */ jsx("circle", { cx: 12, cy: vh - 3, r: 3, fill: INK }),
        /* @__PURE__ */ jsx("circle", { cx: 88, cy: vh - 3, r: 3, fill: INK })
      ] }));
    case "wheelchair": {
      const c = hex(pr.color);
      return inBox(b, (vh) => /* @__PURE__ */ jsxs("g", { children: [
        /* @__PURE__ */ jsx("circle", { cx: 40, cy: vh * 0.66, r: vh * 0.3, fill: "none", ...L }),
        /* @__PURE__ */ jsx("circle", { cx: 40, cy: vh * 0.66, r: vh * 0.25, fill: "none", ...Lt }),
        /* @__PURE__ */ jsx("path", { d: `M24 ${vh * 0.1} L30 ${vh * 0.52} H74 L82 ${vh * 0.78}`, fill: "none", stroke: c, strokeWidth: 4 }),
        /* @__PURE__ */ jsx("rect", { x: 30, y: vh * 0.44, width: 42, height: vh * 0.09, fill: c, ...L }),
        /* @__PURE__ */ jsx("path", { d: `M24 ${vh * 0.1} H14`, stroke: c, strokeWidth: 4 }),
        /* @__PURE__ */ jsx("circle", { cx: 84, cy: vh * 0.9, r: 6, fill: "none", ...L })
      ] }));
    }
    case "balloons": {
      const n = pr.colors.length;
      return inBox(b, (vh) => /* @__PURE__ */ jsxs("g", { children: [
        pr.colors.map((c, i) => {
          const x = 50 + (i - (n - 1) / 2) * 17;
          const y = 18 + i % 2 * 14;
          return /* @__PURE__ */ jsxs("g", { children: [
            /* @__PURE__ */ jsx("path", { d: `M${x} ${y + 14} Q${(x + 50) / 2} ${vh * 0.55} 50 ${vh * 0.9}`, fill: "none", ...Lt }),
            /* @__PURE__ */ jsx("ellipse", { cx: x, cy: y, rx: 10, ry: 13, fill: hex(c), ...L })
          ] }, i);
        }),
        /* @__PURE__ */ jsx("rect", { x: 42, y: vh * 0.9, width: 16, height: vh * 0.1, rx: 2, fill: "#8d939b", ...L })
      ] }));
    }
    case "chair": {
      const c = hex(pr.color);
      return inBox(b, (vh) => /* @__PURE__ */ jsxs("g", { children: [
        /* @__PURE__ */ jsx("rect", { x: 24, y: 0, width: 52, height: vh * 0.45, rx: 6, fill: c, ...L }),
        /* @__PURE__ */ jsx("rect", { x: 18, y: vh * 0.45, width: 64, height: vh * 0.1, rx: 3, fill: c, ...L }),
        /* @__PURE__ */ jsx("path", { d: `M24 ${vh * 0.55} L20 ${vh} M76 ${vh * 0.55} L80 ${vh}`, stroke: INK, strokeWidth: 2.4 })
      ] }));
    }
    case "trash": {
      const c = hex(pr.color);
      return inBox(b, (vh) => /* @__PURE__ */ jsxs("g", { children: [
        /* @__PURE__ */ jsx("path", { d: `M14 ${vh * 0.18} H86 L78 ${vh} H22 Z`, fill: c, ...L }),
        /* @__PURE__ */ jsx("rect", { x: 8, y: vh * 0.1, width: 84, height: vh * 0.1, rx: 3, fill: c, ...L }),
        /* @__PURE__ */ jsx("path", { d: `M38 ${vh * 0.3} L40 ${vh * 0.9} M62 ${vh * 0.3} L60 ${vh * 0.9}`, ...Lt })
      ] }));
    }
    case "sofa": {
      const c = hex(pr.color);
      return inBox(b, (vh) => /* @__PURE__ */ jsxs("g", { children: [
        /* @__PURE__ */ jsx("rect", { x: 6, y: 0, width: 88, height: vh * 0.55, rx: 8, fill: c, ...L }),
        /* @__PURE__ */ jsx("rect", { x: 0, y: vh * 0.3, width: 14, height: vh * 0.6, rx: 5, fill: c, ...L }),
        /* @__PURE__ */ jsx("rect", { x: 86, y: vh * 0.3, width: 14, height: vh * 0.6, rx: 5, fill: c, ...L }),
        /* @__PURE__ */ jsx("rect", { x: 12, y: vh * 0.5, width: 76, height: vh * 0.3, rx: 4, fill: c, ...L }),
        /* @__PURE__ */ jsx("path", { d: `M50 ${vh * 0.5} V${vh * 0.8}`, ...Lt }),
        /* @__PURE__ */ jsx("path", { d: `M10 ${vh * 0.9} V${vh} M90 ${vh * 0.9} V${vh}`, stroke: INK, strokeWidth: 2.4 })
      ] }));
    }
    case "table":
      return inBox(b, (vh) => {
        const top = vh * 0.42;
        return /* @__PURE__ */ jsxs("g", { children: [
          /* @__PURE__ */ jsx("path", { d: `M14 ${top} L10 ${vh} M86 ${top} L90 ${vh}`, stroke: "#6e4a2c", strokeWidth: 3 }),
          /* @__PURE__ */ jsx("rect", { x: 2, y: top, width: 96, height: 8, fill: "#a8794e", ...L }),
          pr.on === "cake" && /* @__PURE__ */ jsxs("g", { children: [
            /* @__PURE__ */ jsx("rect", { x: 32, y: top - 22, width: 36, height: 22, fill: "#f6e3c6", ...L }),
            /* @__PURE__ */ jsx("path", { d: `M32 ${top - 16} Q41 ${top - 10} 50 ${top - 16} Q59 ${top - 10} 68 ${top - 16}`, fill: "none", stroke: "#ee9fb7", strokeWidth: 2 }),
            /* @__PURE__ */ jsx("path", { d: `M50 ${top - 22} V${top - 30}`, stroke: "#d1543f", strokeWidth: 2 })
          ] }),
          pr.on === "vase" && /* @__PURE__ */ jsxs("g", { children: [
            /* @__PURE__ */ jsx("path", { d: `M42 ${top} Q36 ${top - 14} 44 ${top - 22} H56 Q64 ${top - 14} 58 ${top} Z`, fill: "#4a80c0", ...L }),
            /* @__PURE__ */ jsx("circle", { cx: 44, cy: top - 30, r: 5, fill: "#d1543f", ...Lt }),
            /* @__PURE__ */ jsx("circle", { cx: 56, cy: top - 32, r: 5, fill: "#ecc94b", ...Lt })
          ] }),
          pr.on === "laptop" && /* @__PURE__ */ jsxs("g", { children: [
            /* @__PURE__ */ jsx("path", { d: `M34 ${top} L38 ${top - 24} H66 L66 ${top} Z`, fill: "#a3a3a3", ...L }),
            /* @__PURE__ */ jsx("rect", { x: 30, y: top - 3, width: 42, height: 3, fill: "#6d6d72", ...Lt })
          ] }),
          pr.on === "teapot" && /* @__PURE__ */ jsxs("g", { children: [
            /* @__PURE__ */ jsx("path", { d: `M38 ${top} Q34 ${top - 20} 50 ${top - 20} Q66 ${top - 20} 62 ${top} Z`, fill: "#f6f3ec", ...L }),
            /* @__PURE__ */ jsx("path", { d: `M62 ${top - 12} Q72 ${top - 16} 74 ${top - 22}`, fill: "none", ...L }),
            /* @__PURE__ */ jsx("circle", { cx: 50, cy: top - 22, r: 3, fill: "#f6f3ec", ...Lt })
          ] })
        ] });
      });
    case "vending": {
      const c = hex(pr.color);
      return inBox(b, (vh) => /* @__PURE__ */ jsxs("g", { children: [
        /* @__PURE__ */ jsx("rect", { x: 0, y: 0, width: 100, height: vh, rx: 4, fill: c, ...L }),
        /* @__PURE__ */ jsx("rect", { x: 10, y: 8, width: 58, height: vh * 0.6, fill: "#e9eef2", ...Lt }),
        [0, 1, 2, 3].map((r) => /* @__PURE__ */ jsx("g", { children: [0, 1, 2].map((cc) => /* @__PURE__ */ jsx("rect", { x: 15 + cc * 17, y: 14 + r * (vh * 0.14), width: 10, height: vh * 0.09, fill: ["#d1543f", "#4a80c0", "#ecc94b"][(r + cc) % 3], ...Lt }, cc)) }, r)),
        /* @__PURE__ */ jsx("rect", { x: 74, y: 14, width: 18, height: 30, fill: "#2c2c30", ...Lt }),
        /* @__PURE__ */ jsx("rect", { x: 14, y: vh * 0.78, width: 50, height: vh * 0.1, fill: "#2c2c30", ...Lt })
      ] }));
    }
    case "bookshelf":
      return inBox(b, (vh) => {
        const colors = ["#d1543f", "#4a80c0", "#ecc94b", "#5f9e4f", "#8a63b8", "#e48a3c", "#ee9fb7", "#8a5a35"];
        return /* @__PURE__ */ jsxs("g", { children: [
          /* @__PURE__ */ jsx("rect", { x: 0, y: 0, width: 100, height: vh, fill: "#a8794e", ...L }),
          [0, 1, 2].map((r) => /* @__PURE__ */ jsx("rect", { x: 6, y: 6 + r * (vh - 12) / 3, width: 88, height: (vh - 12) / 3 - 6, fill: "#6e4a2c", ...Lt }, r)),
          Array.from({ length: pr.books }).map((_, i) => /* @__PURE__ */ jsx("rect", { x: 10 + i * 11, y: 6 + (vh - 12) / 3 - 6 - vh * 0.2 + 6, width: 9, height: vh * 0.2, fill: colors[i % colors.length], ...Lt }, i))
        ] });
      });
    case "bicycle": {
      const c = hex(pr.color);
      return inBox(b, (vh) => /* @__PURE__ */ jsxs("g", { children: [
        /* @__PURE__ */ jsx("circle", { cx: 22, cy: vh * 0.62, r: vh * 0.36, fill: "none", ...L }),
        /* @__PURE__ */ jsx("circle", { cx: 78, cy: vh * 0.62, r: vh * 0.36, fill: "none", ...L }),
        /* @__PURE__ */ jsx("path", { d: `M22 ${vh * 0.62} L40 ${vh * 0.2} H68 L78 ${vh * 0.62} M40 ${vh * 0.2} L50 ${vh * 0.62} L68 ${vh * 0.2} M22 ${vh * 0.62} H50`, fill: "none", stroke: c, strokeWidth: 3.5 }),
        /* @__PURE__ */ jsx("path", { d: `M36 ${vh * 0.12} H46 M68 ${vh * 0.2} L66 ${vh * 0.04} H74`, ...L })
      ] }));
    }
    case "bench": {
      const c = hex(pr.color);
      return inBox(b, (vh) => /* @__PURE__ */ jsxs("g", { children: [
        /* @__PURE__ */ jsx("rect", { x: 2, y: 0, width: 96, height: vh * 0.22, fill: c, ...L }),
        /* @__PURE__ */ jsx("rect", { x: 2, y: vh * 0.3, width: 96, height: vh * 0.2, fill: c, ...L }),
        /* @__PURE__ */ jsx("rect", { x: 0, y: vh * 0.5, width: 100, height: vh * 0.14, fill: c, ...L }),
        /* @__PURE__ */ jsx("path", { d: `M10 ${vh * 0.64} V${vh} M90 ${vh * 0.64} V${vh}`, stroke: INK, strokeWidth: 3 })
      ] }));
    }
    case "parasol": {
      const c = hex(pr.color);
      return inBox(b, (vh) => /* @__PURE__ */ jsxs("g", { children: [
        /* @__PURE__ */ jsx("path", { d: `M50 ${vh * 0.15} V${vh}`, stroke: "#8a5a35", strokeWidth: 3 }),
        /* @__PURE__ */ jsx("path", { d: `M2 ${vh * 0.3} Q50 ${-vh * 0.1} 98 ${vh * 0.3} Z`, fill: c, ...L }),
        /* @__PURE__ */ jsx("path", { d: `M26 ${vh * 0.3} Q50 ${-vh * 0.1} 50 ${vh * 0.3} M74 ${vh * 0.3} Q50 ${-vh * 0.1} 50 ${vh * 0.3}`, fill: "#fbfaf6", ...Lt })
      ] }));
    }
    case "tree": {
      const f = hex(pr.fruit);
      return inBox(b, (vh) => /* @__PURE__ */ jsxs("g", { children: [
        /* @__PURE__ */ jsx("path", { d: `M44 ${vh} L46 ${vh * 0.5} L54 ${vh * 0.5} L56 ${vh} Z`, fill: "#8a5a35", ...L }),
        /* @__PURE__ */ jsx("path", { d: `M50 ${vh * 0.58} Q4 ${vh * 0.6} 10 ${vh * 0.32} Q4 ${vh * 0.06} 40 ${vh * 0.06} Q60 ${-vh * 0.04} 80 ${vh * 0.1} Q100 ${vh * 0.3} 88 ${vh * 0.46} Q80 ${vh * 0.62} 50 ${vh * 0.58} Z`, fill: "#6aa85a", ...L }),
        [[28, 0.25], [50, 0.18], [70, 0.3], [40, 0.42], [64, 0.46], [20, 0.4]].map(([x, y]) => /* @__PURE__ */ jsx("circle", { cx: x, cy: vh * y, r: 4.5, fill: f, ...Lt }, `${x}${y}`))
      ] }));
    }
    case "cart":
      return inBox(b, (vh) => /* @__PURE__ */ jsxs("g", { children: [
        Array.from({ length: pr.items }).map((_, i) => /* @__PURE__ */ jsx("rect", { x: 24 + i * 15, y: vh * 0.1, width: 13, height: vh * 0.22, fill: ["#d1543f", "#ecc94b", "#4a80c0", "#5f9e4f"][i % 4], ...Lt }, i)),
        /* @__PURE__ */ jsx("path", { d: `M4 ${vh * 0.05} H16 L26 ${vh * 0.68} H86 L94 ${vh * 0.25} H20`, fill: "rgba(255,255,255,0.4)", ...L }),
        /* @__PURE__ */ jsx("path", { d: `M30 ${vh * 0.25} L34 ${vh * 0.68} M50 ${vh * 0.25} V${vh * 0.68} M70 ${vh * 0.25} L68 ${vh * 0.68} M22 ${vh * 0.46} H90`, ...Lt }),
        /* @__PURE__ */ jsx("circle", { cx: 32, cy: vh * 0.88, r: 6, fill: INK }),
        /* @__PURE__ */ jsx("circle", { cx: 80, cy: vh * 0.88, r: 6, fill: INK })
      ] }));
    case "dog": {
      const c = hex(pr.color);
      return inBox(b, (vh) => /* @__PURE__ */ jsxs("g", { fill: c, ...L, children: [
        /* @__PURE__ */ jsx("path", { d: `M22 ${vh * 0.35} H74 Q84 ${vh * 0.35} 84 ${vh * 0.55} V${vh * 0.62} H22 Z` }),
        /* @__PURE__ */ jsx("path", { d: `M26 ${vh * 0.6} V${vh} M38 ${vh * 0.6} V${vh} M64 ${vh * 0.6} V${vh} M76 ${vh * 0.6} V${vh}`, fill: "none", stroke: c === "#f6f3ec" ? INK : c, strokeWidth: 5 }),
        /* @__PURE__ */ jsx("path", { d: `M84 ${vh * 0.42} Q96 ${vh * 0.2} 92 ${vh * 0.1}`, fill: "none", strokeWidth: 3 }),
        /* @__PURE__ */ jsx("circle", { cx: 18, cy: vh * 0.3, r: vh * 0.2 }),
        /* @__PURE__ */ jsx("path", { d: `M10 ${vh * 0.18} Q4 ${vh * 0.4} 10 ${vh * 0.46} Q14 ${vh * 0.3} 14 ${vh * 0.2} Z` }),
        /* @__PURE__ */ jsx("circle", { cx: 14, cy: vh * 0.27, r: 1.6, fill: INK }),
        /* @__PURE__ */ jsx("circle", { cx: 4, cy: vh * 0.34, r: 2, fill: INK })
      ] }));
    }
    case "cat": {
      const c = hex(pr.color);
      return inBox(b, (vh) => /* @__PURE__ */ jsxs("g", { fill: c, ...L, children: [
        /* @__PURE__ */ jsx("path", { d: `M30 ${vh} Q20 ${vh * 0.5} 50 ${vh * 0.45} Q80 ${vh * 0.5} 72 ${vh} Z` }),
        /* @__PURE__ */ jsx("path", { d: `M72 ${vh * 0.95} Q96 ${vh * 0.9} 92 ${vh * 0.6}`, fill: "none", stroke: c === "#f6f3ec" ? INK : c, strokeWidth: 5 }),
        /* @__PURE__ */ jsx("circle", { cx: 50, cy: vh * 0.32, r: vh * 0.22 }),
        /* @__PURE__ */ jsx("path", { d: `M36 ${vh * 0.2} L38 ${vh * 0.02} L46 ${vh * 0.14} Z M64 ${vh * 0.2} L62 ${vh * 0.02} L54 ${vh * 0.14} Z` }),
        /* @__PURE__ */ jsx("circle", { cx: 44, cy: vh * 0.3, r: 1.6, fill: INK }),
        /* @__PURE__ */ jsx("circle", { cx: 56, cy: vh * 0.3, r: 1.6, fill: INK })
      ] }));
    }
    case "desk": {
      const c = hex(pr.color);
      return inBox(b, (vh) => /* @__PURE__ */ jsxs("g", { children: [
        /* @__PURE__ */ jsx("rect", { x: 0, y: 0, width: 100, height: vh * 0.16, fill: c, ...L }),
        /* @__PURE__ */ jsx("rect", { x: 4, y: vh * 0.16, width: 30, height: vh * 0.6, fill: c, ...L }),
        /* @__PURE__ */ jsx("path", { d: `M8 ${vh * 0.42} H30`, ...Lt }),
        /* @__PURE__ */ jsx("path", { d: `M92 ${vh * 0.16} V${vh} M8 ${vh * 0.76} V${vh}`, stroke: INK, strokeWidth: 2.4 })
      ] }));
    }
  }
}
function RoomShape({ r, speckle }) {
  const { x, y, w, h, floorTop, inset } = r;
  const top = y + inset * 0.7;
  const fontSize = Math.max(13, Math.min(20, h * 0.045));
  if (r.outdoor) {
    return /* @__PURE__ */ jsxs("g", { children: [
      /* @__PURE__ */ jsx("rect", { x, y, width: w, height: h, fill: r.wall }),
      /* @__PURE__ */ jsx(Cloud, { x: x + w * 0.18, y: y + h * 0.12, s: Math.max(1, h / 260), fill: "#fbfdff" }),
      /* @__PURE__ */ jsx(Cloud, { x: x + w * 0.62, y: y + h * 0.2, s: Math.max(0.8, h / 320), fill: "#fbfdff" }),
      /* @__PURE__ */ jsx("path", { d: `M${x} ${floorTop} H${x + w} V${y + h} H${x} Z`, fill: r.ground }),
      /* @__PURE__ */ jsx("path", { d: `M${x} ${floorTop} H${x + w} V${y + h} H${x} Z`, fill: `url(#${speckle})` }),
      /* @__PURE__ */ jsx("path", { d: `M${x} ${floorTop} H${x + w}`, ...L }),
      /* @__PURE__ */ jsxs("g", { children: [
        /* @__PURE__ */ jsx("path", { d: `M${x + 18} ${floorTop + 6} V${floorTop - fontSize * 2.2}`, stroke: "#6e4a2c", strokeWidth: 3 }),
        /* @__PURE__ */ jsx("rect", { x: x + 6, y: floorTop - fontSize * 3.3, width: fontSize * (r.name.length + 1.2), height: fontSize * 1.6, rx: 3, fill: "#c99a62", ...L }),
        /* @__PURE__ */ jsx("text", { x: x + 6 + fontSize * (r.name.length + 1.2) / 2, y: floorTop - fontSize * 2.1, fontSize, fontWeight: 800, textAnchor: "middle", fill: INK, children: r.name })
      ] }),
      /* @__PURE__ */ jsx("rect", { x, y, width: w, height: h, fill: "none", ...L })
    ] });
  }
  const shade = "rgba(60,40,30,0.07)";
  return /* @__PURE__ */ jsxs("g", { children: [
    /* @__PURE__ */ jsx("rect", { x, y, width: w, height: h, fill: r.wall }),
    /* @__PURE__ */ jsx("path", { d: `M${x} ${y} H${x + w} L${x + w - inset} ${top} H${x + inset} Z`, fill: "rgba(60,40,30,0.1)" }),
    /* @__PURE__ */ jsx("path", { d: `M${x} ${y} L${x + inset} ${top} V${floorTop} L${x} ${y + h} Z`, fill: shade }),
    /* @__PURE__ */ jsx("path", { d: `M${x + w} ${y} L${x + w - inset} ${top} V${floorTop} L${x + w} ${y + h} Z`, fill: shade }),
    /* @__PURE__ */ jsx("path", { d: `M${x + inset} ${floorTop} H${x + w - inset} L${x + w} ${y + h} H${x} Z`, fill: "#e8e2d8" }),
    /* @__PURE__ */ jsx("path", { d: `M${x + inset} ${floorTop} H${x + w - inset} L${x + w} ${y + h} H${x} Z`, fill: `url(#${speckle})` }),
    /* @__PURE__ */ jsx("rect", { x: x + inset, y: floorTop - 6, width: w - inset * 2, height: 6, fill: "rgba(60,40,30,0.12)" }),
    /* @__PURE__ */ jsx("path", { d: `M${x + inset} ${top} H${x + w - inset} V${floorTop} H${x + inset} Z M${x} ${y} L${x + inset} ${top} M${x + w} ${y} L${x + w - inset} ${top} M${x} ${y + h} L${x + inset} ${floorTop} M${x + w} ${y + h} L${x + w - inset} ${floorTop}`, fill: "none", ...Lt }),
    /* @__PURE__ */ jsx("path", { d: `M${x + w / 2} ${y} V${top + h * 0.03}`, ...Lt }),
    /* @__PURE__ */ jsx("path", { d: `M${x + w / 2 - h * 0.04} ${top + h * 0.055} Q${x + w / 2} ${top + h * 5e-3} ${x + w / 2 + h * 0.04} ${top + h * 0.055} Z`, fill: "#f2e7c4", ...Lt }),
    /* @__PURE__ */ jsx("rect", { x: x + w - inset - 22, y: floorTop - h * 0.2, width: 9, height: 13, rx: 1.5, fill: "#f6f3ec", ...Lt }),
    /* @__PURE__ */ jsx("rect", { x: x + inset + 8, y: top + 6, width: fontSize * (r.name.length + 1.2), height: fontSize * 1.6, rx: 3, fill: "#33533f", ...L }),
    /* @__PURE__ */ jsx("text", { x: x + inset + 8 + fontSize * (r.name.length + 1.2) / 2, y: top + 6 + fontSize * 1.15, fontSize, fontWeight: 800, textAnchor: "middle", fill: "#f6f3ec", children: r.name }),
    /* @__PURE__ */ jsx("rect", { x, y, width: w, height: h, fill: "none", ...L })
  ] });
}
export function cropAround(scene, boxes, pad = 40) {
  if (!boxes.length) return null;
  const x1 = Math.max(0, Math.min(...boxes.map((b) => b.x)) - pad);
  const y1 = Math.max(0, Math.min(...boxes.map((b) => b.y)) - pad);
  const x2 = Math.min(scene.w, Math.max(...boxes.map((b) => b.x + b.w)) + pad);
  const y2 = Math.min(scene.h, Math.max(...boxes.map((b) => b.y + b.h)) + pad);
  return { x: x1, y: y1, w: x2 - x1, h: y2 - y1 };
}
export function MemorySceneView({ scene, focus, crop, className }) {
  const { w, h } = scene;
  const vb = crop ? `${crop.x.toFixed(1)} ${crop.y.toFixed(1)} ${crop.w.toFixed(1)} ${crop.h.toFixed(1)}` : `0 0 ${w} ${h}`;
  const speckle = "ink-speckle";
  const patternColors = [...new Set(scene.people.filter((p) => p.outfit === "patient").map((p) => p.top))];
  return /* @__PURE__ */ jsxs("svg", { viewBox: vb, className: "ink-scene " + (className ?? ""), role: "img", "aria-label": "외울 그림", style: { fontFamily: "'Pretendard', 'Noto Sans KR', sans-serif" }, children: [
    /* @__PURE__ */ jsx("style", { children: INK_CSS }),
    /* @__PURE__ */ jsxs("defs", { children: [
      /* @__PURE__ */ jsxs("pattern", { id: speckle, width: 22, height: 22, patternUnits: "userSpaceOnUse", children: [
        /* @__PURE__ */ jsx("circle", { cx: 3, cy: 4, r: 0.9, fill: "rgba(60,50,40,0.35)" }),
        /* @__PURE__ */ jsx("circle", { cx: 14, cy: 9, r: 0.7, fill: "rgba(60,50,40,0.3)" }),
        /* @__PURE__ */ jsx("circle", { cx: 8, cy: 16, r: 0.8, fill: "rgba(60,50,40,0.3)" }),
        /* @__PURE__ */ jsx("circle", { cx: 19, cy: 19, r: 0.6, fill: "rgba(60,50,40,0.25)" }),
        /* @__PURE__ */ jsx("circle", { cx: 17, cy: 2, r: 0.5, fill: "rgba(60,50,40,0.25)" })
      ] }),
      patternColors.map((c) => /* @__PURE__ */ jsxs("pattern", { id: `chk-${c}`, width: 10, height: 10, patternUnits: "userSpaceOnUse", children: [
        /* @__PURE__ */ jsx("rect", { width: 10, height: 10, fill: "#e3ebf0" }),
        /* @__PURE__ */ jsx("path", { d: "M0 0 H10 M0 0 V10", stroke: hex(c), strokeWidth: 2.2, opacity: 0.85 })
      ] }, c))
    ] }),
    /* @__PURE__ */ jsx("rect", { x: 0, y: 0, width: w, height: h, fill: "#d8b8ae" }),
    scene.rooms.map((r, i) => /* @__PURE__ */ jsx(RoomShape, { r, speckle }, i)),
    scene.props.filter((p) => p.wall).map((p, i) => /* @__PURE__ */ jsx(PropShape, { pr: p }, `w${i}`)),
    scene.props.filter((p) => !p.wall).map((p, i) => /* @__PURE__ */ jsx(PropShape, { pr: p }, `f${i}`)),
    scene.people.map((p) => /* @__PURE__ */ jsx(PersonShape, { p }, p.id)),
    /* @__PURE__ */ jsx("rect", { x: 1, y: 1, width: w - 2, height: h - 2, fill: "none", stroke: INK, strokeWidth: 3 }),
    focus?.map((b, i) => /* @__PURE__ */ jsx("rect", { x: b.x - 6, y: b.y - 6, width: b.w + 12, height: b.h + 12, rx: 12, fill: "rgba(250,204,21,0.1)", stroke: "#e8890c", strokeWidth: 4, strokeDasharray: "14 9", children: /* @__PURE__ */ jsx("animate", { attributeName: "stroke-dashoffset", from: "0", to: "46", dur: "1.2s", repeatCount: "indefinite" }) }, i))
  ] });
}
