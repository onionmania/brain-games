import { jsx, jsxs } from "../../vendor/react.js";
import { useId } from "../../vendor/react.js";
import { KOREA_SILHOUETTE_PATH } from "../lib/korea-silhouette.js";
import { SEG_KEYS, SEG_POINTS } from "../lib/mix-match.js";
export function NumberNamesIcon({ className }) {
  return /* @__PURE__ */ jsxs("svg", { viewBox: "0 0 100 100", className, "aria-hidden": "true", children: [
    /* @__PURE__ */ jsx("rect", { x: "6", y: "6", width: "88", height: "88", rx: "8", className: "fill-card stroke-primary", strokeWidth: "3" }),
    /* @__PURE__ */ jsx("text", { x: "17", y: "54", fontSize: "38", fontWeight: "800", className: "fill-primary", fontFamily: "inherit", children: "10" }),
    /* @__PURE__ */ jsx("text", { x: "65", y: "30", fontSize: "20", fontWeight: "800", className: "fill-accent", fontFamily: "inherit", children: "6" }),
    /* @__PURE__ */ jsx("text", { x: "50", y: "79", textAnchor: "middle", fontSize: "15", fontWeight: "700", className: "fill-foreground", fontFamily: "inherit", children: "million" })
  ] });
}
export function MixMatchIcon({ className }) {
  return /* @__PURE__ */ jsx("svg", { viewBox: "0 0 100 100", className, "aria-hidden": "true", children: /* @__PURE__ */ jsx("g", { transform: "translate(20 0)", className: "fill-mix-digit", children: SEG_KEYS.map((seg) => /* @__PURE__ */ jsx("polygon", { points: SEG_POINTS[seg] }, seg)) }) });
}
export function MazeIcon({ className }) {
  const grid = [
    "1011111",
    "1000001",
    "1111101",
    "1000101",
    "1010101",
    "1010001",
    "1110111"
  ];
  return /* @__PURE__ */ jsxs("svg", { viewBox: "0 0 98 98", className, "aria-hidden": "true", shapeRendering: "crispEdges", children: [
    /* @__PURE__ */ jsx("rect", { width: "98", height: "98", className: "fill-maze-path" }),
    grid.flatMap((row, r) => [...row].map((cell, c) => cell === "1" ? /* @__PURE__ */ jsx("rect", { x: c * 14, y: r * 14, width: "14", height: "14", className: "fill-maze-wall" }, `${r}-${c}`) : null))
  ] });
}
export function PrimeHuntIcon({ className }) {
  const cells = [
    { n: 2, prime: true },
    { n: 3, prime: true },
    { n: 4, prime: false },
    { n: 5, prime: true },
    { n: 6, prime: false },
    { n: 7, prime: true },
    { n: 8, prime: false },
    { n: 9, prime: false },
    { n: 11, prime: true }
  ];
  const size = 30;
  const gap = 4;
  const start = 2;
  return /* @__PURE__ */ jsxs("svg", { viewBox: "0 0 100 100", className, "aria-hidden": "true", children: [
    /* @__PURE__ */ jsx("defs", { children: /* @__PURE__ */ jsx("filter", { id: "phSh", x: "-20%", y: "-20%", width: "140%", height: "140%", children: /* @__PURE__ */ jsx("feDropShadow", { dx: "0.8", dy: "1.6", stdDeviation: "1.2", floodOpacity: "0.3" }) }) }),
    /* @__PURE__ */ jsx("g", { filter: "url(#phSh)", fontFamily: "ui-sans-serif, system-ui", fontWeight: "900", textAnchor: "middle", children: cells.map((c, i) => {
      const col = i % 3;
      const row = Math.floor(i / 3);
      const x = start + col * (size + gap);
      const y = start + row * (size + gap);
      return /* @__PURE__ */ jsxs("g", { children: [
        /* @__PURE__ */ jsx(
          "rect",
          {
            x,
            y,
            width: size,
            height: size,
            rx: 7,
            fill: c.prime ? "#22c55e" : "#f87171"
          }
        ),
        /* @__PURE__ */ jsx("text", { x: x + size / 2, y: y + size / 2 + 7.5, fontSize: "15", fill: "#ffffff", children: c.n })
      ] }, i);
    }) })
  ] });
}
export function ColorCodeIcon({ className }) {
  const tiles = [
    { x: 8, y: 8, fill: "#ef4444" },
    { x: 52, y: 8, fill: "#facc15" },
    { x: 8, y: 52, fill: "#3b82f6" },
    { x: 52, y: 52, fill: "#22c55e" }
  ];
  return /* @__PURE__ */ jsxs("svg", { viewBox: "0 0 100 100", className, "aria-hidden": "true", children: [
    /* @__PURE__ */ jsx("defs", { children: /* @__PURE__ */ jsx("filter", { id: "ccSh", x: "-20%", y: "-20%", width: "140%", height: "140%", children: /* @__PURE__ */ jsx("feDropShadow", { dx: "0.8", dy: "1.6", stdDeviation: "1.2", floodOpacity: "0.28" }) }) }),
    /* @__PURE__ */ jsx("g", { filter: "url(#ccSh)", children: /* @__PURE__ */ jsx("g", { children: tiles.map((t, i) => /* @__PURE__ */ jsx("rect", { x: t.x, y: t.y, width: "40", height: "40", rx: "7", fill: t.fill }, i)) }) })
  ] });
}
export function TangramIcon({ className }) {
  const pieces = [
    { pts: "0,0 100,0 50,50", fill: "#fca5a5" },
    { pts: "0,0 50,50 0,100", fill: "#fdba74" },
    { pts: "50,50 100,50 50,100", fill: "#fde047" },
    { pts: "100,50 100,100 50,100", fill: "#f9a8d4" },
    { pts: "75,25 100,50 75,75 50,50", fill: "#86efac" },
    { pts: "100,0 100,50 75,25", fill: "#93c5fd" },
    { pts: "50,50 25,75 75,75", fill: "#a5b4fc" },
    { pts: "50,100 0,100 25,75 75,75", fill: "#d8b4fe" }
  ];
  return /* @__PURE__ */ jsx("svg", { viewBox: "0 0 100 100", className, "aria-hidden": "true", shapeRendering: "crispEdges", children: pieces.map((p, i) => /* @__PURE__ */ jsx("polygon", { points: p.pts, fill: p.fill, stroke: "none" }, i)) });
}
export function GyulHapIcon({ className }) {
  const shapes = [
    "circle",
    "triangle",
    "square",
    "triangle",
    "square",
    "circle",
    "square",
    "circle",
    "triangle"
  ];
  const colors = ["#3b82f6", "#facc15", "#ef4444", "#facc15", "#ef4444", "#3b82f6", "#ef4444", "#3b82f6", "#facc15"];
  const size = 30;
  const gap = 2;
  const start = 2;
  return /* @__PURE__ */ jsxs("svg", { viewBox: "0 0 100 100", className, "aria-hidden": "true", children: [
    /* @__PURE__ */ jsx("defs", { children: /* @__PURE__ */ jsx("filter", { id: "cardShadow", x: "-20%", y: "-20%", width: "140%", height: "140%", children: /* @__PURE__ */ jsx("feDropShadow", { dx: "0.8", dy: "1.6", stdDeviation: "1.2", floodOpacity: "0.28" }) }) }),
    /* @__PURE__ */ jsx("g", { filter: "url(#cardShadow)", children: shapes.map((sh, i) => {
      const col = i % 3;
      const row = Math.floor(i / 3);
      const x = start + col * (size + gap);
      const y = start + row * (size + gap);
      const cx = x + size / 2;
      const cy = y + size / 2;
      const r = 9;
      return /* @__PURE__ */ jsxs("g", { children: [
        /* @__PURE__ */ jsx("rect", { x, y, width: size, height: size, rx: "4", fill: "currentColor", opacity: "0.14", stroke: "currentColor", strokeOpacity: "0.5", strokeWidth: "1" }),
        sh === "circle" && /* @__PURE__ */ jsx("circle", { cx, cy, r, fill: colors[i] }),
        sh === "triangle" && /* @__PURE__ */ jsx("polygon", { points: `${cx},${cy - r} ${cx + r * 0.95},${cy + r * 0.72} ${cx - r * 0.95},${cy + r * 0.72}`, fill: colors[i] }),
        sh === "square" && /* @__PURE__ */ jsx("rect", { x: cx - r * 0.9, y: cy - r * 0.9, width: r * 1.8, height: r * 1.8, rx: "1.5", fill: colors[i] })
      ] }, i);
    }) })
  ] });
}
export function MemoryIcon({ className }) {
  const size = 30;
  const gap = 2;
  const start = 2;
  const cells = [
    { label: "7", fill: "#818cf8", color: "#fff" },
    { label: "+", fill: "#e879f9", color: "#fff" },
    { label: "B", fill: "#94a3b8", color: "#0f172a" },
    { label: "D", fill: "#94a3b8", color: "#0f172a" },
    { label: "3", fill: "#fbbf24", color: "#0f172a" },
    { label: "F", fill: "#94a3b8", color: "#0f172a" },
    { label: "5", fill: "#34d399", color: "#fff" },
    { label: "H", fill: "#94a3b8", color: "#0f172a" },
    { label: "×", fill: "#f472b6", color: "#fff" }
  ];
  return /* @__PURE__ */ jsxs("svg", { viewBox: "0 0 100 100", className, "aria-hidden": "true", children: [
    /* @__PURE__ */ jsx("defs", { children: /* @__PURE__ */ jsx("filter", { id: "mSh", x: "-20%", y: "-20%", width: "140%", height: "140%", children: /* @__PURE__ */ jsx("feDropShadow", { dx: "0.8", dy: "1.6", stdDeviation: "1.2", floodOpacity: "0.28" }) }) }),
    /* @__PURE__ */ jsx("g", { filter: "url(#mSh)", fontFamily: "ui-sans-serif, system-ui", fontWeight: "900", textAnchor: "middle", children: cells.map((c, i) => {
      const col = i % 3;
      const row = Math.floor(i / 3);
      const x = start + col * (size + gap);
      const y = start + row * (size + gap);
      const isFaceDown = c.fill === "#94a3b8";
      return /* @__PURE__ */ jsxs("g", { children: [
        /* @__PURE__ */ jsx("rect", { x, y, width: size, height: size, rx: "4", fill: c.fill, opacity: isFaceDown ? 0.55 : 1 }),
        /* @__PURE__ */ jsx("text", { x: x + size / 2, y: y + size / 2 + 6.5, fontSize: "19", fill: c.color, children: c.label })
      ] }, i);
    }) })
  ] });
}
export function ScaleIcon({ className }) {
  return /* @__PURE__ */ jsxs("svg", { viewBox: "0 0 100 100", className, "aria-hidden": "true", children: [
    /* @__PURE__ */ jsx("defs", { children: /* @__PURE__ */ jsx("filter", { id: "sSh", x: "-20%", y: "-20%", width: "140%", height: "140%", children: /* @__PURE__ */ jsx("feDropShadow", { dx: "0.8", dy: "1.6", stdDeviation: "1.2", floodOpacity: "0.28" }) }) }),
    /* @__PURE__ */ jsxs("g", { filter: "url(#sSh)", children: [
      /* @__PURE__ */ jsx("polygon", { points: "30,88 70,88 62,80 38,80", fill: "#94a3b8" }),
      /* @__PURE__ */ jsx("rect", { x: "48", y: "24", width: "4", height: "58", fill: "#94a3b8" }),
      /* @__PURE__ */ jsx("circle", { cx: "50", cy: "24", r: "3.5", fill: "#475569" }),
      /* @__PURE__ */ jsx("rect", { x: "14", y: "22", width: "72", height: "5", rx: "2", fill: "#64748b" }),
      /* @__PURE__ */ jsx("line", { x1: "20", y1: "26", x2: "20", y2: "48", stroke: "#94a3b8", strokeWidth: "1.5" }),
      /* @__PURE__ */ jsx("line", { x1: "80", y1: "26", x2: "80", y2: "48", stroke: "#94a3b8", strokeWidth: "1.5" }),
      /* @__PURE__ */ jsx("ellipse", { cx: "20", cy: "52", rx: "16", ry: "3.5", fill: "#7dd3fc", stroke: "#334155", strokeWidth: "1" }),
      /* @__PURE__ */ jsx("rect", { x: "4", y: "49", width: "32", height: "4", rx: "1.5", fill: "#7dd3fc", stroke: "#334155", strokeWidth: "1" }),
      /* @__PURE__ */ jsx("ellipse", { cx: "80", cy: "52", rx: "16", ry: "3.5", fill: "#fda4af", stroke: "#334155", strokeWidth: "1" }),
      /* @__PURE__ */ jsx("rect", { x: "64", y: "49", width: "32", height: "4", rx: "1.5", fill: "#fda4af", stroke: "#334155", strokeWidth: "1" }),
      /* @__PURE__ */ jsx("circle", { cx: "16", cy: "46", r: "2.6", fill: "#f97316", stroke: "#0f172a", strokeWidth: "0.6" }),
      /* @__PURE__ */ jsx("circle", { cx: "24", cy: "46", r: "2.6", fill: "#facc15", stroke: "#0f172a", strokeWidth: "0.6" }),
      /* @__PURE__ */ jsx("circle", { cx: "80", cy: "46", r: "2.6", fill: "#8b5cf6", stroke: "#0f172a", strokeWidth: "0.6" })
    ] })
  ] });
}
export function GlobeGameIcon({ className }) {
  return /* @__PURE__ */ jsxs("svg", { viewBox: "0 0 100 100", className, "aria-hidden": "true", children: [
    /* @__PURE__ */ jsxs("defs", { children: [
      /* @__PURE__ */ jsxs("radialGradient", { id: "glbShine", cx: "35%", cy: "30%", r: "75%", children: [
        /* @__PURE__ */ jsx("stop", { offset: "0%", stopColor: "#bae6fd" }),
        /* @__PURE__ */ jsx("stop", { offset: "55%", stopColor: "#38bdf8" }),
        /* @__PURE__ */ jsx("stop", { offset: "100%", stopColor: "#0369a1" })
      ] }),
      /* @__PURE__ */ jsx("filter", { id: "glbShadow", x: "-20%", y: "-20%", width: "140%", height: "140%", children: /* @__PURE__ */ jsx("feDropShadow", { dx: "0.8", dy: "1.8", stdDeviation: "1.6", floodOpacity: "0.35" }) })
    ] }),
    /* @__PURE__ */ jsxs("g", { filter: "url(#glbShadow)", children: [
      /* @__PURE__ */ jsx("circle", { cx: "50", cy: "50", r: "40", fill: "url(#glbShine)" }),
      /* @__PURE__ */ jsx("path", { d: "M28,40 q6,-8 14,-6 q10,3 8,12 q-2,8 -10,7 q-9,-1 -12,-5 z", fill: "#4ade80", opacity: "0.9" }),
      /* @__PURE__ */ jsx("path", { d: "M56,32 q10,-2 14,6 q3,7 -3,10 q-8,3 -12,-2 q-4,-6 1,-14 z", fill: "#22c55e", opacity: "0.9" }),
      /* @__PURE__ */ jsx("path", { d: "M40,62 q10,-2 20,4 q6,4 2,10 q-9,7 -20,3 q-9,-4 -2,-17 z", fill: "#16a34a", opacity: "0.9" }),
      /* @__PURE__ */ jsx("ellipse", { cx: "50", cy: "50", rx: "40", ry: "14", fill: "none", stroke: "#e0f2fe", strokeOpacity: "0.55", strokeWidth: "0.8" }),
      /* @__PURE__ */ jsx("ellipse", { cx: "50", cy: "50", rx: "40", ry: "28", fill: "none", stroke: "#e0f2fe", strokeOpacity: "0.45", strokeWidth: "0.7" }),
      /* @__PURE__ */ jsx("ellipse", { cx: "50", cy: "50", rx: "14", ry: "40", fill: "none", stroke: "#e0f2fe", strokeOpacity: "0.55", strokeWidth: "0.8" }),
      /* @__PURE__ */ jsx("ellipse", { cx: "50", cy: "50", rx: "28", ry: "40", fill: "none", stroke: "#e0f2fe", strokeOpacity: "0.45", strokeWidth: "0.7" }),
      /* @__PURE__ */ jsx("line", { x1: "50", y1: "10", x2: "50", y2: "90", stroke: "#e0f2fe", strokeOpacity: "0.6", strokeWidth: "0.9" }),
      /* @__PURE__ */ jsx("circle", { cx: "50", cy: "50", r: "40", fill: "none", stroke: "#0c4a6e", strokeOpacity: "0.5", strokeWidth: "1.2" })
    ] })
  ] });
}
export function CrossmathIcon({ className }) {
  const cells = [
    { x: 0, y: 0, t: "6", kind: "num" },
    { x: 1, y: 0, t: "+", kind: "op" },
    { x: 2, y: 0, t: "3", kind: "num" },
    { x: 3, y: 0, t: "=", kind: "op" },
    { x: 4, y: 0, t: "9", kind: "num" },
    { x: 0, y: 1, t: "×", kind: "op" },
    { x: 2, y: 1, t: "−", kind: "op" },
    { x: 0, y: 2, t: "", kind: "blank" },
    { x: 1, y: 2, t: "+", kind: "op" },
    { x: 2, y: 2, t: "1", kind: "num" },
    { x: 3, y: 2, t: "=", kind: "op" },
    { x: 4, y: 2, t: "3", kind: "num" },
    { x: 0, y: 3, t: "=", kind: "op" },
    { x: 2, y: 3, t: "=", kind: "op" },
    { x: 0, y: 4, t: "12", kind: "num" },
    { x: 2, y: 4, t: "2", kind: "num" }
  ];
  const S = 20;
  return /* @__PURE__ */ jsx("svg", { viewBox: "0 0 100 100", className, "aria-hidden": "true", children: cells.map((c, i) => {
    const cx = c.x * S + S / 2;
    const cy = c.y * S + S / 2;
    return /* @__PURE__ */ jsxs("g", { children: [
      c.kind !== "op" && /* @__PURE__ */ jsx(
        "rect",
        {
          x: c.x * S + 1.5,
          y: c.y * S + 1.5,
          width: S - 3,
          height: S - 3,
          rx: "4",
          fill: "currentColor",
          fillOpacity: c.kind === "blank" ? 0.05 : 0.14,
          stroke: "currentColor",
          strokeOpacity: c.kind === "blank" ? 0.85 : 0.4,
          strokeWidth: "2",
          strokeDasharray: c.kind === "blank" ? "4 3" : void 0
        }
      ),
      c.t && /* @__PURE__ */ jsx(
        "text",
        {
          x: cx,
          y: cy + 5,
          fontSize: c.t.length > 1 ? 11 : 13,
          fontWeight: "800",
          textAnchor: "middle",
          fill: "currentColor",
          children: c.t
        }
      )
    ] }, i);
  }) });
}
export function PictureMatchIcon({ className }) {
  return /* @__PURE__ */ jsxs("svg", { viewBox: "0 0 100 100", className, "aria-hidden": "true", children: [
    /* @__PURE__ */ jsxs("g", { className: "fill-card stroke-primary", strokeWidth: "3", strokeLinejoin: "round", children: [
      /* @__PURE__ */ jsx("rect", { x: "8", y: "15", width: "48", height: "68", rx: "7", transform: "rotate(-12 32 49)" }),
      /* @__PURE__ */ jsx("rect", { x: "44", y: "18", width: "48", height: "68", rx: "7", transform: "rotate(12 68 52)" })
    ] }),
    /* @__PURE__ */ jsx("g", { className: "fill-accent", transform: "rotate(-12 32 49)", children: /* @__PURE__ */ jsx("path", { d: "M32 60 19 47C10 35 26 29 32 39C38 29 54 35 45 47Z" }) }),
    /* @__PURE__ */ jsx("g", { className: "fill-accent", transform: "rotate(12 68 52)", children: /* @__PURE__ */ jsx("path", { d: "M68 63 55 50C46 38 62 32 68 42C74 32 90 38 81 50Z" }) })
  ] });
}
export function DobbleIcon({ className }) {
  return /* @__PURE__ */ jsxs("svg", { viewBox: "0 0 100 100", className, "aria-hidden": "true", children: [
    /* @__PURE__ */ jsx("defs", { children: /* @__PURE__ */ jsx("filter", { id: "dbSh", x: "-20%", y: "-20%", width: "140%", height: "140%", children: /* @__PURE__ */ jsx("feDropShadow", { dx: "0.8", dy: "1.6", stdDeviation: "1.2", floodOpacity: "0.28" }) }) }),
    /* @__PURE__ */ jsxs("g", { filter: "url(#dbSh)", children: [
      /* @__PURE__ */ jsx("circle", { cx: "34", cy: "50", r: "30", fill: "currentColor", opacity: "0.08" }),
      /* @__PURE__ */ jsx("circle", { cx: "66", cy: "50", r: "30", fill: "currentColor", opacity: "0.08" }),
      /* @__PURE__ */ jsx("circle", { cx: "34", cy: "50", r: "30", fill: "none", stroke: "currentColor", strokeOpacity: "0.6", strokeWidth: "3" }),
      /* @__PURE__ */ jsx("circle", { cx: "66", cy: "50", r: "30", fill: "none", stroke: "currentColor", strokeOpacity: "0.6", strokeWidth: "3" }),
      /* @__PURE__ */ jsx("text", { x: "20", y: "58", fontSize: "19", textAnchor: "middle", children: "⭐" }),
      /* @__PURE__ */ jsx("text", { x: "80", y: "58", fontSize: "19", textAnchor: "middle", children: "🌙" }),
      /* @__PURE__ */ jsx("text", { x: "50", y: "58", fontSize: "19", textAnchor: "middle", children: "☀️" })
    ] })
  ] });
}
export function KoreaIcon({ className }) {
  return /* @__PURE__ */ jsxs("svg", { viewBox: "0 0 100 100", className, "aria-hidden": "true", children: [
    /* @__PURE__ */ jsx("defs", { children: /* @__PURE__ */ jsx("clipPath", { id: "krClip", children: /* @__PURE__ */ jsx("rect", { x: "0", y: "0", width: "100", height: "100", rx: "14" }) }) }),
    /* @__PURE__ */ jsxs("g", { clipPath: "url(#krClip)", children: [
      /* @__PURE__ */ jsx("rect", { x: "0", y: "0", width: "100", height: "100", rx: "14", fill: "#cbeafe" }),
      /* @__PURE__ */ jsx("path", { d: KOREA_SILHOUETTE_PATH, fill: "#f8fafc", stroke: "#334155", strokeWidth: "1.1", strokeLinejoin: "round" }),
      /* @__PURE__ */ jsx("circle", { cx: "41", cy: "82", r: "5.5", fill: "#facc15", stroke: "#b45309", strokeWidth: "1.6" })
    ] }),
    /* @__PURE__ */ jsx("rect", { x: "0.8", y: "0.8", width: "98.4", height: "98.4", rx: "14", fill: "none", stroke: "currentColor", strokeOpacity: "0.35", strokeWidth: "1.6" })
  ] });
}
export function MysteryIcon({ className }) {
  return /* @__PURE__ */ jsxs("svg", { viewBox: "0 0 100 100", className, "aria-hidden": "true", children: [
    /* @__PURE__ */ jsx("rect", { x: "8", y: "8", width: "84", height: "84", rx: "18", fill: "none", stroke: "currentColor", strokeWidth: "6", className: "text-primary" }),
    /* @__PURE__ */ jsx("text", { x: "50", y: "72", textAnchor: "middle", fontSize: "62", fontWeight: "900", className: "fill-primary", fontFamily: "ui-sans-serif, system-ui", children: "?" })
  ] });
}
export function CubeCountIcon({ className }) {
  const c = Math.cos(Math.PI / 6);
  const raw = (u, v, w) => [(u - v) * c, (u + v) / 2 - w];
  const cubes = [
    [0, 0, 0],
    [1, 0, 0],
    [0, 1, 0],
    [0, 0, 1]
  ].sort((a, b) => a[0] + a[1] - (b[0] + b[1]) || a[2] - b[2]);
  const all = [];
  for (const [u, v, w] of cubes) for (const du of [0, 1]) for (const dv of [0, 1]) for (const dw of [0, 1]) all.push(raw(u + du, v + dv, w + dw));
  const xs = all.map((p) => p[0]);
  const ys = all.map((p) => p[1]);
  const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
  const k = 74 / Math.max(maxX - minX, maxY - minY);
  const cx = (minX + maxX) / 2, cy = (minY + maxY) / 2;
  const at = (u, v, w) => {
    const [x, y] = raw(u, v, w);
    return [50 + (x - cx) * k, 50 + (y - cy) * k];
  };
  const pts = (arr) => arr.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  return /* @__PURE__ */ jsx("svg", { viewBox: "0 0 100 100", className, "aria-hidden": "true", children: cubes.map(([u, v, w], i) => {
    const top = [at(u, v, w + 1), at(u + 1, v, w + 1), at(u + 1, v + 1, w + 1), at(u, v + 1, w + 1)];
    const left = [at(u, v + 1, w + 1), at(u + 1, v + 1, w + 1), at(u + 1, v + 1, w), at(u, v + 1, w)];
    const right = [at(u + 1, v, w + 1), at(u + 1, v + 1, w + 1), at(u + 1, v + 1, w), at(u + 1, v, w)];
    return /* @__PURE__ */ jsxs("g", { stroke: "#334155", strokeWidth: "2", strokeLinejoin: "round", children: [
      /* @__PURE__ */ jsx("polygon", { points: pts(top), fill: "#fde68a" }),
      /* @__PURE__ */ jsx("polygon", { points: pts(left), fill: "#f59e0b" }),
      /* @__PURE__ */ jsx("polygon", { points: pts(right), fill: "#fbbf24" })
    ] }, i);
  }) });
}
export function MarblePuzzleIcon({ className }) {
  const pieces = [
    { color: "#ef4444", cells: [[0, 0], [1, 0], [0, 1], [0, 2]] },
    { color: "#facc15", cells: [[2, 0], [1, 1], [2, 1]] },
    { color: "#2563eb", cells: [[1, 2], [2, 2]] }
  ];
  const at = (v) => 20 + v * 30;
  return /* @__PURE__ */ jsxs("svg", { viewBox: "0 0 100 100", className, "aria-hidden": "true", children: [
    /* @__PURE__ */ jsx("defs", { children: /* @__PURE__ */ jsxs("radialGradient", { id: "marble-shine", cx: "0.35", cy: "0.3", r: "0.7", children: [
      /* @__PURE__ */ jsx("stop", { offset: "0", stopColor: "#fff", stopOpacity: "0.8" }),
      /* @__PURE__ */ jsx("stop", { offset: "0.4", stopColor: "#fff", stopOpacity: "0.1" }),
      /* @__PURE__ */ jsx("stop", { offset: "1", stopColor: "#000", stopOpacity: "0.2" })
    ] }) }),
    /* @__PURE__ */ jsx("rect", { x: "3", y: "3", width: "94", height: "94", rx: "14", fill: "#1e293b" }),
    pieces.map((p, i) => /* @__PURE__ */ jsxs("g", { children: [
      p.cells.flatMap(
        ([x, y]) => p.cells.filter(([a, b]) => a === x + 1 && b === y || a === x && b === y + 1).map(([a, b]) => /* @__PURE__ */ jsx("line", { x1: at(x), y1: at(y), x2: at(a), y2: at(b), stroke: p.color, strokeWidth: "12", strokeLinecap: "round" }, `${x}${y}${a}${b}`))
      ),
      p.cells.map(([x, y]) => /* @__PURE__ */ jsxs("g", { children: [
        /* @__PURE__ */ jsx("circle", { cx: at(x), cy: at(y), r: "13", fill: p.color }),
        /* @__PURE__ */ jsx("circle", { cx: at(x), cy: at(y), r: "13", fill: "url(#marble-shine)" })
      ] }, `${x}${y}`))
    ] }, i))
  ] });
}
export function MemoryPiecesIcon({ className }) {
  return /* @__PURE__ */ jsxs("svg", { viewBox: "0 0 100 100", className, "aria-hidden": "true", children: [
    /* @__PURE__ */ jsx("rect", { x: "8", y: "14", width: "64", height: "56", rx: "6", fill: "#ccfbf1", stroke: "#334155", strokeWidth: "4" }),
    /* @__PURE__ */ jsx("circle", { cx: "28", cy: "34", r: "8", fill: "#facc15" }),
    /* @__PURE__ */ jsx("path", { d: "M12 66 L32 44 L46 58 L56 48 L70 66 Z", fill: "#22c55e" }),
    /* @__PURE__ */ jsx("rect", { x: "62", y: "56", width: "18", height: "18", rx: "3", fill: "#a78bfa", stroke: "#334155", strokeWidth: "3", transform: "rotate(14 71 65)" }),
    /* @__PURE__ */ jsx("rect", { x: "76", y: "34", width: "14", height: "14", rx: "3", fill: "#f472b6", stroke: "#334155", strokeWidth: "3", transform: "rotate(-12 83 41)" }),
    /* @__PURE__ */ jsx("rect", { x: "72", y: "76", width: "12", height: "12", rx: "3", fill: "#60a5fa", stroke: "#334155", strokeWidth: "3", transform: "rotate(24 78 82)" })
  ] });
}
export function FlagGarlandIcon({ className }) {
  const W = 42;
  const H = 28;
  const spots = [
    { x: 5, y: 19 },
    { x: 53, y: 19 },
    { x: 5, y: 53 },
    { x: 53, y: 53 }
  ];
  const bars = (cx, cy, deg, pattern) => /* @__PURE__ */ jsx("g", { transform: `rotate(${deg} ${cx} ${cy})`, children: [0, 1, 2].map(
    (i) => pattern[i] ? /* @__PURE__ */ jsx("rect", { x: cx - 4, y: cy - 3.2 + i * 2.4, width: 8, height: 1.5, fill: "#000" }, i) : /* @__PURE__ */ jsxs("g", { children: [
      /* @__PURE__ */ jsx("rect", { x: cx - 4, y: cy - 3.2 + i * 2.4, width: 3.4, height: 1.5, fill: "#000" }),
      /* @__PURE__ */ jsx("rect", { x: cx + 0.6, y: cy - 3.2 + i * 2.4, width: 3.4, height: 1.5, fill: "#000" })
    ] }, i)
  ) });
  const flags = [
    // 대한민국
    /* @__PURE__ */ jsxs("g", { children: [
      /* @__PURE__ */ jsx("rect", { width: W, height: H, fill: "#fff" }),
      /* @__PURE__ */ jsxs("g", { transform: `rotate(33.7 ${W / 2} ${H / 2})`, children: [
        /* @__PURE__ */ jsx("path", { d: `M${W / 2 - 7} ${H / 2} A7 7 0 0 1 ${W / 2 + 7} ${H / 2} A3.5 3.5 0 0 1 ${W / 2} ${H / 2} A3.5 3.5 0 0 0 ${W / 2 - 7} ${H / 2} Z`, fill: "#cd2e3a" }),
        /* @__PURE__ */ jsx("path", { d: `M${W / 2 - 7} ${H / 2} A7 7 0 0 0 ${W / 2 + 7} ${H / 2} A3.5 3.5 0 0 1 ${W / 2} ${H / 2} A3.5 3.5 0 0 0 ${W / 2 - 7} ${H / 2} Z`, fill: "#0047a0" })
      ] }),
      bars(8, 6.5, -56.3, [1, 1, 1]),
      bars(W - 8, H - 6.5, -56.3, [0, 0, 0]),
      bars(W - 8, 6.5, 56.3, [1, 0, 1]),
      bars(8, H - 6.5, 56.3, [0, 1, 0])
    ] }, "kr"),
    // 미국
    /* @__PURE__ */ jsxs("g", { children: [
      Array.from({ length: 13 }, (_, i) => /* @__PURE__ */ jsx("rect", { y: H / 13 * i, width: W, height: H / 13 + 0.2, fill: i % 2 ? "#fff" : "#b22234" }, i)),
      /* @__PURE__ */ jsx("rect", { width: W * 0.42, height: H / 13 * 7, fill: "#3c3b6e" }),
      [0, 1, 2].flatMap((r) => [0, 1, 2, 3].map((c) => /* @__PURE__ */ jsx("circle", { cx: 2.6 + c * 4.3 + r % 2 * 2, cy: 2.6 + r * 4.7, r: 0.9, fill: "#fff" }, `${r}${c}`)))
    ] }, "us"),
    // 영국
    /* @__PURE__ */ jsxs("g", { children: [
      /* @__PURE__ */ jsx("rect", { width: W, height: H, fill: "#012169" }),
      /* @__PURE__ */ jsx("path", { d: `M0 0 L${W} ${H} M${W} 0 L0 ${H}`, stroke: "#fff", strokeWidth: 5.6 }),
      /* @__PURE__ */ jsx("path", { d: `M0 0 L${W} ${H} M${W} 0 L0 ${H}`, stroke: "#c8102e", strokeWidth: 1.9 }),
      /* @__PURE__ */ jsx("path", { d: `M${W / 2} 0 V${H} M0 ${H / 2} H${W}`, stroke: "#fff", strokeWidth: 9 }),
      /* @__PURE__ */ jsx("path", { d: `M${W / 2} 0 V${H} M0 ${H / 2} H${W}`, stroke: "#c8102e", strokeWidth: 5.4 })
    ] }, "uk"),
    // 일본
    /* @__PURE__ */ jsxs("g", { children: [
      /* @__PURE__ */ jsx("rect", { width: W, height: H, fill: "#fff" }),
      /* @__PURE__ */ jsx("circle", { cx: W / 2, cy: H / 2, r: 8.4, fill: "#bc002d" })
    ] }, "jp")
  ];
  return /* @__PURE__ */ jsxs("svg", { viewBox: "0 0 100 100", className, "aria-hidden": "true", children: [
    /* @__PURE__ */ jsx("defs", { children: /* @__PURE__ */ jsx("clipPath", { id: "fg-clip", children: /* @__PURE__ */ jsx("rect", { width: W, height: H, rx: 3 }) }) }),
    flags.map((f, i) => /* @__PURE__ */ jsxs("g", { transform: `translate(${spots[i].x} ${spots[i].y})`, children: [
      /* @__PURE__ */ jsx("g", { clipPath: "url(#fg-clip)", children: f }),
      /* @__PURE__ */ jsx("rect", { width: W, height: H, rx: 3, fill: "none", stroke: "#334155", strokeWidth: 2.2 })
    ] }, i))
  ] });
}
export function BlockRollIcon({ className }) {
  return /* @__PURE__ */ jsxs("svg", { viewBox: "0 0 100 100", className, "aria-hidden": "true", children: [
    /* @__PURE__ */ jsx("polygon", { points: "50,52 92,73 50,94 8,73", fill: "#cbd5e1", stroke: "#475569", strokeWidth: 2.5, strokeLinejoin: "round" }),
    /* @__PURE__ */ jsx("polygon", { points: "8,73 50,94 50,99 8,78", fill: "#64748b" }),
    /* @__PURE__ */ jsx("polygon", { points: "50,94 92,73 92,78 50,99", fill: "#475569" }),
    /* @__PURE__ */ jsx("polygon", { points: "64,73 74,78 64,83 54,78", fill: "#1c0a05", stroke: "#7c2d12", strokeWidth: 2 }),
    /* @__PURE__ */ jsx("polygon", { points: "30,14 44,21 30,28 16,21", fill: "#a8a29e", stroke: "#44403c", strokeWidth: 2, strokeLinejoin: "round" }),
    /* @__PURE__ */ jsx("polygon", { points: "16,21 30,28 30,62 16,55", fill: "#78716c", stroke: "#44403c", strokeWidth: 2, strokeLinejoin: "round" }),
    /* @__PURE__ */ jsx("polygon", { points: "30,28 44,21 44,55 30,62", fill: "#57534e", stroke: "#44403c", strokeWidth: 2, strokeLinejoin: "round" }),
    /* @__PURE__ */ jsx("path", { d: "M52 40 q12 -10 22 2", fill: "none", stroke: "#f59e0b", strokeWidth: 3.5, strokeLinecap: "round" }),
    /* @__PURE__ */ jsx("polygon", { points: "76,36 78,48 67,44", fill: "#f59e0b" })
  ] });
}
export function AppleBoxIcon({ className }) {
  const tok = (cx, n, fill, ring) => /* @__PURE__ */ jsxs("g", { children: [
    ring && /* @__PURE__ */ jsx("ellipse", { cx, cy: 47, rx: 21, ry: 7, transform: `rotate(-22 ${cx} 47)`, fill: "none", stroke: "#fde68a", strokeWidth: 3 }),
    /* @__PURE__ */ jsx("circle", { cx, cy: 47, r: 15, fill, stroke: "#334155", strokeWidth: 2.4 }),
    /* @__PURE__ */ jsx("ellipse", { cx: cx - 5.5, cy: 40, rx: 4, ry: 2.4, fill: "#fff", opacity: 0.4, transform: `rotate(-35 ${cx - 5.5} 40)` }),
    /* @__PURE__ */ jsx("text", { x: cx, y: 54, textAnchor: "middle", fontSize: 20, fontWeight: 900, fill: "#fff", stroke: "#334155", strokeWidth: 2.2, paintOrder: "stroke", children: n })
  ] }, n);
  return /* @__PURE__ */ jsx("svg", { viewBox: "0 0 100 100", className, "aria-hidden": "true", children: /* @__PURE__ */ jsxs("g", { transform: "translate(50 50) scale(0.9) translate(-50 -50)", children: [
    /* @__PURE__ */ jsx("rect", { x: 5, y: 20, width: 90, height: 56, rx: 10, fill: "rgba(16,185,129,0.18)", stroke: "#10b981", strokeWidth: 4 }),
    tok(30, "3", "#f97316"),
    tok(70, "7", "#8b5cf6", true),
    /* @__PURE__ */ jsx("rect", { x: 32, y: 80, width: 36, height: 16, rx: 8, fill: "#10b981" }),
    /* @__PURE__ */ jsx("text", { x: 50, y: 92, textAnchor: "middle", fontSize: 12, fontWeight: 900, fill: "#fff", children: "= 10" })
  ] }) });
}
export function SecretCodeIcon({ className }) {
  const cards = [
    { r: -14, x: 24, fill: "#bba5dd", l: "B" },
    { r: 14, x: 76, fill: "#a6d7e8", l: "H" },
    { r: 0, x: 50, fill: "#f2de86", l: "E" }
  ];
  return /* @__PURE__ */ jsx("svg", { viewBox: "0 0 100 100", className, "aria-hidden": "true", children: /* @__PURE__ */ jsx("g", { transform: "translate(50 50) scale(0.8) translate(-50 -50)", children: cards.map((c, i) => /* @__PURE__ */ jsxs("g", { transform: `rotate(${c.r} ${c.x} 70)`, children: [
    /* @__PURE__ */ jsx("rect", { x: c.x - 17, y: 24, width: 34, height: 48, rx: 5, fill: "#fbf8f0", stroke: "#334155", strokeWidth: 2.5 }),
    /* @__PURE__ */ jsx("rect", { x: c.x - 13, y: 28, width: 26, height: 40, rx: 2.5, fill: c.fill }),
    /* @__PURE__ */ jsx("text", { x: c.x, y: 57, textAnchor: "middle", fontSize: 24, fontWeight: 900, fill: "#1f2937", fontFamily: "Georgia, 'Times New Roman', serif", children: c.l })
  ] }, i)) }) });
}
export function HiddenWordIcon({ className }) {
  return /* @__PURE__ */ jsxs("svg", { viewBox: "0 0 100 100", className, "aria-hidden": "true", children: [
    /* @__PURE__ */ jsx("rect", { x: 14, y: 18, width: 72, height: 40, rx: 9, fill: "#1e293b" }),
    /* @__PURE__ */ jsx("text", { x: 50, y: 46, textAnchor: "middle", fontSize: 22, fontWeight: 900, fill: "#fde68a", letterSpacing: 3, children: "??" }),
    /* @__PURE__ */ jsx("rect", { x: 64, y: 10, width: 20, height: 16, rx: 4, fill: "#f59e0b" }),
    /* @__PURE__ */ jsx("path", { d: "M68 10 v-4 a6 6 0 0 1 12 0 v4", fill: "none", stroke: "#f59e0b", strokeWidth: 3 }),
    /* @__PURE__ */ jsx("rect", { x: 14, y: 66, width: 72, height: 9, rx: 4.5, fill: "#e2e8f0" }),
    /* @__PURE__ */ jsx("rect", { x: 14, y: 66, width: 52, height: 9, rx: 4.5, fill: "#f59e0b" }),
    /* @__PURE__ */ jsx("rect", { x: 14, y: 80, width: 72, height: 9, rx: 4.5, fill: "#e2e8f0" }),
    /* @__PURE__ */ jsx("rect", { x: 14, y: 80, width: 69, height: 9, rx: 4.5, fill: "#10b981" })
  ] });
}
import { THUMBS, THUMB_CAT } from "../lib/thumbs-data.js";
export const PLATE = {
  math: ["#dbeafe", "#a9ccfb"],
  logic: ["#ede9fe", "#cdbffa"],
  space: ["#ffedd5", "#fdc78f"],
  explore: ["#d1fae5", "#92e8bd"]
};
export function plateGradient(title) {
  const [a, b] = PLATE[THUMB_CAT[title] ?? "math"];
  return `linear-gradient(135deg, ${a}, ${b})`;
}
export function Thumb({ title, className, bare }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const art = THUMBS[title];
  if (!art) return null;
  const [a, b] = PLATE[THUMB_CAT[title] ?? "math"];
  const plate = bare ? "" : `<defs><linearGradient id="pl${uid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect x="1.5" y="1.5" width="97" height="97" rx="22" fill="url(#pl${uid})" stroke="#243049" stroke-opacity="0.18" stroke-width="2"/>`;
  return /* @__PURE__ */ jsx(
    "svg",
    {
      viewBox: "0 0 100 100",
      className,
      "aria-hidden": "true",
      dangerouslySetInnerHTML: { __html: plate + art.split("__U__").join(uid) }
    }
  );
}
export function GameTitleIcon({ title, className }) {
  return THUMBS[title] ? /* @__PURE__ */ jsx(Thumb, { title, className }) : null;
}
