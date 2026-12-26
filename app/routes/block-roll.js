import { jsx, jsxs } from "../../vendor/react.js";
import { createFileRoute } from "../shims/router.js";
import { useCallback, useEffect, useRef, useState } from "../../vendor/react.js";
import { Lightbulb, RotateCcw, Star, Undo2, Volume2, VolumeX } from "../shims/lucide.js";
import { GameTopBar } from "../components/GameTopBar.js";
import { HowToPlay } from "../components/HowToPlay.js";
import { blockRollDemo } from "../components/demos/block-roll.js";
import { StartButton, ToggleRow, optionClass, sectionLabelClass } from "../components/SetupUI.js";
import { DIFFS, judge, makePuzzle, planFall, roll, solve, startState } from "../lib/block-roll.js";
import { drawScene } from "../lib/block-render.js";
import { playBreak, playFall, playHit, playPreview, playWin, setSoundOn, warmUp } from "../lib/block-sfx.js";
import { NumberField } from "../components/NumberPad.js";
export const Route = createFileRoute("/block-roll")({
  head: () => ({
    meta: [
      { title: "블록 굴리기 — 두뇌 활동 게임" },
      { name: "description", content: "길쭉한 블록을 굴려서 구멍에 쏙 세워 넣는 퍼즐 게임. 돌 블록과 금속 블록의 묵직한 소리도 들어 보세요." },
      { property: "og:title", content: "블록 굴리기 — 두뇌 활동 게임" },
      { property: "og:description", content: "블록을 어떻게 굴려야 구멍에 세울 수 있을까? 앞을 내다보는 공간 퍼즐." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" }
    ]
  }),
  component: BlockRollGame
});
const ROLL_MS = 210;
const INTRO_MS = 520;
const SINK_MS = 650;
const FALL_MS = 950;
const TIP_MS = 900;
const OPEN_MS = 560;
const MATERIALS = [
  { key: "wood", label: "나무 블록", desc: "맑게 울리는 '딱·통' 소리", swatch: "linear-gradient(135deg,#d6a56a,#b9864f 55%,#8a5e33)" },
  { key: "stone", label: "돌 블록", desc: "둔탁한 '툭' 소리", swatch: "linear-gradient(135deg,#b9a898,#8a7a6a)" },
  { key: "metal", label: "금속 블록", desc: "묵직하게 울리는 '쿵—' 소리", swatch: "linear-gradient(135deg,#e6edf5,#9aa7b8 55%,#6b7787)" }
];
const KEY_DIR = {
  ArrowUp: "ym",
  ArrowRight: "xp",
  ArrowDown: "yp",
  ArrowLeft: "xm",
  w: "ym",
  d: "xp",
  s: "yp",
  a: "xm",
  W: "ym",
  D: "xp",
  S: "yp",
  A: "xm"
};
const PAD = [
  { dir: "xm", glyph: "↖", label: "왼쪽 위로 굴리기" },
  { dir: "ym", glyph: "↗", label: "오른쪽 위로 굴리기" },
  { dir: "yp", glyph: "↙", label: "왼쪽 아래로 굴리기" },
  { dir: "xp", glyph: "↘", label: "오른쪽 아래로 굴리기" }
];
const starsFor = (moves, min) => moves <= min ? 3 : moves <= Math.ceil(min * 1.4) ? 2 : 1;
const solvedKey = (d) => `block-roll-solved-${d}`;
function readSolved(d) {
  try {
    return Number(localStorage.getItem(solvedKey(d))) || 0;
  } catch {
    return 0;
  }
}
function addSolved(d) {
  try {
    localStorage.setItem(solvedKey(d), String(readSolved(d) + 1));
  } catch {
  }
}
const randomSeed = () => 1 + Math.floor(Math.random() * 99999);
function BlockRollGame() {
  const [phase, setPhase] = useState("setup");
  const [material, setMaterial] = useState(() => {
    try {
      const v = localStorage.getItem("block-roll-material");
      return v === "metal" || v === "wood" ? v : "stone";
    } catch {
      return "stone";
    }
  });
  const [sound, setSound] = useState(true);
  const [diff, setDiff] = useState(() => {
    try {
      const v = localStorage.getItem("block-roll-diff");
      return v && DIFFS.some((d) => d.key === v) ? v : "intro";
    } catch {
      return "intro";
    }
  });
  const [seedText, setSeedText] = useState("");
  const [puzzle, setPuzzle] = useState(null);
  const [moves, setMoves] = useState(0);
  const [clearInfo, setClearInfo] = useState(null);
  const [toast, setToast] = useState(null);
  const [hintDir, setHintDir] = useState(null);
  const [runId, setRunId] = useState(0);
  const [solved, setSolved] = useState(() => Object.fromEntries(DIFFS.map((d) => [d.key, readSolved(d.key)])));
  const engine = useRef(null);
  const canvasRef = useRef(null);
  const wrapRef = useRef(null);
  const materialRef = useRef(material);
  materialRef.current = material;
  useEffect(() => {
    setSoundOn(sound);
  }, [sound]);
  useEffect(() => {
    warmUp();
  }, []);
  const pickMaterial = (m) => {
    setMaterial(m);
    try {
      localStorage.setItem("block-roll-material", m);
    } catch {
    }
    playPreview(m);
  };
  const startPuzzle = (seed) => {
    setClearInfo(null);
    setPuzzle(makePuzzle(diff, seed ?? randomSeed()));
    setRunId((n) => n + 1);
    setPhase("playing");
  };
  useEffect(() => {
    if (phase !== "playing" || !puzzle) return;
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const board = puzzle.board;
    const min = puzzle.min;
    let st = startState(board);
    let hist = [];
    let mv = 0;
    let anim = { kind: "intro", t0: performance.now() };
    let queued = [];
    let over = "play";
    const broken = /* @__PURE__ */ new Map();
    let raf = 0;
    let cw = 0;
    let ch = 0;
    let hintTimer = 0;
    let toastTimer = 0;
    let goalGlowUntil = 0;
    const resize = () => {
      const r = wrap.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      cw = Math.max(200, Math.round(r.width));
      ch = Math.max(200, Math.round(r.height));
      canvas.width = Math.round(cw * dpr);
      canvas.height = Math.round(ch * dpr);
      canvas.style.width = `${cw}px`;
      canvas.style.height = `${ch}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);
    const showToast = (t) => {
      setToast(t);
      window.clearTimeout(toastTimer);
      toastTimer = window.setTimeout(() => setToast(null), 1400);
    };
    const reset = () => {
      st = startState(board);
      hist = [];
      mv = 0;
      queued = [];
      over = "play";
      broken.clear();
      setMoves(0);
      anim = { kind: "intro", t0: performance.now() };
    };
    const step = (d) => {
      if (over !== "play") return;
      if (anim) {
        if (queued.length < 4) queued.push(d);
        return;
      }
      setHintDir(null);
      const to = roll(st, d);
      const out = judge(board, to);
      mv += 1;
      setMoves(mv);
      anim = { kind: "roll", t0: performance.now(), from: st, to, dir: d, out };
      if (out === "fall") {
        anim.plan = planFall(board, to);
        over = "dead";
        queued = [];
      }
    };
    const finishRoll = (a, now) => {
      hist.push(a.from);
      st = a.to;
      anim = null;
      if (a.out === "ok") {
        playHit(materialRef.current, st.o === 0 ? "stand" : "lie");
        const q = queued.shift();
        if (q) step(q);
        return;
      }
      queued = [];
      if (a.out === "win") {
        over = "won";
        playWin(materialRef.current);
        anim = { kind: "sink", t0: now };
        return;
      }
      over = "dead";
      if (a.out === "break") {
        playBreak();
        broken.set(st.y * 64 + st.x, now);
        showToast("약한 칸이 부서졌어요!");
      } else {
        playFall(materialRef.current);
        showToast("떨어졌어요! 다시 해 봐요");
      }
      anim = { kind: "fall", t0: now, at: st };
    };
    engine.current = {
      move: step,
      undo: () => {
        if (anim || over !== "play" || hist.length === 0) return;
        st = hist.pop();
        mv = Math.max(0, mv - 1);
        setMoves(mv);
        setHintDir(null);
        playHit(materialRef.current, st.o === 0 ? "stand" : "lie");
      },
      restart: () => {
        reset();
        setClearInfo(null);
      },
      hint: () => {
        if (anim || over !== "play") return;
        const path = solve(board, st);
        if (!path || !path.length) return;
        setHintDir(path[0]);
        goalGlowUntil = performance.now() + 2500;
        window.clearTimeout(hintTimer);
        hintTimer = window.setTimeout(() => setHintDir(null), 2500);
      }
    };
    const frame = (now) => {
      let pose = { state: st };
      if (anim) {
        if (anim.kind === "intro") {
          const q = Math.min(1, (now - anim.t0) / INTRO_MS);
          const e = 1 - Math.pow(1 - q, 3);
          pose = { state: st, dz: (1 - e) * 6, alpha: Math.min(1, 0.3 + q * 1.4) };
          if (q >= 1) {
            anim = null;
            playHit(materialRef.current, "stand");
            const q2 = queued.shift();
            if (q2) step(q2);
          }
        } else if (anim.kind === "roll" && anim.out === "fall" && anim.plan) {
          const a = anim;
          const t = now - a.t0;
          const plan = a.plan;
          const sound2 = () => {
            if (a.sounded) return;
            a.sounded = true;
            playFall(materialRef.current);
            showToast("떨어졌어요! 다시 해 봐요");
          };
          if (plan.mode === "edge") {
            if (t < ROLL_MS) {
              const q = t / ROLL_MS;
              const e = q < 0.5 ? 2 * q * q : 1 - Math.pow(-2 * q + 2, 2) / 2;
              pose = { state: a.from, roll: { dir: a.dir, p: e } };
            } else {
              sound2();
              const s2 = Math.min(1, (t - ROLL_MS) / TIP_MS);
              const u = Math.max(0, s2 - 0.3);
              const slide = plan.sg * 2.2 * u * u;
              pose = {
                state: a.to,
                spin: { axis: plan.axis, e: plan.e, sg: plan.sg, rad: 0.05 + 1.8 * Math.pow(s2, 1.8) },
                shift: [plan.axis === "y" ? slide : 0, plan.axis === "x" ? slide : 0, -15 * u * u],
                alpha: 1 - Math.max(0, s2 - 0.55) / 0.45
              };
              if (s2 >= 1) reset();
            }
          } else {
            const x = Math.min(1, t / OPEN_MS);
            const e = x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
            const ft = Math.max(0, t - 200) / 1e3;
            if (t > 200) sound2();
            pose = { state: a.from, roll: { dir: a.dir, p: 1.45 * e }, shift: [0, 0, -13 * ft * ft], alpha: 1 - Math.max(0, t - 450) / 550 };
            if (t >= 1e3) reset();
          }
        } else if (anim.kind === "roll") {
          const q = Math.min(1, (now - anim.t0) / ROLL_MS);
          const e = q < 0.5 ? 2 * q * q : 1 - Math.pow(-2 * q + 2, 2) / 2;
          pose = { state: anim.from, roll: { dir: anim.dir, p: e } };
          if (q >= 1) {
            const a = anim;
            finishRoll(a, now);
            pose = { state: st };
          }
        } else if (anim.kind === "sink") {
          const q = Math.min(1, (now - anim.t0) / SINK_MS);
          pose = { state: st, dz: -q * 2.4, alpha: 1 - q * q };
          if (q >= 1) {
            anim = null;
            const stars = starsFor(mv, min);
            addSolved(puzzle.diff);
            setSolved(Object.fromEntries(DIFFS.map((d) => [d.key, readSolved(d.key)])));
            setClearInfo({ moves: mv, min, stars });
          }
        } else {
          const q = Math.min(1, (now - anim.t0) / FALL_MS);
          pose = { state: anim.at, dz: -(q * q * 10), alpha: 1 - Math.max(0, q - 0.55) / 0.45 };
          if (q >= 1) reset();
        }
      }
      const brokenAge = /* @__PURE__ */ new Map();
      broken.forEach((t0, k) => brokenAge.set(k, now - t0));
      drawScene(ctx, cw, ch, {
        board,
        pose,
        material: materialRef.current,
        broken: brokenAge,
        goalGlow: now < goalGlowUntil ? 1 : 0,
        time: now
      });
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    const onKey = (e) => {
      const t = e.target;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA")) return;
      const d = KEY_DIR[e.key];
      if (d) {
        e.preventDefault();
        if (!e.repeat) step(d);
      } else if (e.key === "z" || e.key === "Z" || e.key === "Backspace") {
        e.preventDefault();
        engine.current?.undo();
      } else if (e.key === "r" || e.key === "R") {
        engine.current?.restart();
      }
    };
    window.addEventListener("keydown", onKey);
    let sx = 0;
    let sy = 0;
    let down = false;
    const onDown = (e) => {
      down = true;
      sx = e.clientX;
      sy = e.clientY;
    };
    const onUp = (e) => {
      if (!down) return;
      down = false;
      const dx = e.clientX - sx;
      const dy = e.clientY - sy;
      if (Math.hypot(dx, dy) < 28) return;
      const ax = dx * 0.866 + dy * 0.5;
      const ay = -dx * 0.866 + dy * 0.5;
      if (Math.abs(ax) > Math.abs(ay) + 1) step(ax > 0 ? "xp" : "xm");
      else if (Math.abs(ay) > Math.abs(ax) + 1) step(ay > 0 ? "yp" : "ym");
      else step(dy > 0 ? dx > 0 ? "xp" : "yp" : dx > 0 ? "ym" : "xm");
    };
    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointerup", onUp);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("keydown", onKey);
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointerup", onUp);
      window.clearTimeout(hintTimer);
      window.clearTimeout(toastTimer);
      engine.current = null;
    };
  }, [phase, puzzle, runId]);
  const press = useCallback((d) => engine.current?.move(d), []);
  if (phase === "setup") {
    return /* @__PURE__ */ jsx("div", { className: "min-h-screen bg-background", children: /* @__PURE__ */ jsxs("div", { className: "mx-auto max-w-3xl px-4 py-6 md:py-10", children: [
      /* @__PURE__ */ jsx(GameTopBar, { title: "블록 굴리기", setup: true }),
      /* @__PURE__ */ jsxs("div", { className: "setup-boxed mt-8 space-y-4", children: [
        /* @__PURE__ */ jsxs(HowToPlay, { demo: blockRollDemo, children: [
          "길쭉한 블록을 ",
          /* @__PURE__ */ jsx("b", { children: "굴려서" }),
          " 판 위의 ",
          /* @__PURE__ */ jsx("b", { children: "구멍" }),
          "까지 옮기세요. 구멍에는 블록을 ",
          /* @__PURE__ */ jsx("b", { children: "똑바로 세워서" }),
          " 넣어야 해요. 판 밖으로 나가면 떨어져서 처음부터 다시 해요. 주황색 ",
          /* @__PURE__ */ jsx("b", { children: "약한 칸" }),
          "에는 블록을 세워서 올라가면 부서지니, 눕혀서 지나가세요. 키보드 방향키(또는 W·A·S·D), 아래 방향 버튼, 화면을 대각선으로 쓸어 넘기기로 움직여요."
        ] }),
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("label", { className: sectionLabelClass, children: "블록 재질 (눌러서 소리 들어 보기)" }),
          /* @__PURE__ */ jsx("div", { className: "grid grid-cols-3 gap-2", children: MATERIALS.map((m) => /* @__PURE__ */ jsxs("button", { type: "button", onClick: () => pickMaterial(m.key), className: optionClass(material === m.key), children: [
            /* @__PURE__ */ jsx("div", { className: "mx-auto mb-1.5 h-9 w-14 rounded-lg border border-black/20 shadow-inner", style: { background: m.swatch } }),
            /* @__PURE__ */ jsx("div", { children: m.label }),
            /* @__PURE__ */ jsx("div", { className: "mt-0.5 text-[11px] font-medium text-muted-foreground", children: m.desc })
          ] }, m.key)) })
        ] }),
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("label", { className: sectionLabelClass, children: "난이도 (문제는 매번 새로 만들어져요)" }),
          /* @__PURE__ */ jsx("div", { className: "grid grid-cols-2 gap-2 sm:grid-cols-4", children: DIFFS.map((d) => /* @__PURE__ */ jsxs(
            "button",
            {
              type: "button",
              onClick: () => {
                setDiff(d.key);
                try {
                  localStorage.setItem("block-roll-diff", d.key);
                } catch {
                }
              },
              className: optionClass(diff === d.key),
              children: [
                /* @__PURE__ */ jsx("div", { children: d.label }),
                /* @__PURE__ */ jsx("div", { className: "mt-0.5 text-[11px] font-medium text-muted-foreground", children: d.desc }),
                /* @__PURE__ */ jsx("div", { className: "mt-1 text-[11px] font-bold text-primary", children: solved[d.key] ? `${solved[d.key]}문제 해결` : "아직 없음" })
              ]
            },
            d.key
          )) })
        ] }),
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("label", { className: sectionLabelClass, htmlFor: "block-seed", children: "문제 번호 (선택)" }),
          /* @__PURE__ */ jsx(
            NumberField,
            {
              id: "block-seed",
              title: "문제 번호",
              value: seedText,
              onChange: setSeedText,
              placeholder: "비워 두면 무작위",
              maxLength: 6,
              keepValue: true,
              allowEmpty: true,
              className: "w-full rounded-xl border border-border bg-background px-3 py-2.5 text-left text-sm"
            }
          ),
          /* @__PURE__ */ jsx("p", { className: "mt-1.5 text-xs text-muted-foreground", children: "같은 난이도에서 같은 번호를 넣으면 누구나 똑같은 문제가 나와요. 모둠이 같은 문제로 겨룰 때 쓰세요." })
        ] }),
        /* @__PURE__ */ jsx(ToggleRow, { label: "효과음", desc: "굴릴 때 닿는 소리, 떨어지는 소리, 구멍에 들어가는 소리", checked: sound, onChange: setSound }),
        /* @__PURE__ */ jsx(StartButton, { onClick: () => startPuzzle(seedText ? Number(seedText) : void 0) })
      ] })
    ] }) });
  }
  const dlabel = DIFFS.find((d) => d.key === diff)?.label ?? "";
  return /* @__PURE__ */ jsx("div", { className: "min-h-screen bg-background text-foreground", children: /* @__PURE__ */ jsxs("div", { className: "mx-auto max-w-[1000px] px-3 py-4 sm:px-4 md:py-6", children: [
    /* @__PURE__ */ jsx(GameTopBar, { title: "블록 굴리기", onBack: () => setPhase("setup"), subtitle: puzzle ? `${DIFFS.find((d) => d.key === puzzle.diff)?.label} · 문제 ${puzzle.seed}` : "" }),
    /* @__PURE__ */ jsxs("div", { className: "mt-3 flex items-center justify-between gap-2", children: [
      /* @__PURE__ */ jsxs("div", { className: "rounded-2xl border border-border bg-card px-4 py-2 shadow-sm", children: [
        /* @__PURE__ */ jsx("span", { className: "text-xs font-bold text-muted-foreground", children: "움직임 " }),
        /* @__PURE__ */ jsx("span", { className: "text-2xl font-black tabular-nums", children: moves }),
        /* @__PURE__ */ jsx("span", { className: "text-xs font-semibold text-muted-foreground", children: " 번" }),
        puzzle && /* @__PURE__ */ jsxs("span", { className: "ml-2 text-xs font-semibold text-muted-foreground", children: [
          "· 가장 적게 ",
          puzzle.min,
          "번에 가능"
        ] })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2", children: [
        /* @__PURE__ */ jsx(Btn, { onClick: () => engine.current?.undo(), label: "되돌리기", icon: /* @__PURE__ */ jsx(Undo2, { className: "h-4 w-4" }) }),
        /* @__PURE__ */ jsx(Btn, { onClick: () => engine.current?.restart(), label: "처음부터", icon: /* @__PURE__ */ jsx(RotateCcw, { className: "h-4 w-4" }) }),
        /* @__PURE__ */ jsx(Btn, { onClick: () => engine.current?.hint(), label: "힌트", icon: /* @__PURE__ */ jsx(Lightbulb, { className: "h-4 w-4" }) }),
        /* @__PURE__ */ jsx(Btn, { onClick: () => setSound((s) => !s), label: sound ? "소리 끄기" : "소리 켜기", icon: sound ? /* @__PURE__ */ jsx(Volume2, { className: "h-4 w-4" }) : /* @__PURE__ */ jsx(VolumeX, { className: "h-4 w-4" }), iconOnly: true })
      ] })
    ] }),
    /* @__PURE__ */ jsxs(
      "div",
      {
        ref: wrapRef,
        className: "relative mt-3 w-full touch-none select-none overflow-hidden rounded-3xl border border-border shadow-inner",
        style: { height: "min(64vh, 600px)", minHeight: 280, background: "radial-gradient(ellipse at 50% 35%, #c2410c 0%, #7c2d12 45%, #2a0d06 100%)" },
        children: [
          /* @__PURE__ */ jsx("canvas", { ref: canvasRef, className: "block", "aria-label": "블록 굴리기 판" }),
          toast && /* @__PURE__ */ jsx("div", { className: "pointer-events-none absolute inset-x-0 top-3 mx-auto w-fit rounded-full bg-black/60 px-4 py-1.5 text-sm font-bold text-white", children: toast }),
          clearInfo && /* @__PURE__ */ jsx("div", { className: "absolute inset-0 flex items-center justify-center bg-black/45 p-4", children: /* @__PURE__ */ jsxs("div", { className: "w-full max-w-sm rounded-3xl bg-card p-6 text-center shadow-2xl", children: [
            /* @__PURE__ */ jsxs("p", { className: "text-sm font-bold text-muted-foreground", children: [
              dlabel,
              " · 문제 ",
              puzzle?.seed
            ] }),
            /* @__PURE__ */ jsx("p", { className: "mt-1 text-2xl font-black", children: "클리어!" }),
            /* @__PURE__ */ jsx("div", { className: "my-3 flex justify-center gap-1.5", children: [1, 2, 3].map((n) => /* @__PURE__ */ jsx(Star, { className: `h-9 w-9 ${n <= clearInfo.stars ? "fill-amber-400 text-amber-400" : "text-muted-foreground/30"}` }, n)) }),
            /* @__PURE__ */ jsxs("p", { className: "text-sm font-semibold", children: [
              clearInfo.moves,
              "번 만에 성공 ",
              /* @__PURE__ */ jsxs("span", { className: "text-muted-foreground", children: [
                "(가장 적게는 ",
                clearInfo.min,
                "번)"
              ] })
            ] }),
            /* @__PURE__ */ jsxs("div", { className: "mt-4 grid gap-2", children: [
              /* @__PURE__ */ jsx("button", { type: "button", onClick: () => startPuzzle(), className: "cursor-pointer rounded-xl bg-primary px-4 py-3 text-base font-black text-primary-foreground shadow transition-all hover:-translate-y-0.5", children: "다음 문제" }),
              /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-2 gap-2", children: [
                /* @__PURE__ */ jsx("button", { type: "button", onClick: () => startPuzzle(puzzle?.seed), className: "cursor-pointer rounded-xl border border-border bg-card px-3 py-2 text-sm font-bold hover:bg-secondary", children: "다시 하기" }),
                /* @__PURE__ */ jsx("button", { type: "button", onClick: () => setPhase("setup"), className: "cursor-pointer rounded-xl border border-border bg-card px-3 py-2 text-sm font-bold hover:bg-secondary", children: "난이도 바꾸기" })
              ] })
            ] })
          ] }) })
        ]
      }
    ),
    /* @__PURE__ */ jsxs("div", { className: "mt-3 flex items-center justify-center gap-4", children: [
      /* @__PURE__ */ jsx("p", { className: "hidden max-w-xs text-xs text-muted-foreground sm:block", children: "방향키·W A S D로도 굴릴 수 있어요. 되돌리기는 Z." }),
      /* @__PURE__ */ jsx("div", { className: "grid grid-cols-2 gap-2", role: "group", "aria-label": "굴리는 방향", children: PAD.map((p) => /* @__PURE__ */ jsx(
        "button",
        {
          type: "button",
          "aria-label": p.label,
          onClick: () => press(p.dir),
          className: `h-14 w-14 cursor-pointer rounded-2xl border-2 text-2xl font-black shadow-sm transition-all active:scale-95 sm:h-16 sm:w-16 ${hintDir === p.dir ? "animate-pulse border-amber-400 bg-amber-100 text-amber-700 ring-4 ring-amber-300" : "border-border bg-card hover:bg-secondary"}`,
          children: p.glyph
        },
        p.dir
      )) })
    ] }),
    /* @__PURE__ */ jsxs("p", { className: "mt-2 text-center text-xs text-muted-foreground", children: [
      "구멍에 블록을 ",
      /* @__PURE__ */ jsx("b", { children: "똑바로 세워서" }),
      " 넣으면 성공이에요. 주황색 칸은 세워서 올라가면 부서져요."
    ] })
  ] }) });
}
function Btn({ onClick, label, icon, iconOnly }) {
  return /* @__PURE__ */ jsxs(
    "button",
    {
      type: "button",
      onClick,
      "aria-label": label,
      className: "inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-border bg-card px-3 py-2 text-sm font-bold shadow-sm transition-all hover:bg-secondary",
      children: [
        icon,
        !iconOnly && /* @__PURE__ */ jsx("span", { className: "hidden sm:inline", children: label })
      ]
    }
  );
}
