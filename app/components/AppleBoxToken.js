import { jsx, jsxs } from "../../vendor/react.js";
export const THEMES = [
  { key: "avocado", label: "아보카도", desc: "고소한 초록 아보카도", board: "bg-[#f1efdc] dark:bg-[#2c2f1f]", sel: "#2563eb", ink: "#2f3a12", preview: [3, 7] },
  { key: "mix", label: "과일 모음", desc: "숫자마다 다른 과일", board: "bg-[#eef6e4] dark:bg-[#243320]", sel: "#2563eb", ink: "#4a2c1a", preview: [1, 4, 9] },
  { key: "planet", label: "우주 행성", desc: "반짝이는 별나라", board: "bg-[#1b1f3b]", sel: "#7dd3fc", ink: "#1e1b4b", preview: [3, 7] }
];
const PLANET_COLOR = "#8b93f5";
const NUM = (v, ink, y = 26, size = 17) => /* @__PURE__ */ jsx("text", { x: "20", y, textAnchor: "middle", fontSize: size, fontWeight: "900", fill: "#fff", stroke: ink, strokeWidth: "2.4", paintOrder: "stroke", strokeLinejoin: "round", children: v });
const Leaf = ({ x, y, rot = 0, s = 1 }) => /* @__PURE__ */ jsx("path", { d: "M0 0 Q6 -9 13 -4 Q8 4 0 0Z", fill: "#4ade80", stroke: "#15803d", strokeWidth: "1.1", strokeLinejoin: "round", transform: `translate(${x} ${y}) rotate(${rot}) scale(${s})` });
const Shine = ({ x, y }) => /* @__PURE__ */ jsx("ellipse", { cx: x, cy: y, rx: "3.8", ry: "2.3", fill: "#fff", opacity: "0.4", transform: `rotate(-35 ${x} ${y})` });
function MixFruit({ v, lit, ink }) {
  const f = lit ? { filter: "brightness(1.12)" } : void 0;
  switch (v) {
    case 1:
      return /* @__PURE__ */ jsxs("g", { children: [
        /* @__PURE__ */ jsx("path", { d: "M20 12 Q22 6 28 3", stroke: "#4d7c0f", strokeWidth: "2.2", fill: "none", strokeLinecap: "round" }),
        /* @__PURE__ */ jsx(Leaf, { x: 26, y: 5, rot: -10, s: 0.9 }),
        /* @__PURE__ */ jsx("circle", { cx: "20", cy: "24", r: "13", fill: "#c81e3a", stroke: ink, strokeWidth: "1.8", style: f }),
        /* @__PURE__ */ jsx(Shine, { x: 14, y: 17 }),
        NUM(v, ink, 29.8)
      ] });
    case 2:
      return /* @__PURE__ */ jsxs("g", { children: [
        /* @__PURE__ */ jsx("circle", { cx: "20", cy: "22.5", r: "14", fill: "#fb923c", stroke: ink, strokeWidth: "1.8", style: f }),
        /* @__PURE__ */ jsx("circle", { cx: "20", cy: "9.5", r: "2", fill: "#15803d" }),
        /* @__PURE__ */ jsx(Leaf, { x: 21, y: 9, rot: -20, s: 0.9 }),
        /* @__PURE__ */ jsx(Shine, { x: 13.5, y: 15.5 }),
        NUM(v, ink, 28.5)
      ] });
    case 3:
      return /* @__PURE__ */ jsxs("g", { children: [
        /* @__PURE__ */ jsx("path", { d: "M3 21 L8 17 M37 21 L32 17", stroke: ink, strokeWidth: "1.6" }),
        /* @__PURE__ */ jsx("ellipse", { cx: "20", cy: "22", rx: "16", ry: "12.5", fill: "#fde047", stroke: ink, strokeWidth: "1.8", style: f }),
        /* @__PURE__ */ jsx("path", { d: "M2.5 21.5 L8 18.5 L8 24.5Z M37.5 21.5 L32 18.5 L32 24.5Z", fill: "#fde047", stroke: ink, strokeWidth: "1.4", strokeLinejoin: "round" }),
        /* @__PURE__ */ jsx(Leaf, { x: 21, y: 10, rot: -25, s: 0.9 }),
        /* @__PURE__ */ jsx(Shine, { x: 13, y: 16.5 }),
        NUM(v, ink, 28)
      ] });
    case 4:
      return /* @__PURE__ */ jsxs("g", { children: [
        /* @__PURE__ */ jsx("circle", { cx: "20", cy: "21", r: "15", fill: "#a16207", stroke: ink, strokeWidth: "1.8", style: f }),
        /* @__PURE__ */ jsx("circle", { cx: "20", cy: "21", r: "12", fill: "#84cc16" }),
        /* @__PURE__ */ jsx("circle", { cx: "20", cy: "21", r: "12", fill: "none", stroke: "#bef264", strokeWidth: "1.2", strokeDasharray: "1.5 3" }),
        NUM(v, ink, 27)
      ] });
    case 5:
      return /* @__PURE__ */ jsxs("g", { children: [
        /* @__PURE__ */ jsx("path", { d: "M20 5 Q21 2 24 1.5", stroke: "#6b4423", strokeWidth: "2", fill: "none", strokeLinecap: "round" }),
        /* @__PURE__ */ jsx("path", { d: "M20 6 C14 6 13 13 10 18 C6 24 6 34 20 36 C34 34 34 24 30 18 C27 13 26 6 20 6Z", fill: "#a3e635", stroke: ink, strokeWidth: "1.8", strokeLinejoin: "round", style: f }),
        /* @__PURE__ */ jsx(Shine, { x: 14, y: 22 }),
        NUM(v, ink, 29)
      ] });
    case 6:
      return /* @__PURE__ */ jsxs("g", { children: [
        /* @__PURE__ */ jsx("path", { d: "M20 9 Q20 5 24 3", stroke: "#6b4423", strokeWidth: "2", fill: "none", strokeLinecap: "round" }),
        /* @__PURE__ */ jsx(Leaf, { x: 22, y: 5, rot: -5, s: 0.95 }),
        /* @__PURE__ */ jsx("circle", { cx: "20", cy: "23", r: "13.5", fill: "#8b5cf6", stroke: ink, strokeWidth: "1.8", style: f }),
        /* @__PURE__ */ jsx(Shine, { x: 14, y: 16 }),
        NUM(v, ink, 29)
      ] });
    case 7:
      return /* @__PURE__ */ jsxs("g", { children: [
        /* @__PURE__ */ jsx("circle", { cx: "20", cy: "21", r: "15", fill: "#22c55e", stroke: ink, strokeWidth: "1.8", style: f }),
        /* @__PURE__ */ jsx("path", { d: "M20 6 Q15 21 20 36 M11 9 Q5 21 11 33 M29 9 Q35 21 29 33", stroke: "#15803d", strokeWidth: "2", fill: "none", strokeLinecap: "round", opacity: "0.8" }),
        NUM(v, ink, 27)
      ] });
    case 8:
      return /* @__PURE__ */ jsxs("g", { children: [
        /* @__PURE__ */ jsx("circle", { cx: "20", cy: "22", r: "14", fill: "#4f6df5", stroke: ink, strokeWidth: "1.8", style: f }),
        /* @__PURE__ */ jsx("path", { d: "M20 8 L22.5 11.5 L18 11.5 Z M15.5 9.5 L19 11.5 L15 13 Z M24.5 9.5 L25 13 L21 11.5 Z", fill: "#1e3a8a", stroke: "#1e3a8a", strokeWidth: "1", strokeLinejoin: "round" }),
        /* @__PURE__ */ jsx(Shine, { x: 13.5, y: 16.5 }),
        NUM(v, ink, 28.5)
      ] });
    default:
      return /* @__PURE__ */ jsx(Peach, { v, lit, ink });
  }
}
function Peach({ v, lit, ink }) {
  return /* @__PURE__ */ jsxs("g", { children: [
    /* @__PURE__ */ jsx("path", { d: "M20 11 C10 6 2 14 5 24 C8 33 15 36.5 20 36.5 C25 36.5 32 33 35 24 C38 14 30 6 20 11Z", fill: lit ? "#ffb4a2" : "#ff9a8b", stroke: ink, strokeWidth: "1.8", strokeLinejoin: "round" }),
    /* @__PURE__ */ jsx("path", { d: "M26 9 C33 11 36 18 34 26 C31 33 26 35.5 22 36 C30 31 31 18 26 9Z", fill: "#ff6f6f", opacity: "0.5" }),
    /* @__PURE__ */ jsx("path", { d: "M20 11 Q17 20 20 36", stroke: "#e8736a", strokeWidth: "1.2", fill: "none", opacity: "0.55" }),
    /* @__PURE__ */ jsx("path", { d: "M20 11 Q21 6 25 4", stroke: "#6b4423", strokeWidth: "2", fill: "none", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx(Leaf, { x: 22, y: 7, rot: -15, s: 1.05 }),
    /* @__PURE__ */ jsx(Shine, { x: 12.5, y: 18 }),
    NUM(v, ink, 28)
  ] });
}
function Avocado({ v, lit, ink }) {
  return /* @__PURE__ */ jsxs("g", { children: [
    /* @__PURE__ */ jsx("path", { d: "M20 2.5 C14 2.5 12 11 9 17 C5 24 6 36.5 20 37.5 C34 36.5 35 24 31 17 C28 11 26 2.5 20 2.5Z", fill: lit ? "#4d7c0f" : "#3f6212", stroke: ink, strokeWidth: "1.8", strokeLinejoin: "round" }),
    /* @__PURE__ */ jsx("path", { d: "M20 6.5 C15.5 6.5 14 13 11.8 18 C9 24 9.5 33.5 20 34 C30.5 33.5 31 24 28.2 18 C26 13 24.5 6.5 20 6.5Z", fill: lit ? "#ecfccb" : "#d9f99d" }),
    /* @__PURE__ */ jsx("path", { d: "M20 6.5 C15.5 6.5 14 13 11.8 18 C9 24 9.5 33.5 20 34 C30.5 33.5 31 24 28.2 18 C26 13 24.5 6.5 20 6.5Z", fill: "none", stroke: "#a3e635", strokeWidth: "1.4" }),
    /* @__PURE__ */ jsx("circle", { cx: "20", cy: "26", r: "8.8", fill: "#92400e", stroke: "#5b2a0e", strokeWidth: "1.5" }),
    /* @__PURE__ */ jsx("ellipse", { cx: "16.5", cy: "21.8", rx: "2.6", ry: "1.5", fill: "#fff", opacity: "0.3", transform: "rotate(-35 16.5 21.8)" }),
    NUM(v, "#4a2c1a", 31.4, 15)
  ] });
}
export function TokenBody({ theme, v, lit = false }) {
  const t = THEMES.find((x) => x.key === theme);
  if (theme === "planet") {
    return /* @__PURE__ */ jsxs("g", { children: [
      /* @__PURE__ */ jsx("ellipse", { cx: "20", cy: "20", rx: "19", ry: "6.5", transform: "rotate(-22 20 20)", fill: "none", stroke: "#fde68a", strokeWidth: "2.6" }),
      /* @__PURE__ */ jsx("circle", { cx: "20", cy: "20", r: "13.5", fill: PLANET_COLOR, stroke: t.ink, strokeWidth: "1.8", style: lit ? { filter: "brightness(1.15)" } : void 0 }),
      /* @__PURE__ */ jsx(Shine, { x: 14.5, y: 13.5 }),
      NUM(v, t.ink, 25.8)
    ] });
  }
  if (theme === "mix") return /* @__PURE__ */ jsx(MixFruit, { v: Math.max(1, Math.min(9, v)), lit, ink: t.ink });
  return /* @__PURE__ */ jsx(Avocado, { v, lit, ink: t.ink });
}
export function TokenSvg({ theme, v, lit = false, gone = false }) {
  return /* @__PURE__ */ jsx("div", { className: "flex items-center justify-center p-[5%]", children: /* @__PURE__ */ jsx("svg", { viewBox: "0 0 40 40", className: `h-full w-full transition-all duration-300 ${gone ? "scale-50 opacity-0" : lit ? "scale-110" : ""}`, "aria-hidden": "true", children: !gone && /* @__PURE__ */ jsx(TokenBody, { theme, v, lit }) }) });
}
export function TokenG({ theme, v, x, y, size, lit = false }) {
  return /* @__PURE__ */ jsx("g", { transform: `translate(${x} ${y}) scale(${size / 40})`, children: /* @__PURE__ */ jsx(TokenBody, { theme, v, lit }) });
}
