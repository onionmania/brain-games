import { Fragment, jsx, jsxs } from "../../vendor/react.js";
import { colorOf } from "../lib/secret-code.js";
const INK = "#1f2937";
export const PICK_COLOR = "#ff7a1a";
export function ShapeGlyph({ shape, cx, cy, r, fill = INK }) {
  switch (shape) {
    case "circle":
      return /* @__PURE__ */ jsx("circle", { cx, cy, r: r * 0.9, fill });
    case "square":
      return /* @__PURE__ */ jsx("rect", { x: cx - r * 0.82, y: cy - r * 0.82, width: r * 1.64, height: r * 1.64, fill });
    case "triangle":
      return /* @__PURE__ */ jsx("polygon", { points: `${cx},${cy - r} ${cx + r * 1.05},${cy + r * 0.8} ${cx - r * 1.05},${cy + r * 0.8}`, fill });
    case "diamond":
      return /* @__PURE__ */ jsx("polygon", { points: `${cx},${cy - r * 1.1} ${cx + r * 0.95},${cy} ${cx},${cy + r * 1.1} ${cx - r * 0.95},${cy}`, fill });
    case "star": {
      const pts = [];
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + i * Math.PI / 5;
        const rr = i % 2 === 0 ? r * 1.1 : r * 0.45;
        pts.push(`${(cx + rr * Math.cos(a)).toFixed(2)},${(cy + rr * Math.sin(a)).toFixed(2)}`);
      }
      return /* @__PURE__ */ jsx("polygon", { points: pts.join(" "), fill });
    }
  }
}
function CardBody({ card, ring }) {
  const c = colorOf(card.color);
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx("rect", { x: "0.75", y: "0.75", width: "58.5", height: "78.5", rx: "5", fill: "#fbf8f0", stroke: "#cfc6b3", strokeWidth: "1.5" }),
    ring && /* @__PURE__ */ jsx("rect", { x: "2", y: "2", width: "56", height: "76", rx: "4", fill: "none", stroke: ring, strokeWidth: "4" }),
    /* @__PURE__ */ jsx("rect", { x: "4.5", y: "4.5", width: "51", height: "71", rx: "2.5", fill: c.fill, stroke: c.ink, strokeOpacity: "0.55", strokeWidth: "1.2" }),
    /* @__PURE__ */ jsx("rect", { x: "7", y: "7", width: "46", height: "66", rx: "1.5", fill: "none", stroke: c.ink, strokeOpacity: "0.35", strokeWidth: "0.8" }),
    /* @__PURE__ */ jsx("text", { x: "30", y: "31", textAnchor: "middle", fontSize: "23", fontWeight: "900", fill: INK, fontFamily: "Georgia, 'Times New Roman', serif", children: card.letter }),
    /* @__PURE__ */ jsx("text", { x: "30", y: "51", textAnchor: "middle", fontSize: "15", fontWeight: "800", fill: INK, fontFamily: "ui-sans-serif, system-ui, sans-serif", children: card.num }),
    /* @__PURE__ */ jsx(ShapeGlyph, { shape: card.shape, cx: 30, cy: 63, r: 5.4 })
  ] });
}
export function CodeCardFace({ card, dim = false, ring }) {
  return /* @__PURE__ */ jsx(
    "svg",
    {
      viewBox: "0 0 60 80",
      className: "block h-auto w-full overflow-visible",
      "aria-hidden": "true",
      style: { opacity: dim ? 0.28 : 1, filter: ring ? `drop-shadow(0 0 7px ${ring})` : void 0 },
      children: /* @__PURE__ */ jsx(CardBody, { card, ring })
    }
  );
}
export function CodeCardG({ card, x, y, w, opacity = 1, ring }) {
  return /* @__PURE__ */ jsx("g", { transform: `translate(${x} ${y}) scale(${w / 60})`, opacity, children: /* @__PURE__ */ jsx(CardBody, { card, ring }) });
}
export function ColorChip({ color }) {
  const c = colorOf(color);
  return /* @__PURE__ */ jsx("span", { className: "inline-block h-[1em] w-[1em] shrink-0 translate-y-[0.12em] rounded-[0.2em] border", style: { background: c.fill, borderColor: c.ink }, "aria-hidden": "true" });
}
export function ShapeChip({ shape }) {
  return /* @__PURE__ */ jsx("svg", { viewBox: "0 0 20 20", className: "inline-block h-[1em] w-[1em] translate-y-[0.12em]", "aria-hidden": "true", children: /* @__PURE__ */ jsx(ShapeGlyph, { shape, cx: 10, cy: 10.5, r: 7.5, fill: "currentColor" }) });
}
export function ConditionText({ pieces }) {
  return /* @__PURE__ */ jsx(Fragment, { children: pieces.map(
    (p, i) => typeof p === "string" ? /* @__PURE__ */ jsx("span", { children: p }, i) : "color" in p ? /* @__PURE__ */ jsx(ColorChip, { color: p.color }, i) : /* @__PURE__ */ jsx(ShapeChip, { shape: p.shape }, i)
  ) });
}
