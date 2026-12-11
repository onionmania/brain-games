import { jsx, jsxs } from "../../vendor/react.js";
import { createFileRoute } from "../shims/router.js";
import { memo, useCallback, useEffect, useMemo, useRef, useState } from "../../vendor/react.js";
import { Lightbulb, Pause, Play, RotateCcw } from "../shims/lucide.js";
import { GameTopBar } from "../components/GameTopBar.js";
import { HowToPlay } from "../components/HowToPlay.js";
import { appleBoxDemo } from "../components/demos/apple-box.js";
import { ResultScreen } from "../components/ResultScreen.js";
import { CountPicker, StartButton, ToggleRow, optionClass, sectionLabelClass } from "../components/SetupUI.js";
import { THEMES, TokenBody, TokenSvg } from "../components/AppleBoxToken.js";
import { playClear, playCorrect, playTick } from "../lib/sfx.js";
import { BOARD_SIZES, findMoves, makeBoard, pickHint, rectCells, rectSum } from "../lib/apple-box.js";
export const Route = createFileRoute("/apple-box")({
  head: () => ({
    meta: [
      { title: "10 만들기 — 두뇌 활동 게임" },
      { name: "description", content: "드래그로 숫자 그림을 묶어 합이 10이 되면 지우는 게임. 제한 시간 안에 최대한 많이 지워 보세요." },
      { property: "og:title", content: "10 만들기 — 두뇌 활동 게임" },
      { property: "og:description", content: "합이 10이 되는 묶음을 찾아 지우는 수 감각 게임." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" }
    ]
  }),
  component: AppleBoxGame
});
const HINTS_PER_ROUND = 2;
const fmt = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
const bestKey = (target, size, sec) => `apple-box-best-${target === 10 ? "" : "t20-"}${size}-${sec}`;
const readBest = (k) => {
  try {
    return Number(localStorage.getItem(k)) || 0;
  } catch {
    return 0;
  }
};
const writeBest = (k, v) => {
  try {
    localStorage.setItem(k, String(v));
  } catch {
  }
};
const Cell = memo(function Cell2({ theme, v, gone, lit }) {
  return /* @__PURE__ */ jsx(TokenSvg, { theme, v, gone, lit });
});
function AppleBoxGame() {
  const [phase, setPhase] = useState("setup");
  const [mode, setMode] = useState("timed");
  const [timeLimit, setTimeLimit] = useState(120);
  const [sizeKey, setSizeKey] = useState("easy");
  const [target, setTarget] = useState(10);
  const [hintOn, setHintOn] = useState(true);
  const [theme, setTheme] = useState("circle");
  const th = THEMES.find((x) => x.key === theme);
  const size = BOARD_SIZES.find((s) => s.key === sizeKey);
  const { cols, rows } = size;
  const [vals, setVals] = useState([]);
  const [gone, setGone] = useState([]);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(120);
  const [paused, setPaused] = useState(false);
  const [hintsLeft, setHintsLeft] = useState(HINTS_PER_ROUND);
  const [hint, setHint] = useState(null);
  const [drag, setDrag] = useState(null);
  const [floats, setFloats] = useState([]);
  const [notice, setNotice] = useState("");
  const [best, setBest] = useState(0);
  const [newBest, setNewBest] = useState(false);
  const boardRef = useRef(null);
  const floatId = useRef(0);
  const hintTimer = useRef(void 0);
  const total = cols * rows;
  const timed = mode === "timed";
  const moves = useMemo(() => vals.length ? findMoves(vals, gone, cols, rows, target) : [], [vals, gone, cols, rows, target]);
  const newBoard = () => {
    setVals(makeBoard(cols, rows, Math.random, target));
    setGone(Array.from({ length: cols * rows }, () => false));
    setDrag(null);
    setHint(null);
    setNotice("");
  };
  const startGame = () => {
    newBoard();
    setScore(0);
    setTimeLeft(timeLimit);
    setPaused(false);
    setHintsLeft(HINTS_PER_ROUND);
    setNewBest(false);
    setBest(timed ? readBest(bestKey(target, sizeKey, timeLimit)) : 0);
    setPhase("playing");
  };
  const finish = useCallback(() => {
    playClear();
    setDrag(null);
    setPhase("result");
  }, []);
  useEffect(() => {
    if (phase !== "result" || !timed) return;
    const k = bestKey(target, sizeKey, timeLimit);
    const prev = readBest(k);
    if (score > prev) {
      writeBest(k, score);
      setNewBest(prev > 0);
      setBest(score);
    } else {
      setBest(prev);
    }
  }, [phase]);
  useEffect(() => {
    if (phase !== "playing" || !timed || paused) return;
    const id = window.setInterval(() => setTimeLeft((t) => t - 1), 1e3);
    return () => window.clearInterval(id);
  }, [phase, timed, paused]);
  useEffect(() => {
    if (phase === "playing" && timed && timeLeft <= 0) finish();
  }, [phase, timed, timeLeft, finish]);
  const cleared = gone.filter(Boolean).length;
  useEffect(() => {
    if (phase !== "playing" || vals.length === 0) return;
    if (cleared === total) {
      const id = window.setTimeout(finish, 900);
      return () => window.clearTimeout(id);
    }
    if (moves.length === 0) {
      if (timed) {
        setNotice("더 지울 곳이 없어요!");
        const id = window.setTimeout(finish, 1800);
        return () => window.clearTimeout(id);
      }
      setNotice("더 지울 곳이 없어요. 새 판으로 바꿔 보세요!");
    } else {
      setNotice("");
    }
  }, [phase, vals, cleared, total, moves.length, timed, finish]);
  const cellAt = (e) => {
    const el = boardRef.current;
    if (!el) return 0;
    const b = el.getBoundingClientRect();
    const c = Math.min(cols - 1, Math.max(0, Math.floor((e.clientX - b.left) / b.width * cols)));
    const r = Math.min(rows - 1, Math.max(0, Math.floor((e.clientY - b.top) / b.height * rows)));
    return r * cols + c;
  };
  const toRect = (d) => ({
    r1: Math.min(Math.floor(d.a / cols), Math.floor(d.b / cols)),
    r2: Math.max(Math.floor(d.a / cols), Math.floor(d.b / cols)),
    c1: Math.min(d.a % cols, d.b % cols),
    c2: Math.max(d.a % cols, d.b % cols)
  });
  const onDown = (e) => {
    if (paused || phase !== "playing") return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const c = cellAt(e);
    setHint(null);
    setDrag({ a: c, b: c });
  };
  const onMove = (e) => {
    if (!drag) return;
    const c = cellAt(e);
    if (c !== drag.b) setDrag({ a: drag.a, b: c });
  };
  const onUp = () => {
    if (!drag) return;
    const r = toRect(drag);
    setDrag(null);
    if (rectSum(vals, gone, cols, r) !== target) return;
    const cells = rectCells(cols, r).filter((i) => !gone[i]);
    if (cells.length < 2) return;
    const next = gone.slice();
    for (const i of cells) next[i] = true;
    setGone(next);
    setScore((s) => s + cells.length);
    playCorrect();
    const id = ++floatId.current;
    setFloats((f) => [...f, { id, x: (r.c1 + r.c2 + 1) / 2 / cols * 100, y: (r.r1 + r.r2 + 1) / 2 / rows * 100, n: cells.length }]);
    window.setTimeout(() => setFloats((f) => f.filter((x) => x.id !== id)), 1e3);
  };
  const showHint = () => {
    if (!hintOn || paused || timed && hintsLeft <= 0) return;
    const h = pickHint(moves);
    if (!h) return;
    playTick();
    setHint(h);
    if (timed) setHintsLeft((n) => n - 1);
    window.clearTimeout(hintTimer.current);
    hintTimer.current = window.setTimeout(() => setHint(null), 3e3);
  };
  const restart = () => {
    newBoard();
    setScore(0);
    setTimeLeft(timeLimit);
    setPaused(false);
    setHintsLeft(HINTS_PER_ROUND);
  };
  if (phase === "setup") {
    return /* @__PURE__ */ jsx("div", { className: "min-h-screen bg-background", children: /* @__PURE__ */ jsxs("div", { className: "mx-auto max-w-3xl px-4 py-6 md:py-10", children: [
      /* @__PURE__ */ jsx(GameTopBar, { title: `${target} 만들기`, setup: true }),
      /* @__PURE__ */ jsxs("div", { className: "setup-boxed mt-8 space-y-4", children: [
        /* @__PURE__ */ jsxs(HowToPlay, { demo: appleBoxDemo, children: [
          "그림마다 1~9 숫자가 적혀 있어요. 손가락이나 마우스로 ",
          /* @__PURE__ */ jsx("b", { children: "직사각형" }),
          "을 그려서, 안에 있는 숫자를 모두 더한 값이 ",
          /* @__PURE__ */ jsxs("b", { children: [
            "정확히 ",
            target
          ] }),
          "이 되면 그 그림들이 지워져요. 지운 그림은 한 개에 1점! 이미 지운 빈칸은 0으로 계산하니까 빈칸을 가로질러도 돼요. 제한 시간 안에 최대한 많이 지워 보세요."
        ] }),
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("label", { className: sectionLabelClass, children: "게임 모드" }),
          /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-2 gap-2", children: [
            /* @__PURE__ */ jsxs("button", { type: "button", onClick: () => setMode("timed"), className: optionClass(mode === "timed"), children: [
              /* @__PURE__ */ jsx("div", { children: "기록 도전" }),
              /* @__PURE__ */ jsx("div", { className: "mt-0.5 text-[11px] font-medium text-muted-foreground", children: "제한 시간 안에 최고 점수 · 기록 저장" })
            ] }),
            /* @__PURE__ */ jsxs("button", { type: "button", onClick: () => setMode("practice"), className: optionClass(mode === "practice"), children: [
              /* @__PURE__ */ jsx("div", { children: "연습" }),
              /* @__PURE__ */ jsx("div", { className: "mt-0.5 text-[11px] font-medium text-muted-foreground", children: "시간 제한 없이 천천히 · 힌트 무제한" })
            ] })
          ] }),
          timed && /* @__PURE__ */ jsxs("div", { className: "mt-3", children: [
            /* @__PURE__ */ jsx("p", { className: "mb-2 text-xs font-semibold text-muted-foreground", children: "제한 시간" }),
            /* @__PURE__ */ jsx(
              CountPicker,
              {
                label: null,
                unit: "초",
                value: timeLimit,
                onChange: setTimeLimit,
                presets: [60, 120, 180],
                showInfinite: false,
                presetLabel: (v) => `${v}초`,
                min: 10,
                max: 900,
                customStart: 90
              }
            )
          ] })
        ] }),
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("label", { className: sectionLabelClass, children: "난이도 (판 크기)" }),
          /* @__PURE__ */ jsx("div", { className: "grid grid-cols-2 gap-2 sm:grid-cols-4", children: BOARD_SIZES.map((s) => /* @__PURE__ */ jsxs("button", { type: "button", onClick: () => setSizeKey(s.key), className: optionClass(sizeKey === s.key), children: [
            /* @__PURE__ */ jsx("div", { children: s.label }),
            /* @__PURE__ */ jsxs("div", { className: "mt-0.5 text-[11px] font-medium text-muted-foreground", children: [
              s.cols,
              "×",
              s.rows,
              " · 그림 ",
              s.cols * s.rows,
              "개"
            ] })
          ] }, s.key)) })
        ] }),
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("label", { className: sectionLabelClass, children: "목표 합" }),
          /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-2 gap-2", children: [
            /* @__PURE__ */ jsxs("button", { type: "button", onClick: () => setTarget(10), className: optionClass(target === 10), children: [
              /* @__PURE__ */ jsx("div", { children: "10 만들기" }),
              /* @__PURE__ */ jsx("div", { className: "mt-0.5 text-[11px] font-medium text-muted-foreground", children: "두 개만 묶어도 돼요 (3+7)" })
            ] }),
            /* @__PURE__ */ jsxs("button", { type: "button", onClick: () => setTarget(20), className: optionClass(target === 20), children: [
              /* @__PURE__ */ jsx("div", { children: "20 만들기" }),
              /* @__PURE__ */ jsx("div", { className: "mt-0.5 text-[11px] font-medium text-muted-foreground", children: "세 개 이상 묶어야 해요 (4+7+9)" })
            ] })
          ] })
        ] }),
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("label", { className: sectionLabelClass, children: "그림 테마" }),
          /* @__PURE__ */ jsx("div", { className: "grid grid-cols-3 gap-2", children: THEMES.map((x) => /* @__PURE__ */ jsxs("button", { type: "button", onClick: () => setTheme(x.key), className: optionClass(theme === x.key), children: [
            /* @__PURE__ */ jsx("div", { className: `mx-auto mb-1 flex w-fit items-center gap-0.5 rounded-lg px-1.5 py-1 ${x.board}`, children: x.preview.map((n) => /* @__PURE__ */ jsx("svg", { viewBox: "0 0 40 40", className: "h-8 w-8", "aria-hidden": "true", children: /* @__PURE__ */ jsx(TokenBody, { theme: x.key, v: n }) }, n)) }),
            /* @__PURE__ */ jsx("div", { children: x.label }),
            /* @__PURE__ */ jsx("div", { className: "mt-0.5 text-[11px] font-medium text-muted-foreground", children: x.desc })
          ] }, x.key)) })
        ] }),
        /* @__PURE__ */ jsx("div", { className: "grid gap-3 sm:grid-cols-2", children: /* @__PURE__ */ jsx(ToggleRow, { label: "힌트 쓰기", desc: timed ? `한 판에 ${HINTS_PER_ROUND}번, 지울 수 있는 곳 하나를 알려 줘요.` : "지울 수 있는 곳 하나를 알려 줘요.", checked: hintOn, onChange: setHintOn }) }),
        /* @__PURE__ */ jsx(StartButton, { onClick: startGame })
      ] })
    ] }) });
  }
  if (phase === "result") {
    const perfect = cleared === total;
    return /* @__PURE__ */ jsx(ResultScreen, { title: `${target} 만들기`, scores: [score], displayName: () => "나", onNewGame: () => setPhase("setup"), detail: () => `${total}개 중 ${cleared}개 지움`, children: /* @__PURE__ */ jsxs("div", { className: "mt-6 space-y-3 text-center", children: [
      perfect && /* @__PURE__ */ jsx("p", { className: "text-lg font-black text-success", children: "🎉 퍼펙트! 모두 지웠어요!" }),
      timed && /* @__PURE__ */ jsxs("p", { className: "text-sm font-semibold text-muted-foreground", children: [
        newBest ? "🎉 새 최고 기록이에요! " : "",
        "이 설정의 최고 기록: ",
        /* @__PURE__ */ jsxs("b", { className: "text-foreground", children: [
          best,
          "점"
        ] })
      ] }),
      /* @__PURE__ */ jsxs(
        "button",
        {
          type: "button",
          onClick: startGame,
          className: "inline-flex cursor-pointer items-center gap-2 rounded-xl bg-primary px-6 py-3 text-base font-black text-primary-foreground shadow-sm transition-all hover:brightness-110",
          children: [
            /* @__PURE__ */ jsx(RotateCcw, { className: "h-5 w-5" }),
            " 같은 설정으로 다시"
          ]
        }
      )
    ] }) });
  }
  const sel = drag ? toRect(drag) : null;
  const selSum = sel ? rectSum(vals, gone, cols, sel) : 0;
  const selOk = sel !== null && selSum === target;
  const selSet = sel ? new Set(rectCells(cols, sel)) : null;
  const rectStyle = (r) => ({
    left: `${r.c1 / cols * 100}%`,
    top: `${r.r1 / rows * 100}%`,
    width: `${(r.c2 - r.c1 + 1) / cols * 100}%`,
    height: `${(r.r2 - r.r1 + 1) / rows * 100}%`
  });
  const lowTime = timed && timeLeft <= 10;
  return /* @__PURE__ */ jsxs("div", { className: "min-h-screen bg-background text-foreground", children: [
    /* @__PURE__ */ jsx("style", { children: `@keyframes ab-float{0%{opacity:0;transform:translate(-50%,0) scale(.6)}20%{opacity:1;transform:translate(-50%,-10px) scale(1.15)}100%{opacity:0;transform:translate(-50%,-48px) scale(1)}}@keyframes ab-pulse{0%,100%{opacity:.35}50%{opacity:1}}` }),
    /* @__PURE__ */ jsxs("div", { className: "mx-auto max-w-[1100px] px-3 py-4 sm:px-4 md:py-6", children: [
      /* @__PURE__ */ jsx(GameTopBar, { title: `${target} 만들기`, onBack: () => setPhase("setup"), onEnd: finish }),
      /* @__PURE__ */ jsxs("div", { className: "mt-4 flex flex-wrap items-center gap-2 sm:gap-3", children: [
        /* @__PURE__ */ jsxs("div", { className: "rounded-2xl border border-border bg-card px-4 py-2 shadow-sm", children: [
          /* @__PURE__ */ jsx("span", { className: "text-xs font-bold text-muted-foreground", children: "점수 " }),
          /* @__PURE__ */ jsx("span", { className: "text-2xl font-black tabular-nums", children: score }),
          /* @__PURE__ */ jsxs("span", { className: "text-xs font-semibold text-muted-foreground", children: [
            " / ",
            total
          ] })
        ] }),
        timed && /* @__PURE__ */ jsxs("div", { className: "min-w-[140px] flex-1", children: [
          /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between text-xs font-bold", children: [
            /* @__PURE__ */ jsx("span", { className: "text-muted-foreground", children: "남은 시간" }),
            /* @__PURE__ */ jsx("span", { className: `text-lg font-black tabular-nums ${lowTime ? "text-destructive" : ""}`, children: fmt(Math.max(0, timeLeft)) })
          ] }),
          /* @__PURE__ */ jsx("div", { className: "mt-1 h-3 overflow-hidden rounded-full bg-secondary", children: /* @__PURE__ */ jsx("div", { className: `h-full rounded-full transition-all duration-1000 ease-linear ${lowTime ? "bg-destructive" : "bg-primary"}`, style: { width: `${Math.max(0, timeLeft / timeLimit * 100)}%` } }) })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "ml-auto flex items-center gap-2", children: [
          hintOn && /* @__PURE__ */ jsxs(
            "button",
            {
              type: "button",
              onClick: showHint,
              disabled: timed && hintsLeft <= 0,
              className: "inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-border bg-card px-3 py-2 text-sm font-bold shadow-sm transition-all hover:bg-secondary disabled:cursor-not-allowed disabled:opacity-40",
              children: [
                /* @__PURE__ */ jsx(Lightbulb, { className: "h-4 w-4" }),
                " 힌트",
                timed ? ` ${hintsLeft}` : ""
              ]
            }
          ),
          /* @__PURE__ */ jsxs("button", { type: "button", onClick: () => setPaused((p) => !p), className: "inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-border bg-card px-3 py-2 text-sm font-bold shadow-sm transition-all hover:bg-secondary", children: [
            paused ? /* @__PURE__ */ jsx(Play, { className: "h-4 w-4" }) : /* @__PURE__ */ jsx(Pause, { className: "h-4 w-4" }),
            " ",
            paused ? "계속" : "멈춤"
          ] }),
          /* @__PURE__ */ jsxs("button", { type: "button", onClick: restart, className: "inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-border bg-card px-3 py-2 text-sm font-bold shadow-sm transition-all hover:bg-secondary", children: [
            /* @__PURE__ */ jsx(RotateCcw, { className: "h-4 w-4" }),
            " 새 판"
          ] })
        ] })
      ] }),
      notice && /* @__PURE__ */ jsx("p", { className: "mt-3 rounded-xl bg-accent/15 px-4 py-2 text-center text-sm font-bold text-accent", children: notice }),
      /* @__PURE__ */ jsx("div", { className: "mt-3 flex justify-center", children: /* @__PURE__ */ jsxs(
        "div",
        {
          className: `relative select-none rounded-2xl border border-border p-2 shadow-sm sm:p-3 ${th.board}`,
          style: { width: `min(100%, calc((100vh - 250px) * ${cols / rows}))`, minWidth: 280 },
          children: [
            /* @__PURE__ */ jsxs(
              "div",
              {
                ref: boardRef,
                className: "relative grid touch-none",
                style: { gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`, aspectRatio: `${cols} / ${rows}` },
                onPointerDown: onDown,
                onPointerMove: onMove,
                onPointerUp: onUp,
                onPointerCancel: () => setDrag(null),
                "data-board": true,
                children: [
                  vals.map((v, i) => /* @__PURE__ */ jsx(Cell, { theme, v, gone: gone[i], lit: !gone[i] && !!selSet?.has(i) }, i)),
                  hint && /* @__PURE__ */ jsx("div", { className: "pointer-events-none absolute rounded-lg border-4 border-dashed border-amber-400 bg-amber-300/20", style: { ...rectStyle(hint), animation: "ab-pulse 0.9s ease-in-out infinite" } }),
                  sel && /* @__PURE__ */ jsx(
                    "div",
                    {
                      className: "pointer-events-none absolute rounded-lg border-[3px]",
                      style: { ...rectStyle(sel), borderColor: selOk ? "#10b981" : th.sel, background: selOk ? "rgba(16,185,129,0.22)" : "rgba(125,150,255,0.16)", boxShadow: selOk ? "0 0 14px rgba(16,185,129,.7)" : void 0 },
                      children: /* @__PURE__ */ jsxs(
                        "span",
                        {
                          className: `absolute left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-black text-white shadow ${sel.r1 === 0 ? "top-full mt-1" : "-top-1 -translate-y-full"}`,
                          style: { background: selOk ? "#059669" : "#2563eb" },
                          children: [
                            "합 ",
                            selSum,
                            selOk ? " ✓" : ""
                          ]
                        }
                      )
                    }
                  ),
                  floats.map((f) => /* @__PURE__ */ jsxs("span", { className: "pointer-events-none absolute text-2xl font-black text-success drop-shadow", style: { left: `${f.x}%`, top: `${f.y}%`, animation: "ab-float 1s ease-out forwards", textShadow: "0 1px 3px rgba(0,0,0,.5)" }, children: [
                    "+",
                    f.n
                  ] }, f.id))
                ]
              }
            ),
            paused && /* @__PURE__ */ jsxs("div", { className: "absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 rounded-2xl bg-background/90 backdrop-blur-sm", children: [
              /* @__PURE__ */ jsx("p", { className: "text-2xl font-black", children: "일시정지" }),
              /* @__PURE__ */ jsxs("button", { type: "button", onClick: () => setPaused(false), className: "inline-flex cursor-pointer items-center gap-2 rounded-xl bg-primary px-6 py-3 text-base font-black text-primary-foreground shadow-sm hover:brightness-110", children: [
                /* @__PURE__ */ jsx(Play, { className: "h-5 w-5" }),
                " 계속하기"
              ] })
            ] })
          ]
        }
      ) }),
      /* @__PURE__ */ jsxs("p", { className: "mt-3 text-center text-xs text-muted-foreground", children: [
        size.label,
        " ",
        cols,
        "×",
        rows,
        " · ",
        timed ? `${timeLimit}초 도전` : "연습",
        " · 드래그로 사각형을 그려 합이 ",
        target,
        "이 되면 지워져요"
      ] })
    ] })
  ] });
}
