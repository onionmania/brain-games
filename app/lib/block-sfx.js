let shared = null;
let master = null;
let enabled = true;
let source = "custom";
export const setSoundOn = (v) => {
  enabled = v;
};
export const setSoundSource = (v) => {
  source = v;
};
export function warmUp() {
  ensure();
}
export const hasCustomSounds = () => custom.size > 0;
const custom = /* @__PURE__ */ new Map();
let customVolume = 1;
let customStarted = false;
async function loadCustom(ctx) {
  if (customStarted) return;
  customStarted = true;
  try {
    const res = await fetch("./block-roll/sounds/sounds.json", { cache: "no-cache" });
    if (!res.ok) return;
    const j = await res.json();
    if (typeof j.volume === "number") customVolume = Math.max(0, Math.min(2, j.volume));
    await Promise.all(
      Object.entries(j.files ?? {}).map(async ([k, f]) => {
        try {
          const r = await fetch(`./block-roll/sounds/${encodeURIComponent(f)}`);
          if (!r.ok) return;
          custom.set(k, await ctx.decodeAudioData(await r.arrayBuffer()));
        } catch {
        }
      })
    );
  } catch {
  }
}
function playCustom(a, name, varyRate = false) {
  const buf = source === "custom" ? custom.get(name) : void 0;
  if (!buf) return false;
  const src = a.ctx.createBufferSource();
  src.buffer = buf;
  if (varyRate) src.playbackRate.value = 0.96 + Math.random() * 0.08;
  const g = a.ctx.createGain();
  g.gain.value = customVolume;
  src.connect(g).connect(a.out);
  src.start(a.ctx.currentTime + 5e-3);
  return true;
}
function ensure() {
  if (!enabled || typeof window === "undefined") return null;
  try {
    const AC = window.AudioContext ?? window.webkitAudioContext;
    if (!AC) return null;
    if (!shared) {
      shared = new AC();
      master = shared.createGain();
      master.gain.value = 0.9;
      const comp = shared.createDynamicsCompressor();
      master.connect(comp).connect(shared.destination);
    }
    if (shared.state === "suspended") void shared.resume();
    void loadCustom(shared);
    return { ctx: shared, out: master };
  } catch {
    return null;
  }
}
function noiseBurst(ctx, len) {
  const n = Math.max(1, Math.floor(ctx.sampleRate * len));
  const buf = ctx.createBuffer(1, n, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource();
  src.buffer = buf;
  return src;
}
function thump(ctx, out, t, f0, f1, dur, vol) {
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = "sine";
  o.frequency.setValueAtTime(f0, t);
  o.frequency.exponentialRampToValueAtTime(f1, t + dur);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(1e-4, t + dur);
  o.connect(g).connect(out);
  o.start(t);
  o.stop(t + dur + 0.02);
}
function tone(ctx, out, t, f, dur, vol, type = "sine") {
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.value = f;
  g.gain.setValueAtTime(1e-4, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
  g.gain.exponentialRampToValueAtTime(1e-4, t + dur);
  o.connect(g).connect(out);
  o.start(t);
  o.stop(t + dur + 0.02);
}
function stoneHit(ctx, out, t, land, v) {
  const heavy = land === "stand";
  const r = 0.92 + v * 0.16;
  thump(ctx, out, t, (heavy ? 120 : 150) * r, (heavy ? 42 : 55) * r, heavy ? 0.24 : 0.17, heavy ? 0.78 : 0.7);
  const n = noiseBurst(ctx, 0.12);
  const lp = ctx.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.setValueAtTime(heavy ? 900 : 1300, t);
  lp.frequency.exponentialRampToValueAtTime(250, t + 0.1);
  const g = ctx.createGain();
  g.gain.setValueAtTime(heavy ? 0.5 : 0.45, t);
  g.gain.exponentialRampToValueAtTime(1e-4, t + (heavy ? 0.13 : 0.09));
  n.connect(lp).connect(g).connect(out);
  n.start(t);
  const n2 = noiseBurst(ctx, 0.05);
  const hp = ctx.createBiquadFilter();
  hp.type = "bandpass";
  hp.frequency.value = 2400;
  hp.Q.value = 0.8;
  const g2 = ctx.createGain();
  g2.gain.setValueAtTime(1e-4, t + 0.03);
  g2.gain.exponentialRampToValueAtTime(0.05, t + 0.04);
  g2.gain.exponentialRampToValueAtTime(1e-4, t + 0.1);
  n2.connect(hp).connect(g2).connect(out);
  n2.start(t + 0.03);
}
function metalHit(ctx, out, t, land, v) {
  const heavy = land === "stand";
  const base = (heavy ? 150 : 185) * (0.96 + v * 0.08);
  thump(ctx, out, t, base * 0.9, base * 0.38, heavy ? 0.3 : 0.22, heavy ? 0.55 : 0.4);
  const partials = [
    // 배수, 크기, 울리는 시간(초)
    [1, 0.26, heavy ? 0.95 : 0.7],
    [2.32, 0.17, heavy ? 0.7 : 0.5],
    [3.87, 0.11, 0.45],
    [5.41, 0.065, 0.3],
    [7.2, 0.035, 0.18]
  ];
  const lp = ctx.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.value = 4200;
  lp.connect(out);
  for (const [m, vol, dur] of partials) {
    const o = ctx.createOscillator();
    const g2 = ctx.createGain();
    o.type = "sine";
    o.frequency.value = base * m;
    g2.gain.setValueAtTime(vol, t);
    g2.gain.exponentialRampToValueAtTime(1e-4, t + dur);
    o.connect(g2).connect(lp);
    o.start(t);
    o.stop(t + dur + 0.02);
  }
  const n = noiseBurst(ctx, 0.05);
  const hp = ctx.createBiquadFilter();
  hp.type = "highpass";
  hp.frequency.value = 1800;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.2, t);
  g.gain.exponentialRampToValueAtTime(1e-4, t + 0.045);
  n.connect(hp).connect(g).connect(out);
  n.start(t);
}
export const hitSound = (ctx, out, t, m, land, v = Math.random()) => m === "metal" ? metalHit(ctx, out, t, land, v) : m === "wood" ? woodHit(ctx, out, t, land, v) : stoneHit(ctx, out, t, land, v);
function woodHit(ctx, out, t, land, v) {
  const heavy = land === "stand";
  const base = (heavy ? 190 : 250) * (0.95 + v * 0.1);
  thump(ctx, out, t, base * 1.1, base * 0.6, heavy ? 0.16 : 0.11, heavy ? 0.55 : 0.45);
  const partials = [
    [1, 0.24, heavy ? 0.2 : 0.14],
    [2.4, 0.15, 0.1],
    [4.1, 0.06, 0.06]
  ];
  const lp = ctx.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.value = 2600;
  lp.connect(out);
  for (const [m, vol, dur] of partials) {
    const o = ctx.createOscillator();
    const g2 = ctx.createGain();
    o.type = "sine";
    o.frequency.value = base * m;
    g2.gain.setValueAtTime(vol, t);
    g2.gain.exponentialRampToValueAtTime(1e-4, t + dur);
    o.connect(g2).connect(lp);
    o.start(t);
    o.stop(t + dur + 0.02);
  }
  const n = noiseBurst(ctx, 0.05);
  const bp = ctx.createBiquadFilter();
  bp.type = "bandpass";
  bp.frequency.value = 1300;
  bp.Q.value = 1.1;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.4, t);
  g.gain.exponentialRampToValueAtTime(1e-4, t + 0.05);
  n.connect(bp).connect(g).connect(out);
  n.start(t);
}
function fallSound(ctx, out, t, m) {
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = "triangle";
  o.frequency.setValueAtTime(420, t);
  o.frequency.exponentialRampToValueAtTime(70, t + 0.7);
  g.gain.setValueAtTime(1e-4, t);
  g.gain.exponentialRampToValueAtTime(0.14, t + 0.05);
  g.gain.exponentialRampToValueAtTime(1e-4, t + 0.75);
  o.connect(g).connect(out);
  o.start(t);
  o.stop(t + 0.8);
  const n = noiseBurst(ctx, 0.5);
  const bp = ctx.createBiquadFilter();
  bp.type = "bandpass";
  bp.frequency.setValueAtTime(1800, t);
  bp.frequency.exponentialRampToValueAtTime(300, t + 0.5);
  const gn = ctx.createGain();
  gn.gain.setValueAtTime(0.1, t);
  gn.gain.exponentialRampToValueAtTime(1e-4, t + 0.5);
  n.connect(bp).connect(gn).connect(out);
  n.start(t);
  const far = ctx.createGain();
  far.gain.value = 0.45;
  far.connect(out);
  hitSound(ctx, far, t + 0.78, m, "stand", 0.5);
}
function winSound(ctx, out, t, m) {
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = "sine";
  o.frequency.setValueAtTime(520, t);
  o.frequency.exponentialRampToValueAtTime(110, t + 0.32);
  g.gain.setValueAtTime(0.18, t);
  g.gain.exponentialRampToValueAtTime(1e-4, t + 0.34);
  o.connect(g).connect(out);
  o.start(t);
  o.stop(t + 0.36);
  const far = ctx.createGain();
  far.gain.value = 0.6;
  far.connect(out);
  hitSound(ctx, far, t + 0.36, m, "stand", 0.4);
  [523, 659, 784, 1047].forEach((f, i) => tone(ctx, out, t + 0.55 + i * 0.1, f, 0.28, 0.12, "triangle"));
}
function breakSound(ctx, out, t) {
  for (let i = 0; i < 5; i++) {
    const tt = t + i * 0.035 + Math.random() * 0.02;
    const n = noiseBurst(ctx, 0.04);
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = 900 + Math.random() * 2200;
    bp.Q.value = 1.4;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.3 - i * 0.04, tt);
    g.gain.exponentialRampToValueAtTime(1e-4, tt + 0.05);
    n.connect(bp).connect(g).connect(out);
    n.start(tt);
  }
  thump(ctx, out, t, 180, 60, 0.18, 0.5);
}
export const fallSfx = (ctx, out, t, m) => fallSound(ctx, out, t, m);
export const winSfx = (ctx, out, t, m) => winSound(ctx, out, t, m);
export const breakSfx = (ctx, out, t) => breakSound(ctx, out, t);
export function playHit(m, land) {
  const a = ensure();
  if (!a) return;
  if (playCustom(a, `${m}-${land}`, true)) return;
  hitSound(a.ctx, a.out, a.ctx.currentTime + 5e-3, m, land);
}
export function playFall(m) {
  const a = ensure();
  if (!a) return;
  if (playCustom(a, "fall")) return;
  fallSfx(a.ctx, a.out, a.ctx.currentTime + 5e-3, m);
}
export function playWin(m) {
  const a = ensure();
  if (!a) return;
  if (playCustom(a, "win")) return;
  winSfx(a.ctx, a.out, a.ctx.currentTime + 5e-3, m);
}
export function playBreak() {
  const a = ensure();
  if (!a) return;
  if (playCustom(a, "break")) return;
  breakSfx(a.ctx, a.out, a.ctx.currentTime + 5e-3);
}
export function playPreview(m) {
  const a = ensure();
  if (!a) return;
  if (source === "custom" && (custom.has(`${m}-lie`) || custom.has(`${m}-stand`))) {
    playCustom(a, `${m}-lie`, true);
    window.setTimeout(() => playCustom(a, `${m}-stand`, true), 450);
    return;
  }
  const t = a.ctx.currentTime + 5e-3;
  hitSound(a.ctx, a.out, t, m, "lie", 0.5);
  hitSound(a.ctx, a.out, t + 0.45, m, "stand", 0.5);
}
