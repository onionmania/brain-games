import { Fragment, jsx, jsxs } from "../../../vendor/react.js";
const hz = (cols, weights) => (w, h) => {
  const ws = weights ?? cols.map(() => 1);
  const sum = ws.reduce((a, b) => a + b, 0);
  let y = 0;
  return cols.map((c, i) => {
    const hh = h * ws[i] / sum;
    const el = /* @__PURE__ */ jsx("rect", { x: 0, y, width: w, height: hh + 0.5, fill: c }, i);
    y += hh;
    return el;
  });
};
const vt = (cols) => (w, h) => cols.map((c, i) => /* @__PURE__ */ jsx("rect", { x: w * i / cols.length, y: 0, width: w / cols.length + 0.5, height: h, fill: c }, i));
const nordic = (bg, cross) => (w, h) => /* @__PURE__ */ jsxs(Fragment, { children: [
  /* @__PURE__ */ jsx("rect", { width: w, height: h, fill: bg }),
  /* @__PURE__ */ jsx("rect", { x: w * 0.3, y: 0, width: w * 0.13, height: h, fill: cross }),
  /* @__PURE__ */ jsx("rect", { x: 0, y: h * 0.4, width: w, height: h * 0.2, fill: cross })
] });
export const DEMO_FLAGS = {
  jp: (w, h) => /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx("rect", { width: w, height: h, fill: "#fff" }),
    /* @__PURE__ */ jsx("circle", { cx: w / 2, cy: h / 2, r: h * 0.3, fill: "#bc002d" })
  ] }),
  fr: vt(["#0055a4", "#fff", "#ef4135"]),
  it: vt(["#009246", "#fff", "#ce2b37"]),
  be: vt(["#000", "#fdda24", "#ef3340"]),
  ng: vt(["#008751", "#fff", "#008751"]),
  de: hz(["#000", "#dd0000", "#ffce00"]),
  ua: hz(["#0057b7", "#ffd700"]),
  pl: hz(["#fff", "#dc143c"]),
  at: hz(["#ed2939", "#fff", "#ed2939"]),
  nl: hz(["#ae1c28", "#fff", "#21468b"]),
  hu: hz(["#ce2939", "#fff", "#477050"]),
  ee: hz(["#0072ce", "#000", "#fff"]),
  lt: hz(["#fdb913", "#006a44", "#c1272d"]),
  co: hz(["#fcd116", "#003893", "#ce1126"], [2, 1, 1]),
  th: hz(["#a51931", "#f4f5f8", "#2d2a4a", "#f4f5f8", "#a51931"], [1, 1, 2, 1, 1]),
  se: nordic("#006aa7", "#fecc00"),
  dk: nordic("#c8102e", "#fff"),
  ch: (w, h) => /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx("rect", { width: w, height: h, fill: "#da291c" }),
    /* @__PURE__ */ jsx("rect", { x: w / 2 - h * 0.09, y: h * 0.2, width: h * 0.18, height: h * 0.6, fill: "#fff" }),
    /* @__PURE__ */ jsx("rect", { x: w / 2 - h * 0.3, y: h * 0.41, width: h * 0.6, height: h * 0.18, fill: "#fff" })
  ] })
};
export function DemoFlag({ code, x, y, w, h = w * 2 / 3, opacity = 1 }) {
  return /* @__PURE__ */ jsxs("g", { transform: `translate(${x} ${y})`, opacity, children: [
    DEMO_FLAGS[code](w, h),
    /* @__PURE__ */ jsx("rect", { width: w, height: h, fill: "none", stroke: "rgba(0,0,0,.25)", strokeWidth: 1 })
  ] });
}
