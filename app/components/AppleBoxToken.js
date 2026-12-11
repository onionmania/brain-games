import { jsx, jsxs } from "../../vendor/react.js";
export const THEMES = [
  { key: "fruit", label: "딸기", desc: "새콤달콤 과일", board: "bg-[#dff3d4] dark:bg-[#24381f]", sel: "#2563eb", ink: "#7f1d1d" },
  { key: "planet", label: "우주 행성", desc: "반짝이는 별나라", board: "bg-[#1b1f3b]", sel: "#7dd3fc", ink: "#1e1b4b" },
  { key: "candy", label: "사탕", desc: "알록달록 사탕 상자", board: "bg-[#fde7ef] dark:bg-[#3a2230]", sel: "#2563eb", ink: "#5b2a3f" }
];
const PLANET = ["#f87171", "#fb923c", "#facc15", "#4ade80", "#2dd4bf", "#60a5fa", "#a78bfa", "#f472b6", "#94a3b8"];
const CANDY = ["#ff8fab", "#ffb347", "#ffe66d", "#8be28b", "#6ee7d7", "#7fb8ff", "#b69cff", "#ff9be0", "#ff7a7a"];
const NUM = (v, theme, y = 26) => /* @__PURE__ */ jsx("text", { x: "20", y, textAnchor: "middle", fontSize: "17", fontWeight: "900", fill: "#fff", stroke: theme.ink, strokeWidth: "2.4", paintOrder: "stroke", strokeLinejoin: "round", children: v });
export function TokenBody({ theme, v, lit = false }) {
  const t = THEMES.find((x) => x.key === theme);
  const idx = Math.max(0, Math.min(8, v - 1));
  if (theme === "planet") {
    const c = PLANET[idx];
    return /* @__PURE__ */ jsxs("g", { children: [
      /* @__PURE__ */ jsx("ellipse", { cx: "20", cy: "20", rx: "19", ry: "6.5", transform: "rotate(-22 20 20)", fill: "none", stroke: "#fde68a", strokeWidth: "2.6" }),
      /* @__PURE__ */ jsx("circle", { cx: "20", cy: "20", r: "13.5", fill: c, stroke: t.ink, strokeWidth: "1.8", style: lit ? { filter: "brightness(1.15)" } : void 0 }),
      /* @__PURE__ */ jsx("ellipse", { cx: "14.5", cy: "13.5", rx: "4", ry: "2.4", fill: "#fff", opacity: "0.4", transform: "rotate(-35 14.5 13.5)" }),
      NUM(v, t, 25.8)
    ] });
  }
  if (theme === "candy") {
    const c = CANDY[idx];
    return /* @__PURE__ */ jsxs("g", { children: [
      /* @__PURE__ */ jsx("path", { d: "M9 20 L1.5 12.5 L1.5 27.5 Z", fill: c, stroke: t.ink, strokeWidth: "1.5", strokeLinejoin: "round" }),
      /* @__PURE__ */ jsx("path", { d: "M31 20 L38.5 12.5 L38.5 27.5 Z", fill: c, stroke: t.ink, strokeWidth: "1.5", strokeLinejoin: "round" }),
      /* @__PURE__ */ jsx("circle", { cx: "20", cy: "20", r: "13", fill: c, stroke: t.ink, strokeWidth: "1.8", style: lit ? { filter: "brightness(1.12)" } : void 0 }),
      /* @__PURE__ */ jsx("path", { d: "M10.5 13 Q13.5 9.5 18.5 8.5", stroke: "#fff", strokeWidth: "2", fill: "none", strokeLinecap: "round", opacity: "0.7" }),
      /* @__PURE__ */ jsx("path", { d: "M29.5 27 Q26.5 30.5 21.5 31.5", stroke: "#fff", strokeWidth: "2", fill: "none", strokeLinecap: "round", opacity: "0.5" }),
      NUM(v, t, 25.8)
    ] });
  }
  return /* @__PURE__ */ jsxs("g", { children: [
    /* @__PURE__ */ jsx("path", { d: "M20 36.5 C9 30 5 21 7.5 14.5 C10 10 15 10 20 11.5 C25 10 30 10 32.5 14.5 C35 21 31 30 20 36.5Z", fill: lit ? "#ff5a5f" : "#e5383b", stroke: t.ink, strokeWidth: "1.7", strokeLinejoin: "round" }),
    /* @__PURE__ */ jsx("path", { d: "M20 12.5 L13.5 6.5 L18.3 8.3 L20 3.5 L21.7 8.3 L26.5 6.5 Z", fill: "#4ade80", stroke: "#15803d", strokeWidth: "1.2", strokeLinejoin: "round" }),
    [[10.5, 18.5], [29.5, 18.5], [11.5, 26], [28.5, 26], [20, 33]].map(([x, y], i) => /* @__PURE__ */ jsx("ellipse", { cx: x, cy: y, rx: "1", ry: "1.5", fill: "#fde68a" }, i)),
    NUM(v, t, 26)
  ] });
}
export function TokenSvg({ theme, v, lit = false, gone = false }) {
  return /* @__PURE__ */ jsx("div", { className: "flex items-center justify-center p-[5%]", children: /* @__PURE__ */ jsx("svg", { viewBox: "0 0 40 40", className: `h-full w-full transition-all duration-300 ${gone ? "scale-50 opacity-0" : lit ? "scale-110" : ""}`, "aria-hidden": "true", children: !gone && /* @__PURE__ */ jsx(TokenBody, { theme, v, lit }) }) });
}
export function TokenG({ theme, v, x, y, size, lit = false }) {
  return /* @__PURE__ */ jsx("g", { transform: `translate(${x} ${y}) scale(${size / 40})`, children: /* @__PURE__ */ jsx(TokenBody, { theme, v, lit }) });
}
