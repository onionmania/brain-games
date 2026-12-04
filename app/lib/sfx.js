let ctx = null;
function ac() {
  if (typeof window === "undefined") return null;
  try {
    const AC = window.AudioContext ?? window.webkitAudioContext;
    if (!AC) return null;
    ctx ??= new AC();
    if (ctx.state === "suspended") void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}
function notes(freqs, type, vol, gap, len) {
  const a = ac();
  if (!a) return;
  freqs.forEach((f, i) => {
    const o = a.createOscillator();
    const g = a.createGain();
    o.type = type;
    o.frequency.value = f;
    const t = a.currentTime + i * gap;
    g.gain.setValueAtTime(1e-4, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.02);
    g.gain.exponentialRampToValueAtTime(1e-4, t + len);
    o.connect(g).connect(a.destination);
    o.start(t);
    o.stop(t + len + 0.05);
  });
}
export const playCorrect = () => notes([660, 880, 1180], "triangle", 0.2, 0.09, 0.18);
export const playWrong = () => notes([220, 160], "sawtooth", 0.09, 0.12, 0.22);
export const playTick = () => notes([620], "sine", 0.08, 0, 0.1);
export const playClear = () => notes([523, 659, 784, 1047], "triangle", 0.2, 0.1, 0.25);
