import { cells, roll } from "./block-roll.js";
const K = 0.866;
const TILE_H = 0.34;
const proj = (v) => [(v[0] - v[1]) * K, (v[0] + v[1]) * 0.5 - v[2]];
function dims(o) {
  return o === 0 ? [1, 1, 2] : o === 1 ? [2, 1, 1] : [1, 2, 1];
}
const FACES = [
  { idx: [1, 3, 7, 5], n: [1, 0, 0] },
  { idx: [0, 4, 6, 2], n: [-1, 0, 0] },
  { idx: [2, 6, 7, 3], n: [0, 1, 0] },
  { idx: [0, 1, 5, 4], n: [0, -1, 0] },
  { idx: [4, 5, 7, 6], n: [0, 0, 1] },
  { idx: [0, 2, 3, 1], n: [0, 0, -1] }
];
function rollRot(s, dir, p) {
  const [w, d] = dims(s.o);
  const th = Math.PI / 2 * p;
  const c = Math.cos(th);
  const sn = Math.sin(th);
  return (v, asVec) => {
    const [x, y, z] = v;
    if (dir === "xp" || dir === "xm") {
      const px = asVec ? 0 : dir === "xp" ? s.x + w : s.x;
      const dx = x - px;
      const sg2 = dir === "xp" ? 1 : -1;
      return [px + dx * c + sg2 * z * sn, y, -sg2 * dx * sn + z * c];
    }
    const py = asVec ? 0 : dir === "yp" ? s.y + d : s.y;
    const dy = y - py;
    const sg = dir === "yp" ? 1 : -1;
    return [x, py + dy * c + sg * z * sn, -sg * dy * sn + z * c];
  };
}
function edgeRot(sp) {
  const c = Math.cos(sp.rad);
  const sn = Math.sin(sp.rad);
  const sg = sp.sg;
  return (v, asVec) => {
    const [x, y, z] = v;
    if (sp.axis === "y") {
      const dx = x - (asVec ? 0 : sp.e);
      return [(asVec ? 0 : sp.e) + dx * c + sg * z * sn, y, -sg * dx * sn + z * c];
    }
    const dy = y - (asVec ? 0 : sp.e);
    return [x, (asVec ? 0 : sp.e) + dy * c + sg * z * sn, -sg * dy * sn + z * c];
  };
}
function boxVerts(x0, y0, z0, w, d, h) {
  const out = [];
  for (let i = 0; i < 8; i++) out.push([x0 + (i & 1 ? w : 0), y0 + (i & 2 ? d : 0), z0 + (i & 4 ? h : 0)]);
  return out;
}
const LIGHT = (() => {
  const l = [-0.2, 0.35, 0.9];
  const m = Math.hypot(...l);
  return [l[0] / m, l[1] / m, l[2] / m];
})();
const shadeOf = (n) => 0.5 + 0.5 * Math.max(0, n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2]);
const rgb = (c, k, a = 1) => `rgba(${Math.min(255, Math.round(c[0] * k))},${Math.min(255, Math.round(c[1] * k))},${Math.min(255, Math.round(c[2] * k))},${a})`;
let speckle = null;
function speckles(ctx) {
  if (speckle) return speckle;
  const cv = document.createElement("canvas");
  cv.width = cv.height = 64;
  const g = cv.getContext("2d");
  let seed = 7;
  const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  for (let i = 0; i < 160; i++) {
    g.fillStyle = rnd() < 0.5 ? "rgba(0,0,0,0.16)" : "rgba(255,255,255,0.12)";
    const r = 0.6 + rnd() * 1.6;
    g.beginPath();
    g.arc(rnd() * 64, rnd() * 64, r, 0, 7);
    g.fill();
  }
  speckle = ctx.createPattern(cv, "repeat");
  return speckle;
}
let grain = null;
function grainPattern(ctx) {
  if (grain) return grain;
  const cv = document.createElement("canvas");
  cv.width = 96;
  cv.height = 48;
  const g = cv.getContext("2d");
  let seed = 11;
  const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  for (let i = 0; i < 26; i++) {
    g.strokeStyle = rnd() < 0.7 ? "rgba(70,38,14,0.22)" : "rgba(255,225,170,0.16)";
    g.lineWidth = 0.6 + rnd() * 1.6;
    const y = rnd() * 48;
    g.beginPath();
    g.moveTo(0, y);
    g.bezierCurveTo(30, y + (rnd() - 0.5) * 7, 62, y + (rnd() - 0.5) * 7, 96, y);
    g.stroke();
  }
  grain = ctx.createPattern(cv, "repeat");
  return grain;
}
function drawBox(ctx, verts, rot, look, S, ox, oy, alpha = 1) {
  const pts = verts.map((v) => {
    const r = rot ? rot(v, false) : v;
    return { w: r, s: proj(r) };
  });
  const faces = FACES.map((f) => {
    const n = rot ? rot(f.n, true) : f.n;
    return { f, n, vis: n[0] + n[1] + n[2] > 0.02 };
  }).filter((f) => f.vis);
  faces.sort((a, b) => a.n[0] + a.n[1] + a.n[2] - (b.n[0] + b.n[1] + b.n[2]));
  ctx.save();
  ctx.globalAlpha = alpha;
  for (const { f, n } of faces) {
    const sh = shadeOf(n);
    ctx.beginPath();
    f.idx.forEach((i, k) => {
      const [sx, sy] = pts[i].s;
      if (k === 0) ctx.moveTo(ox + sx * S, oy + sy * S);
      else ctx.lineTo(ox + sx * S, oy + sy * S);
    });
    ctx.closePath();
    if (look.kind === "metal") {
      let minX = 1e9, minY = 1e9, maxX = -1e9, maxY = -1e9;
      for (const i of f.idx) {
        const [sx, sy] = pts[i].s;
        minX = Math.min(minX, ox + sx * S);
        maxX = Math.max(maxX, ox + sx * S);
        minY = Math.min(minY, oy + sy * S);
        maxY = Math.max(maxY, oy + sy * S);
      }
      const gr = ctx.createLinearGradient(minX, minY, maxX, maxY);
      gr.addColorStop(0, rgb(look.base, sh * 1.12));
      gr.addColorStop(0.42, rgb(look.base, sh * 1.3));
      gr.addColorStop(0.55, rgb(look.base, sh * 0.92));
      gr.addColorStop(1, rgb(look.base, sh * 0.78));
      ctx.fillStyle = gr;
    } else {
      ctx.fillStyle = rgb(look.base, sh);
    }
    ctx.fill();
    if (look.kind === "stone") {
      const pat = speckles(ctx);
      if (pat) {
        ctx.save();
        ctx.clip();
        ctx.fillStyle = pat;
        ctx.fillRect(ox - 2e3, oy - 2e3, 4e3, 4e3);
        ctx.restore();
      }
    }
    if (look.kind === "wood") {
      const pat = grainPattern(ctx);
      if (pat) {
        ctx.save();
        ctx.clip();
        ctx.fillStyle = pat;
        ctx.fillRect(ox - 2e3, oy - 2e3, 4e3, 4e3);
        ctx.restore();
      }
    }
    ctx.lineWidth = Math.max(1, S * 0.03);
    ctx.lineJoin = "round";
    ctx.strokeStyle = look.kind === "wood" ? "rgba(60,32,12,0.55)" : look.kind === "metal" ? "rgba(255,255,255,0.55)" : look.kind === "stone" ? "rgba(40,30,24,0.5)" : "rgba(0,0,0,0.28)";
    ctx.stroke();
  }
  ctx.restore();
}
const BASE = { stone: [166, 150, 134], metal: [174, 184, 198], wood: [186, 134, 82] };
export function fitView(board, cw, ch) {
  let minX = 1e9, minY = 1e9, maxX = -1e9, maxY = -1e9;
  for (let y = 0; y < board.h; y++)
    for (let x = 0; x < board.w; x++) {
      if (!board.tiles[y][x]) continue;
      for (const [cx, cy] of [[x, y], [x + 1, y], [x, y + 1], [x + 1, y + 1]]) {
        for (const z of [-TILE_H, 2.2]) {
          const [sx, sy] = proj([cx, cy, z]);
          minX = Math.min(minX, sx);
          maxX = Math.max(maxX, sx);
          minY = Math.min(minY, sy);
          maxY = Math.max(maxY, sy);
        }
      }
    }
  const bw = maxX - minX || 1;
  const bh = maxY - minY || 1;
  const S = Math.min(cw * 0.94 / bw, ch * 0.94 / bh);
  return { S, ox: cw / 2 - (minX + maxX) / 2 * S, oy: ch / 2 - (minY + maxY) / 2 * S };
}
function poseRot(pose) {
  const s = pose.state;
  let rot = pose.spin ? edgeRot(pose.spin) : pose.roll ? rollRot(s, pose.roll.dir, pose.roll.p) : null;
  if (pose.tilt && !pose.roll && !pose.spin) rot = rollRot(s, pose.tilt.dir, Math.min(1, pose.tilt.deg / 90));
  if (pose.shift) {
    const inner = rot;
    const [sx, sy, sz] = pose.shift;
    rot = (v, asVec) => {
      const r = inner ? inner(v, asVec) : v;
      return asVec ? r : [r[0] + sx, r[1] + sy, r[2] + sz];
    };
  }
  return rot;
}
export function drawScene(ctx, cw, ch, a) {
  const { board, pose, material } = a;
  const { S, ox, oy } = fitView(board, cw, ch);
  ctx.clearRect(0, 0, cw, ch);
  const occupied = [...cells(pose.state), ...pose.roll ? cells(roll(pose.state, pose.roll.dir)) : []];
  let blockSum = Math.max(...occupied.map(([x, y]) => x + y));
  if (pose.shift) {
    const [w, d, h] = dims(pose.state.o);
    const rot = poseRot(pose);
    const c = rot([pose.state.x + w / 2, pose.state.y + d / 2, h / 2], false);
    if (c[2] < 0.05) blockSum = Math.min(blockSum, c[0] + c[1] - 1);
  }
  let blockDrawn = false;
  const drawBlock = () => {
    blockDrawn = true;
    const s = pose.state;
    const [w, d, h] = dims(s.o);
    const verts = boxVerts(s.x, s.y, 0 + (pose.dz ?? 0), w, d, h);
    const rot = poseRot(pose);
    drawBox(ctx, verts, rot, { base: BASE[material], kind: material }, S, ox, oy, pose.alpha ?? 1);
  };
  const order = [];
  for (let y = 0; y < board.h; y++) for (let x = 0; x < board.w; x++) if (board.tiles[y][x]) order.push({ x, y });
  order.sort((p, q) => p.x + p.y - (q.x + q.y) || p.x - q.x);
  for (const { x, y } of order) {
    if (!blockDrawn && x + y > blockSum) drawBlock();
    const t = board.tiles[y][x];
    const k = y * 64 + x;
    const br = a.broken.get(k);
    if (t === "G") {
      drawHole(ctx, x, y, S, ox, oy, a.goalGlow ?? 0, a.time);
      continue;
    }
    const checker = (x + y) % 2 === 0 ? 1 : 0.94;
    const fragile = t === "f";
    const base = fragile ? [226, 150, 72] : [206, 209, 214];
    const dz = br === void 0 ? 0 : -Math.pow(br / 1e3, 2) * 14;
    const al = br === void 0 ? 1 : Math.max(0, 1 - br / 700);
    if (al <= 0) continue;
    drawBox(ctx, boxVerts(x, y, -TILE_H + dz, 1, 1, TILE_H), null, { base: base.map((c) => c * checker), kind: fragile ? "fragile" : "tile" }, S, ox, oy, al);
    if (fragile) {
      ctx.save();
      ctx.globalAlpha = al * 0.5;
      ctx.strokeStyle = "rgba(90,40,10,0.7)";
      ctx.lineWidth = Math.max(1, S * 0.025);
      for (const f of [0.25, 0.5, 0.75]) {
        const p1 = proj([x + f, y + 0.06, dz]);
        const p2 = proj([x + f, y + 0.94, dz]);
        ctx.beginPath();
        ctx.moveTo(ox + p1[0] * S, oy + p1[1] * S);
        ctx.lineTo(ox + p2[0] * S, oy + p2[1] * S);
        ctx.stroke();
      }
      ctx.restore();
    }
  }
  if (!blockDrawn) drawBlock();
}
function poly(ctx, pts, S, ox, oy) {
  ctx.beginPath();
  pts.forEach((p, i) => {
    const [sx, sy] = proj(p);
    if (i === 0) ctx.moveTo(ox + sx * S, oy + sy * S);
    else ctx.lineTo(ox + sx * S, oy + sy * S);
  });
  ctx.closePath();
}
function drawHole(ctx, x, y, S, ox, oy, glow, time) {
  const m = 0.1;
  const depth = 0.9;
  drawBox(ctx, boxVerts(x, y, -TILE_H, 1, 1, TILE_H), null, { base: [112, 116, 124], kind: "tile" }, S, ox, oy);
  poly(ctx, [[x + m, y + m, -depth], [x + 1 - m, y + m, -depth], [x + 1 - m, y + 1 - m, -depth], [x + m, y + 1 - m, -depth]], S, ox, oy);
  ctx.fillStyle = "#0b0402";
  ctx.fill();
  poly(ctx, [[x + m, y + m, 0], [x + m, y + 1 - m, 0], [x + m, y + 1 - m, -depth], [x + m, y + m, -depth]], S, ox, oy);
  ctx.fillStyle = "#3a1a10";
  ctx.fill();
  poly(ctx, [[x + m, y + m, 0], [x + 1 - m, y + m, 0], [x + 1 - m, y + m, -depth], [x + m, y + m, -depth]], S, ox, oy);
  ctx.fillStyle = "#2a1109";
  ctx.fill();
  poly(ctx, [[x + m, y + m, 0], [x + 1 - m, y + m, 0], [x + 1 - m, y + 1 - m, 0], [x + m, y + 1 - m, 0]], S, ox, oy);
  ctx.lineWidth = Math.max(1.5, S * 0.05);
  ctx.strokeStyle = "rgba(20,8,4,0.9)";
  ctx.stroke();
  if (glow > 0) {
    const pulse = 0.5 + 0.5 * Math.sin(time / 180);
    poly(ctx, [[x + m, y + m, 0], [x + 1 - m, y + m, 0], [x + 1 - m, y + 1 - m, 0], [x + m, y + 1 - m, 0]], S, ox, oy);
    ctx.strokeStyle = `rgba(255,220,90,${0.35 + 0.5 * pulse * glow})`;
    ctx.lineWidth = Math.max(2, S * 0.07);
    ctx.stroke();
  }
}
function facesOf(verts, rot) {
  const pts = verts.map((v) => proj(rot ? rot(v, false) : v));
  return FACES.map((f) => ({ f, n: rot ? rot(f.n, true) : f.n })).filter(({ n }) => n[0] + n[1] + n[2] > 0.02).sort((a, b) => a.n[0] + a.n[1] + a.n[2] - (b.n[0] + b.n[1] + b.n[2])).map(({ f, n }) => ({ pts: f.idx.map((i) => pts[i]), shade: shadeOf(n) }));
}
export function blockFaces(pose) {
  const s = pose.state;
  const [w, d, h] = dims(s.o);
  return facesOf(boxVerts(s.x, s.y, pose.dz ?? 0, w, d, h), pose.roll ? rollRot(s, pose.roll.dir, pose.roll.p) : null);
}
export const tileFaces = (x, y, dz = 0) => facesOf(boxVerts(x, y, -TILE_H + dz, 1, 1, TILE_H), null);
export const projectPoint = (x, y, z = 0) => proj([x, y, z]);
