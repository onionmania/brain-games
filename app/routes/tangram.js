import { Fragment, jsx, jsxs } from "../../vendor/react.js";
import { Scoreboard, ProgressChip } from "../components/Scoreboard.js";
import { Counter as Slider, nameGridCls } from "../components/PlayerSetup.js";
import { createFileRoute } from "../shims/router.js";
import { useEffect, useMemo, useRef, useState } from "../../vendor/react.js";
import {
  ChevronLeft,
  Lightbulb,
  CheckCircle2,
  RotateCcw,
  Sparkles,
  Star,
  ChevronRight as ChevRight,
  Play,
  Minus,
  Plus
} from "../shims/lucide.js";
import { generateShape, pointsToSvg, presetShape } from "../lib/tangram-generator.js";
import { useTheme } from "../hooks/use-theme.js";
import { ResultScreen } from "../components/ResultScreen.js";
import { GameTopBar } from "../components/GameTopBar.js";
import { HowToPlay } from "../components/HowToPlay.js";
import { tangramDemo } from "../components/demos/tangram.js";
export const Route = createFileRoute("/tangram")({
  head: () => ({
    meta: [
      { title: "칠교 — 두뇌 활동 게임" },
      { name: "description", content: "무한 생성되는 칠교 실루엣을 힌트와 함께 풀어보세요." },
      { property: "og:title", content: "칠교 — 두뇌 활동 게임" },
      { property: "og:description", content: "무한 생성되는 칠교 실루엣을 힌트와 함께 풀어보세요." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" }
    ]
  }),
  component: TangramGame
});
const SOLVE_COLORS = {
  lt1: "#f87171",
  // vivid pastel red
  lt2: "#fb923c",
  // vivid pastel orange
  mt: "#facc15",
  // vivid pastel yellow
  sq: "#4ade80",
  // vivid pastel green
  st1: "#60a5fa",
  // vivid pastel blue
  st2: "#818cf8",
  // vivid pastel indigo
  par: "#c084fc"
  // vivid pastel violet
};
const KO_LABEL = {
  lt1: "큰 삼각형",
  lt2: "큰 삼각형",
  mt: "중간 삼각형",
  sq: "정사각형",
  st1: "작은 삼각형",
  st2: "작은 삼각형",
  par: "평행사변형"
};
function TangramGame() {
  const { theme } = useTheme();
  const [phase, setPhase] = useState("setup");
  const [useScoreboard, setUseScoreboard] = useState(true);
  const [numPlayers, setNumPlayers] = useState(1);
  const [scoreMode, setScoreMode] = useState("auto");
  const [presetFirst, setPresetFirst] = useState(true);
  const [playerNames, setPlayerNames] = useState(["", ""]);
  useEffect(() => {
    setPlayerNames((prev) => {
      const next = [...prev];
      while (next.length < numPlayers) next.push("");
      next.length = numPlayers;
      return next;
    });
  }, [numPlayers]);
  const displayName = (i) => playerNames[i]?.trim() || `참가자 ${i + 1}`;
  const [shapes, setShapes] = useState([]);
  const [index, setIndex] = useState(0);
  const [hintStep, setHintStep] = useState(0);
  const [solved, setSolved] = useState(false);
  const [scores, setScores] = useState([]);
  const [lastPoints, setLastPoints] = useState(0);
  const [awardedPlayers, setAwardedPlayers] = useState(/* @__PURE__ */ new Set());
  const initialised = useRef(false);
  const shape = shapes[index];
  const orderedPieces = useMemo(
    () => shape ? [...shape.pieces].sort((a, b) => b.size - a.size) : [],
    [shape]
  );
  const buildShapeAt = (i) => {
    if (presetFirst) {
      const p = presetShape(i);
      if (p) return p;
    }
    return generateShape();
  };
  const startGame = () => {
    setShapes([buildShapeAt(0)]);
    setIndex(0);
    setHintStep(0);
    setSolved(false);
    setScores(Array.from({ length: numPlayers }, () => 0));
    setLastPoints(0);
    setAwardedPlayers(/* @__PURE__ */ new Set());
    initialised.current = true;
    setPhase("playing");
  };
  const resetStage = () => {
    setHintStep(0);
    setSolved(false);
    setAwardedPlayers(/* @__PURE__ */ new Set());
  };
  const gotoIndex = (i) => {
    setIndex(i);
    setHintStep(0);
    setSolved(false);
    setAwardedPlayers(/* @__PURE__ */ new Set());
  };
  const nextShape = () => {
    if (index < shapes.length - 1) {
      gotoIndex(index + 1);
    } else {
      const s = buildShapeAt(index + 1);
      setShapes((prev) => [...prev, s]);
      gotoIndex(index + 1);
    }
  };
  const prevShape = () => {
    if (index > 0) gotoIndex(index - 1);
  };
  const showHint = () => {
    if (hintStep < (orderedPieces.length || 7)) setHintStep((s) => s + 1);
  };
  const potentialPoints = Math.max(0, 5 - hintStep);
  const checkAnswer = () => {
    if (solved) return;
    setLastPoints(potentialPoints);
    setSolved(true);
    setHintStep(orderedPieces.length);
  };
  const awardPlayer = (i, pts) => {
    if (pts <= 0) return;
    if (awardedPlayers.has(i)) return;
    setScores((s) => s.map((v, j) => j === i ? v + pts : v));
    setAwardedPlayers((prev) => new Set(prev).add(i));
  };
  const adjustScore = (i, delta) => {
    setScores((s) => s.map((v, j) => j === i ? Math.max(0, v + delta) : v));
  };
  useEffect(() => {
    if (phase !== "playing") return;
    const onKey = (e) => {
      const tag = e.target?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      if (e.key === "ArrowRight") nextShape();
      if (e.key === "ArrowLeft") prevShape();
      if (e.key === "h" || e.key === "H") showHint();
      if (e.key === "r" || e.key === "R") resetStage();
      if (e.key === "Enter") {
        if (solved) nextShape();
        else checkAnswer();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase, hintStep, orderedPieces.length, solved, index, shapes.length]);
  if (phase === "setup") {
    return /* @__PURE__ */ jsx("div", { className: "min-h-screen bg-background", children: /* @__PURE__ */ jsxs("div", { className: "mx-auto max-w-3xl px-4 py-6 md:py-10", children: [
      /* @__PURE__ */ jsx(GameTopBar, { title: "칠교 — 게임 설정" }),
      /* @__PURE__ */ jsxs("div", { className: "setup-boxed mt-8 space-y-4", children: [
        /* @__PURE__ */ jsx(HowToPlay, { demo: tangramDemo, children: "제시된 실루엣을 7개의 칠교 조각으로 완벽하게 맞춰 보세요! 힌트를 열 때마다 별이 차감되며, 정답을 맞혔을 때 남아 있는 별의 개수만큼 점수가 부여됩니다." }),
        /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between gap-3", children: [
          /* @__PURE__ */ jsxs("div", { children: [
            /* @__PURE__ */ jsx("label", { className: "text-sm font-semibold", children: "점수판 사용" }),
            /* @__PURE__ */ jsx("p", { className: "mt-1 text-xs text-muted-foreground", children: "참가자별 점수를 오른쪽 패널에 표시합니다." })
          ] }),
          /* @__PURE__ */ jsx(
            "button",
            {
              onClick: () => setUseScoreboard((v) => !v),
              className: "relative flex h-7 w-14 shrink-0 cursor-pointer items-center rounded-full border px-0.5 transition-all " + (useScoreboard ? "border-primary bg-primary/30 justify-end" : "border-border bg-secondary justify-start"),
              "aria-pressed": useScoreboard,
              children: /* @__PURE__ */ jsx(
                "span",
                {
                  className: "block h-6 w-6 rounded-full shadow transition-all " + (useScoreboard ? "bg-primary" : "bg-muted-foreground/60")
                }
              )
            }
          )
        ] }),
        useScoreboard && /* @__PURE__ */ jsxs(Fragment, { children: [
          /* @__PURE__ */ jsxs("div", { children: [
            /* @__PURE__ */ jsx(Slider, { label: "참가자 수", value: numPlayers, min: 1, max: 8, onChange: setNumPlayers }),
            /* @__PURE__ */ jsx("p", { className: "mt-2 text-xs text-muted-foreground", children: "참가자는 최대 8명까지 참여 가능합니다." }),
            /* @__PURE__ */ jsx("div", { className: nameGridCls(numPlayers), children: Array.from({ length: numPlayers }).map((_, i) => /* @__PURE__ */ jsx(
              "input",
              {
                type: "text",
                inputMode: "text",
                autoComplete: "off",
                value: playerNames[i] ?? "",
                onChange: (e) => setPlayerNames((prev) => {
                  const n = [...prev];
                  n[i] = e.target.value;
                  return n;
                }),
                placeholder: `참가자 ${i + 1}`,
                maxLength: 20,
                className: "rounded-xl border border-border bg-background/60 px-3 py-2.5 text-sm outline-none transition-colors focus:border-primary/60"
              },
              i
            )) })
          ] }),
          /* @__PURE__ */ jsxs("div", { children: [
            /* @__PURE__ */ jsx("label", { className: "mb-2 block text-sm font-semibold", children: "점수 모드" }),
            /* @__PURE__ */ jsx("div", { className: "grid grid-cols-2 gap-2", children: [
              { v: "manual", label: "수동 점수 모드" },
              { v: "auto", label: "차등 점수 모드" }
            ].map((o) => /* @__PURE__ */ jsx(
              "button",
              {
                onClick: () => setScoreMode(o.v),
                className: "cursor-pointer rounded-xl border-2 px-3 py-3 text-sm font-bold transition-all hover:-translate-y-0.5 hover:shadow-md " + (scoreMode === o.v ? "border-primary bg-primary/10 ring-2 ring-primary/40" : "border-border bg-background/40"),
                children: o.label
              },
              o.v
            )) }),
            /* @__PURE__ */ jsx("p", { className: "mt-2 text-xs text-muted-foreground", children: "차등 점수 모드는 힌트 0개(5점), 1개(4점), 2개(3점), 3개(2점), 4개(1점), 5개 이상(0점)으로 자동 부여됩니다." })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "flex items-start justify-between gap-3", children: [
            /* @__PURE__ */ jsxs("div", { className: "min-w-0", children: [
              /* @__PURE__ */ jsx("label", { className: "text-sm font-semibold", children: "기본 도형 선제시" }),
              /* @__PURE__ */ jsx("p", { className: "mt-1 text-xs text-muted-foreground", children: "1번 정사각형, 2번 직사각형, 3번 이등변삼각형이 순서대로 출제되고, 이후 문제는 무작위 도형으로 생성됩니다." })
            ] }),
            /* @__PURE__ */ jsx(
              "button",
              {
                onClick: () => setPresetFirst((v) => !v),
                className: "relative flex h-7 w-14 shrink-0 cursor-pointer items-center rounded-full border px-0.5 transition-all " + (presetFirst ? "border-primary bg-primary/30 justify-end" : "border-border bg-secondary justify-start"),
                "aria-pressed": presetFirst,
                children: /* @__PURE__ */ jsx("span", { className: "block h-6 w-6 rounded-full shadow transition-all " + (presetFirst ? "bg-primary" : "bg-muted-foreground/60") })
              }
            )
          ] })
        ] }),
        /* @__PURE__ */ jsxs(
          "button",
          {
            onClick: startGame,
            className: "mt-2 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-primary px-6 py-4 text-lg font-extrabold text-primary-foreground transition-all hover:-translate-y-0.5 hover:scale-[1.02] hover:opacity-95 hover:shadow-lg glow-ring",
            children: [
              /* @__PURE__ */ jsx(Play, { className: "h-5 w-5" }),
              " 게임 시작"
            ]
          }
        )
      ] })
    ] }) });
  }
  const hintsLeft = orderedPieces.length - hintStep;
  const pieceBorder = theme === "dark" ? "#e5e7eb" : "#1f2937";
  if (phase === "finished") {
    return /* @__PURE__ */ jsx(ResultScreen, { title: "칠교", scores, displayName, onNewGame: () => setPhase("setup") });
  }
  return /* @__PURE__ */ jsx("div", { className: "min-h-screen bg-background", children: /* @__PURE__ */ jsxs("div", { className: "mx-auto max-w-7xl px-4 py-6 md:py-10", children: [
    /* @__PURE__ */ jsx(
      GameTopBar,
      {
        title: "칠교",
        onBack: () => setPhase("setup"),
        onEnd: () => setPhase(useScoreboard ? "finished" : "setup"),
        right: /* @__PURE__ */ jsxs("div", { className: "flex justify-end gap-2", children: [
          /* @__PURE__ */ jsx(
            "button",
            {
              onClick: prevShape,
              disabled: index === 0,
              className: "inline-flex cursor-pointer items-center gap-1 rounded-xl border border-border bg-card px-3 py-2 text-sm font-semibold transition-all hover:-translate-y-0.5 hover:scale-105 hover:bg-secondary hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:translate-y-0 disabled:hover:scale-100",
              children: /* @__PURE__ */ jsx(ChevronLeft, { className: "h-4 w-4" })
            }
          ),
          /* @__PURE__ */ jsx(
            "button",
            {
              onClick: nextShape,
              className: "inline-flex cursor-pointer items-center gap-1 rounded-xl border border-accent/30 bg-accent/10 px-3 py-2 text-sm font-semibold text-accent transition-all hover:-translate-y-0.5 hover:scale-105 hover:bg-accent/20 hover:shadow-lg",
              children: /* @__PURE__ */ jsx(ChevRight, { className: "h-4 w-4" })
            }
          )
        ] })
      }
    ),
    /* @__PURE__ */ jsx("div", { className: "mb-6" }),
    /* @__PURE__ */ jsxs("div", { className: useScoreboard ? "grid gap-5 lg:grid-cols-[1.6fr_1fr]" : "", children: [
      /* @__PURE__ */ jsxs("div", { children: [
        /* @__PURE__ */ jsxs("div", { className: "relative overflow-hidden rounded-3xl border border-border bg-card shadow-[var(--shadow-card)]", children: [
          /* @__PURE__ */ jsx("div", { className: "absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-accent/5" }),
          /* @__PURE__ */ jsx("div", { className: "relative aspect-square w-full md:aspect-[4/3]", children: /* @__PURE__ */ jsxs(
            "svg",
            {
              viewBox: shape?.viewBox,
              className: "h-full w-full",
              preserveAspectRatio: "xMidYMid meet",
              children: [
                /* @__PURE__ */ jsx("defs", { children: /* @__PURE__ */ jsx("filter", { id: "soft-shadow", x: "-20%", y: "-20%", width: "140%", height: "140%", children: /* @__PURE__ */ jsx("feDropShadow", { dx: "0", dy: "0.08", stdDeviation: "0.08", floodOpacity: "0.45" }) }) }),
                !solved && shape && /* @__PURE__ */ jsx("g", { children: shape.pieces.map((p, i) => /* @__PURE__ */ jsx(
                  "polygon",
                  {
                    points: pointsToSvg(p.points),
                    fill: "var(--silhouette)",
                    stroke: "var(--silhouette)",
                    strokeWidth: "0.02",
                    strokeLinejoin: "round"
                  },
                  `s-${p.id}-${i}`
                )) }),
                solved && shape && /* @__PURE__ */ jsx("g", { filter: "url(#soft-shadow)", children: shape.pieces.map((p, i) => /* @__PURE__ */ jsx(
                  "polygon",
                  {
                    points: pointsToSvg(p.points),
                    fill: SOLVE_COLORS[p.id] ?? p.color,
                    stroke: pieceBorder,
                    strokeWidth: "0.05",
                    strokeLinejoin: "round",
                    children: /* @__PURE__ */ jsx("animate", { attributeName: "opacity", from: "0", to: "1", dur: "0.5s", fill: "freeze" })
                  },
                  `c-${p.id}-${i}`
                )) }),
                !solved && orderedPieces.slice(0, hintStep).map((p, i) => /* @__PURE__ */ jsx(
                  "polygon",
                  {
                    points: pointsToSvg(p.points),
                    fill: "none",
                    stroke: SOLVE_COLORS[p.id] ?? p.color,
                    strokeWidth: "0.06",
                    strokeDasharray: "0.18 0.12",
                    strokeLinejoin: "round",
                    style: { filter: `drop-shadow(0 0 0.08px ${SOLVE_COLORS[p.id] ?? p.color})` }
                  },
                  `h-${p.id}-${i}`
                ))
              ]
            }
          ) }),
          /* @__PURE__ */ jsxs("div", { className: "absolute left-4 top-4 flex flex-col items-start gap-1.5", children: [
            /* @__PURE__ */ jsxs(ProgressChip, { className: "bg-background/80 backdrop-blur", children: [
              "도형 ",
              index + 1,
              "단계"
            ] }),
            /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-1 rounded-xl border border-border bg-background/80 px-3 py-2 backdrop-blur", children: [
              Array.from({ length: 5 }).map((_, i) => /* @__PURE__ */ jsx(
                Star,
                {
                  className: "h-5 w-5 shrink-0 " + (i < potentialPoints ? "fill-amber-400 text-amber-400 drop-shadow" : "fill-muted-foreground/20 text-muted-foreground/30")
                },
                i
              )),
              /* @__PURE__ */ jsxs("span", { className: "ml-1.5 inline-flex items-center text-sm font-extrabold leading-none text-primary", children: [
                potentialPoints,
                "점"
              ] })
            ] })
          ] }),
          solved && /* @__PURE__ */ jsxs("div", { className: "absolute right-4 top-4 inline-flex items-center gap-1.5 rounded-full border border-success/30 bg-success/15 px-3 py-1 text-xs font-semibold text-success", children: [
            /* @__PURE__ */ jsx(Sparkles, { className: "h-3.5 w-3.5" }),
            " 완성"
          ] })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3", children: [
          /* @__PURE__ */ jsxs(
            "button",
            {
              onClick: showHint,
              disabled: solved || hintsLeft === 0,
              className: "inline-flex cursor-pointer items-center justify-center gap-2 rounded-2xl border border-accent/30 bg-accent/10 px-4 py-3.5 text-sm font-semibold text-accent transition-all hover:-translate-y-0.5 hover:scale-105 hover:bg-accent/20 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:translate-y-0 disabled:hover:scale-100 disabled:hover:shadow-none",
              children: [
                /* @__PURE__ */ jsx(Lightbulb, { className: "h-4 w-4" }),
                "힌트 보기 ",
                hintsLeft > 0 && !solved ? `(${hintsLeft}개 남음)` : ""
              ]
            }
          ),
          /* @__PURE__ */ jsxs(
            "button",
            {
              onClick: resetStage,
              className: "inline-flex cursor-pointer items-center justify-center gap-2 rounded-2xl border border-border bg-card px-4 py-3.5 text-sm font-semibold transition-all hover:-translate-y-0.5 hover:scale-105 hover:bg-secondary hover:shadow-lg",
              children: [
                /* @__PURE__ */ jsx(RotateCcw, { className: "h-4 w-4" }),
                " 초기화"
              ]
            }
          ),
          !solved ? /* @__PURE__ */ jsxs(
            "button",
            {
              onClick: checkAnswer,
              className: "inline-flex cursor-pointer items-center justify-center gap-2 rounded-2xl bg-primary px-4 py-3.5 text-sm font-bold text-primary-foreground transition-all hover:-translate-y-0.5 hover:scale-105 hover:opacity-95 hover:shadow-lg glow-ring",
              children: [
                /* @__PURE__ */ jsx(CheckCircle2, { className: "h-4 w-4" }),
                " 정답 확인"
              ]
            }
          ) : /* @__PURE__ */ jsxs(
            "button",
            {
              onClick: nextShape,
              className: "inline-flex cursor-pointer items-center justify-center gap-2 rounded-2xl bg-accent px-4 py-3.5 text-sm font-bold text-accent-foreground transition-all hover:-translate-y-0.5 hover:scale-105 hover:opacity-95 hover:shadow-lg",
              children: [
                /* @__PURE__ */ jsx(ChevRight, { className: "h-4 w-4" }),
                " 다음 도형"
              ]
            }
          )
        ] }),
        solved && useScoreboard && /* @__PURE__ */ jsx("div", { className: "mt-5 rounded-2xl border border-primary/30 bg-primary/10 p-4 text-center", children: /* @__PURE__ */ jsxs("p", { className: "text-sm font-bold text-primary", children: [
          "정답이 공개되었습니다! 오른쪽 ",
          /* @__PURE__ */ jsx("span", { className: "underline", children: "참가자 목록" }),
          "에서 정답자에게 ",
          /* @__PURE__ */ jsxs("b", { children: [
            "+",
            lastPoints,
            "점 획득"
          ] }),
          " 버튼을 눌러 점수를 주세요. (여러 명 가능)"
        ] }) })
      ] }),
      useScoreboard && /* @__PURE__ */ jsxs("div", { className: "flex flex-col gap-4", children: [
        /* @__PURE__ */ jsx("div", { className: "rounded-3xl border border-border bg-card p-4 shadow-[var(--shadow-card)] md:p-5", children: /* @__PURE__ */ jsx(Scoreboard, { scores, displayName, title: `순위표 (${scoreMode === "auto" ? "차등 점수" : "수동 점수"})` }) }),
        /* @__PURE__ */ jsxs("div", { className: "rounded-3xl border border-border bg-card p-4 shadow-[var(--shadow-card)] md:p-5", children: [
          /* @__PURE__ */ jsx("h3", { className: "mb-2 text-sm font-bold uppercase tracking-wider text-muted-foreground", children: "참가자 목록" }),
          /* @__PURE__ */ jsx("p", { className: "mb-3 text-xs text-muted-foreground", children: solved ? `정답자에게 "+${lastPoints} 획득" 버튼을 눌러 점수를 주세요. 여러 명에게 동시 부여 가능합니다.` : `현재 획득 가능 점수: ${potentialPoints}점 (힌트에 따라 감소)` }),
          /* @__PURE__ */ jsx("div", { className: "space-y-2", children: Array.from({ length: numPlayers }).map((_, i) => /* @__PURE__ */ jsxs(
            "div",
            {
              className: "flex items-center gap-2 rounded-lg bg-background/40 px-3 py-2 text-sm",
              children: [
                /* @__PURE__ */ jsxs("span", { className: "flex-1 truncate font-semibold", children: [
                  i + 1,
                  ". ",
                  displayName(i)
                ] }),
                /* @__PURE__ */ jsx("span", { className: "w-8 text-right font-bold text-primary tabular-nums", children: scores[i] ?? 0 }),
                /* @__PURE__ */ jsx(
                  "button",
                  {
                    onClick: () => awardPlayer(i, solved ? lastPoints : potentialPoints),
                    disabled: (solved ? lastPoints : potentialPoints) <= 0 || awardedPlayers.has(i),
                    className: "cursor-pointer rounded-md border border-primary/40 bg-primary/15 px-2.5 py-1 text-xs font-bold text-primary transition-all hover:scale-105 hover:bg-primary/25 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:scale-100",
                    children: awardedPlayers.has(i) ? "획득 완료" : `+${solved ? lastPoints : potentialPoints} 획득`
                  }
                ),
                /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-1", children: [
                  /* @__PURE__ */ jsx(
                    "button",
                    {
                      onClick: () => adjustScore(i, -1),
                      className: "inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md border border-border bg-background/60 transition-all hover:scale-105 hover:bg-destructive/20",
                      "aria-label": "점수 감소",
                      children: /* @__PURE__ */ jsx(Minus, { className: "h-3.5 w-3.5" })
                    }
                  ),
                  /* @__PURE__ */ jsx(
                    "button",
                    {
                      onClick: () => adjustScore(i, 1),
                      className: "inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md border border-border bg-background/60 transition-all hover:scale-105 hover:bg-success/20",
                      "aria-label": "점수 증가",
                      children: /* @__PURE__ */ jsx(Plus, { className: "h-3.5 w-3.5" })
                    }
                  )
                ] })
              ]
            },
            i
          )) })
        ] })
      ] })
    ] })
  ] }) });
}
