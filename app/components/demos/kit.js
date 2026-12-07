import { jsx, jsxs } from "../../../vendor/react.js";
export const C = {
  fg: "var(--foreground)",
  muted: "var(--muted-foreground)",
  card: "var(--card)",
  bg: "var(--background)",
  border: "var(--border)",
  primary: "var(--primary)",
  accent: "var(--accent)",
  ok: "#10b981",
  bad: "#f43f5e"
};
export const clamp01 = (x) => x < 0 ? 0 : x > 1 ? 1 : x;
export const seg = (t, start, dur) => clamp01((t - start) / dur);
export const easeOut = (x) => 1 - (1 - x) * (1 - x) * (1 - x);
export const easeInOut = (x) => x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
export const lerp = (a, b, k) => a + (b - a) * k;
export const pop = (x) => x <= 0 ? 0 : x >= 1 ? 1 : x < 0.6 ? easeOut(x / 0.6) * 1.15 : 1.15 - 0.15 * ((x - 0.6) / 0.4);
export function Tap({ x, y, t, at, size = 1 }) {
  const d = t - at;
  if (d < -450 || d > 700) return null;
  const approach = easeOut(seg(t, at - 450, 400));
  const press = d >= 0 && d < 180;
  const ripple = seg(t, at, 600);
  const fade = 1 - seg(t, at + 450, 250);
  return /* @__PURE__ */ jsxs("g", { style: { pointerEvents: "none" }, opacity: fade, children: [
    d >= 0 && /* @__PURE__ */ jsx("circle", { cx: x, cy: y, r: 6 + 22 * ripple * size, fill: "none", stroke: C.accent, strokeWidth: 3 * (1 - ripple), opacity: 1 - ripple }),
    /* @__PURE__ */ jsx(
      "text",
      {
        x: x + 4 + (1 - approach) * 30,
        y: y + 26 * size + (1 - approach) * 30 + (press ? 3 : 0),
        fontSize: 30 * size,
        textAnchor: "middle",
        opacity: approach,
        style: { filter: "drop-shadow(0 2px 2px rgba(0,0,0,.35))" },
        children: "👆"
      }
    )
  ] });
}
export function FloatText({ x, y, t, at, text, color = C.ok, size = 22 }) {
  const k = seg(t, at, 1400);
  if (t < at) return null;
  return /* @__PURE__ */ jsx(
    "text",
    {
      x,
      y: y - 26 * easeOut(k),
      fontSize: size * pop(seg(t, at, 350)),
      fontWeight: 900,
      textAnchor: "middle",
      fill: color,
      opacity: k > 0.75 ? 1 - (k - 0.75) / 0.25 : 1,
      stroke: C.card,
      strokeWidth: 4,
      paintOrder: "stroke",
      children: text
    }
  );
}
export function Stamp({ x, y, t, at, ok = true, r = 16 }) {
  if (t < at) return null;
  const s = pop(seg(t, at, 320));
  return /* @__PURE__ */ jsxs("g", { transform: `translate(${x} ${y}) scale(${s})`, children: [
    /* @__PURE__ */ jsx("circle", { r, fill: ok ? C.ok : C.bad, stroke: "#fff", strokeWidth: 2.5 }),
    ok ? /* @__PURE__ */ jsx("path", { d: `M${-r * 0.45} 0 L${-r * 0.1} ${r * 0.38} L${r * 0.5} ${-r * 0.4}`, fill: "none", stroke: "#fff", strokeWidth: r * 0.22, strokeLinecap: "round", strokeLinejoin: "round" }) : /* @__PURE__ */ jsx("path", { d: `M${-r * 0.38} ${-r * 0.38} L${r * 0.38} ${r * 0.38} M${r * 0.38} ${-r * 0.38} L${-r * 0.38} ${r * 0.38}`, stroke: "#fff", strokeWidth: r * 0.22, strokeLinecap: "round" })
  ] });
}
export function Svg({ w = 480, h = 270, children }) {
  return /* @__PURE__ */ jsx("svg", { viewBox: `0 0 ${w} ${h}`, className: "absolute inset-0 h-full w-full select-none", fontFamily: "inherit", "aria-hidden": "true", children });
}
