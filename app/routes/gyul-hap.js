import { jsx, jsxs } from "../../vendor/react.js";
import { CountPicker, TimeLimitPicker } from "../components/SetupUI.js";
import { Scoreboard } from "../components/Scoreboard.js";
import { Counter, nameGridCls } from "../components/PlayerSetup.js";
import { createFileRoute } from "../shims/router.js";
import { ResultScreen } from "../components/ResultScreen.js";
import { GameTopBar, progressLabel } from "../components/GameTopBar.js";
import { HowToPlay } from "../components/HowToPlay.js";
import { useEffect, useMemo, useRef, useState } from "../../vendor/react.js";
import {
  Play,
  ChevronRight,
  Timer,
  SkipForward
} from "../shims/lucide.js";
import {
  generateSolvableBoard,
  findAllHaps,
  isHap,
  tripleKey,
  SHAPE_COLORS,
  BG_COLORS
} from "../lib/gyul-hap.js";
import { useTheme } from "../hooks/use-theme.js";
export const Route = createFileRoute("/gyul-hap")({
  head: () => ({
    meta: [
      { title: "결! 합! — 두뇌 활동 게임" },
      { name: "description", content: "여럿이 함께 즐기는 결!합! 카드 게임." },
      { property: "og:title", content: "결! 합! — 두뇌 활동 게임" },
      { property: "og:description", content: "여럿이 함께 즐기는 결!합! 카드 게임." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" }
    ]
  }),
  component: GyulHapGame
});
function GyulHapGame() {
  const { theme: uiTheme } = useTheme();
  const [phase, setPhase] = useState("setup");
  const [numPlayers, setNumPlayers] = useState(1);
  const [numRounds, setNumRounds] = useState(5);
  const [playerNames, setPlayerNames] = useState(["", ""]);
  const [theme, setTheme] = useState("shapes");
  const [passMode, setPassMode] = useState("manual");
  const [timeLimit, setTimeLimit] = useState(10);
  const [revealHapCount, setRevealHapCount] = useState(false);
  useEffect(() => {
    setPlayerNames((prev) => {
      const next = [...prev];
      while (next.length < numPlayers) next.push("");
      next.length = numPlayers;
      return next;
    });
  }, [numPlayers]);
  const [round, setRound] = useState(1);
  const [board, setBoard] = useState([]);
  const [scores, setScores] = useState([]);
  const [currentPlayer, setCurrentPlayer] = useState(0);
  const [selected, setSelected] = useState([]);
  const [found, setFound] = useState(/* @__PURE__ */ new Set());
  const [history, setHistory] = useState([]);
  const [, setFlash] = useState(null);
  const [bigFlash, setBigFlash] = useState(null);
  const [roundOver, setRoundOver] = useState(false);
  const [timeLeft, setTimeLeft] = useState(0);
  const [turnTick, setTurnTick] = useState(0);
  const allHaps = useMemo(() => findAllHaps(board), [board]);
  const remainingHaps = useMemo(
    () => allHaps.filter((t) => !found.has(tripleKey(...t))),
    [allHaps, found]
  );
  const displayName = (i) => playerNames[i]?.trim() || `참가자 ${i + 1}`;
  const historyRef = useRef(null);
  useEffect(() => {
    if (historyRef.current) {
      historyRef.current.scrollTop = historyRef.current.scrollHeight;
    }
  }, [history]);
  useEffect(() => {
    if (phase !== "playing" || passMode !== "timed" || roundOver) return;
    setTimeLeft(timeLimit);
    const id = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          clearInterval(id);
          handleTimeout();
          return 0;
        }
        return t - 1;
      });
    }, 1e3);
    return () => clearInterval(id);
  }, [phase, currentPlayer, roundOver, passMode, timeLimit, round, turnTick]);
  const startGame = () => {
    setPhase("playing");
    setRound(1);
    setBoard(generateSolvableBoard());
    setScores(Array.from({ length: numPlayers }, () => 0));
    setCurrentPlayer(0);
    setSelected([]);
    setFound(/* @__PURE__ */ new Set());
    setHistory([]);
    setFlash(null);
    setRoundOver(false);
    setTimeLeft(timeLimit);
  };
  const showBig = (title, sub, kind) => {
    setBigFlash({ title, sub, kind });
    setTimeout(() => setBigFlash(null), 1500);
  };
  const appendHistory = (h) => setHistory((prev) => [...prev, h]);
  const advanceTurn = () => {
    setCurrentPlayer((p) => (p + 1) % numPlayers);
    setSelected([]);
  };
  const timeoutGuard = useRef(false);
  const handleTimeout = () => {
    if (roundOver) return;
    if (timeoutGuard.current) return;
    timeoutGuard.current = true;
    appendHistory({ round, player: currentPlayer, type: "timeout", delta: 0 });
    showBig("시간 초과", "턴이 넘어갑니다", "bad");
    advanceTurn();
    setTimeout(() => {
      timeoutGuard.current = false;
    }, 300);
  };
  const passTurn = () => {
    if (roundOver) return;
    appendHistory({ round, player: currentPlayer, type: "pass", delta: 0 });
    showBig("패스", "다음 차례", "ok");
    advanceTurn();
  };
  const toggleCard = (id) => {
    if (roundOver) return;
    setSelected((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 3) return prev;
      return [...prev, id];
    });
  };
  const callHap = () => {
    if (roundOver || selected.length !== 3) return;
    const cards = selected.map((id) => board.find((c) => c.id === id));
    const key = tripleKey(selected[0], selected[1], selected[2]);
    const valid = isHap(cards[0], cards[1], cards[2]);
    const tripleLabel = `${selected[0]}  ${selected[1]}  ${selected[2]}`;
    if (valid && found.has(key)) {
      appendHistory({
        round,
        player: currentPlayer,
        type: "duplicate",
        triple: [selected[0], selected[1], selected[2]],
        delta: 0
      });
      showBig(tripleLabel, "중복\n0점", "bad");
      setSelected([]);
      advanceTurn();
      return;
    }
    if (valid) {
      setScores((s) => s.map((v, i) => i === currentPlayer ? v + 1 : v));
      setFound((f) => new Set(f).add(key));
      appendHistory({
        round,
        player: currentPlayer,
        type: "hap",
        triple: [selected[0], selected[1], selected[2]],
        delta: 1
      });
      showBig(tripleLabel, "합 정답\n+1점", "ok");
      setSelected([]);
      setTurnTick((t) => t + 1);
      return;
    }
    setScores((s) => s.map((v, i) => i === currentPlayer ? v - 1 : v));
    appendHistory({
      round,
      player: currentPlayer,
      type: "hap",
      triple: [selected[0], selected[1], selected[2]],
      delta: -1
    });
    showBig(tripleLabel, "합 오답\n-1점", "bad");
    setSelected([]);
    advanceTurn();
  };
  const callGyul = () => {
    if (roundOver) return;
    if (remainingHaps.length === 0) {
      setScores((s) => s.map((v, i) => i === currentPlayer ? v + 3 : v));
      appendHistory({ round, player: currentPlayer, type: "gyul", delta: 3 });
      showBig("결", "결 정답\n+3점", "ok");
      setRoundOver(true);
    } else {
      setScores((s) => s.map((v, i) => i === currentPlayer ? v - 1 : v));
      appendHistory({ round, player: currentPlayer, type: "gyul-penalty", delta: -1 });
      showBig("결", "오답\n-1점", "bad");
      advanceTurn();
    }
  };
  const nextRound = () => {
    if (round >= numRounds) {
      setPhase("finished");
      return;
    }
    setRound((r) => r + 1);
    setBoard(generateSolvableBoard());
    setFound(/* @__PURE__ */ new Set());
    setSelected([]);
    setRoundOver(false);
    setFlash(null);
    setTimeLeft(timeLimit);
  };
  if (phase === "setup") {
    return /* @__PURE__ */ jsx("div", { className: "min-h-screen bg-background", children: /* @__PURE__ */ jsxs("div", { className: "mx-auto max-w-3xl px-4 py-6 md:py-10", children: [
      /* @__PURE__ */ jsx(TopBar, { title: "결! 합! — 게임 설정" }),
      /* @__PURE__ */ jsxs("div", { className: "setup-boxed mt-8 space-y-4", children: [
        /* @__PURE__ */ jsx(HowToPlay, { children: "바닥에 제시된 카드들의 3가지 속성(도형 모양, 도형 색상, 배경색)이 각각 '모두 같거나' 또는 '모두 다른' 3장의 카드 조합을 찾아 '합!'을 외쳐 보세요. 판 위에 더 이상 '합'이 없다고 판단될 때 '결!'을 선언하면 판이 종료됩니다." }),
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx(
            Counter,
            {
              label: "참가자 수",
              value: numPlayers,
              min: 1,
              max: 8,
              onChange: setNumPlayers
            }
          ),
          /* @__PURE__ */ jsx("p", { className: "mt-2 text-xs text-muted-foreground", children: "참가자는 최대 8명까지 참여 가능합니다." }),
          /* @__PURE__ */ jsx("div", { className: nameGridCls(numPlayers), children: Array.from({ length: numPlayers }).map((_, i) => /* @__PURE__ */ jsx(
            "input",
            {
              type: "text",
              inputMode: "text",
              autoComplete: "off",
              value: playerNames[i] ?? "",
              onChange: (e) => setPlayerNames((prev) => {
                const next = [...prev];
                next[i] = e.target.value;
                return next;
              }),
              placeholder: `참가자 ${i + 1}`,
              maxLength: 20,
              className: "rounded-xl border border-border bg-background/60 px-3 py-2.5 text-sm outline-none transition-colors focus:border-primary/60"
            },
            i
          )) })
        ] }),
        /* @__PURE__ */ jsx("div", { children: /* @__PURE__ */ jsx(CountPicker, { label: "라운드 수", unit: "라운드", value: numRounds, onChange: setNumRounds }) }),
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("label", { className: "mb-2 block text-sm font-semibold", children: "테마" }),
          /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-2 gap-2", children: [
            /* @__PURE__ */ jsx(
              ThemeButton,
              {
                active: theme === "shapes",
                onClick: () => setTheme("shapes"),
                title: "도형 버젼",
                sample: /* @__PURE__ */ jsxs("span", { className: "flex items-center gap-1.5", children: [
                  /* @__PURE__ */ jsx("span", { className: "inline-flex h-10 w-10 items-center justify-center text-4xl leading-none", style: { color: SHAPE_COLORS[0] }, children: "●" }),
                  /* @__PURE__ */ jsx("span", { className: "inline-flex h-10 w-10 items-center justify-center text-4xl leading-none", style: { color: SHAPE_COLORS[1] }, children: "▲" }),
                  /* @__PURE__ */ jsx("span", { className: "inline-flex h-10 w-10 items-center justify-center text-4xl leading-none", style: { color: SHAPE_COLORS[2] }, children: "■" })
                ] })
              }
            ),
            /* @__PURE__ */ jsx(
              ThemeButton,
              {
                active: theme === "celestial",
                onClick: () => setTheme("celestial"),
                title: "해달별 버젼",
                sample: /* @__PURE__ */ jsxs("span", { className: "flex items-center gap-1.5", children: [
                  /* @__PURE__ */ jsx("span", { className: "inline-flex h-10 w-10 items-center justify-center", children: /* @__PURE__ */ jsx(CelestialIcon, { kind: 0, color: SHAPE_COLORS[0] }) }),
                  /* @__PURE__ */ jsx("span", { className: "inline-flex h-10 w-10 items-center justify-center", children: /* @__PURE__ */ jsx(CelestialIcon, { kind: 1, color: SHAPE_COLORS[1] }) }),
                  /* @__PURE__ */ jsx("span", { className: "inline-flex h-10 w-10 items-center justify-center", children: /* @__PURE__ */ jsx(CelestialIcon, { kind: 2, color: SHAPE_COLORS[2] }) })
                ] })
              }
            )
          ] }),
          /* @__PURE__ */ jsx("p", { className: "mt-2 text-xs text-muted-foreground", children: "색상은 두 테마 모두 빨강·노랑·파랑 3가지로 고정됩니다." })
        ] }),
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("label", { className: "mb-2 block text-sm font-semibold", children: "차례 넘기기 방식" }),
          /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-2 gap-2", children: [
            /* @__PURE__ */ jsx(
              "button",
              {
                onClick: () => setPassMode("manual"),
                className: "cursor-pointer rounded-xl border-2 px-3 py-3 text-sm font-bold transition-all hover:-translate-y-0.5 hover:shadow-md " + (passMode === "manual" ? "border-primary bg-primary/10 ring-2 ring-primary/40" : "border-border bg-background/40"),
                children: "수동 넘기기"
              }
            ),
            /* @__PURE__ */ jsx(
              "button",
              {
                onClick: () => setPassMode("timed"),
                className: "cursor-pointer rounded-xl border-2 px-3 py-3 text-sm font-bold transition-all hover:-translate-y-0.5 hover:shadow-md " + (passMode === "timed" ? "border-primary bg-primary/10 ring-2 ring-primary/40" : "border-border bg-background/40"),
                children: "시간 제한"
              }
            )
          ] }),
          passMode === "timed" && /* @__PURE__ */ jsx(TimeLimitPicker, { value: timeLimit, onChange: setTimeLimit })
        ] }),
        /* @__PURE__ */ jsxs(
          "button",
          {
            onClick: startGame,
            className: "mt-4 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-primary px-6 py-4 text-lg font-extrabold text-primary-foreground transition-all duration-200 hover:-translate-y-0.5 hover:scale-[1.02] hover:opacity-95 hover:shadow-lg glow-ring",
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
    return /* @__PURE__ */ jsx(
      ResultScreen,
      {
        title: "결! 합!",
        scores,
        displayName,
        onNewGame: () => setPhase("setup"),
        detail: (player) => {
          const playerHist = history.filter((h) => h.player === player);
          const hapPts = playerHist.filter((h) => h.type === "hap" && h.delta > 0).reduce((a, h) => a + h.delta, 0);
          const gyulPts = playerHist.filter((h) => h.type === "gyul" && h.delta > 0).reduce((a, h) => a + h.delta, 0);
          const wrongPts = playerHist.filter((h) => h.delta < 0).reduce((a, h) => a + h.delta, 0);
          return `합 +${hapPts} / 결 +${gyulPts} / 오답 ${wrongPts}`;
        }
      }
    );
  }
  return /* @__PURE__ */ jsx("div", { className: "min-h-screen bg-background", children: /* @__PURE__ */ jsxs("div", { className: "mx-auto max-w-7xl px-4 py-6 md:py-8", children: [
    /* @__PURE__ */ jsx(
      TopBar,
      {
        title: "결! 합!",
        onBack: () => setPhase("setup"),
        onEnd: () => setPhase("finished"),
        right: /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2", children: [
          /* @__PURE__ */ jsx("div", { className: "w-[180px]", children: !roundOver && /* @__PURE__ */ jsx(
            "button",
            {
              onMouseDown: () => setRevealHapCount(true),
              onMouseUp: () => setRevealHapCount(false),
              onMouseLeave: () => setRevealHapCount(false),
              onTouchStart: (e) => {
                e.preventDefault();
                setRevealHapCount(true);
              },
              onTouchEnd: () => setRevealHapCount(false),
              onTouchCancel: () => setRevealHapCount(false),
              onContextMenu: (e) => e.preventDefault(),
              className: "inline-flex w-full cursor-pointer select-none items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition-all hover:-translate-y-0.5 hover:shadow-md " + (revealHapCount ? "border-accent/60 bg-accent/20 text-accent" : "border-border bg-card text-foreground"),
              title: "꾹 누르면 남은 합의 개수가 보입니다",
              children: revealHapCount ? `남은 합: ${remainingHaps.length}개` : "남은 합 개수 보기"
            }
          ) }),
          /* @__PURE__ */ jsxs(
            "button",
            {
              onClick: () => {
                if (round >= numRounds) setPhase("finished");
                else {
                  setRound((r) => r + 1);
                  setBoard(generateSolvableBoard());
                  setFound(/* @__PURE__ */ new Set());
                  setSelected([]);
                  setRoundOver(false);
                  setFlash(null);
                  setTimeLeft(timeLimit);
                }
              },
              className: "inline-flex cursor-pointer select-none items-center gap-1.5 rounded-xl border border-border bg-card px-3 py-2 text-xs font-bold transition-all hover:-translate-y-0.5 hover:shadow-md",
              children: [
                /* @__PURE__ */ jsx(SkipForward, { className: "h-3.5 w-3.5" }),
                " 다음 라운드 가기"
              ]
            }
          )
        ] })
      }
    ),
    /* @__PURE__ */ jsxs("div", { className: "mt-6 grid gap-5 lg:grid-cols-[1.5fr_1fr]", children: [
      /* @__PURE__ */ jsxs("div", { className: "relative rounded-3xl border border-border bg-card p-4 shadow-[var(--shadow-card)] md:p-6", children: [
        /* @__PURE__ */ jsx("div", { className: "grid grid-cols-3 gap-3 md:gap-4", children: board.map((c) => /* @__PURE__ */ jsx(
          CardView,
          {
            card: c,
            theme,
            uiTheme,
            selected: selected.includes(c.id),
            disabled: roundOver,
            onClick: () => toggleCard(c.id)
          },
          c.id
        )) }),
        bigFlash && /* @__PURE__ */ jsx("div", { className: "pointer-events-none absolute inset-0 z-30 flex items-center justify-center px-4", children: /* @__PURE__ */ jsxs(
          "div",
          {
            className: "animate-in fade-in zoom-in-95 rounded-3xl border border-white/50 bg-white/85 px-16 py-12 text-center shadow-[0_20px_60px_-10px_rgba(0,0,0,0.55),0_8px_20px_-4px_rgba(0,0,0,0.35)]",
            style: { backdropFilter: "blur(14px) saturate(160%)" },
            children: [
              /* @__PURE__ */ jsx("div", { className: "text-6xl font-black tracking-tight text-slate-900 md:text-7xl", style: { fontFamily: "ui-sans-serif, system-ui, -apple-system" }, children: bigFlash.title }),
              /* @__PURE__ */ jsx("div", { className: "mt-5 whitespace-pre-line text-3xl font-extrabold leading-[1.6] md:text-4xl " + (bigFlash.kind === "ok" ? "text-emerald-600" : "text-rose-600"), children: bigFlash.sub })
            ]
          }
        ) })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "flex flex-col gap-4", children: [
        passMode === "timed" && /* @__PURE__ */ jsxs(
          "div",
          {
            className: "flex items-center justify-between rounded-3xl border p-5 shadow-[var(--shadow-card)] " + (!roundOver && timeLeft <= 3 ? "border-destructive/50 bg-destructive/10" : "border-border bg-card"),
            children: [
              /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-muted-foreground", children: [
                /* @__PURE__ */ jsx(Timer, { className: "h-4 w-4" }),
                " 남은 시간"
              ] }),
              /* @__PURE__ */ jsx(
                "div",
                {
                  className: "font-mono text-5xl font-black tabular-nums " + (roundOver ? "text-muted-foreground" : timeLeft <= 3 ? "text-destructive" : "text-primary"),
                  children: roundOver ? "—" : String(timeLeft).padStart(2, "0")
                }
              )
            ]
          }
        ),
        /* @__PURE__ */ jsxs("div", { className: "rounded-3xl border border-border bg-card p-4 shadow-[var(--shadow-card)] md:p-5", children: [
          /* @__PURE__ */ jsx("h3", { className: "mb-2 text-sm font-bold uppercase tracking-wider text-muted-foreground", children: "현재 차례" }),
          /* @__PURE__ */ jsx(
            "div",
            {
              className: "mb-4 grid gap-2",
              style: { gridTemplateColumns: `repeat(${Math.min(numPlayers, 3)}, minmax(0, 1fr))` },
              children: Array.from({ length: numPlayers }).map((_, pi) => {
                const combos = history.filter(
                  (h) => h.round === round && h.player === pi && h.type === "hap" && h.delta > 0 && h.triple
                );
                const isActive = pi === currentPlayer;
                return /* @__PURE__ */ jsxs(
                  "div",
                  {
                    className: "flex flex-col gap-1.5 rounded-xl p-1.5 " + (isActive ? "bg-primary/10 ring-1 ring-primary/40" : "bg-background/40"),
                    children: [
                      /* @__PURE__ */ jsx(
                        "button",
                        {
                          onClick: () => {
                            setCurrentPlayer(pi);
                            setSelected([]);
                          },
                          className: "cursor-pointer truncate rounded-lg px-2 py-1.5 text-xs font-bold transition-all " + (isActive ? "bg-primary text-primary-foreground" : "bg-secondary/60 text-foreground hover:bg-secondary"),
                          children: displayName(pi)
                        }
                      ),
                      /* @__PURE__ */ jsxs("div", { className: "flex flex-col items-stretch gap-0.5 px-1 pb-1 tabular-nums", children: [
                        combos.length === 0 && /* @__PURE__ */ jsx("span", { className: "text-center text-xs text-muted-foreground/60", children: "—" }),
                        combos.map((h, ci) => /* @__PURE__ */ jsx("span", { className: "text-center text-lg font-black tabular-nums text-success md:text-xl", children: [...h.triple].sort((a, b) => a - b).join("·") }, ci))
                      ] })
                    ]
                  },
                  pi
                );
              })
            }
          ),
          !roundOver ? /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-3 gap-2", children: [
            /* @__PURE__ */ jsx(
              "button",
              {
                onClick: callHap,
                disabled: selected.length !== 3,
                className: "inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-primary px-4 py-3 text-base font-extrabold text-primary-foreground transition-all hover:-translate-y-0.5 hover:scale-[1.03] hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:translate-y-0 disabled:hover:scale-100",
                children: "합!"
              }
            ),
            /* @__PURE__ */ jsx(
              "button",
              {
                onClick: callGyul,
                className: "inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-accent px-4 py-3 text-base font-extrabold text-accent-foreground transition-all hover:-translate-y-0.5 hover:scale-[1.03] hover:shadow-lg",
                children: "결!"
              }
            ),
            /* @__PURE__ */ jsx(
              "button",
              {
                onClick: passTurn,
                className: "inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-secondary px-4 py-3 text-base font-extrabold text-secondary-foreground transition-all hover:-translate-y-0.5 hover:scale-[1.03] hover:shadow-lg",
                children: "다음 차례"
              }
            )
          ] }) : /* @__PURE__ */ jsxs(
            "button",
            {
              onClick: nextRound,
              className: "inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-success px-4 py-3 text-base font-extrabold text-primary-foreground transition-all hover:-translate-y-0.5 hover:scale-[1.02] hover:shadow-lg",
              children: [
                round >= numRounds ? "결과 보기" : "다음 라운드",
                " ",
                /* @__PURE__ */ jsx(ChevronRight, { className: "h-4 w-4" })
              ]
            }
          )
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "rounded-3xl border border-border bg-card p-4 shadow-[var(--shadow-card)] md:p-5", children: [
          /* @__PURE__ */ jsx(Scoreboard, { scores, displayName, current: currentPlayer, progress: progressLabel(round, numRounds, "라운드") }),
          /* @__PURE__ */ jsx("h3", { className: "mb-2 mt-4 text-sm font-bold uppercase tracking-wider text-muted-foreground", children: "기록" }),
          /* @__PURE__ */ jsxs(
            "div",
            {
              ref: historyRef,
              className: "max-h-44 space-y-1.5 overflow-y-auto pr-1",
              children: [
                history.length === 0 && /* @__PURE__ */ jsx("p", { className: "text-xs text-muted-foreground", children: "아직 기록이 없어요." }),
                history.map((h, i) => {
                  const inputText = h.triple ? h.triple.join("-") : h.type === "gyul" || h.type === "gyul-penalty" ? "결!" : h.type === "timeout" ? "시간 초과" : "패스";
                  const resultText = h.type === "hap" && h.delta > 0 ? "정답" : h.type === "duplicate" ? "중복" : h.type === "gyul" && h.delta > 0 ? "정답" : h.type === "pass" ? "패스" : "오답";
                  const resultClass = resultText === "정답" ? "text-emerald-600" : resultText === "중복" || resultText === "패스" ? "text-muted-foreground" : "text-rose-600";
                  return /* @__PURE__ */ jsxs(
                    "div",
                    {
                      className: "grid grid-cols-[64px_84px_1fr_44px_40px] items-center gap-2 rounded-md border border-border/60 bg-background/40 px-2.5 py-1.5 text-xs text-foreground",
                      children: [
                        /* @__PURE__ */ jsxs("span", { className: "font-bold tabular-nums", children: [
                          h.round,
                          "라운드"
                        ] }),
                        /* @__PURE__ */ jsx("span", { className: "truncate font-bold", children: displayName(h.player) }),
                        /* @__PURE__ */ jsx("span", { className: "truncate font-bold tabular-nums", children: inputText }),
                        /* @__PURE__ */ jsx("span", { className: "font-black " + resultClass, children: resultText }),
                        /* @__PURE__ */ jsx(
                          "span",
                          {
                            className: "text-right font-black tabular-nums " + (h.delta > 0 ? "text-emerald-600" : h.delta < 0 ? "text-rose-600" : "text-muted-foreground"),
                            children: h.delta > 0 ? `+${h.delta}` : h.delta === 0 ? "—" : h.delta
                          }
                        )
                      ]
                    },
                    i
                  );
                })
              ]
            }
          )
        ] })
      ] })
    ] })
  ] }) });
}
function TopBar({ title, right, onBack, onEnd }) {
  return /* @__PURE__ */ jsx(GameTopBar, { title, right, onBack, onEnd });
}
function ThemeButton({
  active,
  onClick,
  title,
  sample
}) {
  return /* @__PURE__ */ jsxs(
    "button",
    {
      onClick,
      className: "flex cursor-pointer flex-col items-center gap-1.5 rounded-2xl border-2 px-4 py-4 transition-all hover:-translate-y-0.5 hover:shadow-md " + (active ? "border-primary bg-primary/10 ring-2 ring-primary/40" : "border-border bg-background/40"),
      children: [
        /* @__PURE__ */ jsx("span", { className: "text-sm font-bold", children: title }),
        /* @__PURE__ */ jsx("span", { children: sample })
      ]
    }
  );
}
function CelestialIcon({ kind, color }) {
  if (kind === 0) {
    return /* @__PURE__ */ jsxs("svg", { viewBox: "0 0 100 100", className: "h-full w-full", "aria-hidden": "true", children: [
      /* @__PURE__ */ jsx("circle", { cx: "50", cy: "50", r: "20", fill: color }),
      Array.from({ length: 8 }).map((_, i) => {
        const a = i * Math.PI / 4;
        const x1 = 50 + Math.cos(a) * 30;
        const y1 = 50 + Math.sin(a) * 30;
        const x2 = 50 + Math.cos(a) * 42;
        const y2 = 50 + Math.sin(a) * 42;
        return /* @__PURE__ */ jsx(
          "line",
          {
            x1,
            y1,
            x2,
            y2,
            stroke: color,
            strokeWidth: "6",
            strokeLinecap: "round"
          },
          i
        );
      })
    ] });
  }
  if (kind === 1) {
    return /* @__PURE__ */ jsx("svg", { viewBox: "0 0 100 100", className: "h-full w-full", "aria-hidden": "true", children: /* @__PURE__ */ jsx("path", { d: "M70 22 A32 32 0 1 0 70 78 A24 24 0 1 1 70 22 Z", fill: color }) });
  }
  const pts = [];
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? 34 : 15;
    const a = i * Math.PI / 5 - Math.PI / 2;
    pts.push(`${50 + Math.cos(a) * r},${50 + Math.sin(a) * r}`);
  }
  return /* @__PURE__ */ jsx("svg", { viewBox: "0 0 100 100", className: "h-full w-full", "aria-hidden": "true", children: /* @__PURE__ */ jsx("polygon", { points: pts.join(" "), fill: color }) });
}
function ShapeIcon({ kind, color }) {
  if (kind === 0) {
    return /* @__PURE__ */ jsx("svg", { viewBox: "0 0 100 100", className: "h-full w-full", "aria-hidden": "true", children: /* @__PURE__ */ jsx("circle", { cx: "50", cy: "50", r: "42", fill: color }) });
  }
  if (kind === 1) {
    return /* @__PURE__ */ jsx("svg", { viewBox: "0 0 100 100", className: "h-full w-full", "aria-hidden": "true", children: /* @__PURE__ */ jsx("polygon", { points: "50,8 92,80 8,80", fill: color }) });
  }
  return /* @__PURE__ */ jsx("svg", { viewBox: "0 0 100 100", className: "h-full w-full", "aria-hidden": "true", children: /* @__PURE__ */ jsx("rect", { x: "8", y: "8", width: "84", height: "84", rx: "6", fill: color }) });
}
function CardView({
  card,
  theme,
  uiTheme,
  selected,
  disabled,
  onClick
}) {
  const bg = BG_COLORS[card.bgColor];
  const color = SHAPE_COLORS[card.shapeColor];
  const selectedBorder = "#39ff14";
  const selectedShadow = uiTheme === "dark" ? "0 0 0 4px #ffffff, 0 0 24px rgba(255,255,255,0.55)" : "0 0 0 4px #000000, 0 0 12px rgba(0,0,0,0.35)";
  const isDarkBg = card.bgColor === 2;
  const badgeText = isDarkBg ? "#ffffff" : "#111827";
  const badgeBorder = isDarkBg ? "rgba(255,255,255,0.6)" : "rgba(0,0,0,0.35)";
  const badgeBg = isDarkBg ? "rgba(255,255,255,0.15)" : "rgba(255,255,255,0.35)";
  return /* @__PURE__ */ jsxs(
    "button",
    {
      onClick,
      disabled,
      className: "group relative flex aspect-square cursor-pointer items-center justify-center overflow-hidden rounded-2xl transition-all duration-150 disabled:cursor-not-allowed " + (selected ? "scale-[1.03]" : "border-2 border-border hover:-translate-y-0.5 hover:scale-[1.02] hover:border-primary/60 hover:shadow-md"),
      style: {
        backgroundColor: bg,
        ...selected ? { border: `4px solid ${selectedBorder}`, boxShadow: selectedShadow } : {}
      },
      children: [
        /* @__PURE__ */ jsx("span", { className: "pointer-events-none absolute inset-0 flex items-center justify-center", children: /* @__PURE__ */ jsx("span", { className: "inline-flex h-24 w-24 items-center justify-center md:h-28 md:w-28 lg:h-32 lg:w-32", children: theme === "shapes" ? /* @__PURE__ */ jsx(ShapeIcon, { kind: card.shape, color }) : /* @__PURE__ */ jsx(CelestialIcon, { kind: card.shape, color }) }) }),
        /* @__PURE__ */ jsx(
          "span",
          {
            className: "absolute left-2 top-2 flex h-9 w-9 items-center justify-center rounded-full text-sm font-black tabular-nums backdrop-blur-md md:h-10 md:w-10 md:text-base",
            style: {
              color: badgeText,
              backgroundColor: badgeBg,
              border: `1px solid ${badgeBorder}`
            },
            children: card.id
          }
        )
      ]
    }
  );
}
