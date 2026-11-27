import { jsx, jsxs } from "../../vendor/react.js";
import { CountPicker } from "../components/SetupUI.js";
import { Scoreboard } from "../components/Scoreboard.js";
import { Counter as Slider, nameGridCls } from "../components/PlayerSetup.js";
import { createFileRoute } from "../shims/router.js";
import { useEffect, useMemo, useRef, useState } from "../../vendor/react.js";
import { Minus, Plus, Play, RotateCcw, SkipForward, ListChecks, X, HelpCircle } from "../shims/lucide.js";
import { generatePuzzle, plateWeight } from "../lib/scale-game.js";
import { ResultScreen } from "../components/ResultScreen.js";
import { GameTopBar, progressLabel } from "../components/GameTopBar.js";
import { HowToPlay } from "../components/HowToPlay.js";
export const Route = createFileRoute("/scale")({
  head: () => ({
    meta: [
      { title: "저울 연산 — 두뇌 활동 게임" },
      { name: "description", content: "양팔 저울의 균형을 맞춰 보세요." },
      { property: "og:title", content: "저울 연산 — 두뇌 활동 게임" },
      { property: "og:description", content: "양팔 저울의 균형을 맞춰 보세요." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" }
    ]
  }),
  component: ScaleGame
});
const DIFF_META = [
  { v: "l1", label: "입문", desc: "무게 추 2개", points: 1 },
  { v: "l2", label: "쉬움", desc: "무게 추 3~4개", points: 2 },
  { v: "l3", label: "보통", desc: "무게 추 5~6개", points: 3 },
  { v: "l4", label: "어려움", desc: "무게 추 7~8개", points: 4 }
];
function ScaleGame() {
  const [phase, setPhase] = useState("setup");
  const [numPlayers, setNumPlayers] = useState(1);
  const [numProblems, setNumProblems] = useState(10);
  const [difficulty, setDifficulty] = useState("l1");
  const [showGuide, setShowGuide] = useState(true);
  const [animate, setAnimate] = useState(true);
  const [playerNames, setPlayerNames] = useState(["", ""]);
  useEffect(() => {
    setPlayerNames((prev) => {
      const next = [...prev];
      while (next.length < numPlayers) next.push("");
      next.length = numPlayers;
      return next;
    });
  }, [numPlayers]);
  const [problem, setProblem] = useState(1);
  const [puzzle, setPuzzle] = useState(null);
  const [counts, setCounts] = useState([]);
  const [scores, setScores] = useState([]);
  const [history, setHistory] = useState([]);
  const [flash, setFlash] = useState(null);
  const [showAnswers, setShowAnswers] = useState(false);
  const [awarded, setAwarded] = useState(/* @__PURE__ */ new Set());
  const [solved, setSolved] = useState(false);
  const displayName = (i) => playerNames[i]?.trim() || `참가자 ${i + 1}`;
  void DIFF_META;
  const historyRef = useRef(null);
  useEffect(() => {
    if (historyRef.current) historyRef.current.scrollTop = historyRef.current.scrollHeight;
  }, [history]);
  const recentKeys = useRef([]);
  const puzzleKey = (p) => `${p.multipliers.join(",")}|${p.leftCount}|${p.solution.join(",")}`;
  const uniquePuzzle = () => {
    for (let i = 0; i < 40; i++) {
      const p = generatePuzzle(difficulty);
      const k = puzzleKey(p);
      if (!recentKeys.current.includes(k)) {
        recentKeys.current = [...recentKeys.current, k].slice(-3);
        return p;
      }
    }
    return generatePuzzle(difficulty);
  };
  const startGame = () => {
    recentKeys.current = [];
    const p = uniquePuzzle();
    setPuzzle(p);
    setCounts(Array(p.multipliers.length).fill(0));
    setScores(Array.from({ length: numPlayers }, () => 0));
    setHistory([]);
    setProblem(1);
    setFlash(null);
    setAwarded(/* @__PURE__ */ new Set());
    setSolved(false);
    setPhase("playing");
  };
  const showBig = (title, sub, kind) => {
    setFlash({ title, sub, kind });
    setTimeout(() => setFlash(null), 1500);
  };
  const total = counts.reduce((a, b) => a + b, 0);
  const leftW = useMemo(
    () => puzzle ? plateWeight(puzzle.multipliers, counts, 0, puzzle.leftCount) : 0,
    [puzzle, counts]
  );
  const rightW = useMemo(
    () => puzzle ? plateWeight(puzzle.multipliers, counts, puzzle.leftCount, puzzle.multipliers.length) : 0,
    [puzzle, counts]
  );
  const balanced = puzzle && total === puzzle.targetTotal && leftW === rightW && leftW > 0;
  useEffect(() => {
    if (balanced && !solved) {
      setSolved(true);
      showBig("정답!", "축하합니다!", "ok");
    }
  }, [balanced, solved]);
  const inc = (i) => {
    if (!puzzle || solved) return;
    if (total >= puzzle.targetTotal) return;
    setCounts((c) => c.map((v, idx) => idx === i ? v + 1 : v));
  };
  const dec = (i) => {
    if (!puzzle || solved) return;
    setCounts((c) => c.map((v, idx) => idx === i && v > 0 ? v - 1 : v));
  };
  const resetWeights = () => {
    if (!puzzle) return;
    setCounts(Array(puzzle.multipliers.length).fill(0));
  };
  const nextProblem = () => {
    if (!puzzle) return;
    if (!solved && awarded.size === 0) {
      setHistory((h) => [
        ...h,
        { problem, player: -1, state: describeState(puzzle, counts, leftW, rightW), result: "skip", delta: 0 }
      ]);
    }
    if (numProblems !== Infinity && problem >= numProblems) {
      setPhase("finished");
      return;
    }
    const p = uniquePuzzle();
    setPuzzle(p);
    setCounts(Array(p.multipliers.length).fill(0));
    setAwarded(/* @__PURE__ */ new Set());
    setSolved(false);
    setProblem((n) => n + 1);
  };
  const adjustScore = (playerIdx, delta) => {
    setScores((s) => s.map((v, i) => i === playerIdx ? Math.max(0, v + delta) : v));
    if (delta !== 0) {
      setHistory((h) => [
        ...h,
        { problem, player: playerIdx, state: puzzle ? describeState(puzzle, counts, leftW, rightW) : "", result: delta > 0 ? "correct" : "wrong", delta }
      ]);
    }
  };
  const tiltDeg = useMemo(() => {
    if (!puzzle) return 0;
    if (!animate) return 0;
    if (balanced) return 0;
    const diff = leftW - rightW;
    const max = Math.max(leftW, rightW, 1);
    const raw = -diff / max * 12;
    return Math.max(-12, Math.min(12, raw));
  }, [puzzle, leftW, rightW, balanced, animate]);
  if (phase === "setup") {
    return /* @__PURE__ */ jsx("div", { className: "min-h-screen bg-background", children: /* @__PURE__ */ jsxs("div", { className: "mx-auto max-w-3xl px-4 py-6 md:py-10", children: [
      /* @__PURE__ */ jsx(GameTopBar, { title: "저울 연산 — 게임 설정" }),
      /* @__PURE__ */ jsxs("div", { className: "setup-boxed mt-8 space-y-4", children: [
        /* @__PURE__ */ jsx(HowToPlay, { children: "양팔 저울의 좌우 무게 균형이 평형을 이루도록 적절한 무게 추를 조합해 올려놓으세요." }),
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx(Slider, { label: "참가자 수", value: numPlayers, min: 1, max: 8, onChange: setNumPlayers }),
          /* @__PURE__ */ jsx("p", { className: "mt-2 text-xs text-muted-foreground", children: "참가자는 최대 8명까지 참여 가능합니다." }),
          /* @__PURE__ */ jsx("div", { className: nameGridCls(numPlayers), children: Array.from({ length: numPlayers }).map((_, i) => /* @__PURE__ */ jsx(
            "input",
            {
              type: "text",
              value: playerNames[i] ?? "",
              onChange: (e) => setPlayerNames((prev) => {
                const next = [...prev];
                next[i] = e.target.value;
                return next;
              }),
              placeholder: `참가자 ${i + 1}`,
              maxLength: 20,
              className: "rounded-xl border border-border bg-background/60 px-3 py-2.5 text-sm outline-none focus:border-primary/60"
            },
            i
          )) })
        ] }),
        /* @__PURE__ */ jsx("div", { children: /* @__PURE__ */ jsx(CountPicker, { value: numProblems, onChange: setNumProblems }) }),
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("label", { className: "mb-2 block text-sm font-semibold", children: "난이도" }),
          /* @__PURE__ */ jsx("div", { className: "grid grid-cols-2 gap-2 md:grid-cols-4", children: DIFF_META.map((d) => /* @__PURE__ */ jsxs(
            "button",
            {
              onClick: () => setDifficulty(d.v),
              className: "cursor-pointer rounded-xl border-2 px-3 py-3 text-sm font-bold transition-all hover:-translate-y-0.5 hover:shadow-md " + (difficulty === d.v ? "border-primary bg-primary/10 ring-2 ring-primary/40" : "border-border bg-background/40"),
              children: [
                /* @__PURE__ */ jsx("div", { children: d.label }),
                /* @__PURE__ */ jsx("div", { className: "mt-0.5 text-[11px] font-medium text-muted-foreground", children: d.desc })
              ]
            },
            d.v
          )) })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-2 gap-3", children: [
          /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between gap-2 rounded-xl border border-border bg-background/40 p-3", children: [
            /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-1.5", children: [
              /* @__PURE__ */ jsx("label", { className: "text-xs font-semibold", children: "무게 가이드" }),
              /* @__PURE__ */ jsxs("span", { className: "group relative inline-flex cursor-help items-center", children: [
                /* @__PURE__ */ jsx(HelpCircle, { className: "h-3.5 w-3.5 text-muted-foreground" }),
                /* @__PURE__ */ jsx("span", { className: "pointer-events-none absolute bottom-full left-1/2 z-10 mb-2 hidden w-56 -translate-x-1/2 rounded-lg border border-border bg-card px-3 py-2 text-[11px] font-medium leading-snug text-foreground shadow-lg group-hover:block", children: "화면에 왼쪽/오른쪽 판의 현재 무게 합계를 숫자로 표시해 계산을 도와줍니다." })
              ] })
            ] }),
            /* @__PURE__ */ jsx(
              "button",
              {
                onClick: () => setShowGuide((v) => !v),
                className: "relative flex h-7 w-14 shrink-0 cursor-pointer items-center rounded-full border px-0.5 transition-all " + (showGuide ? "justify-end border-primary bg-primary/30" : "justify-start border-border bg-secondary"),
                "aria-pressed": showGuide,
                children: /* @__PURE__ */ jsx("span", { className: "block h-6 w-6 rounded-full shadow transition-all " + (showGuide ? "bg-primary" : "bg-muted-foreground/60") })
              }
            )
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between gap-2 rounded-xl border border-border bg-background/40 p-3", children: [
            /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-1.5", children: [
              /* @__PURE__ */ jsx("label", { className: "text-xs font-semibold", children: "저울 애니메이션 효과" }),
              /* @__PURE__ */ jsxs("span", { className: "group relative inline-flex cursor-help items-center", children: [
                /* @__PURE__ */ jsx(HelpCircle, { className: "h-3.5 w-3.5 text-muted-foreground" }),
                /* @__PURE__ */ jsx("span", { className: "pointer-events-none absolute bottom-full left-1/2 z-10 mb-2 hidden w-56 -translate-x-1/2 rounded-lg border border-border bg-card px-3 py-2 text-[11px] font-medium leading-snug text-foreground shadow-lg group-hover:block", children: "무게 차이에 따라 저울 막대가 기울어집니다. 꺼두면 항상 수평으로 고정됩니다." })
              ] })
            ] }),
            /* @__PURE__ */ jsx(
              "button",
              {
                onClick: () => setAnimate((v) => !v),
                className: "relative flex h-7 w-14 shrink-0 cursor-pointer items-center rounded-full border px-0.5 transition-all " + (animate ? "justify-end border-primary bg-primary/30" : "justify-start border-border bg-secondary"),
                "aria-pressed": animate,
                children: /* @__PURE__ */ jsx("span", { className: "block h-6 w-6 rounded-full shadow transition-all " + (animate ? "bg-primary" : "bg-muted-foreground/60") })
              }
            )
          ] })
        ] }),
        /* @__PURE__ */ jsxs(
          "button",
          {
            onClick: startGame,
            className: "mt-4 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-primary px-6 py-4 text-lg font-extrabold text-primary-foreground transition-all hover:-translate-y-0.5 hover:scale-[1.02] hover:shadow-lg",
            children: [
              /* @__PURE__ */ jsx(Play, { className: "h-5 w-5" }),
              " 게임 시작"
            ]
          }
        )
      ] })
    ] }) });
  }
  if (phase === "finished") {
    return /* @__PURE__ */ jsx(ResultScreen, { title: "저울 연산", scores, displayName, onNewGame: () => setPhase("setup") });
  }
  if (!puzzle) return null;
  return /* @__PURE__ */ jsxs("div", { className: "min-h-screen bg-background", children: [
    /* @__PURE__ */ jsxs("div", { className: "mx-auto max-w-7xl px-4 py-6 md:py-8", children: [
      /* @__PURE__ */ jsx(
        GameTopBar,
        {
          title: "저울 연산",
          onBack: () => setPhase("setup"),
          onEnd: () => setPhase("finished")
        }
      ),
      /* @__PURE__ */ jsxs("div", { className: "mt-6 grid gap-5 lg:grid-cols-[1.5fr_1fr]", children: [
        /* @__PURE__ */ jsxs("div", { className: "relative rounded-3xl border border-border bg-card p-4 shadow-[var(--shadow-card)] md:p-6", children: [
          /* @__PURE__ */ jsxs("div", { className: "rounded-2xl border border-border bg-background/40 p-4", children: [
            /* @__PURE__ */ jsx(BalanceSVG, { puzzle, counts, tiltDeg, animate }),
            showGuide && /* @__PURE__ */ jsxs("div", { className: "mt-3 grid grid-cols-2 gap-3 text-center", children: [
              /* @__PURE__ */ jsxs("div", { className: "rounded-xl border border-border bg-card px-3 py-2", children: [
                /* @__PURE__ */ jsx("div", { className: "text-[11px] font-bold uppercase tracking-wider text-muted-foreground", children: "왼쪽 무게 합" }),
                /* @__PURE__ */ jsx("div", { className: "font-mono text-2xl font-black tabular-nums", children: leftW })
              ] }),
              /* @__PURE__ */ jsxs("div", { className: "rounded-xl border border-border bg-card px-3 py-2", children: [
                /* @__PURE__ */ jsx("div", { className: "text-[11px] font-bold uppercase tracking-wider text-muted-foreground", children: "오른쪽 무게 합" }),
                /* @__PURE__ */ jsx("div", { className: "font-mono text-2xl font-black tabular-nums", children: rightW })
              ] })
            ] }),
            /* @__PURE__ */ jsx("div", { className: "mt-4", children: /* @__PURE__ */ jsx(
              "div",
              {
                className: "grid gap-3",
                style: { gridTemplateColumns: `repeat(${puzzle.multipliers.length}, minmax(0, 1fr))` },
                children: puzzle.multipliers.map((m, i) => {
                  const isLeft = i < puzzle.leftCount;
                  const cnt = counts[i] ?? 0;
                  const dense = puzzle.multipliers.length >= 7;
                  return /* @__PURE__ */ jsxs(
                    "div",
                    {
                      className: "flex min-w-0 flex-col items-stretch gap-2 rounded-xl border-2 p-2 " + (isLeft ? "border-sky-400/50 bg-sky-400/10" : "border-rose-400/50 bg-rose-400/10"),
                      children: [
                        /* @__PURE__ */ jsxs("div", { className: "text-center leading-tight", children: [
                          /* @__PURE__ */ jsx("div", { className: "text-[10px] font-bold uppercase tracking-wider text-muted-foreground", children: isLeft ? "왼쪽" : "오른쪽" }),
                          /* @__PURE__ */ jsxs("div", { className: "text-3xl font-black tabular-nums text-foreground md:text-4xl", children: [
                            cnt,
                            /* @__PURE__ */ jsx("span", { className: "ml-0.5 text-sm font-bold text-muted-foreground", children: "개" })
                          ] })
                        ] }),
                        /* @__PURE__ */ jsx("div", { className: "flex items-center justify-center rounded-lg border border-border/60 bg-background/50 " + (dense ? "p-1" : "p-1.5"), children: /* @__PURE__ */ jsx(IronWeight, { value: m, tint: isLeft ? "#7dd3fc" : "#fda4af", boost: dense }) }),
                        /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-2 gap-1.5", children: [
                          /* @__PURE__ */ jsx(
                            "button",
                            {
                              onClick: () => dec(i),
                              disabled: solved || cnt === 0,
                              className: "inline-flex h-10 w-full cursor-pointer items-center justify-center rounded-lg border border-border bg-card font-black transition-all hover:scale-[1.03] hover:bg-secondary disabled:cursor-not-allowed disabled:opacity-40",
                              "aria-label": "추 제거",
                              children: /* @__PURE__ */ jsx(Minus, { className: "h-5 w-5" })
                            }
                          ),
                          /* @__PURE__ */ jsx(
                            "button",
                            {
                              onClick: () => inc(i),
                              disabled: solved || total >= puzzle.targetTotal,
                              className: "inline-flex h-10 w-full cursor-pointer items-center justify-center rounded-lg border border-primary/60 bg-primary/15 font-black text-primary transition-all hover:scale-[1.03] hover:bg-primary/25 disabled:cursor-not-allowed disabled:opacity-40",
                              "aria-label": "추 추가",
                              children: /* @__PURE__ */ jsx(Plus, { className: "h-5 w-5" })
                            }
                          )
                        ] })
                      ]
                    },
                    i
                  );
                })
              }
            ) })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "mt-4 flex flex-wrap items-center justify-center gap-2", children: [
            /* @__PURE__ */ jsxs(
              "button",
              {
                onClick: resetWeights,
                disabled: solved,
                className: "inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-border bg-card px-3 py-2 text-sm font-bold transition-all hover:-translate-y-0.5 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-40",
                children: [
                  /* @__PURE__ */ jsx(RotateCcw, { className: "h-4 w-4" }),
                  " 초기화"
                ]
              }
            ),
            /* @__PURE__ */ jsxs(
              "button",
              {
                onClick: () => setShowAnswers(true),
                className: "inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-accent/40 bg-accent/10 px-3 py-2 text-sm font-bold text-accent transition-all hover:-translate-y-0.5 hover:shadow-md",
                children: [
                  /* @__PURE__ */ jsx(ListChecks, { className: "h-4 w-4" }),
                  " 정답 확인"
                ]
              }
            ),
            /* @__PURE__ */ jsxs(
              "button",
              {
                onClick: nextProblem,
                className: "inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-primary/50 bg-primary/10 px-3 py-2 text-sm font-bold text-primary transition-all hover:-translate-y-0.5 hover:shadow-md",
                children: [
                  "다음 문제 ",
                  /* @__PURE__ */ jsx(SkipForward, { className: "h-4 w-4" })
                ]
              }
            )
          ] }),
          flash && /* @__PURE__ */ jsx("div", { className: "pointer-events-none absolute inset-0 z-30 flex items-center justify-center px-4", children: /* @__PURE__ */ jsxs("div", { className: "animate-in fade-in zoom-in-95 rounded-3xl border border-white/50 bg-white/85 px-16 py-12 text-center shadow-[0_20px_60px_-10px_rgba(0,0,0,0.55)]", style: { backdropFilter: "blur(14px)" }, children: [
            /* @__PURE__ */ jsx("div", { className: "text-5xl font-black text-slate-900 md:text-6xl", children: flash.title }),
            /* @__PURE__ */ jsx("div", { className: "mt-3 whitespace-pre-line text-3xl font-extrabold md:text-4xl " + (flash.kind === "ok" ? "text-emerald-600" : "text-rose-600"), children: flash.sub })
          ] }) })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "flex flex-col gap-4", children: [
          /* @__PURE__ */ jsxs("div", { className: "flex flex-col items-center gap-1 rounded-3xl border border-primary/30 bg-gradient-to-br from-primary/15 to-accent/10 px-5 py-5 shadow-[var(--shadow-card)]", children: [
            /* @__PURE__ */ jsx("div", { className: "text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground", children: "사용할 추의 개수" }),
            /* @__PURE__ */ jsxs(
              "div",
              {
                className: "text-5xl font-black tabular-nums drop-shadow md:text-6xl transition-colors " + (total >= puzzle.targetTotal ? "text-rose-500" : "text-primary"),
                style: { fontFamily: "'Pretendard Variable', Pretendard, -apple-system, BlinkMacSystemFont, 'Apple SD Gothic Neo', 'Malgun Gothic', system-ui, sans-serif", letterSpacing: "-0.02em" },
                children: [
                  total,
                  " / ",
                  puzzle.targetTotal,
                  "개"
                ]
              }
            )
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "rounded-3xl border border-border bg-card p-4 shadow-[var(--shadow-card)] md:p-5", children: [
            /* @__PURE__ */ jsx(Scoreboard, { scores, displayName, onAdjust: adjustScore, progress: progressLabel(problem, numProblems, "문제") }),
            /* @__PURE__ */ jsx("h3", { className: "mb-2 mt-4 text-sm font-bold uppercase tracking-wider text-muted-foreground", children: "기록" }),
            /* @__PURE__ */ jsxs("div", { ref: historyRef, className: "max-h-56 overflow-y-auto pr-1", children: [
              history.length === 0 && /* @__PURE__ */ jsx("p", { className: "text-xs text-muted-foreground", children: "아직 기록이 없어요." }),
              /* @__PURE__ */ jsx("div", { className: "space-y-1", children: history.map((h, i) => {
                const resultText = h.result === "correct" ? "정답" : h.result === "wrong" ? "오답" : "패스";
                const resultClass = h.result === "correct" ? "text-emerald-600" : h.result === "wrong" ? "text-rose-600" : "text-muted-foreground";
                return /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-[56px_72px_1fr_36px_40px] items-center gap-2 rounded-md border border-border/60 bg-background/40 px-2.5 py-1.5 text-xs text-foreground", children: [
                  /* @__PURE__ */ jsxs("span", { className: "font-bold tabular-nums", children: [
                    h.problem,
                    "번"
                  ] }),
                  /* @__PURE__ */ jsx("span", { className: "truncate font-bold", children: h.player < 0 ? "—" : displayName(h.player) }),
                  /* @__PURE__ */ jsx("span", { className: "truncate font-bold tabular-nums", children: h.state }),
                  /* @__PURE__ */ jsx("span", { className: "font-black " + resultClass, children: resultText }),
                  /* @__PURE__ */ jsx("span", { className: "text-right font-black tabular-nums " + (h.delta > 0 ? "text-emerald-600" : "text-muted-foreground"), children: h.delta > 0 ? `+${h.delta}` : "—" })
                ] }, i);
              }) })
            ] })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "rounded-3xl border border-border bg-card p-4 shadow-[var(--shadow-card)] md:p-5", children: [
            /* @__PURE__ */ jsx("h3", { className: "mb-2 text-sm font-bold uppercase tracking-wider text-muted-foreground", children: "진행 안내" }),
            /* @__PURE__ */ jsxs("p", { className: "text-sm leading-relaxed text-muted-foreground", children: [
              "각 ",
              /* @__PURE__ */ jsx("b", { className: "text-foreground", children: "무게 추" }),
              "에 ",
              /* @__PURE__ */ jsx("b", { className: "text-foreground", children: "+" }),
              " / ",
              /* @__PURE__ */ jsx("b", { className: "text-foreground", children: "−" }),
              " 버튼으로 추를 놓아 저울의 균형을 맞추세요. 총 ",
              /* @__PURE__ */ jsxs("b", { className: "text-primary", children: [
                puzzle.targetTotal,
                "개"
              ] }),
              "의 추를 모두 사용해야 하며, 양쪽 무게가 같아지면 정답입니다."
            ] })
          ] })
        ] })
      ] })
    ] }),
    showAnswers && /* @__PURE__ */ jsx("div", { className: "fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4", onClick: () => setShowAnswers(false), children: /* @__PURE__ */ jsxs("div", { className: "w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-2xl", onClick: (e) => e.stopPropagation(), children: [
      /* @__PURE__ */ jsxs("div", { className: "mb-4 flex items-center justify-between", children: [
        /* @__PURE__ */ jsx("h3", { className: "text-lg font-extrabold", children: "정답 — 무게 추별 개수" }),
        /* @__PURE__ */ jsx("button", { onClick: () => setShowAnswers(false), className: "cursor-pointer text-muted-foreground hover:text-foreground", children: /* @__PURE__ */ jsx(X, { className: "h-5 w-5" }) })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-2 gap-3", children: [
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("div", { className: "mb-1.5 text-xs font-bold uppercase tracking-wider text-sky-500", children: "왼쪽 판" }),
          /* @__PURE__ */ jsx("ul", { className: "space-y-1.5", children: puzzle.multipliers.slice(0, puzzle.leftCount).map((m, i) => /* @__PURE__ */ jsxs("li", { className: "flex items-center justify-between rounded-lg border border-sky-400/30 bg-sky-400/5 px-3 py-2 text-sm", children: [
            /* @__PURE__ */ jsx("span", { className: "font-mono font-black", children: m }),
            /* @__PURE__ */ jsxs("span", { className: "font-mono font-black text-primary", children: [
              puzzle.solution[i],
              "개"
            ] })
          ] }, i)) })
        ] }),
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("div", { className: "mb-1.5 text-xs font-bold uppercase tracking-wider text-rose-500", children: "오른쪽 판" }),
          /* @__PURE__ */ jsx("ul", { className: "space-y-1.5", children: puzzle.multipliers.slice(puzzle.leftCount).map((m, i) => {
            const idx = puzzle.leftCount + i;
            return /* @__PURE__ */ jsxs("li", { className: "flex items-center justify-between rounded-lg border border-rose-400/30 bg-rose-400/5 px-3 py-2 text-sm", children: [
              /* @__PURE__ */ jsx("span", { className: "font-mono font-black", children: m }),
              /* @__PURE__ */ jsxs("span", { className: "font-mono font-black text-primary", children: [
                puzzle.solution[idx],
                "개"
              ] })
            ] }, idx);
          }) })
        ] })
      ] }),
      /* @__PURE__ */ jsxs("p", { className: "mt-4 text-xs text-muted-foreground", children: [
        "합계 무게 = ",
        plateWeight(puzzle.multipliers, puzzle.solution, 0, puzzle.leftCount),
        " (양쪽 동일)"
      ] })
    ] }) })
  ] });
}
function IronWeight({ value, tint, boost = false }) {
  const fontStack = "'Pretendard Variable', Pretendard, -apple-system, BlinkMacSystemFont, 'Apple SD Gothic Neo', 'Malgun Gothic', system-ui, sans-serif";
  const uid = `iw-${value}-${tint.replace("#", "")}${boost ? "-b" : ""}`;
  return /* @__PURE__ */ jsxs("svg", { viewBox: "0 0 70 80", className: "w-full", style: { maxWidth: boost ? 62 : 56 }, "aria-label": `무게 ${value}`, children: [
    /* @__PURE__ */ jsxs("defs", { children: [
      /* @__PURE__ */ jsxs("linearGradient", { id: uid, x1: "0", y1: "0", x2: "0", y2: "1", children: [
        /* @__PURE__ */ jsx("stop", { offset: "0", stopColor: "#4b5563" }),
        /* @__PURE__ */ jsx("stop", { offset: "0.55", stopColor: "#374151" }),
        /* @__PURE__ */ jsx("stop", { offset: "1", stopColor: "#1f2937" })
      ] }),
      /* @__PURE__ */ jsxs("linearGradient", { id: `${uid}-tint`, x1: "0", y1: "0", x2: "0", y2: "1", children: [
        /* @__PURE__ */ jsx("stop", { offset: "0", stopColor: tint, stopOpacity: "0.5" }),
        /* @__PURE__ */ jsx("stop", { offset: "1", stopColor: tint, stopOpacity: "0" })
      ] })
    ] }),
    /* @__PURE__ */ jsx("rect", { x: 29, y: 4, width: 12, height: 14, rx: 2.5, fill: "#1f2937" }),
    /* @__PURE__ */ jsx("rect", { x: 26, y: 16, width: 18, height: 6, rx: 1.5, fill: "#111827" }),
    /* @__PURE__ */ jsx("rect", { x: 6, y: 22, width: 58, height: 54, rx: 3, fill: `url(#${uid})`, stroke: "#0f172a", strokeWidth: 1.5 }),
    /* @__PURE__ */ jsx("rect", { x: 6, y: 22, width: 58, height: 54, rx: 3, fill: `url(#${uid}-tint)` }),
    /* @__PURE__ */ jsx("text", { x: 35, y: 58, textAnchor: "middle", fontSize: boost ? 30 : 26, fontWeight: 900, fill: "#ffffff", fontFamily: fontStack, style: { letterSpacing: "-0.03em" }, children: value })
  ] });
}
function BalanceSVG({ puzzle, counts, tiltDeg, animate }) {
  const W = 600;
  const H = 340;
  const cx = W / 2;
  const pivotY = 150;
  const beamHalf = 230;
  const iron = "#3a424f";
  const ironDark = "#2b323d";
  const leftSlots = puzzle.multipliers.slice(0, puzzle.leftCount);
  const rightSlots = puzzle.multipliers.slice(puzzle.leftCount);
  const leftCounts = counts.slice(0, puzzle.leftCount);
  const rightCounts = counts.slice(puzzle.leftCount);
  const allVals = puzzle.multipliers;
  const maxVal = Math.max(...allVals);
  const minVal = Math.min(...allVals);
  return /* @__PURE__ */ jsxs("svg", { viewBox: `-60 0 ${W + 120} ${H}`, preserveAspectRatio: "xMidYMid meet", className: "mx-auto block w-full", style: { maxHeight: 340 }, children: [
    /* @__PURE__ */ jsx("ellipse", { cx, cy: H - 6, rx: 170, ry: 8, fill: "#0f172a", opacity: "0.2" }),
    /* @__PURE__ */ jsx("rect", { x: cx - 150, y: H - 32, width: 300, height: 16, rx: 4, fill: ironDark }),
    /* @__PURE__ */ jsx("rect", { x: cx - 150, y: H - 32, width: 300, height: 5, rx: 2, fill: iron }),
    /* @__PURE__ */ jsx(
      "path",
      {
        d: `
          M ${cx - 78} ${H - 32}
          C ${cx - 78} ${H - 78} ${cx - 52} ${H - 108} ${cx - 42} ${H - 130}
          C ${cx - 34} ${H - 156} ${cx - 30} ${H - 178} ${cx - 24} ${pivotY + 10}
          L ${cx + 24} ${pivotY + 10}
          C ${cx + 30} ${H - 178} ${cx + 34} ${H - 156} ${cx + 42} ${H - 130}
          C ${cx + 52} ${H - 108} ${cx + 78} ${H - 78} ${cx + 78} ${H - 32}
          Z
        `,
        fill: iron,
        stroke: ironDark,
        strokeWidth: 1.5
      }
    ),
    /* @__PURE__ */ jsx("path", { d: `M ${cx - 58} ${H - 32} C ${cx - 58} ${H - 56} ${cx - 38} ${H - 72} ${cx - 22} ${H - 72} L ${cx - 22} ${H - 32} Z`, fill: ironDark, opacity: "0.55" }),
    /* @__PURE__ */ jsx("path", { d: `M ${cx + 58} ${H - 32} C ${cx + 58} ${H - 56} ${cx + 38} ${H - 72} ${cx + 22} ${H - 72} L ${cx + 22} ${H - 32} Z`, fill: ironDark, opacity: "0.55" }),
    /* @__PURE__ */ jsx("circle", { cx, cy: pivotY + 6, r: 10, fill: ironDark }),
    /* @__PURE__ */ jsx("circle", { cx, cy: pivotY + 6, r: 4, fill: "#f1f5f9" }),
    /* @__PURE__ */ jsxs(
      "g",
      {
        transform: `rotate(${tiltDeg} ${cx} ${pivotY + 6})`,
        style: animate ? { transition: "transform 550ms cubic-bezier(0.34, 1.2, 0.64, 1)" } : void 0,
        children: [
          /* @__PURE__ */ jsx("rect", { x: cx - beamHalf, y: pivotY, width: beamHalf * 2, height: 8, rx: 2, fill: iron, stroke: ironDark, strokeWidth: 1 }),
          /* @__PURE__ */ jsx("circle", { cx: cx - beamHalf, cy: pivotY + 4, r: 4, fill: "#f1f5f9", stroke: ironDark, strokeWidth: 1.5 }),
          /* @__PURE__ */ jsx("circle", { cx: cx + beamHalf, cy: pivotY + 4, r: 4, fill: "#f1f5f9", stroke: ironDark, strokeWidth: 1.5 }),
          /* @__PURE__ */ jsx(Pan, { x: cx - beamHalf, y: pivotY, slots: leftSlots, counts: leftCounts, tint: "#7dd3fc", iron, ironDark, maxVal, minVal }),
          /* @__PURE__ */ jsx(Pan, { x: cx + beamHalf, y: pivotY, slots: rightSlots, counts: rightCounts, tint: "#fda4af", iron, ironDark, maxVal, minVal })
        ]
      }
    )
  ] });
}
function Pan({ x, y, slots, counts, tint, iron, ironDark, maxVal, minVal }) {
  const fontStack = "'Pretendard Variable', Pretendard, system-ui, sans-serif";
  const panW = 200;
  const panRimY = y - 4;
  const items = [];
  slots.forEach((m, i) => {
    for (let k = 0; k < (counts[i] ?? 0); k++) items.push({ m });
  });
  const cols = Math.min(5, Math.max(1, items.length));
  const colW = panW / (cols + 1);
  const stackByCol = [];
  const rowCounter = Array(cols).fill(0);
  items.forEach((it, idx) => {
    const col = idx % cols;
    stackByCol.push({ m: it.m, col, row: rowCounter[col]++ });
  });
  const weightSize = (m) => {
    const rel = maxVal === minVal ? 1 : 0.5 + 0.5 * ((m - minVal) / (maxVal - minVal));
    return { w: 32 * rel + 14, h: 36 * rel + 14 };
  };
  return /* @__PURE__ */ jsxs("g", { children: [
    stackByCol.map((it, idx) => {
      const { w, h } = weightSize(it.m);
      const cxCol = x - panW / 2 + colW * (it.col + 1);
      let yTop = panRimY;
      stackByCol.filter((s) => s.col === it.col && s.row < it.row).forEach((s) => {
        yTop -= weightSize(s.m).h + 1;
      });
      yTop -= h;
      return /* @__PURE__ */ jsxs("g", { children: [
        /* @__PURE__ */ jsx("rect", { x: cxCol - w * 0.18, y: yTop - h * 0.15, width: w * 0.36, height: h * 0.16, rx: 1.5, fill: ironDark }),
        /* @__PURE__ */ jsx("rect", { x: cxCol - w / 2, y: yTop, width: w, height: h, rx: 2, fill: iron, stroke: ironDark, strokeWidth: 1 }),
        /* @__PURE__ */ jsx("rect", { x: cxCol - w / 2, y: yTop, width: w, height: h * 0.35, rx: 2, fill: tint, opacity: 0.35 }),
        /* @__PURE__ */ jsx("text", { x: cxCol, y: yTop + h * 0.68, textAnchor: "middle", fontSize: Math.max(9, h * 0.42), fontWeight: 900, fill: "#ffffff", fontFamily: fontStack, style: { letterSpacing: "-0.03em" }, children: it.m })
      ] }, idx);
    }),
    /* @__PURE__ */ jsx(
      "path",
      {
        d: `M ${x - panW / 2} ${y} L ${x + panW / 2} ${y} L ${x + panW / 2 - 8} ${y + 22} Q ${x} ${y + 34} ${x - panW / 2 + 8} ${y + 22} Z`,
        fill: tint,
        stroke: ironDark,
        strokeWidth: 1.5
      }
    ),
    /* @__PURE__ */ jsx("line", { x1: x - panW / 2, y1: y, x2: x + panW / 2, y2: y, stroke: ironDark, strokeWidth: 2 }),
    /* @__PURE__ */ jsx(
      "path",
      {
        d: `M ${x - panW / 2 + 12} ${y + 4} Q ${x} ${y + 26} ${x + panW / 2 - 12} ${y + 4}`,
        fill: "none",
        stroke: tint,
        strokeWidth: 2,
        opacity: 0.6
      }
    )
  ] });
}
function describeState(puzzle, counts, leftW, rightW) {
  const total = counts.reduce((a, b) => a + b, 0);
  return `L${leftW} · R${rightW} · ${total}/${puzzle.targetTotal}`;
}
