import { Fragment, jsx, jsxs } from "../../vendor/react.js";
import { createFileRoute } from "../shims/router.js";
import { useEffect, useMemo, useRef, useState } from "../../vendor/react.js";
import { Check, ChevronRight, Lightbulb, RotateCcw, Star, Undo2 } from "../shims/lucide.js";
import { GameTopBar } from "../components/GameTopBar.js";
import { HowToPlay } from "../components/HowToPlay.js";
import { ToolBtn } from "../components/PuzzleTools.js";
import { optionClass, sectionLabelClass } from "../components/SetupUI.js";
import { playClear, playTick } from "../lib/sfx.js";
import { EXIT_ROW, N, isSolved, parse, range, solve } from "../lib/parking.js";
import { LEVELS } from "../lib/parking-levels.js";
export const Route = createFileRoute("/parking")({
  head: () => ({
    meta: [
      { title: "주차장 탈출 — 두뇌 활동 게임" },
      { name: "description", content: "차를 앞뒤로 밀어 길을 만들고 빨간 차를 주차장 밖으로 빼내는 퍼즐. 160문제." },
      { property: "og:title", content: "주차장 탈출 — 두뇌 활동 게임" },
      { property: "og:type", content: "website" }
    ]
  }),
  component: ParkingGame
});
const DIFFS = [
  { key: "beginner", label: "입문", desc: "3~6번" },
  { key: "easy", label: "쉬움", desc: "7~12번" },
  { key: "normal", label: "보통", desc: "13~20번" },
  { key: "hard", label: "어려움", desc: "21번 이상" }
];
const COLORS = ["#3b82f6", "#22c55e", "#f59e0b", "#a855f7", "#06b6d4", "#ec4899", "#84cc16", "#f97316", "#6366f1", "#14b8a6", "#eab308", "#8b5cf6", "#0ea5e9", "#d946ef", "#10b981"];
const TRUCKS = ["#475569", "#7c3aed", "#0f766e", "#b45309", "#1d4ed8", "#be185d"];
const STORE = "parking-cleared-v1";
function loadCleared() {
  try {
    return JSON.parse(localStorage.getItem(STORE) || "{}");
  } catch {
    return {};
  }
}
function saveCleared(v) {
  try {
    localStorage.setItem(STORE, JSON.stringify(v));
  } catch {
  }
}
const starsFor = (moves, min) => moves <= min ? 3 : moves <= min + 4 ? 2 : 1;
function carColor(cars, k) {
  if (k === 0) return "#ef4444";
  const c = cars[k];
  const trucks = cars.slice(1, k).filter((x) => x.len === 3).length;
  const autos = cars.slice(1, k).filter((x) => x.len === 2).length;
  return c.len === 3 ? TRUCKS[trucks % TRUCKS.length] : COLORS[autos % COLORS.length];
}
function ParkingGame() {
  const [phase, setPhase] = useState("setup");
  const [diff, setDiff] = useState("beginner");
  const [idx, setIdx] = useState(0);
  const [cleared, setCleared] = useState({});
  const [cars, setCars] = useState([]);
  const [moves, setMoves] = useState(0);
  const [hints, setHints] = useState(0);
  const [won, setWon] = useState(false);
  const [drag, setDrag] = useState(null);
  const [hintCar, setHintCar] = useState(-1);
  const history = useRef([]);
  const boardRef = useRef(null);
  const dragInfo = useRef(null);
  useEffect(() => setCleared(loadCleared()), []);
  const level = LEVELS[diff][idx];
  const levelKey = `${diff}:${idx}`;
  const open = (d, i) => {
    setDiff(d);
    setIdx(i);
    setCars(parse(LEVELS[d][i].b));
    setMoves(0);
    setHints(0);
    setWon(false);
    setDrag(null);
    setHintCar(-1);
    history.current = [];
    setPhase("playing");
  };
  const commit = (next) => {
    history.current.push(cars);
    setCars(next);
    setMoves((m) => m + 1);
    if (isSolved(next)) {
      setWon(true);
      playClear();
      const total = moves + 1;
      setCleared((c) => {
        const best = c[levelKey] ? Math.min(c[levelKey], total) : total;
        const v = { ...c, [levelKey]: best };
        saveCleared(v);
        return v;
      });
    }
  };
  const onDown = (e, k) => {
    if (won || !boardRef.current) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    const [lo, hi] = range(cars, k);
    const c = cars[k];
    dragInfo.current = { k, start: c.horiz ? c.col : c.row, x: e.clientX, y: e.clientY, lo, hi, cell: boardRef.current.clientWidth / N };
    setDrag({ k, off: 0 });
    setHintCar(-1);
  };
  const onMove = (e) => {
    const d = dragInfo.current;
    if (!d) return;
    const c = cars[d.k];
    const raw = (c.horiz ? e.clientX - d.x : e.clientY - d.y) / d.cell;
    const off = Math.max(d.lo - d.start, Math.min(d.hi - d.start, raw));
    setDrag({ k: d.k, off });
  };
  const onUp = () => {
    const d = dragInfo.current;
    if (!d || !drag) return;
    dragInfo.current = null;
    const pos = d.start + Math.round(drag.off);
    setDrag(null);
    if (pos !== d.start) {
      playTick();
      commit(cars.map((c, i) => i !== d.k ? c : c.horiz ? { ...c, col: pos } : { ...c, row: pos }));
    }
  };
  const undo = () => {
    const prev = history.current.pop();
    if (!prev || won) return;
    setCars(prev);
    setMoves((m) => m + 1);
  };
  const restart = () => {
    setCars(parse(level.b));
    setMoves(0);
    setHints(0);
    setHintCar(-1);
    history.current = [];
  };
  const hint = () => {
    if (won) return;
    const sol = solve(cars);
    if (!sol || !sol.length) return;
    const { k, pos } = sol[0];
    setHints((h) => h + 1);
    setHintCar(k);
    commit(cars.map((c, i) => i !== k ? c : c.horiz ? { ...c, col: pos } : { ...c, row: pos }));
  };
  const doneCount = useMemo(() => LEVELS[diff].filter((_, i) => cleared[`${diff}:${i}`]).length, [cleared, diff]);
  if (phase === "setup") {
    return /* @__PURE__ */ jsx("div", { className: "min-h-screen bg-background text-foreground", children: /* @__PURE__ */ jsxs("div", { className: "mx-auto max-w-3xl px-4 py-6 md:py-10", children: [
      /* @__PURE__ */ jsx(GameTopBar, { title: "주차장 탈출", setup: true }),
      /* @__PURE__ */ jsxs("div", { className: "mt-8 space-y-4", children: [
        /* @__PURE__ */ jsx(HowToPlay, { children: "주차장이 꽉 막혔어요! 차를 손가락으로 끌어서 앞뒤로 밀 수 있어요. 차는 옆으로는 못 가고, 다른 차를 넘어갈 수도 없어요. 다른 차들을 비켜 길을 만들고, 빨간 차를 오른쪽 출구로 빼내면 성공이에요. 적은 횟수로 빼낼수록 별을 많이 받아요." }),
        /* @__PURE__ */ jsxs("div", { className: "rounded-2xl border border-border bg-card p-4 shadow-sm", children: [
          /* @__PURE__ */ jsx("p", { className: sectionLabelClass, children: "난이도 (가장 빨리 풀 때 차를 미는 횟수)" }),
          /* @__PURE__ */ jsx("div", { className: "grid grid-cols-2 gap-2 sm:grid-cols-4", children: DIFFS.map((d) => /* @__PURE__ */ jsxs("button", { type: "button", onClick: () => setDiff(d.key), className: optionClass(diff === d.key), children: [
            d.label,
            /* @__PURE__ */ jsx("span", { className: "mt-0.5 block text-[11px] font-medium text-muted-foreground", children: d.desc })
          ] }, d.key)) })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "rounded-2xl border border-border bg-card p-4 shadow-sm", children: [
          /* @__PURE__ */ jsxs("div", { className: "mb-3 flex items-center justify-between", children: [
            /* @__PURE__ */ jsx("p", { className: sectionLabelClass + " mb-0", children: "문제 고르기" }),
            /* @__PURE__ */ jsxs("span", { className: "text-sm font-bold text-muted-foreground", children: [
              doneCount,
              " / ",
              LEVELS[diff].length,
              " 해결"
            ] })
          ] }),
          /* @__PURE__ */ jsx("div", { className: "grid grid-cols-5 gap-2 sm:grid-cols-8", children: LEVELS[diff].map((l, i) => {
            const best = cleared[`${diff}:${i}`];
            const st2 = best ? starsFor(best, l.m) : 0;
            return /* @__PURE__ */ jsxs(
              "button",
              {
                type: "button",
                onClick: () => open(diff, i),
                className: "flex aspect-square cursor-pointer flex-col items-center justify-center rounded-xl border-2 font-black tabular-nums shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-lg " + (best ? "border-success/50 bg-success/10" : "border-border bg-background"),
                children: [
                  /* @__PURE__ */ jsx("span", { className: "text-lg sm:text-xl", children: i + 1 }),
                  /* @__PURE__ */ jsx("span", { className: "flex h-3 items-center text-[10px] leading-none text-amber-500", children: best ? "★".repeat(st2) : "" })
                ]
              },
              i
            );
          }) }),
          /* @__PURE__ */ jsx("p", { className: "mt-3 text-xs text-muted-foreground", children: "번호가 클수록 어려워요. 푼 문제는 초록색으로 표시돼요(이 기기에만 기억해요)." })
        ] })
      ] })
    ] }) });
  }
  const diffLabel = DIFFS.find((d) => d.key === diff).label;
  const st = Math.max(1, starsFor(moves, level.m) - (hints ? 1 : 0));
  const hasNext = idx + 1 < LEVELS[diff].length;
  return /* @__PURE__ */ jsx("div", { className: "min-h-screen bg-background text-foreground", children: /* @__PURE__ */ jsxs("div", { className: "mx-auto max-w-6xl px-4 py-6", children: [
    /* @__PURE__ */ jsx("div", { className: "mb-5", children: /* @__PURE__ */ jsx(GameTopBar, { title: "주차장 탈출", onBack: () => setPhase("setup"), subtitle: `${diffLabel} ${idx + 1}번` }) }),
    /* @__PURE__ */ jsxs("div", { className: "grid items-start gap-5 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]", children: [
      /* @__PURE__ */ jsx("div", { className: "mx-auto w-full max-w-[560px] pr-[6%]", children: /* @__PURE__ */ jsxs("div", { className: "relative rounded-[22px] bg-slate-500 p-[3%] shadow-lg dark:bg-slate-700", children: [
        /* @__PURE__ */ jsx(
          "div",
          {
            className: "absolute right-0 flex translate-x-full items-center",
            style: { top: `calc(3% + ${EXIT_ROW / N * 94}%)`, height: `${94 / N}%` },
            children: /* @__PURE__ */ jsx(ChevronRight, { className: "h-8 w-8 animate-pulse text-red-500", strokeWidth: 3.5 })
          }
        ),
        /* @__PURE__ */ jsxs(
          "div",
          {
            ref: boardRef,
            className: "relative aspect-square w-full touch-none select-none overflow-visible rounded-xl bg-slate-200 dark:bg-slate-300",
            onPointerMove: onMove,
            onPointerUp: onUp,
            onPointerCancel: onUp,
            children: [
              /* @__PURE__ */ jsx("div", { className: "absolute inset-0 grid grid-cols-6 grid-rows-6 overflow-hidden rounded-xl", children: Array.from({ length: N * N }, (_, i) => /* @__PURE__ */ jsx("div", { className: "border border-slate-300/90 dark:border-slate-400/70" }, i)) }),
              /* @__PURE__ */ jsx("div", { className: "absolute -right-[3.2%] w-[3.4%] bg-slate-200 dark:bg-slate-300", style: { top: `${EXIT_ROW / N * 100}%`, height: `${100 / N}%` } }),
              cars.map((c, k) => {
                const off = drag?.k === k ? drag.off : 0;
                const exitShift = won && k === 0 ? 2.2 : 0;
                const col = c.col + (c.horiz ? off + exitShift : 0);
                const row = c.row + (c.horiz ? 0 : off);
                const w = c.horiz ? c.len : 1;
                const h = c.horiz ? 1 : c.len;
                const color = carColor(cars, k);
                const dragging = drag?.k === k;
                return /* @__PURE__ */ jsx(
                  "div",
                  {
                    onPointerDown: (e) => onDown(e, k),
                    className: "absolute p-[0.9%] " + (won ? "" : c.horiz ? "cursor-ew-resize" : "cursor-ns-resize"),
                    style: {
                      left: `${col / N * 100}%`,
                      top: `${row / N * 100}%`,
                      width: `${w / N * 100}%`,
                      height: `${h / N * 100}%`,
                      transition: dragging ? "none" : won && k === 0 ? "left 0.9s ease-in, opacity 0.5s 0.5s" : "left 0.18s, top 0.18s",
                      opacity: won && k === 0 ? 0 : 1,
                      zIndex: dragging ? 5 : 1
                    },
                    children: /* @__PURE__ */ jsxs(
                      "div",
                      {
                        className: "relative h-full w-full rounded-[14%] border-[3px] border-black/25 shadow-md " + (hintCar === k ? "ring-4 ring-amber-300" : ""),
                        style: { background: color, borderRadius: c.horiz ? `${18 / c.len}% / 18%` : `18% / ${18 / c.len}%` },
                        children: [
                          /* @__PURE__ */ jsx(
                            "div",
                            {
                              className: "absolute rounded-[3px] bg-white/55",
                              style: c.horiz ? { right: "10%", top: "18%", width: `${16 / c.len}%`, height: "64%" } : { bottom: "10%", left: "18%", height: `${16 / c.len}%`, width: "64%" }
                            }
                          ),
                          /* @__PURE__ */ jsx(
                            "div",
                            {
                              className: "absolute rounded-[3px] bg-white/35",
                              style: c.horiz ? { left: "9%", top: "22%", width: `${10 / c.len}%`, height: "56%" } : { top: "9%", left: "22%", height: `${10 / c.len}%`, width: "56%" }
                            }
                          ),
                          k === 0 && /* @__PURE__ */ jsx("span", { className: "absolute inset-0 flex items-center justify-center text-[clamp(14px,4vw,26px)] font-black text-white drop-shadow", children: "★" })
                        ]
                      }
                    )
                  },
                  c.id
                );
              })
            ]
          }
        )
      ] }) }),
      /* @__PURE__ */ jsxs("div", { className: "mx-auto w-full max-w-[560px] space-y-4", children: [
        /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-2 gap-3", children: [
          /* @__PURE__ */ jsxs("div", { className: "rounded-2xl border border-border bg-card px-4 py-3 text-center shadow-sm", children: [
            /* @__PURE__ */ jsx("p", { className: "text-xs font-bold text-muted-foreground", children: "움직인 횟수" }),
            /* @__PURE__ */ jsx("p", { className: "text-3xl font-black tabular-nums", children: moves })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "rounded-2xl border border-border bg-card px-4 py-3 text-center shadow-sm", children: [
            /* @__PURE__ */ jsx("p", { className: "text-xs font-bold text-muted-foreground", children: "가장 적게" }),
            /* @__PURE__ */ jsx("p", { className: "text-3xl font-black tabular-nums text-primary", children: level.m })
          ] })
        ] }),
        won ? /* @__PURE__ */ jsxs("div", { className: "space-y-3 rounded-2xl border-2 border-success/50 bg-success/10 p-5 text-center shadow-sm", children: [
          /* @__PURE__ */ jsx("p", { className: "text-3xl font-black text-success", children: "탈출 성공! 🚗💨" }),
          /* @__PURE__ */ jsx("p", { className: "flex justify-center gap-1 text-amber-400", children: [0, 1, 2].map((s) => /* @__PURE__ */ jsx(Star, { className: "h-9 w-9", fill: s < st ? "currentColor" : "none", strokeWidth: 2 }, s)) }),
          /* @__PURE__ */ jsxs("p", { className: "font-bold", children: [
            moves,
            "번 만에 빼냈어요",
            moves <= level.m ? " · 가장 빠른 방법!" : ` · 가장 적게는 ${level.m}번`,
            hints ? ` · 힌트 ${hints}번` : ""
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-2 gap-2", children: [
            /* @__PURE__ */ jsx("button", { type: "button", onClick: () => open(diff, idx), className: "cursor-pointer rounded-xl border border-border bg-background px-3 py-3 font-bold shadow-sm transition-all hover:scale-[1.02] hover:shadow-lg", children: "다시 하기" }),
            /* @__PURE__ */ jsx(
              "button",
              {
                type: "button",
                onClick: () => hasNext ? open(diff, idx + 1) : setPhase("setup"),
                className: "cursor-pointer rounded-xl bg-primary px-3 py-3 font-extrabold text-primary-foreground shadow-sm transition-all hover:scale-[1.02] hover:shadow-lg",
                children: hasNext ? `다음 문제 (${idx + 2}번)` : "문제 목록"
              }
            )
          ] })
        ] }) : /* @__PURE__ */ jsxs(Fragment, { children: [
          /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-3 gap-2", children: [
            /* @__PURE__ */ jsx(ToolBtn, { onClick: undo, icon: /* @__PURE__ */ jsx(Undo2, { className: "h-5 w-5" }), label: "되돌리기" }),
            /* @__PURE__ */ jsx(ToolBtn, { onClick: hint, icon: /* @__PURE__ */ jsx(Lightbulb, { className: "h-5 w-5" }), label: "힌트" }),
            /* @__PURE__ */ jsx(ToolBtn, { onClick: restart, icon: /* @__PURE__ */ jsx(RotateCcw, { className: "h-5 w-5" }), label: "처음부터" })
          ] }),
          /* @__PURE__ */ jsx("p", { className: "text-center text-xs text-muted-foreground", children: "차를 끌어서 미세요. 힌트를 누르면 가장 빠른 방법의 다음 한 수를 대신 움직여 줘요. 되돌리기도 1번으로 세요." })
        ] }),
        cleared[levelKey] && !won && /* @__PURE__ */ jsxs("p", { className: "flex items-center justify-center gap-1 text-sm font-bold text-success", children: [
          /* @__PURE__ */ jsx(Check, { className: "h-4 w-4" }),
          " 이미 푼 문제예요 (가장 좋은 기록 ",
          cleared[levelKey],
          "번)"
        ] })
      ] })
    ] })
  ] }) });
}
