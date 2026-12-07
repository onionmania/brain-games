import { Fragment, jsx, jsxs } from "../../../vendor/react.js";
import { WORLD } from "./geo-data.js";
import { C, FloatText, Stamp, Svg, Tap, easeInOut, lerp, seg } from "./kit.js";
const G = { x: 150, y: 135, r: 112 };
const TARGET = "BR";
const CHOICES = ["영국", "아르헨티나", "브라질", "남아프리카 공화국"];
const ANSWER = 2;
const D2R = Math.PI / 180;
function project(lon, lat, lon0, lat0) {
  const l = lon * D2R;
  const p = lat * D2R;
  const l0 = lon0 * D2R;
  const p0 = lat0 * D2R;
  const cosc = Math.sin(p0) * Math.sin(p) + Math.cos(p0) * Math.cos(p) * Math.cos(l - l0);
  let x = Math.cos(p) * Math.sin(l - l0);
  let y = Math.cos(p0) * Math.sin(p) - Math.sin(p0) * Math.cos(p) * Math.cos(l - l0);
  if (cosc < 0) {
    const k = 1 / (Math.hypot(x, y) || 1);
    x *= k;
    y *= k;
  }
  return { x: G.x + x * G.r, y: G.y - y * G.r, vis: cosc >= 0 };
}
function Globe({ lon0, lat0, hi }) {
  const paths = WORLD.map((c) => {
    let d = "";
    let any = false;
    for (const r of c.r) {
      let seg2 = "";
      for (let i = 0; i < r.length; i += 2) {
        const q = project(r[i] / 10, r[i + 1] / 10, lon0, lat0);
        if (q.vis) any = true;
        seg2 += (i === 0 ? "M" : "L") + q.x.toFixed(1) + " " + q.y.toFixed(1);
      }
      d += seg2 + "Z";
    }
    return { iso: c.iso, d: any ? d : "" };
  });
  const grid = [];
  for (let lon = -180; lon < 180; lon += 30) {
    let s = "";
    for (let lat = -90; lat <= 90; lat += 10) {
      const q = project(lon, lat, lon0, lat0);
      s += (s && q.vis ? "L" : "M") + q.x.toFixed(1) + " " + q.y.toFixed(1);
    }
    grid.push(s);
  }
  return /* @__PURE__ */ jsxs("g", { children: [
    /* @__PURE__ */ jsxs("defs", { children: [
      /* @__PURE__ */ jsx("clipPath", { id: "geClip", children: /* @__PURE__ */ jsx("circle", { cx: G.x, cy: G.y, r: G.r }) }),
      /* @__PURE__ */ jsxs("radialGradient", { id: "geShade", cx: "35%", cy: "30%", r: "75%", children: [
        /* @__PURE__ */ jsx("stop", { offset: "0%", stopColor: "#fff", stopOpacity: 0.35 }),
        /* @__PURE__ */ jsx("stop", { offset: "100%", stopColor: "#000", stopOpacity: 0.25 })
      ] })
    ] }),
    /* @__PURE__ */ jsx("circle", { cx: G.x, cy: G.y, r: G.r, fill: "#5fa8e0" }),
    /* @__PURE__ */ jsxs("g", { clipPath: "url(#geClip)", children: [
      grid.map((d, i) => /* @__PURE__ */ jsx("path", { d, fill: "none", stroke: "#fff", strokeOpacity: 0.25, strokeWidth: 0.7 }, i)),
      paths.map(
        (p) => p.d ? /* @__PURE__ */ jsx("path", { d: p.d, fill: p.iso === hi ? "#fde047" : "#e7efe0", stroke: p.iso === hi ? "#b45309" : "#94a3b8", strokeWidth: p.iso === hi ? 1.5 : 0.5 }, p.iso + p.d.length) : null
      )
    ] }),
    /* @__PURE__ */ jsx("circle", { cx: G.x, cy: G.y, r: G.r, fill: "url(#geShade)" })
  ] });
}
function BrFlag({ x, y, w }) {
  const h = w * 0.7;
  return /* @__PURE__ */ jsxs("g", { transform: `translate(${x} ${y})`, children: [
    /* @__PURE__ */ jsx("rect", { width: w, height: h, fill: "#009b3a" }),
    /* @__PURE__ */ jsx("path", { d: `M${w / 2} ${h * 0.1} L${w * 0.92} ${h / 2} L${w / 2} ${h * 0.9} L${w * 0.08} ${h / 2} Z`, fill: "#fedf00" }),
    /* @__PURE__ */ jsx("circle", { cx: w / 2, cy: h / 2, r: h * 0.24, fill: "#002776" }),
    /* @__PURE__ */ jsx("rect", { width: w, height: h, fill: "none", stroke: "rgba(0,0,0,.25)" })
  ] });
}
export const globeExplorerDemo = {
  steps: [
    { caption: /* @__PURE__ */ jsxs(Fragment, { children: [
      "지구본을 ",
      /* @__PURE__ */ jsx("b", { children: "손가락으로 돌려" }),
      " 볼 수 있어요."
    ] }), ms: 4e3 },
    { caption: /* @__PURE__ */ jsxs(Fragment, { children: [
      /* @__PURE__ */ jsx("b", { children: "노란색으로 빛나는 나라" }),
      "를 찾아요. 어느 대륙에 있나요?"
    ] }), ms: 3400 },
    { caption: /* @__PURE__ */ jsxs(Fragment, { children: [
      "보기에서 나라 이름을 골라요. 맞히면 ",
      /* @__PURE__ */ jsx("b", { children: "+1점" }),
      ", 틀리면 −1점이에요."
    ] }), ms: 3800 },
    { caption: /* @__PURE__ */ jsxs(Fragment, { children: [
      /* @__PURE__ */ jsx("b", { children: "지구본 + 국기" }),
      " 모드에서는 그 나라의 국기도 함께 보여 줘요."
    ] }), ms: 3200 }
  ],
  render: ({ step, t }) => {
    let lon0 = 127;
    let lat0 = 20;
    if (step === 0) lon0 = 127 - t / 4e3 * 120;
    else if (step === 1) {
      const k = easeInOut(seg(t, 0, 1400));
      lon0 = lerp(7, -55, k);
      lat0 = lerp(20, -10, k);
    } else {
      lon0 = -55;
      lat0 = -10;
    }
    const hiOn = step >= 1 && (step > 1 || t >= 1200) && (step > 1 || Math.sin(t / 160) > -0.3);
    return /* @__PURE__ */ jsxs(Svg, { children: [
      /* @__PURE__ */ jsx(Globe, { lon0, lat0, hi: hiOn ? TARGET : void 0 }),
      step === 0 && /* @__PURE__ */ jsxs(Fragment, { children: [
        /* @__PURE__ */ jsx("path", { d: `M${G.x - 70} ${G.y + G.r + 8} Q${G.x} ${G.y + G.r + 20} ${G.x + 70} ${G.y + G.r + 8}`, fill: "none", stroke: C.accent, strokeWidth: 3 }),
        /* @__PURE__ */ jsx("text", { x: G.x + 78, y: G.y + G.r + 14, fontSize: 16, fontWeight: 900, fill: C.accent, children: "↺" }),
        /* @__PURE__ */ jsx("g", { transform: `translate(${t % 1400 / 1400 * -60} 0)`, children: /* @__PURE__ */ jsx(Tap, { x: G.x + 40, y: G.y + 40, t: t % 1400 + 450, at: 450 }) })
      ] }),
      step >= 2 && CHOICES.map((c, i) => {
        const right = (step === 3 || t >= 1700) && i === ANSWER;
        const y = 40 + i * 50;
        return /* @__PURE__ */ jsxs("g", { opacity: step === 2 ? seg(t, 200 + i * 120, 300) : 1, children: [
          /* @__PURE__ */ jsx("rect", { x: 290, y, width: 170, height: 40, rx: 12, fill: right ? "rgba(16,185,129,.15)" : C.card, stroke: right ? C.ok : C.border, strokeWidth: right ? 3 : 1.5 }),
          /* @__PURE__ */ jsx("text", { x: 375, y: y + 26, fontSize: 15, fontWeight: 800, textAnchor: "middle", fill: C.fg, children: c })
        ] }, c);
      }),
      step === 2 && /* @__PURE__ */ jsxs(Fragment, { children: [
        /* @__PURE__ */ jsx(Tap, { x: 375, y: 40 + ANSWER * 50 + 20, t, at: 1500 }),
        /* @__PURE__ */ jsx(Stamp, { x: 456, y: 40 + ANSWER * 50 + 2, t, at: 1800, r: 14 }),
        /* @__PURE__ */ jsx(FloatText, { x: G.x, y: G.y + G.r + 20, t, at: 1900, text: "+1점", size: 26 })
      ] }),
      step === 3 && /* @__PURE__ */ jsxs("g", { opacity: seg(t, 200, 400), children: [
        /* @__PURE__ */ jsx("rect", { x: 300, y: 234, width: 150, height: 30, rx: 8, fill: C.card, stroke: C.border }),
        /* @__PURE__ */ jsx(BrFlag, { x: 308, y: 239, w: 28 }),
        /* @__PURE__ */ jsx("text", { x: 396, y: 254, fontSize: 12, fontWeight: 800, textAnchor: "middle", fill: C.muted, children: "국기 힌트" })
      ] })
    ] });
  }
};
