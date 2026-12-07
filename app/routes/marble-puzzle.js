import { Fragment, jsx, jsxs } from "../../vendor/react.js";
import { Scoreboard, ProgressChip } from "../components/Scoreboard.js";
import { playCorrect } from "../lib/sfx.js";
import { StartButton, optionClass, sectionLabelClass, PLAYER_HINT, CountPicker } from "../components/SetupUI.js";
import { createFileRoute } from "../shims/router.js";
import { useEffect, useId, useMemo, useRef, useState } from "../../vendor/react.js";
import { CheckCircle2, ChevronRight, FlipHorizontal, Lightbulb, Minus, Plus, RotateCcw, RotateCw, Sparkles, Star } from "../shims/lucide.js";
import { ResultScreen } from "../components/ResultScreen.js";
import { GameTopBar, progressLabel } from "../components/GameTopBar.js";
import { HowToPlay } from "../components/HowToPlay.js";
import { marblePuzzleDemo } from "../components/demos/marble-puzzle.js";
import { Counter, PlayerNameInputs } from "../components/PlayerSetup.js";
import {
  BOARD_H,
  BOARD_W,
  DIFFICULTIES,
  PIECE_BY_ID,
  boardFrom,
  fits,
  makePuzzle,
  orient
} from "../lib/marble-puzzle.js";
export const Route = createFileRoute("/marble-puzzle")({
  head: () => ({
    meta: [
      { title: "구슬 퍼즐 — 두뇌 활동 게임" },
      { name: "description", content: "미리 놓인 구슬 조각을 보고, 남은 조각으로 빈칸을 빈틈없이 채워 보세요." },
      { property: "og:title", content: "구슬 퍼즐 — 두뇌 활동 게임" },
      { property: "og:description", content: "남은 구슬 조각으로 판을 꽉 채우는 공간 퍼즐." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" }
    ]
  }),
  component: MarblePuzzleGame
});
const MAX_STARS = 5;
const PAD = 0.25;
const VIEW_W = BOARD_W + PAD * 2;
const VIEW_H = BOARD_H + PAD * 2;
function Beads({
  cells,
  color,
  shineId,
  style = "solid",
  onBeadDown,
  animate = false
}) {
  const set = new Set(cells.map((c) => c.join(",")));
  const bridges = [];
  for (const c of cells) {
    for (const [dx, dy] of [[1, 0], [0, 1]]) {
      const n = [c[0] + dx, c[1] + dy];
      if (set.has(n.join(","))) bridges.push([c, n]);
    }
  }
  const ghost = style === "ghost";
  const opacity = style === "preview" ? 0.6 : 1;
  return /* @__PURE__ */ jsxs("g", { opacity, style: onBeadDown ? { cursor: "grab", touchAction: "none" } : void 0, children: [
    animate && /* @__PURE__ */ jsx("animate", { attributeName: "opacity", from: "0", to: String(opacity), dur: "0.5s", fill: "freeze" }),
    !ghost && bridges.map(([a, b], i) => /* @__PURE__ */ jsx("line", { x1: a[0] + 0.5, y1: a[1] + 0.5, x2: b[0] + 0.5, y2: b[1] + 0.5, stroke: color, strokeWidth: 0.42, strokeLinecap: "round" }, `b${i}`)),
    cells.map(([x, y], i) => /* @__PURE__ */ jsx("g", { onPointerDown: onBeadDown ? (e) => onBeadDown(i, e) : void 0, children: ghost ? /* @__PURE__ */ jsx("circle", { cx: x + 0.5, cy: y + 0.5, r: 0.4, fill: color, fillOpacity: 0.22, stroke: color, strokeWidth: 0.07, strokeDasharray: "0.16 0.1" }) : /* @__PURE__ */ jsxs(Fragment, { children: [
      /* @__PURE__ */ jsx("circle", { cx: x + 0.5, cy: y + 0.5, r: 0.45, fill: color, stroke: "rgba(15,23,42,0.35)", strokeWidth: 0.03 }),
      /* @__PURE__ */ jsx("circle", { cx: x + 0.5, cy: y + 0.5, r: 0.45, fill: `url(#${shineId})` })
    ] }) }, i))
  ] });
}
function ShineDef({ id }) {
  return /* @__PURE__ */ jsx("defs", { children: /* @__PURE__ */ jsxs("radialGradient", { id, cx: "0.35", cy: "0.3", r: "0.7", children: [
    /* @__PURE__ */ jsx("stop", { offset: "0", stopColor: "#fff", stopOpacity: "0.75" }),
    /* @__PURE__ */ jsx("stop", { offset: "0.35", stopColor: "#fff", stopOpacity: "0.15" }),
    /* @__PURE__ */ jsx("stop", { offset: "1", stopColor: "#000", stopOpacity: "0.18" })
  ] }) });
}
const bbox = (cells) => ({
  w: Math.max(...cells.map((c) => c[0])) + 1,
  h: Math.max(...cells.map((c) => c[1])) + 1
});
function PieceSvg({
  id,
  shape,
  size,
  onBeadDown,
  className
}) {
  const shine = useId().replace(/:/g, "");
  const { w, h } = bbox(shape);
  return /* @__PURE__ */ jsxs("svg", { viewBox: `0 0 ${w} ${h}`, width: w * size, height: h * size, className, style: { overflow: "visible", touchAction: "none" }, children: [
    /* @__PURE__ */ jsx(ShineDef, { id: shine }),
    /* @__PURE__ */ jsx(Beads, { cells: shape, color: PIECE_BY_ID[id].color, shineId: shine, onBeadDown })
  ] });
}
function MarblePuzzleGame() {
  const [phase, setPhase] = useState("setup");
  const [mode, setMode] = useState("physical");
  const [numPlayers, setNumPlayers] = useState(1);
  const [playerNames, setPlayerNames] = useState([""]);
  const [numProblems, setNumProblems] = useState(10);
  const [difficulty, setDifficulty] = useState(1);
  useEffect(() => {
    setPlayerNames((prev) => {
      const next = [...prev];
      while (next.length < numPlayers) next.push("");
      next.length = numPlayers;
      return next;
    });
  }, [numPlayers]);
  const players = mode === "tablet" ? 1 : numPlayers;
  const displayName = (i) => playerNames[i]?.trim() || `참가자 ${i + 1}`;
  const [puzzle, setPuzzle] = useState(null);
  const [problem, setProblem] = useState(1);
  const [hintStep, setHintStep] = useState(0);
  const [solved, setSolved] = useState(false);
  const [lastPoints, setLastPoints] = useState(0);
  const [scores, setScores] = useState([]);
  const [awarded, setAwarded] = useState(/* @__PURE__ */ new Set());
  const [clears, setClears] = useState(0);
  const [orients, setOrients] = useState({});
  const [placed, setPlaced] = useState({});
  const [selected, setSelected] = useState(null);
  const [drag, setDrag] = useState(null);
  const boardRef = useRef(null);
  const shine = useId().replace(/:/g, "");
  const potential = Math.max(0, MAX_STARS - hintStep);
  const remaining = puzzle?.remaining ?? [];
  const isLast = Number.isFinite(numProblems) && problem >= numProblems;
  const resetProblemState = () => {
    setHintStep(0);
    setSolved(false);
    setLastPoints(0);
    setAwarded(/* @__PURE__ */ new Set());
    setOrients({});
    setPlaced({});
    setSelected(null);
    setDrag(null);
  };
  const startGame = () => {
    setPuzzle(makePuzzle(difficulty));
    setProblem(1);
    setScores(Array(players).fill(0));
    setClears(0);
    resetProblemState();
    setPhase("playing");
  };
  const nextProblem = () => {
    if (isLast) {
      setPhase("finished");
      return;
    }
    setPuzzle(makePuzzle(difficulty));
    setProblem((p) => p + 1);
    resetProblemState();
  };
  const showHint = () => {
    if (!solved && hintStep < remaining.length) setHintStep((s) => s + 1);
  };
  const reveal = () => {
    if (solved) return;
    setLastPoints(potential);
    setSolved(true);
  };
  const awardPlayer = (i, pts) => {
    if (pts <= 0 || awarded.has(i)) return;
    setScores((s) => s.map((v, j) => j === i ? v + pts : v));
    setAwarded((prev) => new Set(prev).add(i));
  };
  const adjustScore = (i, d) => setScores((s) => s.map((v, j) => j === i ? Math.max(0, v + d) : v));
  const shapeOf = (id) => {
    const o = orients[id] ?? { rot: 0, flip: false };
    return orient(PIECE_BY_ID[id].cells, o.rot, o.flip);
  };
  const placedCells = (id) => {
    const off = placed[id];
    if (!off) return null;
    return shapeOf(id).map(([x, y]) => [x + off[0], y + off[1]]);
  };
  const occupancy = (except) => {
    const list = [...puzzle?.preset ?? []];
    for (const p of remaining) {
      if (p.id === except) continue;
      const c = placedCells(p.id);
      if (c) list.push({ id: p.id, cells: c });
    }
    return boardFrom(list);
  };
  const rotateSel = (dir = 1) => {
    if (!selected || placed[selected]) return;
    setOrients((o) => {
      const cur = o[selected] ?? { rot: 0, flip: false };
      return { ...o, [selected]: { ...cur, rot: (cur.rot + dir + 4) % 4 } };
    });
  };
  const flipSel = () => {
    if (!selected || placed[selected]) return;
    setOrients((o) => {
      const cur = o[selected] ?? { rot: 0, flip: false };
      return { ...o, [selected]: { ...cur, flip: !cur.flip } };
    });
  };
  const beginDrag = (id, from, grab, e) => {
    if (solved || mode !== "tablet") return;
    e.preventDefault();
    e.stopPropagation();
    setDrag({ id, shape: shapeOf(id), grab, from, startX: e.clientX, startY: e.clientY, x: e.clientX, y: e.clientY, moved: false });
  };
  const targetCells = (d) => {
    const svg = boardRef.current;
    if (!svg) return null;
    const rect = svg.getBoundingClientRect();
    const unit2 = rect.width / VIEW_W;
    const bx = Math.round((d.x - rect.left) / unit2 - PAD - 0.5);
    const by = Math.round((d.y - rect.top) / unit2 - PAD - 0.5);
    const [gx, gy] = d.shape[d.grab];
    const cells = d.shape.map(([x, y]) => [x - gx + bx, y - gy + by]);
    return fits(occupancy(d.id), cells) ? cells : null;
  };
  const dragRef = useRef(null);
  dragRef.current = drag;
  const handlers = useRef({ targetCells, finish: (_d) => {
  } });
  handlers.current.targetCells = targetCells;
  handlers.current.finish = (d) => {
    if (!d.moved) {
      if (d.from === "board") {
        setPlaced((p) => {
          const n = { ...p };
          delete n[d.id];
          return n;
        });
        setSelected(d.id);
      } else if (selected === d.id) {
        setOrients((o) => {
          const cur = o[d.id] ?? { rot: 0, flip: false };
          return { ...o, [d.id]: { ...cur, rot: (cur.rot + 1) % 4 } };
        });
      } else setSelected(d.id);
      return;
    }
    const cells = targetCells(d);
    if (cells) {
      const [gx, gy] = d.shape[d.grab];
      const [cx, cy] = cells[d.grab];
      setPlaced((p) => ({ ...p, [d.id]: [cx - gx, cy - gy] }));
      setSelected(null);
    } else if (d.from === "board") {
      setPlaced((p) => {
        const n = { ...p };
        delete n[d.id];
        return n;
      });
    }
  };
  const dragging = drag !== null;
  useEffect(() => {
    if (!dragging) return;
    const move = (e) => {
      const d = dragRef.current;
      if (!d) return;
      const moved = d.moved || Math.hypot(e.clientX - d.startX, e.clientY - d.startY) > 6;
      setDrag({ ...d, x: e.clientX, y: e.clientY, moved });
    };
    const up = () => {
      const d = dragRef.current;
      setDrag(null);
      if (d) handlers.current.finish(d);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
    };
  }, [dragging]);
  useEffect(() => {
    if (mode !== "tablet" || solved || !puzzle || drag) return;
    if (remaining.length > 0 && remaining.every((p) => placed[p.id])) {
      setLastPoints(potential);
      setSolved(true);
      playCorrect();
      setClears((c) => c + 1);
      setScores((s) => s.map((v, i) => i === 0 ? v + potential : v));
    }
  }, [placed, drag]);
  useEffect(() => {
    if (typeof location !== "undefined" && location.search.includes("debug")) window.__marble = puzzle;
  }, [puzzle]);
  const preview = drag?.moved ? targetCells(drag) : null;
  const unit = (() => {
    const r = boardRef.current?.getBoundingClientRect();
    return r ? r.width / VIEW_W : 40;
  })();
  const trayIds = useMemo(() => remaining.map((p) => p.id).sort(), [remaining]);
  if (phase === "setup") {
    return /* @__PURE__ */ jsx("div", { className: "min-h-screen bg-background", children: /* @__PURE__ */ jsxs("div", { className: "mx-auto max-w-3xl px-4 py-6 md:py-10", children: [
      /* @__PURE__ */ jsx(GameTopBar, { title: "구슬 퍼즐", setup: true }),
      /* @__PURE__ */ jsxs("div", { className: "setup-boxed mt-8 space-y-4", children: [
        /* @__PURE__ */ jsxs(HowToPlay, { demo: marblePuzzleDemo, children: [
          "가로 11칸, 세로 5칸 판에 구슬 조각 몇 개가 ",
          /* @__PURE__ */ jsx("b", { children: "미리 놓여" }),
          " 있어요. 남은 조각으로 빈칸을 ",
          /* @__PURE__ */ jsx("b", { children: "빈틈없이" }),
          " 채워 보세요. 조각은 돌리거나 뒤집어도 돼요. 힌트를 볼 때마다 별이 하나씩 줄고, 남은 별만큼 점수를 받아요."
        ] }),
        /* @__PURE__ */ jsx("div", { children: mode === "physical" ? /* @__PURE__ */ jsxs(Fragment, { children: [
          /* @__PURE__ */ jsx(Counter, { label: "참가자(모둠) 수", value: numPlayers, min: 1, max: 8, onChange: setNumPlayers }),
          /* @__PURE__ */ jsx("p", { className: "mt-2 text-xs text-muted-foreground", children: PLAYER_HINT }),
          /* @__PURE__ */ jsx(PlayerNameInputs, { count: numPlayers, names: playerNames, onChange: setPlayerNames })
        ] }) : /* @__PURE__ */ jsxs(Fragment, { children: [
          /* @__PURE__ */ jsx("label", { className: sectionLabelClass, children: "참가자(모둠) 수" }),
          /* @__PURE__ */ jsx("p", { className: "rounded-xl border border-border bg-background/40 px-3 py-3 text-sm text-muted-foreground", children: "태블릿 모드는 혼자 하는 모드예요." })
        ] }) }),
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("label", { className: sectionLabelClass, children: "게임 모드" }),
          /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-2 gap-2", children: [
            /* @__PURE__ */ jsxs("button", { type: "button", onClick: () => setMode("physical"), className: optionClass(mode === "physical"), children: [
              /* @__PURE__ */ jsx("div", { children: "실물 모드" }),
              /* @__PURE__ */ jsx("div", { className: "mt-0.5 text-[11px] font-medium text-muted-foreground", children: "화면을 보고 각자 실물 퍼즐로 풀기" })
            ] }),
            /* @__PURE__ */ jsxs("button", { type: "button", onClick: () => setMode("tablet"), className: optionClass(mode === "tablet"), children: [
              /* @__PURE__ */ jsx("div", { children: "태블릿 모드" }),
              /* @__PURE__ */ jsx("div", { className: "mt-0.5 text-[11px] font-medium text-muted-foreground", children: "화면에서 조각을 끌어다 놓기 · 1인" })
            ] })
          ] })
        ] }),
        /* @__PURE__ */ jsx("div", { children: /* @__PURE__ */ jsx(CountPicker, { value: numProblems, onChange: setNumProblems }) }),
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("label", { className: sectionLabelClass, children: "난이도" }),
          /* @__PURE__ */ jsx("div", { className: "grid grid-cols-2 gap-2 md:grid-cols-4", children: DIFFICULTIES.map((d) => /* @__PURE__ */ jsxs("button", { type: "button", onClick: () => setDifficulty(d.v), className: optionClass(difficulty === d.v), children: [
            /* @__PURE__ */ jsx("div", { children: d.label }),
            /* @__PURE__ */ jsxs("div", { className: "mt-0.5 text-[11px] font-medium text-muted-foreground", children: [
              "미리 ",
              d.preset,
              "개 · 채울 조각 ",
              12 - d.preset,
              "개"
            ] })
          ] }, d.v)) })
        ] }),
        /* @__PURE__ */ jsx(StartButton, { onClick: startGame })
      ] })
    ] }) });
  }
  if (phase === "finished") {
    return /* @__PURE__ */ jsx(
      ResultScreen,
      {
        title: "구슬 퍼즐",
        scores,
        displayName,
        onNewGame: () => setPhase("setup"),
        detail: mode === "tablet" ? () => `완성 ${clears}문제` : void 0
      }
    );
  }
  if (!puzzle) return null;
  const hintsLeft = remaining.length - hintStep;
  const tablet = mode === "tablet";
  const allPlaced = remaining.length > 0 && remaining.every((p) => placed[p.id]);
  const showAnswer = solved && (!tablet || !allPlaced);
  const progress = progressLabel(problem, numProblems, "문제");
  return /* @__PURE__ */ jsxs("div", { className: "min-h-screen bg-background", children: [
    /* @__PURE__ */ jsxs("div", { className: "mx-auto max-w-7xl px-4 py-6 md:py-10", children: [
      /* @__PURE__ */ jsx(GameTopBar, { title: "구슬 퍼즐", onBack: () => setPhase("setup"), onEnd: () => setPhase("finished") }),
      /* @__PURE__ */ jsx("div", { className: "mb-6" }),
      /* @__PURE__ */ jsxs("div", { className: !tablet ? "grid gap-5 lg:grid-cols-[1.6fr_1fr]" : "mx-auto max-w-4xl", children: [
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsxs("div", { className: "relative rounded-3xl border border-border bg-card p-3 shadow-[var(--shadow-card)] sm:p-5", children: [
            /* @__PURE__ */ jsxs("div", { className: "mb-3 flex flex-wrap items-center gap-2", children: [
              /* @__PURE__ */ jsx(ProgressChip, { children: progress }),
              /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-1 rounded-xl border border-border bg-background/80 px-2.5 py-1.5", children: [
                Array.from({ length: MAX_STARS }).map((_, i) => /* @__PURE__ */ jsx(
                  Star,
                  {
                    className: "h-4 w-4 shrink-0 " + (i < (solved ? lastPoints : potential) ? "fill-amber-400 text-amber-400" : "fill-muted-foreground/20 text-muted-foreground/30")
                  },
                  i
                )),
                /* @__PURE__ */ jsxs("span", { className: "ml-1 text-sm font-extrabold text-primary", children: [
                  solved ? lastPoints : potential,
                  "점"
                ] })
              ] }),
              solved && /* @__PURE__ */ jsxs("span", { className: "ml-auto inline-flex items-center gap-1.5 rounded-full border border-success/30 bg-success/15 px-3 py-1 text-xs font-semibold text-success", children: [
                /* @__PURE__ */ jsx(Sparkles, { className: "h-3.5 w-3.5" }),
                " ",
                tablet ? "완성!" : "정답 공개"
              ] })
            ] }),
            /* @__PURE__ */ jsxs("svg", { ref: boardRef, viewBox: `${-PAD} ${-PAD} ${VIEW_W} ${VIEW_H}`, className: "block w-full select-none", style: { touchAction: "none" }, children: [
              /* @__PURE__ */ jsx(ShineDef, { id: shine }),
              /* @__PURE__ */ jsx("rect", { x: -PAD, y: -PAD, width: VIEW_W, height: VIEW_H, rx: 0.35, fill: "#1e293b" }),
              Array.from({ length: BOARD_H }).flatMap(
                (_, y) => Array.from({ length: BOARD_W }).map((__, x) => /* @__PURE__ */ jsx("circle", { cx: x + 0.5, cy: y + 0.5, r: 0.3, fill: "#0b1220" }, `${x}-${y}`))
              ),
              puzzle.preset.map((p) => /* @__PURE__ */ jsx(Beads, { cells: p.cells, color: PIECE_BY_ID[p.id].color, shineId: shine }, p.id)),
              showAnswer && remaining.map((p) => /* @__PURE__ */ jsx(Beads, { cells: p.cells, color: PIECE_BY_ID[p.id].color, shineId: shine, animate: true }, p.id)),
              !solved && remaining.slice(0, hintStep).map((p) => /* @__PURE__ */ jsx(Beads, { cells: p.cells, color: PIECE_BY_ID[p.id].color, shineId: shine, style: "ghost" }, `h${p.id}`)),
              tablet && !showAnswer && remaining.map((p) => {
                if (drag?.moved && drag.id === p.id) return null;
                const cells = placedCells(p.id);
                if (!cells) return null;
                return /* @__PURE__ */ jsx(
                  Beads,
                  {
                    cells,
                    color: PIECE_BY_ID[p.id].color,
                    shineId: shine,
                    onBeadDown: solved ? void 0 : (i, e) => {
                      beginDrag(p.id, "board", i, e);
                    }
                  },
                  `u${p.id}`
                );
              }),
              preview && drag && /* @__PURE__ */ jsx(Beads, { cells: preview, color: PIECE_BY_ID[drag.id].color, shineId: shine, style: "preview" })
            ] }),
            /* @__PURE__ */ jsxs("div", { className: "mt-4", children: [
              /* @__PURE__ */ jsxs("div", { className: "mb-2 flex flex-wrap items-center gap-2", children: [
                /* @__PURE__ */ jsx("span", { className: "text-sm font-bold text-muted-foreground", children: tablet ? "조각 상자" : "채울 조각" }),
                tablet && !solved && /* @__PURE__ */ jsxs("div", { className: "ml-auto flex gap-2", children: [
                  /* @__PURE__ */ jsxs(
                    "button",
                    {
                      type: "button",
                      onClick: () => rotateSel(1),
                      disabled: !selected || !!placed[selected],
                      className: "inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-border bg-card px-3 py-2 text-sm font-semibold transition-all hover:-translate-y-0.5 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-40",
                      children: [
                        /* @__PURE__ */ jsx(RotateCw, { className: "h-4 w-4" }),
                        " 돌리기"
                      ]
                    }
                  ),
                  /* @__PURE__ */ jsxs(
                    "button",
                    {
                      type: "button",
                      onClick: flipSel,
                      disabled: !selected || !!placed[selected],
                      className: "inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-border bg-card px-3 py-2 text-sm font-semibold transition-all hover:-translate-y-0.5 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-40",
                      children: [
                        /* @__PURE__ */ jsx(FlipHorizontal, { className: "h-4 w-4" }),
                        " 뒤집기"
                      ]
                    }
                  )
                ] })
              ] }),
              /* @__PURE__ */ jsxs("div", { className: "flex min-h-[72px] flex-wrap items-center gap-3 rounded-2xl border border-dashed border-border bg-background/40 p-3", children: [
                trayIds.map((id) => {
                  if (tablet && placed[id]) return null;
                  const isSel = tablet && selected === id;
                  const hidden = drag?.moved && drag.id === id;
                  return /* @__PURE__ */ jsxs(
                    "div",
                    {
                      className: "relative flex items-center justify-center rounded-xl p-2 transition-all " + (isSel ? "bg-primary/10 ring-2 ring-primary/60" : "") + (hidden ? " opacity-20" : ""),
                      children: [
                        /* @__PURE__ */ jsx("span", { className: "absolute left-1 top-0.5 text-[10px] font-black text-muted-foreground", children: id }),
                        /* @__PURE__ */ jsx(
                          PieceSvg,
                          {
                            id,
                            shape: tablet ? shapeOf(id) : orient(PIECE_BY_ID[id].cells, 0, false),
                            size: tablet ? 30 : 22,
                            onBeadDown: tablet && !solved ? (i, e) => beginDrag(id, "tray", i, e) : void 0
                          }
                        )
                      ]
                    },
                    id
                  );
                }),
                tablet && trayIds.every((id) => placed[id]) && !solved && /* @__PURE__ */ jsx("span", { className: "text-xs text-muted-foreground", children: "모든 조각을 놓았어요." })
              ] }),
              tablet && !solved && /* @__PURE__ */ jsx("p", { className: "mt-2 text-xs text-muted-foreground", children: "조각을 끌어다 판에 놓으세요. 조각을 한 번 누르면 선택되고, 다시 누르면 돌아가요. 판 위 조각을 누르면 상자로 돌아와요." })
            ] })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "mt-5 grid grid-cols-1 gap-3 " + (tablet ? "sm:grid-cols-3" : "sm:grid-cols-2"), children: [
            /* @__PURE__ */ jsxs(
              "button",
              {
                onClick: showHint,
                disabled: solved || hintsLeft <= 0,
                className: "inline-flex cursor-pointer items-center justify-center gap-2 rounded-2xl border border-accent/30 bg-accent/10 px-4 py-3.5 text-sm font-semibold text-accent transition-all hover:-translate-y-0.5 hover:scale-105 hover:bg-accent/20 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:translate-y-0 disabled:hover:scale-100",
                children: [
                  /* @__PURE__ */ jsx(Lightbulb, { className: "h-4 w-4" }),
                  " 힌트 보기 ",
                  hintsLeft > 0 && !solved ? `(${hintsLeft}개 남음)` : ""
                ]
              }
            ),
            tablet && /* @__PURE__ */ jsxs(
              "button",
              {
                onClick: () => {
                  setPlaced({});
                  setSelected(null);
                },
                disabled: solved,
                className: "inline-flex cursor-pointer items-center justify-center gap-2 rounded-2xl border border-border bg-card px-4 py-3.5 text-sm font-semibold transition-all hover:-translate-y-0.5 hover:scale-105 hover:bg-secondary hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:translate-y-0 disabled:hover:scale-100",
                children: [
                  /* @__PURE__ */ jsx(RotateCcw, { className: "h-4 w-4" }),
                  " 조각 모두 빼기"
                ]
              }
            ),
            !solved ? /* @__PURE__ */ jsxs(
              "button",
              {
                onClick: tablet ? () => {
                  setLastPoints(0);
                  setSolved(true);
                } : reveal,
                className: "inline-flex cursor-pointer items-center justify-center gap-2 rounded-2xl bg-primary px-4 py-3.5 text-sm font-bold text-primary-foreground transition-all hover:-translate-y-0.5 hover:scale-105 hover:opacity-95 hover:shadow-lg",
                children: [
                  /* @__PURE__ */ jsx(CheckCircle2, { className: "h-4 w-4" }),
                  " ",
                  tablet ? "포기하고 정답 보기" : "정답 확인"
                ]
              }
            ) : /* @__PURE__ */ jsxs(
              "button",
              {
                onClick: nextProblem,
                className: "inline-flex cursor-pointer items-center justify-center gap-2 rounded-2xl bg-accent px-4 py-3.5 text-sm font-bold text-accent-foreground transition-all hover:-translate-y-0.5 hover:scale-105 hover:opacity-95 hover:shadow-lg",
                children: [
                  /* @__PURE__ */ jsx(ChevronRight, { className: "h-4 w-4" }),
                  " ",
                  isLast ? "결과 보기" : "다음 문제"
                ]
              }
            )
          ] }),
          solved && !tablet && /* @__PURE__ */ jsx("div", { className: "mt-5 rounded-2xl border border-primary/30 bg-primary/10 p-4 text-center", children: /* @__PURE__ */ jsxs("p", { className: "text-sm font-bold text-primary", children: [
            "정답이 공개되었습니다! 다른 방법으로 채워도 빈틈없이 꽉 찼다면 정답이에요. 오른쪽 ",
            /* @__PURE__ */ jsx("span", { className: "underline", children: "참가자 목록" }),
            "에서 정답자에게 ",
            /* @__PURE__ */ jsxs("b", { children: [
              "+",
              lastPoints,
              "점 획득"
            ] }),
            "을 눌러 주세요."
          ] }) }),
          solved && tablet && /* @__PURE__ */ jsxs("div", { className: "mt-5 rounded-2xl border border-primary/30 bg-primary/10 p-4 text-center text-sm font-bold text-primary", children: [
            allPlaced ? `완성했어요! +${lastPoints}점` : "정답을 보여 드릴게요. 이번 문제는 0점이에요.",
            /* @__PURE__ */ jsxs("span", { className: "ml-2 font-semibold text-muted-foreground", children: [
              "지금 점수 ",
              scores[0] ?? 0,
              "점"
            ] })
          ] })
        ] }),
        !tablet && /* @__PURE__ */ jsxs("div", { className: "flex flex-col gap-4", children: [
          /* @__PURE__ */ jsx("div", { className: "rounded-3xl border border-border bg-card p-4 shadow-[var(--shadow-card)] md:p-5", children: /* @__PURE__ */ jsx(Scoreboard, { scores, displayName, progress }) }),
          /* @__PURE__ */ jsxs("div", { className: "rounded-3xl border border-border bg-card p-4 shadow-[var(--shadow-card)] md:p-5", children: [
            /* @__PURE__ */ jsx("h3", { className: "mb-2 text-sm font-bold uppercase tracking-wider text-muted-foreground", children: "참가자 목록" }),
            /* @__PURE__ */ jsx("p", { className: "mb-3 text-xs text-muted-foreground", children: solved ? `정답자에게 "+${lastPoints} 획득"을 눌러 주세요. 여러 명에게 줄 수 있어요.` : `지금 받을 수 있는 점수: ${potential}점 (힌트를 볼수록 줄어요)` }),
            /* @__PURE__ */ jsx("div", { className: "space-y-2", children: Array.from({ length: players }).map((_, i) => {
              const pts = solved ? lastPoints : potential;
              return /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2 rounded-lg bg-background/40 px-3 py-2 text-sm", children: [
                /* @__PURE__ */ jsxs("span", { className: "flex-1 truncate font-semibold", children: [
                  i + 1,
                  ". ",
                  displayName(i)
                ] }),
                /* @__PURE__ */ jsx("span", { className: "w-8 text-right font-bold tabular-nums text-primary", children: scores[i] ?? 0 }),
                /* @__PURE__ */ jsx(
                  "button",
                  {
                    onClick: () => awardPlayer(i, pts),
                    disabled: pts <= 0 || awarded.has(i),
                    className: "cursor-pointer rounded-md border border-primary/40 bg-primary/15 px-2.5 py-1 text-xs font-bold text-primary transition-all hover:scale-105 hover:bg-primary/25 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:scale-100",
                    children: awarded.has(i) ? "획득 완료" : `+${pts} 획득`
                  }
                ),
                /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-1", children: [
                  /* @__PURE__ */ jsx("button", { onClick: () => adjustScore(i, -1), "aria-label": "점수 감소", className: "inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md border border-border bg-background/60 hover:bg-destructive/20", children: /* @__PURE__ */ jsx(Minus, { className: "h-3.5 w-3.5" }) }),
                  /* @__PURE__ */ jsx("button", { onClick: () => adjustScore(i, 1), "aria-label": "점수 증가", className: "inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md border border-border bg-background/60 hover:bg-success/20", children: /* @__PURE__ */ jsx(Plus, { className: "h-3.5 w-3.5" }) })
                ] })
              ] }, i);
            }) })
          ] })
        ] })
      ] })
    ] }),
    drag?.moved && /* @__PURE__ */ jsx(
      "div",
      {
        className: "pointer-events-none fixed z-50",
        style: {
          left: drag.x - (drag.shape[drag.grab][0] + 0.5) * unit,
          top: drag.y - (drag.shape[drag.grab][1] + 0.5) * unit,
          opacity: preview ? 0.35 : 0.9
        },
        children: /* @__PURE__ */ jsx(PieceSvg, { id: drag.id, shape: drag.shape, size: unit })
      }
    )
  ] });
}
