import { jsx, jsxs } from "../../vendor/react.js";
import { Scoreboard, ProgressChip } from "../components/Scoreboard.js";
import { StartButton, Toggle, optionClass, sectionLabelClass, PLAYER_HINT, CountPicker, TimeLimitPicker } from "../components/SetupUI.js";
import { createFileRoute } from "../shims/router.js";
import { useCallback, useEffect, useRef, useState } from "../../vendor/react.js";
import { Check, Delete, Eye, Minus, Plus, SkipForward, Timer } from "../shims/lucide.js";
import { ResultScreen } from "../components/ResultScreen.js";
import { GameTopBar, progressLabel } from "../components/GameTopBar.js";
import { HowToPlay } from "../components/HowToPlay.js";
import { Counter, PlayerNameInputs } from "../components/PlayerSetup.js";
import { CubeView, LAYER_COLORS } from "../components/CubeView.js";
import { useTheme } from "../hooks/use-theme.js";
import { DIFFICULTIES, PATTERN_INFO, layerCounts, makePuzzle } from "../lib/cube-count.js";
export const Route = createFileRoute("/cube-count")({
  head: () => ({
    meta: [
      { title: "큐브 세기 — 두뇌 활동 게임" },
      { name: "description", content: "빙글빙글 돌아가는 쌓기나무를 보고 큐브가 모두 몇 개인지 맞혀 보세요." },
      { property: "og:title", content: "큐브 세기 — 두뇌 활동 게임" },
      { property: "og:description", content: "돌아가는 쌓기나무의 큐브 개수를 맞히는 공간 추리 게임." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" }
    ]
  }),
  component: CubeCountGame
});
const SPEEDS = [
  { label: "멈춤", v: 0 },
  { label: "느리게", v: 0.3 },
  { label: "보통", v: 0.6 },
  { label: "빠르게", v: 1 }
];
const RESULT_TEXT = { correct: "정답", wrong: "오답", timeout: "시간 초과", revealed: "공개" };
function ToggleRow({ label, desc, checked, onChange }) {
  return /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between gap-3 rounded-xl border border-border bg-background/40 p-3", children: [
    /* @__PURE__ */ jsxs("div", { className: "min-w-0", children: [
      /* @__PURE__ */ jsx("div", { className: "text-sm font-semibold", children: label }),
      /* @__PURE__ */ jsx("p", { className: "mt-0.5 text-xs text-muted-foreground", children: desc })
    ] }),
    /* @__PURE__ */ jsx(Toggle, { label, checked, onChange })
  ] });
}
function CubeCountGame() {
  const { theme } = useTheme();
  const [phase, setPhase] = useState("setup");
  const [numPlayers, setNumPlayers] = useState(1);
  const [playerNames, setPlayerNames] = useState([""]);
  const [numProblems, setNumProblems] = useState(10);
  const [difficulty, setDifficulty] = useState(1);
  const [showGrid, setShowGrid] = useState(true);
  const [interactive, setInteractive] = useState(true);
  const [layerColor, setLayerColor] = useState(false);
  const [passMode, setPassMode] = useState("manual");
  const [timeLimit, setTimeLimit] = useState(30);
  const [wrongMode, setWrongMode] = useState("continue");
  useEffect(() => {
    setPlayerNames((prev) => {
      const next = [...prev];
      while (next.length < numPlayers) next.push("");
      next.length = numPlayers;
      return next;
    });
  }, [numPlayers]);
  const displayName = (i) => playerNames[i]?.trim() || `참가자 ${i + 1}`;
  const [puzzle, setPuzzle] = useState(null);
  const [problem, setProblem] = useState(1);
  const [scores, setScores] = useState([]);
  const [currentPlayer, setCurrentPlayer] = useState(0);
  const [turnTick, setTurnTick] = useState(0);
  const [input, setInput] = useState("");
  const [speedIndex, setSpeedIndex] = useState(2);
  const [timeLeft, setTimeLeft] = useState(0);
  const [notice, setNotice] = useState(null);
  const [outcome, setOutcome] = useState(null);
  const [history, setHistory] = useState([]);
  const noticeTimer = useRef(null);
  const historyRef = useRef(null);
  const spec = DIFFICULTIES.find((d) => d.v === difficulty) ?? DIFFICULTIES[0];
  const flash = (text) => {
    setNotice(text);
    if (noticeTimer.current) clearTimeout(noticeTimer.current);
    noticeTimer.current = setTimeout(() => setNotice(null), 1100);
  };
  useEffect(() => () => {
    if (noticeTimer.current) clearTimeout(noticeTimer.current);
  }, []);
  useEffect(() => {
    historyRef.current?.scrollTo({ top: historyRef.current.scrollHeight });
  }, [history]);
  const passTurn = () => {
    if (numPlayers > 1) setCurrentPlayer((p) => (p + 1) % numPlayers);
    setTurnTick((t) => t + 1);
  };
  const record = (entry) => setHistory((h) => [...h, { ...entry, problem }]);
  const newPuzzle = useCallback(
    (avoid) => {
      setPuzzle(makePuzzle(difficulty, avoid));
      setInput("");
      setOutcome(null);
      setPhase("playing");
      setTurnTick((t) => t + 1);
    },
    [difficulty]
  );
  const startGame = () => {
    setScores(Array.from({ length: numPlayers }, () => 0));
    setHistory([]);
    setCurrentPlayer(0);
    setProblem(1);
    newPuzzle();
  };
  const goNext = () => {
    if (problem >= numProblems) {
      setPhase("finished");
      return;
    }
    setProblem((p) => p + 1);
    if (numPlayers > 1) setCurrentPlayer((p) => (p + 1) % numPlayers);
    newPuzzle(puzzle?.pattern);
  };
  const reveal = (result) => {
    setOutcome(result);
    setPhase("reveal");
  };
  const submit = () => {
    if (!puzzle || phase !== "playing" || input === "") return;
    const ok = Number(input) === puzzle.total;
    const delta = ok ? 1 : -1;
    setScores((s) => s.map((v, i) => i === currentPlayer ? v + delta : v));
    record({ player: currentPlayer, input, result: ok ? "correct" : "wrong", delta });
    if (ok) {
      reveal("correct");
      return;
    }
    setInput("");
    if (wrongMode === "reveal") {
      reveal("wrong");
      return;
    }
    flash(numPlayers > 1 ? `오답 · ${displayName((currentPlayer + 1) % numPlayers)} 차례` : "오답 · 다시 세어 보세요");
    passTurn();
  };
  const showAnswer = () => {
    if (!puzzle || phase !== "playing") return;
    record({ player: currentPlayer, input: "—", result: "revealed", delta: 0 });
    reveal("revealed");
  };
  useEffect(() => {
    if (phase !== "playing" || passMode !== "timed") return;
    setTimeLeft(timeLimit);
    const id = setInterval(() => setTimeLeft((t) => Math.max(0, t - 1)), 1e3);
    return () => clearInterval(id);
  }, [phase, passMode, timeLimit, turnTick]);
  useEffect(() => {
    if (phase !== "playing" || passMode !== "timed" || timeLeft > 0) return;
    record({ player: currentPlayer, input: "—", result: "timeout", delta: 0 });
    setInput("");
    if (numPlayers > 1) {
      flash(`시간 초과 · ${displayName((currentPlayer + 1) % numPlayers)} 차례`);
      passTurn();
    } else {
      reveal("timeout");
    }
  }, [timeLeft]);
  const pressKey = (k) => {
    if (phase !== "playing") return;
    if (k === "back") setInput((v) => v.slice(0, -1));
    else setInput((v) => v.length >= 3 ? v : (v + k).replace(/^0+(?=\d)/, ""));
  };
  const keyRef = useRef({ pressKey, submit, goNext, phase });
  keyRef.current = { pressKey, submit, goNext, phase };
  useEffect(() => {
    if (phase !== "playing" && phase !== "reveal") return;
    const onKey = (e) => {
      const target = e.target;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA")) return;
      const r = keyRef.current;
      if (/^[0-9]$/.test(e.key)) r.pressKey(e.key);
      else if (e.key === "Backspace") r.pressKey("back");
      else if (e.key === "Enter") {
        e.preventDefault();
        if (r.phase === "playing") r.submit();
        else r.goNext();
      } else return;
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase]);
  if (phase === "setup") {
    return /* @__PURE__ */ jsx("div", { className: "min-h-screen bg-background", children: /* @__PURE__ */ jsxs("div", { className: "mx-auto max-w-3xl px-4 py-6 md:py-10", children: [
      /* @__PURE__ */ jsx(GameTopBar, { title: "큐브 세기", setup: true }),
      /* @__PURE__ */ jsxs("div", { className: "setup-boxed mt-8 space-y-4", children: [
        /* @__PURE__ */ jsxs(HowToPlay, { children: [
          "턴테이블 위에서 빙글빙글 돌아가는 쌓기나무를 보고, 큐브가 ",
          /* @__PURE__ */ jsx("b", { children: "모두 몇 개" }),
          "인지 맞혀 보세요. 공중에 뜬 큐브는 없어요. 위에 큐브가 있으면 그 아래도 모두 채워져 있어요. 맞히면 +1점, 틀리면 −1점입니다."
        ] }),
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx(Counter, { label: "참가자 수", value: numPlayers, min: 1, max: 8, onChange: setNumPlayers }),
          /* @__PURE__ */ jsx("p", { className: "mt-2 text-xs text-muted-foreground", children: PLAYER_HINT }),
          /* @__PURE__ */ jsx(PlayerNameInputs, { count: numPlayers, names: playerNames, onChange: setPlayerNames })
        ] }),
        /* @__PURE__ */ jsx("div", { children: /* @__PURE__ */ jsx(CountPicker, { value: numProblems, onChange: setNumProblems }) }),
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("label", { className: sectionLabelClass, children: "난이도" }),
          /* @__PURE__ */ jsx("div", { className: "grid grid-cols-2 gap-2 md:grid-cols-4", children: DIFFICULTIES.map((d) => /* @__PURE__ */ jsxs("button", { type: "button", onClick: () => setDifficulty(d.v), className: optionClass(difficulty === d.v), children: [
            /* @__PURE__ */ jsx("div", { children: d.label }),
            /* @__PURE__ */ jsxs("div", { className: "mt-0.5 text-[11px] font-medium text-muted-foreground", children: [
              d.size,
              "×",
              d.size,
              " 판 · ",
              d.min,
              "~",
              d.max,
              "개"
            ] })
          ] }, d.v)) })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "grid gap-3 sm:grid-cols-3", children: [
          /* @__PURE__ */ jsx(ToggleRow, { label: "바닥 칸 표시", desc: "턴테이블 바닥에 칸 선을 그려 줍니다.", checked: showGrid, onChange: setShowGrid }),
          /* @__PURE__ */ jsx(ToggleRow, { label: "손으로 돌려 보기", desc: "끌어서 돌리거나 보는 높이를 바꿀 수 있어요.", checked: interactive, onChange: setInteractive }),
          /* @__PURE__ */ jsx(ToggleRow, { label: "층별 색상", desc: "층마다 색을 다르게 보여 줘서 더 쉬워요.", checked: layerColor, onChange: setLayerColor })
        ] }),
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("label", { className: sectionLabelClass, children: "차례 넘기기 방식" }),
          /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-2 gap-2", children: [
            /* @__PURE__ */ jsxs("button", { type: "button", onClick: () => setPassMode("manual"), className: optionClass(passMode === "manual"), children: [
              /* @__PURE__ */ jsx("div", { children: "수동 넘기기" }),
              /* @__PURE__ */ jsx("div", { className: "mt-0.5 text-[11px] font-medium text-muted-foreground", children: "시간 제한 없음" })
            ] }),
            /* @__PURE__ */ jsxs("button", { type: "button", onClick: () => setPassMode("timed"), className: optionClass(passMode === "timed"), children: [
              /* @__PURE__ */ jsx("div", { children: "시간 제한" }),
              /* @__PURE__ */ jsx("div", { className: "mt-0.5 text-[11px] font-medium text-muted-foreground", children: numPlayers > 1 ? "시간이 끝나면 다음 차례" : "시간이 끝나면 정답 공개" })
            ] })
          ] }),
          passMode === "timed" && /* @__PURE__ */ jsx(TimeLimitPicker, { value: timeLimit, onChange: setTimeLimit })
        ] }),
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("label", { className: sectionLabelClass, children: "오답 처리 방식" }),
          /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-2 gap-2", children: [
            /* @__PURE__ */ jsxs("button", { type: "button", onClick: () => setWrongMode("continue"), className: optionClass(wrongMode === "continue"), children: [
              /* @__PURE__ */ jsx("div", { children: "계속 도전" }),
              /* @__PURE__ */ jsxs("div", { className: "mt-0.5 text-[11px] font-medium text-muted-foreground", children: [
                "−1점 · ",
                numPlayers > 1 ? "다음 참가자가 같은 문제 도전" : "같은 문제 다시 도전"
              ] })
            ] }),
            /* @__PURE__ */ jsxs("button", { type: "button", onClick: () => setWrongMode("reveal"), className: optionClass(wrongMode === "reveal"), children: [
              /* @__PURE__ */ jsx("div", { children: "정답 즉시 공개" }),
              /* @__PURE__ */ jsx("div", { className: "mt-0.5 text-[11px] font-medium text-muted-foreground", children: "−1점 · 다음 문제로" })
            ] })
          ] })
        ] }),
        /* @__PURE__ */ jsx(StartButton, { onClick: startGame })
      ] })
    ] }) });
  }
  if (phase === "finished") {
    return /* @__PURE__ */ jsx(
      ResultScreen,
      {
        title: "큐브 세기",
        scores,
        displayName,
        onNewGame: () => setPhase("setup"),
        detail: (player) => {
          const mine = history.filter((h) => h.player === player);
          return `정답 ${mine.filter((h) => h.result === "correct").length} / 오답 ${mine.filter((h) => h.result === "wrong").length}`;
        }
      }
    );
  }
  if (!puzzle) return null;
  const layers = layerCounts(puzzle.heights);
  const info = PATTERN_INFO[puzzle.pattern];
  const revealed = phase === "reveal";
  return /* @__PURE__ */ jsx("div", { className: "min-h-screen bg-background", children: /* @__PURE__ */ jsxs("div", { className: "mx-auto max-w-7xl px-4 py-6 md:py-8", children: [
    /* @__PURE__ */ jsx(GameTopBar, { title: "큐브 세기", onBack: () => setPhase("setup"), onEnd: () => setPhase("finished") }),
    /* @__PURE__ */ jsxs("div", { className: "mt-6 grid gap-5 lg:grid-cols-[minmax(0,1.6fr)_minmax(320px,1fr)]", children: [
      /* @__PURE__ */ jsxs("div", { className: "relative min-w-0 rounded-3xl border border-border bg-card p-4 shadow-[var(--shadow-card)] md:p-5", children: [
        /* @__PURE__ */ jsxs("div", { className: "mb-3 flex flex-wrap items-center justify-between gap-2", children: [
          /* @__PURE__ */ jsxs("div", { className: "flex flex-wrap items-center gap-2", children: [
            /* @__PURE__ */ jsxs(ProgressChip, { children: [
              spec.label,
              " · ",
              spec.size,
              "×",
              spec.size,
              " 판"
            ] }),
            passMode === "timed" && phase === "playing" && /* @__PURE__ */ jsxs(
              "span",
              {
                className: "inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-black tabular-nums " + (timeLeft <= 5 ? "border-destructive/50 bg-destructive/10 text-destructive" : "border-border bg-background/60 text-foreground"),
                "aria-live": "polite",
                children: [
                  /* @__PURE__ */ jsx(Timer, { className: "h-3.5 w-3.5" }),
                  " ",
                  timeLeft,
                  "초"
                ]
              }
            )
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-1.5 rounded-xl border border-border bg-background/40 px-2 py-1", "aria-label": "회전 속도 조절", children: [
            /* @__PURE__ */ jsx("span", { className: "px-1 text-[11px] font-bold text-foreground/75", children: "회전" }),
            /* @__PURE__ */ jsx(
              "button",
              {
                type: "button",
                onClick: () => setSpeedIndex((i) => Math.max(0, i - 1)),
                disabled: speedIndex === 0,
                "aria-label": "회전 느리게",
                className: "inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border border-border bg-card transition-all hover:bg-secondary disabled:cursor-not-allowed disabled:opacity-40",
                children: /* @__PURE__ */ jsx(Minus, { className: "h-3.5 w-3.5" })
              }
            ),
            /* @__PURE__ */ jsx("span", { className: "inline-flex h-7 min-w-[3.5rem] items-center justify-center rounded-lg border border-border bg-background/60 px-2 text-xs font-black", "aria-live": "polite", children: SPEEDS[speedIndex].label }),
            /* @__PURE__ */ jsx(
              "button",
              {
                type: "button",
                onClick: () => setSpeedIndex((i) => Math.min(SPEEDS.length - 1, i + 1)),
                disabled: speedIndex === SPEEDS.length - 1,
                "aria-label": "회전 빠르게",
                className: "inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border border-border bg-card transition-all hover:bg-secondary disabled:cursor-not-allowed disabled:opacity-40",
                children: /* @__PURE__ */ jsx(Plus, { className: "h-3.5 w-3.5" })
              }
            )
          ] })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "relative h-[360px] overflow-hidden rounded-2xl bg-gradient-to-b from-background/40 to-secondary/40 sm:h-[440px] md:h-[520px]", children: [
          /* @__PURE__ */ jsx(
            CubeView,
            {
              heights: puzzle.heights,
              speed: SPEEDS[speedIndex].v,
              interactive,
              showGrid,
              layerColors: revealed || layerColor,
              dark: theme === "dark"
            }
          ),
          notice && /* @__PURE__ */ jsx(
            "div",
            {
              role: "status",
              "aria-live": "polite",
              className: "pointer-events-none absolute left-1/2 top-6 z-10 -translate-x-1/2 whitespace-nowrap rounded-xl border-2 border-destructive/50 bg-card px-6 py-2.5 text-lg font-black text-destructive shadow-lg",
              children: notice
            }
          ),
          layerColor && !revealed && /* @__PURE__ */ jsx("div", { className: "pointer-events-none absolute left-3 top-3 flex flex-col gap-1 rounded-xl border border-border bg-card/90 px-2.5 py-2 text-xs font-bold shadow-sm backdrop-blur", children: layers.map((_, i) => i).reverse().map((i) => /* @__PURE__ */ jsxs("span", { className: "flex items-center gap-1.5 tabular-nums", children: [
            /* @__PURE__ */ jsx("span", { className: "h-3 w-3 rounded-sm border border-black/20", style: { background: LAYER_COLORS[i % LAYER_COLORS.length] } }),
            i + 1,
            "층"
          ] }, i)) }),
          revealed && /* @__PURE__ */ jsx("div", { className: "pointer-events-none absolute left-3 top-3 flex flex-col gap-1 rounded-xl border border-border bg-card/90 px-2.5 py-2 text-xs font-bold shadow-sm backdrop-blur", children: layers.map((count, i) => ({ count, i })).reverse().map(({ count, i }) => /* @__PURE__ */ jsxs("span", { className: "flex items-center gap-1.5 tabular-nums", children: [
            /* @__PURE__ */ jsx("span", { className: "h-3 w-3 rounded-sm border border-black/20", style: { background: LAYER_COLORS[i % LAYER_COLORS.length] } }),
            i + 1,
            "층 ",
            count,
            "개"
          ] }, i)) })
        ] }),
        interactive && phase === "playing" && /* @__PURE__ */ jsx("p", { className: "mt-2 text-center text-xs text-muted-foreground", children: "끌어서 돌려 보세요. 위아래로 끌면 보는 높이가 바뀌어요." }),
        revealed && outcome && /* @__PURE__ */ jsx(RevealPanel, { puzzle, layers, outcome, patternName: info.name, tip: info.tip })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "flex min-w-0 flex-col gap-4", children: [
        /* @__PURE__ */ jsxs("div", { className: "rounded-3xl border border-border bg-card p-4 shadow-[var(--shadow-card)] md:p-5", children: [
          /* @__PURE__ */ jsx(
            Scoreboard,
            {
              scores,
              displayName,
              current: numPlayers > 1 ? currentPlayer : null,
              onSelect: numPlayers > 1 ? (player) => {
                setCurrentPlayer(player);
                setTurnTick((t) => t + 1);
              } : void 0,
              progress: progressLabel(problem, numProblems, "문제")
            }
          ),
          /* @__PURE__ */ jsx("h3", { className: "mb-2 mt-4 text-sm font-bold uppercase tracking-wider text-muted-foreground", children: "기록" }),
          /* @__PURE__ */ jsxs("div", { ref: historyRef, className: "max-h-32 space-y-1 overflow-y-auto pr-1", children: [
            history.length === 0 && /* @__PURE__ */ jsx("p", { className: "text-xs text-muted-foreground", children: "아직 기록이 없어요." }),
            history.map((h, i) => /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-[44px_minmax(0,1fr)_44px_64px_32px] items-center gap-2 rounded-md border border-border/60 bg-background/40 px-2.5 py-1.5 text-xs", children: [
              /* @__PURE__ */ jsxs("span", { className: "font-bold tabular-nums", children: [
                h.problem,
                "번"
              ] }),
              /* @__PURE__ */ jsx("span", { className: "truncate font-bold", children: displayName(h.player) }),
              /* @__PURE__ */ jsx("span", { className: "text-right font-bold tabular-nums", children: h.input === "—" ? "—" : `${h.input}개` }),
              /* @__PURE__ */ jsx(
                "span",
                {
                  className: "font-black " + (h.result === "correct" ? "text-success" : h.result === "wrong" ? "text-destructive" : "text-muted-foreground"),
                  children: RESULT_TEXT[h.result]
                }
              ),
              /* @__PURE__ */ jsx("span", { className: "text-right font-black tabular-nums text-muted-foreground", children: h.delta > 0 ? `+${h.delta}` : h.delta < 0 ? h.delta : "—" })
            ] }, i))
          ] })
        ] }),
        numPlayers > 1 && /* @__PURE__ */ jsxs("div", { className: "rounded-2xl border border-border bg-card p-4 shadow-[var(--shadow-card)]", children: [
          /* @__PURE__ */ jsx("h3", { className: "mb-2 text-sm font-bold uppercase tracking-wider text-muted-foreground", children: "현재 차례" }),
          /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-[1fr_2fr_1fr] items-stretch gap-2 px-1 py-2", children: [
            /* @__PURE__ */ jsxs(
              "button",
              {
                type: "button",
                onClick: () => {
                  setCurrentPlayer((p) => (p - 1 + numPlayers) % numPlayers);
                  setTurnTick((t) => t + 1);
                },
                className: "flex cursor-pointer items-center justify-center truncate rounded-lg bg-secondary/50 px-2 py-2 text-xs font-semibold text-muted-foreground opacity-70 transition-all hover:bg-secondary hover:opacity-100",
                children: [
                  "← ",
                  displayName((currentPlayer - 1 + numPlayers) % numPlayers)
                ]
              }
            ),
            /* @__PURE__ */ jsx(
              "div",
              {
                className: "animate-in slide-in-from-right-4 fade-in flex items-center justify-center truncate rounded-xl bg-primary/15 px-3 py-3 text-xl font-black text-primary ring-2 ring-primary/40 duration-300",
                children: displayName(currentPlayer)
              },
              `cur-${currentPlayer}-${turnTick}`
            ),
            /* @__PURE__ */ jsxs(
              "button",
              {
                type: "button",
                onClick: () => passTurn(),
                className: "flex cursor-pointer items-center justify-center truncate rounded-lg bg-secondary/50 px-2 py-2 text-xs font-semibold text-muted-foreground opacity-70 transition-all hover:bg-secondary hover:opacity-100",
                children: [
                  displayName((currentPlayer + 1) % numPlayers),
                  " →"
                ]
              }
            )
          ] })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "rounded-3xl border border-border bg-card p-4 shadow-[var(--shadow-card)] md:p-5", children: [
          /* @__PURE__ */ jsx("h3", { className: "mb-3 text-sm font-bold uppercase tracking-wider text-muted-foreground", children: "정답 입력" }),
          /* @__PURE__ */ jsxs("div", { className: "flex h-16 items-center justify-center gap-1 rounded-xl border border-border bg-background/60 text-4xl font-black tabular-nums", children: [
            revealed ? /* @__PURE__ */ jsx("span", { className: "text-primary", children: puzzle.total }) : input || /* @__PURE__ */ jsx("span", { className: "text-muted-foreground/50", children: "?" }),
            /* @__PURE__ */ jsx("span", { className: "text-xl font-bold text-muted-foreground", children: "개" })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "mt-3 grid grid-cols-3 gap-2", children: [
            ["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((k) => /* @__PURE__ */ jsx(
              "button",
              {
                type: "button",
                disabled: phase !== "playing",
                onClick: () => pressKey(k),
                className: "cursor-pointer rounded-xl border-2 border-border bg-background/40 py-3 text-xl font-black transition-all hover:-translate-y-0.5 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-40",
                children: k
              },
              k
            )),
            /* @__PURE__ */ jsx(
              "button",
              {
                type: "button",
                disabled: phase !== "playing",
                onClick: () => pressKey("back"),
                "aria-label": "지우기",
                className: "inline-flex cursor-pointer items-center justify-center rounded-xl border-2 border-border bg-background/40 py-3 transition-all hover:-translate-y-0.5 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-40",
                children: /* @__PURE__ */ jsx(Delete, { className: "h-5 w-5" })
              }
            ),
            /* @__PURE__ */ jsx(
              "button",
              {
                type: "button",
                disabled: phase !== "playing",
                onClick: () => pressKey("0"),
                className: "cursor-pointer rounded-xl border-2 border-border bg-background/40 py-3 text-xl font-black transition-all hover:-translate-y-0.5 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-40",
                children: "0"
              }
            ),
            /* @__PURE__ */ jsx(
              "button",
              {
                type: "button",
                disabled: phase !== "playing" || input === "",
                onClick: submit,
                "aria-label": "정답 제출",
                className: "inline-flex cursor-pointer items-center justify-center rounded-xl bg-primary py-3 font-black text-primary-foreground transition-all hover:-translate-y-0.5 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-40",
                children: /* @__PURE__ */ jsx(Check, { className: "h-5 w-5" })
              }
            )
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "mt-3 grid grid-cols-2 gap-2", children: [
            /* @__PURE__ */ jsxs(
              "button",
              {
                type: "button",
                onClick: showAnswer,
                disabled: phase !== "playing",
                className: "inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-accent/50 bg-accent/10 px-4 py-3 font-bold text-accent transition-all hover:-translate-y-0.5 hover:bg-accent/15 disabled:cursor-not-allowed disabled:opacity-40",
                children: [
                  /* @__PURE__ */ jsx(Eye, { className: "h-4 w-4" }),
                  " 정답 보기"
                ]
              }
            ),
            /* @__PURE__ */ jsxs(
              "button",
              {
                type: "button",
                onClick: goNext,
                disabled: phase !== "reveal",
                className: "inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 font-extrabold text-primary-foreground transition-all hover:-translate-y-0.5 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-40",
                children: [
                  problem >= numProblems ? "결과 보기" : "다음 문제",
                  " ",
                  /* @__PURE__ */ jsx(SkipForward, { className: "h-4 w-4" })
                ]
              }
            )
          ] }),
          /* @__PURE__ */ jsx("p", { className: "mt-2 text-center text-[11px] text-muted-foreground", children: "키보드: 숫자 입력 · Enter 제출/다음 · Backspace 지우기" })
        ] })
      ] })
    ] })
  ] }) });
}
function RevealPanel({ puzzle, layers, outcome, patternName, tip }) {
  const tone = outcome === "correct" ? { box: "border-success/40 bg-success/10", text: "text-success", title: "정답! +1점" } : outcome === "wrong" ? { box: "border-destructive/40 bg-destructive/10", text: "text-destructive", title: "오답 · 정답 공개" } : outcome === "timeout" ? { box: "border-accent/40 bg-accent/10", text: "text-accent", title: "시간 초과 · 정답 공개" } : { box: "border-accent/40 bg-accent/10", text: "text-accent", title: "정답 공개 · 0점" };
  const top = Math.max(1, puzzle.maxHeight);
  return /* @__PURE__ */ jsxs("div", { className: `mt-4 rounded-2xl border p-4 md:p-5 ${tone.box}`, children: [
    /* @__PURE__ */ jsxs("div", { className: "flex flex-wrap items-baseline justify-center gap-x-3 gap-y-1 text-center", children: [
      /* @__PURE__ */ jsx("span", { className: `text-2xl font-extrabold ${tone.text}`, children: tone.title }),
      /* @__PURE__ */ jsxs("span", { className: "text-lg font-bold", children: [
        "정답 ",
        /* @__PURE__ */ jsx("b", { className: "text-2xl tabular-nums", children: puzzle.total }),
        "개"
      ] })
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "mt-4 grid gap-4 md:grid-cols-[minmax(0,1fr)_auto]", children: [
      /* @__PURE__ */ jsxs("div", { className: "min-w-0 space-y-3", children: [
        /* @__PURE__ */ jsxs("div", { className: "rounded-xl border border-border bg-card/70 p-3", children: [
          /* @__PURE__ */ jsxs("div", { className: "text-sm font-bold", children: [
            "모양 규칙: ",
            /* @__PURE__ */ jsx("span", { className: "text-primary", children: patternName })
          ] }),
          /* @__PURE__ */ jsxs("p", { className: "mt-1 text-sm leading-relaxed text-foreground/90", children: [
            "💡 ",
            tip
          ] })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "rounded-xl border border-border bg-card/70 p-3", children: [
          /* @__PURE__ */ jsx("div", { className: "mb-2 text-sm font-bold", children: "층별로 세면" }),
          /* @__PURE__ */ jsxs("div", { className: "flex flex-wrap items-center gap-1.5 text-sm font-bold tabular-nums", children: [
            layers.map((count, i) => /* @__PURE__ */ jsxs("span", { className: "inline-flex items-center gap-1", children: [
              i > 0 && /* @__PURE__ */ jsx("span", { className: "text-muted-foreground", children: "+" }),
              /* @__PURE__ */ jsxs("span", { className: "inline-flex items-center gap-1 rounded-md border border-black/10 px-2 py-0.5", style: { background: `${LAYER_COLORS[i % LAYER_COLORS.length]}55` }, children: [
                i + 1,
                "층 ",
                count
              ] })
            ] }, i)),
            /* @__PURE__ */ jsx("span", { className: "text-muted-foreground", children: "=" }),
            /* @__PURE__ */ jsxs("span", { className: "text-primary", children: [
              puzzle.total,
              "개"
            ] })
          ] })
        ] })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "rounded-xl border border-border bg-card/70 p-3", children: [
        /* @__PURE__ */ jsx("div", { className: "mb-2 text-center text-sm font-bold", children: "위에서 본 기둥 높이" }),
        /* @__PURE__ */ jsx("div", { className: "mx-auto grid w-fit gap-1", style: { gridTemplateColumns: `repeat(${puzzle.size}, minmax(0, 1fr))` }, children: puzzle.heights.flatMap(
          (row, z) => row.map((v, x) => /* @__PURE__ */ jsx(
            "div",
            {
              className: "flex h-8 w-8 items-center justify-center rounded-md text-sm font-black tabular-nums sm:h-9 sm:w-9",
              style: v > 0 ? { background: `${LAYER_COLORS[(v - 1) % LAYER_COLORS.length]}${Math.round(40 + v / top * 150).toString(16).padStart(2, "0")}`, border: "1px solid rgba(0,0,0,0.12)" } : { border: "1px dashed var(--border)" },
              children: v > 0 ? v : ""
            },
            `${z}-${x}`
          ))
        ) }),
        /* @__PURE__ */ jsx("p", { className: "mt-2 text-center text-[11px] text-muted-foreground", children: "칸의 숫자 = 그 자리에 쌓인 큐브 수" })
      ] })
    ] })
  ] });
}
