import { jsx } from "../../vendor/react.js";
import { useEffect, useRef } from "../../vendor/react.js";
import { DEFAULT_ELEVATION } from "../lib/cube-count.js";
export const LAYER_COLORS = ["#f87171", "#fb923c", "#facc15", "#4ade80", "#60a5fa", "#a78bfa", "#f472b6"];
const CUBE_COLOR = { r: 240, g: 228, b: 200 };
const MIN_ELEV = 15 * Math.PI / 180;
const MAX_ELEV = 75 * Math.PI / 180;
const hex = (c, k) => `rgb(${Math.round(Math.min(255, c.r * k))}, ${Math.round(Math.min(255, c.g * k))}, ${Math.round(Math.min(255, c.b * k))})`;
const parseHex = (h) => ({ r: parseInt(h.slice(1, 3), 16), g: parseInt(h.slice(3, 5), 16), b: parseInt(h.slice(5, 7), 16) });
export function CubeView({ heights, speed, interactive = true, showGrid = true, layerColors = false, dark = false, className = "" }) {
  const hostRef = useRef(null);
  const canvasRef = useRef(null);
  const view = useRef({ angle: 0.6, elev: DEFAULT_ELEVATION, dragging: false, lastX: 0, lastY: 0, size: { w: 0, h: 0 } });
  const props = useRef({ heights, speed, showGrid, layerColors, dark });
  props.current = { heights, speed, showGrid, layerColors, dark };
  useEffect(() => {
    view.current.elev = DEFAULT_ELEVATION;
  }, [heights]);
  useEffect(() => {
    const canvas = canvasRef.current;
    const host = hostRef.current;
    if (!canvas || !host) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const resize = () => {
      const rect = host.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      view.current.size = { w: rect.width, h: rect.height };
      canvas.width = Math.max(1, Math.round(rect.width * dpr));
      canvas.height = Math.max(1, Math.round(rect.height * dpr));
      canvas.style.width = `${rect.width}px`;
      canvas.style.height = `${rect.height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(host);
    let raf = 0;
    let last = performance.now();
    const frame = (now) => {
      const dt = Math.min(0.1, (now - last) / 1e3);
      last = now;
      const v = view.current;
      if (!v.dragging) v.angle += props.current.speed * dt;
      draw(ctx, v.size.w, v.size.h, v.angle, v.elev, props.current);
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, []);
  const onPointerDown = (e) => {
    if (!interactive) return;
    const v = view.current;
    v.dragging = true;
    v.lastX = e.clientX;
    v.lastY = e.clientY;
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e) => {
    const v = view.current;
    if (!v.dragging) return;
    v.angle += (e.clientX - v.lastX) * 0.012;
    v.elev = Math.min(MAX_ELEV, Math.max(MIN_ELEV, v.elev + (e.clientY - v.lastY) * 8e-3));
    v.lastX = e.clientX;
    v.lastY = e.clientY;
  };
  const onPointerUp = (e) => {
    view.current.dragging = false;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
    }
  };
  return /* @__PURE__ */ jsx("div", { ref: hostRef, className: `relative h-full w-full ${className}`, children: /* @__PURE__ */ jsx(
    "canvas",
    {
      ref: canvasRef,
      onPointerDown,
      onPointerMove,
      onPointerUp,
      onPointerCancel: onPointerUp,
      style: { touchAction: interactive ? "none" : "auto", cursor: interactive ? "grab" : "default" },
      className: "absolute inset-0 block",
      "aria-label": "돌아가는 쌓기나무",
      role: "img"
    }
  ) });
}
function draw(ctx, w, h, angle, elev, p) {
  ctx.clearRect(0, 0, w, h);
  const heights = p.heights;
  const n = heights.length;
  if (!n || !w || !h) return;
  const half = n / 2;
  const top = Math.max(1, ...heights.flat());
  const cosA = Math.cos(angle);
  const sinA = Math.sin(angle);
  const cosE = Math.cos(elev);
  const sinE = Math.sin(elev);
  const plate = half * Math.SQRT2 + 0.35;
  const upMax = top * cosE + plate * sinE;
  const upMin = -plate * sinE - 0.25;
  const scale = Math.min(w * 0.92 / (plate * 2), h * 0.9 / (upMax - upMin));
  const cx = w / 2;
  const cy = h / 2 + (upMax + upMin) / 2 * scale;
  const project = (x, y, z) => {
    const X = x - half;
    const Z = z - half;
    const xr = X * cosA - Z * sinA;
    const zr = X * sinA + Z * cosA;
    return [cx + xr * scale, cy - (y * cosE - zr * sinE) * scale];
  };
  const plateSteps = 64;
  ctx.beginPath();
  for (let i = 0; i <= plateSteps; i++) {
    const t = i / plateSteps * Math.PI * 2;
    const [sx, sy] = project(half + Math.cos(t) * plate, 0, half + Math.sin(t) * plate);
    if (i === 0) ctx.moveTo(sx, sy);
    else ctx.lineTo(sx, sy);
  }
  ctx.closePath();
  ctx.fillStyle = p.dark ? "rgba(148, 163, 184, 0.16)" : "rgba(100, 116, 139, 0.12)";
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = p.dark ? "rgba(148, 163, 184, 0.45)" : "rgba(100, 116, 139, 0.35)";
  ctx.stroke();
  if (p.showGrid) {
    ctx.lineWidth = 1;
    ctx.strokeStyle = p.dark ? "rgba(203, 213, 225, 0.28)" : "rgba(71, 85, 105, 0.25)";
    ctx.beginPath();
    for (let i = 0; i <= n; i++) {
      let [ax, ay] = project(i, 0, 0);
      let [bx, by] = project(i, 0, n);
      ctx.moveTo(ax, ay);
      ctx.lineTo(bx, by);
      [ax, ay] = project(0, 0, i);
      [bx, by] = project(n, 0, i);
      ctx.moveTo(ax, ay);
      ctx.lineTo(bx, by);
    }
    ctx.stroke();
  }
  const filled = (x, y, z) => x >= 0 && z >= 0 && x < n && z < n && y >= 0 && y < (heights[z]?.[x] ?? 0);
  const cubes = [];
  for (let z = 0; z < n; z++) {
    for (let x = 0; x < n; x++) {
      for (let y = 0; y < heights[z][x]; y++) {
        const X = x + 0.5 - half;
        const Z = z + 0.5 - half;
        const zr = X * sinA + Z * cosA;
        cubes.push({ x, y, z, depth: zr * cosE + (y + 0.5) * sinE });
      }
    }
  }
  cubes.sort((a, b) => a.depth - b.depth);
  const light = { x: -0.45, y: 0.8, z: 0.4 };
  const len = Math.hypot(light.x, light.y, light.z);
  light.x /= len;
  light.y /= len;
  light.z /= len;
  const facesOf = (x, y, z) => [
    { n: [0, 1, 0], neighbor: [x, y + 1, z], corners: [[x, y + 1, z], [x + 1, y + 1, z], [x + 1, y + 1, z + 1], [x, y + 1, z + 1]] },
    { n: [1, 0, 0], neighbor: [x + 1, y, z], corners: [[x + 1, y, z], [x + 1, y + 1, z], [x + 1, y + 1, z + 1], [x + 1, y, z + 1]] },
    { n: [-1, 0, 0], neighbor: [x - 1, y, z], corners: [[x, y, z], [x, y, z + 1], [x, y + 1, z + 1], [x, y + 1, z]] },
    { n: [0, 0, 1], neighbor: [x, y, z + 1], corners: [[x, y, z + 1], [x + 1, y, z + 1], [x + 1, y + 1, z + 1], [x, y + 1, z + 1]] },
    { n: [0, 0, -1], neighbor: [x, y, z - 1], corners: [[x, y, z], [x, y + 1, z], [x + 1, y + 1, z], [x + 1, y, z]] }
  ];
  const edge = p.dark ? "rgba(15, 23, 42, 0.9)" : "rgba(30, 41, 59, 0.85)";
  const lineW = Math.max(1, Math.min(2.2, scale / 28));
  ctx.lineJoin = "round";
  for (const c of cubes) {
    const base = p.layerColors ? parseHex(LAYER_COLORS[c.y % LAYER_COLORS.length]) : CUBE_COLOR;
    for (const f of facesOf(c.x, c.y, c.z)) {
      if (filled(...f.neighbor)) continue;
      const nx = f.n[0] * cosA - f.n[2] * sinA;
      const nz = f.n[0] * sinA + f.n[2] * cosA;
      const ny = f.n[1];
      if (ny * sinE + nz * cosE <= 1e-6) continue;
      const camY = ny * cosE - nz * sinE;
      const camZ = ny * sinE + nz * cosE;
      const lambert = Math.max(0, nx * light.x + camY * light.y + camZ * light.z);
      const k = 0.62 + 0.42 * lambert;
      ctx.beginPath();
      f.corners.forEach(([x, y, z], i) => {
        const [sx, sy] = project(x, y, z);
        if (i === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      });
      ctx.closePath();
      ctx.fillStyle = hex(base, k);
      ctx.fill();
      ctx.lineWidth = lineW;
      ctx.strokeStyle = edge;
      ctx.stroke();
    }
  }
}
