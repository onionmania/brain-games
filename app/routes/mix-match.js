import { jsx, jsxs } from "../../vendor/react.js";
import { Scoreboard } from "../components/Scoreboard.js";
import { PLAYER_HINT, CountPicker } from "../components/SetupUI.js";
import { createFileRoute } from "../shims/router.js";
import { useCallback, useEffect, useRef, useState } from "../../vendor/react.js";
import { Play, Delete, Check, SkipForward, Eye, Minus, Plus } from "../shims/lucide.js";
import { Button } from "../components/ui/button.js";
import { ResultScreen } from "../components/ResultScreen.js";
import { GameTopBar, progressLabel } from "../components/GameTopBar.js";
import { HowToPlay } from "../components/HowToPlay.js";
import { Counter as Slider, nameGridCls } from "../components/PlayerSetup.js";
import {
  DIFFICULTIES,
  SEG_POINTS,
  answerOf,
  digitProduct,
  digitSum,
  makeQuestion
} from "../lib/mix-match.js";
export const Route = createFileRoute("/mix-match")({
  head: () => ({
    meta: [
      { title: "믹스 앤 매치 — 두뇌 활동 게임" },
      { name: "description", content: "조각난 디지털 숫자를 머릿속으로 합쳐 원래 숫자를 맞혀 보세요." },
      { property: "og:title", content: "믹스 앤 매치 — 두뇌 활동 게임" },
      { property: "og:description", content: "조각난 디지털 숫자를 머릿속으로 합쳐 원래 숫자를 맞혀 보세요." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" }
    ]
  }),
  component: MixMatchGame
});
const BLINK_SPEEDS = [
  { label: "매우 느림", ms: 1400 },
  { label: "느림", ms: 1150 },
  { label: "보통", ms: 900 },
  { label: "빠름", ms: 650 },
  { label: "매우 빠름", ms: 450 }
];
const NUMBER_SIZES = [
  { label: "매우 작음", scale: 1.2 },
  { label: "작음", scale: 1.8 },
  { label: "보통", scale: 2.4 },
  { label: "큼", scale: 3.1 },
  { label: "매우 큼", scale: 4.3 }
];
function SegDigit({ on }) {
  const set = new Set(on);
  return /* @__PURE__ */ jsx("svg", { viewBox: "0 0 60 100", className: "h-full w-full", "aria-hidden": "true", children: Object.keys(SEG_POINTS).map((s) => /* @__PURE__ */ jsx(
    "polygon",
    {
      points: SEG_POINTS[s],
      className: set.has(s) ? "fill-primary" : "fill-muted-foreground/10"
    },
    s
  )) });
}
function MixMatchGame() {
  const [phase, setPhase] = useState("setup");
  const [numPlayers, setNumPlayers] = useState(1);
  const [playerNames, setPlayerNames] = useState([""]);
  const [numProblems, setNumProblems] = useState(10);
  const [difficulty, setDifficulty] = useState(2);
  const split = difficulty >= 3 ? 3 : 2;
  const [answerMode, setAnswerMode] = useState("number");
  useEffect(() => {
    setPlayerNames((prev) => {
      const next = [...prev];
      while (next.length < numPlayers) next.push("");
      next.length = numPlayers;
      return next;
    });
  }, [numPlayers]);
  useEffect(() => {
    if (difficulty === 1 && answerMode !== "number") setAnswerMode("number");
  }, [difficulty, answerMode]);
  const displayName = (i) => playerNames[i]?.trim() || `참가자 ${i + 1}`;
  const [problem, setProblem] = useState(1);
  const [question, setQuestion] = useState(null);
  const [step, setStep] = useState(0);
  const [scores, setScores] = useState([]);
  const [currentPlayer, setCurrentPlayer] = useState(0);
  const [input, setInput] = useState("");
  const [numberSizeIndex, setNumberSizeIndex] = useState(2);
  const [blinkSpeedIndex, setBlinkSpeedIndex] = useState(2);
  const [turnTick, setTurnTick] = useState(0);
  const [showWrongNotice, setShowWrongNotice] = useState(false);
  const [lastResult, setLastResult] = useState(null);
  const displayRef = useRef(null);
  const wrongNoticeTimerRef = useRef(null);
  const numberScale = NUMBER_SIZES[numberSizeIndex]?.scale ?? NUMBER_SIZES[2].scale;
  useEffect(() => {
    if (phase !== "playing") return;
    const speed = BLINK_SPEEDS[blinkSpeedIndex];
    if (!speed) return;
    const id = setInterval(() => {
      setStep((s) => (s + 1) % split);
    }, speed.ms);
    return () => clearInterval(id);
  }, [blinkSpeedIndex, phase, split]);
  useEffect(() => {
    return () => {
      if (wrongNoticeTimerRef.current) clearTimeout(wrongNoticeTimerRef.current);
    };
  }, []);
  useEffect(() => {
    const el = displayRef.current;
    if (!el) return;
    const onWheel = (event) => {
      event.preventDefault();
      if (event.deltaY === 0) return;
      setNumberSizeIndex(
        (index) => event.deltaY > 0 ? Math.max(0, index - 1) : Math.min(NUMBER_SIZES.length - 1, index + 1)
      );
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [phase]);
  const resizeNumber = (direction) => {
    setNumberSizeIndex((index) => Math.min(NUMBER_SIZES.length - 1, Math.max(0, index + direction)));
  };
  const selectAdjacentPlayer = (direction) => {
    setCurrentPlayer((player) => (player + direction + numPlayers) % numPlayers);
    setTurnTick((tick) => tick + 1);
  };
  const newQuestion = useCallback(() => {
    setQuestion(makeQuestion(difficulty, split, answerMode === "digitproduct"));
    setInput("");
    setLastResult(null);
    setStep(0);
    setPhase("playing");
  }, [difficulty, split, answerMode]);
  const startGame = () => {
    setScores(Array.from({ length: numPlayers }, () => 0));
    setCurrentPlayer(0);
    setTurnTick(0);
    setProblem(1);
    newQuestion();
  };
  const goNext = () => {
    if (problem >= numProblems) {
      setPhase("finished");
      return;
    }
    setProblem((p) => p + 1);
    setCurrentPlayer((p) => (p + 1) % numPlayers);
    setTurnTick((tick) => tick + 1);
    newQuestion();
  };
  const submit = () => {
    if (!question || input === "") return;
    const answer = answerOf(question, answerMode);
    const ok = Number(input) === answer;
    if (!ok) {
      setScores((s) => s.map((v, i) => i === currentPlayer ? v - 1 : v));
      setInput("");
      setCurrentPlayer((p) => (p + 1) % numPlayers);
      setTurnTick((tick) => tick + 1);
      setShowWrongNotice(true);
      if (wrongNoticeTimerRef.current) clearTimeout(wrongNoticeTimerRef.current);
      wrongNoticeTimerRef.current = setTimeout(() => setShowWrongNotice(false), 1e3);
      return;
    }
    setScores((s) => s.map((v, i) => i === currentPlayer ? v + 1 : v));
    setLastResult({ ok, revealed: false, given: input, answer, value: question.value });
    setPhase("reveal");
  };
  const showAnswer = () => {
    if (!question || phase !== "playing") return;
    setLastResult({
      ok: false,
      revealed: true,
      given: "정답 보기",
      answer: answerOf(question, answerMode),
      value: question.value
    });
    setPhase("reveal");
  };
  const pressKey = (k) => {
    if (k === "back") setInput((v) => v.slice(0, -1));
    else if (k === "clear") setInput("");
    else setInput((v) => v.length >= 6 ? v : v + k);
  };
  if (phase === "setup") {
    return /* @__PURE__ */ jsx("div", { className: "min-h-screen bg-background", children: /* @__PURE__ */ jsxs("div", { className: "mx-auto max-w-3xl px-4 py-6 md:py-10", children: [
      /* @__PURE__ */ jsx(GameTopBar, { title: "믹스 앤 매치 — 게임 설정" }),
      /* @__PURE__ */ jsxs("div", { className: "setup-boxed mt-8 space-y-4", children: [
        /* @__PURE__ */ jsx(HowToPlay, { children: "디지털 숫자가 여러 조각으로 나뉘어 차례대로 나타납니다. 조각들을 머릿속에서 합쳐 원래 숫자가 무엇인지 맞혀 보세요." }),
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx(Slider, { label: "참가자 수", value: numPlayers, min: 1, max: 8, onChange: setNumPlayers }),
          /* @__PURE__ */ jsx("p", { className: "mt-2 text-xs text-muted-foreground", children: PLAYER_HINT }),
          /* @__PURE__ */ jsx("div", { className: nameGridCls(numPlayers), children: Array.from({ length: numPlayers }).map((_, i) => /* @__PURE__ */ jsx(
            "input",
            {
              type: "text",
              autoComplete: "off",
              value: playerNames[i] ?? "",
              onChange: (e) => setPlayerNames((prev) => {
                const next = [...prev];
                next[i] = e.target.value;
                return next;
              }),
              placeholder: `참가자 ${i + 1}`,
              maxLength: 20,
              className: "min-w-0 rounded-xl border border-border bg-background/60 px-3 py-2.5 text-sm outline-none transition-colors focus:border-primary/60"
            },
            i
          )) })
        ] }),
        /* @__PURE__ */ jsx("div", { children: /* @__PURE__ */ jsx(CountPicker, { value: numProblems, onChange: setNumProblems }) }),
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("label", { className: "mb-2 block text-sm font-semibold", children: "난이도" }),
          /* @__PURE__ */ jsx("div", { className: "grid grid-cols-2 gap-2 md:grid-cols-4", children: DIFFICULTIES.map((d) => /* @__PURE__ */ jsxs(
            Button,
            {
              variant: "ghost",
              size: "lg",
              onClick: () => setDifficulty(d.v),
              className: "h-auto whitespace-normal flex-col gap-0 cursor-pointer rounded-xl border-2 px-2 py-3 text-sm font-bold transition-all hover:-translate-y-0.5 hover:shadow-md " + (difficulty === d.v ? "border-primary bg-primary/10 ring-2 ring-primary/40" : "border-border bg-background/40"),
              children: [
                /* @__PURE__ */ jsx("div", { children: d.label.split(" · ")[0] }),
                /* @__PURE__ */ jsx("div", { className: "mt-0.5 text-[11px] font-medium text-muted-foreground", children: d.label.split(" · ").slice(1).join(" · ") })
              ]
            },
            d.v
          )) })
        ] }),
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("label", { className: "mb-2 block text-sm font-semibold", children: "정답 방식" }),
          /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-3 gap-2", children: [
            /* @__PURE__ */ jsx(
              Button,
              {
                variant: "ghost",
                size: "lg",
                onClick: () => setAnswerMode("number"),
                className: "h-auto whitespace-normal cursor-pointer rounded-xl border-2 px-3 py-3 text-sm font-bold transition-all hover:-translate-y-0.5 hover:shadow-md " + (answerMode === "number" ? "border-primary bg-primary/10 ring-2 ring-primary/40" : "border-border bg-background/40"),
                children: "숫자 그대로"
              }
            ),
            /* @__PURE__ */ jsx(
              Button,
              {
                variant: "ghost",
                size: "lg",
                onClick: () => difficulty !== 1 && setAnswerMode("digitsum"),
                disabled: difficulty === 1,
                className: "h-auto whitespace-normal cursor-pointer rounded-xl border-2 px-3 py-3 text-sm font-bold transition-all hover:-translate-y-0.5 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-40 " + (answerMode === "digitsum" ? "border-primary bg-primary/10 ring-2 ring-primary/40" : "border-border bg-background/40"),
                children: "자릿수 합"
              }
            ),
            /* @__PURE__ */ jsx(
              Button,
              {
                variant: "ghost",
                size: "lg",
                onClick: () => difficulty !== 1 && setAnswerMode("digitproduct"),
                disabled: difficulty === 1,
                className: "h-auto whitespace-normal cursor-pointer rounded-xl border-2 px-3 py-3 text-sm font-bold transition-all hover:-translate-y-0.5 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-40 " + (answerMode === "digitproduct" ? "border-primary bg-primary/10 ring-2 ring-primary/40" : "border-border bg-background/40"),
                children: "자릿수 곱"
              }
            )
          ] }),
          /* @__PURE__ */ jsxs("p", { className: "mt-2 text-xs leading-relaxed text-muted-foreground", children: [
            "자릿수 합은 각 자리 숫자를 모두 더한 값입니다. (예: 483 → 4 + 8 + 3 = 15)",
            /* @__PURE__ */ jsx("br", {}),
            "자릿수 곱은 각 자리 숫자를 모두 곱한 값입니다. (예: 483 → 4 × 8 × 3 = 96)",
            /* @__PURE__ */ jsx("br", {}),
            "입문(1자리)에서는 사용할 수 없습니다."
          ] })
        ] }),
        /* @__PURE__ */ jsxs(
          Button,
          {
            variant: "ghost",
            size: "lg",
            onClick: startGame,
            className: "h-auto whitespace-normal mt-4 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-primary px-6 py-4 text-lg font-extrabold text-primary-foreground transition-all duration-200 hover:-translate-y-0.5 hover:scale-[1.02] hover:opacity-95 hover:shadow-lg glow-ring",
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
    return /* @__PURE__ */ jsx(ResultScreen, { title: "믹스 앤 매치", scores, displayName, onNewGame: () => setPhase("setup") });
  }
  const groupIdx = step % split;
  const modeName = answerMode === "digitsum" ? "자릿수 합" : answerMode === "digitproduct" ? "자릿수 곱" : "숫자 그대로";
  return /* @__PURE__ */ jsx("div", { className: "min-h-screen bg-background", children: /* @__PURE__ */ jsxs("div", { className: `mx-auto px-4 py-6 md:py-8 ${difficulty >= 3 ? "max-w-[88rem]" : "max-w-[77rem]"}`, children: [
    /* @__PURE__ */ jsx(
      GameTopBar,
      {
        title: "믹스 앤 매치",
        onBack: () => setPhase("setup"),
        onEnd: () => setPhase("finished")
      }
    ),
    /* @__PURE__ */ jsxs(
      "div",
      {
        className: `mt-6 grid gap-5 ${difficulty >= 3 ? "lg:grid-cols-[minmax(0,1fr)_360px]" : "lg:grid-cols-[1.6fr_1fr]"}`,
        children: [
          /* @__PURE__ */ jsxs("div", { className: "relative min-w-0 rounded-3xl border border-border bg-card p-4 shadow-[var(--shadow-card)] md:p-6", children: [
            showWrongNotice && /* @__PURE__ */ jsx(
              "div",
              {
                role: "status",
                "aria-live": "polite",
                className: "pointer-events-none absolute left-1/2 top-28 z-10 -translate-x-1/2 rounded-xl border-2 border-destructive/50 bg-card px-7 py-3 text-xl font-black text-destructive shadow-lg",
                children: "오답"
              }
            ),
            /* @__PURE__ */ jsxs("div", { className: "mb-4 grid min-h-14 grid-cols-1 items-stretch gap-2 sm:grid-cols-[minmax(0,1fr)_auto_auto]", children: [
              /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-center gap-2 rounded-xl border border-accent/40 bg-accent/10 px-3 py-2", children: [
                /* @__PURE__ */ jsxs("span", { className: "inline-flex shrink-0 items-center whitespace-nowrap rounded-full border border-border bg-background/70 px-2.5 py-0.5 text-xs font-bold text-foreground/85", children: [
                  difficulty,
                  "자리"
                ] }),
                /* @__PURE__ */ jsx("span", { className: "inline-flex shrink-0 items-center whitespace-nowrap rounded-full border border-border bg-background/70 px-2.5 py-0.5 text-xs font-bold text-foreground/85", children: modeName }),
                /* @__PURE__ */ jsxs("span", { className: `whitespace-nowrap text-sm font-bold text-accent ${phase === "playing" ? "" : "invisible"}`, children: [
                  "조각 ",
                  groupIdx + 1,
                  " / ",
                  split
                ] })
              ] }),
              /* @__PURE__ */ jsxs("div", { className: "flex flex-col items-center gap-1 rounded-xl border border-border bg-background/40 px-3 py-1.5", "aria-label": "숫자 크기 조절", children: [
                /* @__PURE__ */ jsx("span", { className: "text-[11px] font-bold text-foreground/75", children: "숫자 크기" }),
                /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-1.5", children: [
                  /* @__PURE__ */ jsx(Button, { variant: "ghost", size: "lg", type: "button", onClick: () => resizeNumber(-1), disabled: numberSizeIndex === 0, className: "h-auto whitespace-normal inline-flex h-8 w-8 px-0 cursor-pointer items-center justify-center rounded-lg border border-border bg-card text-foreground transition-all hover:bg-secondary disabled:cursor-not-allowed disabled:opacity-40", "aria-label": "숫자 작게", children: /* @__PURE__ */ jsx(Minus, { className: "h-4 w-4" }) }),
                  /* @__PURE__ */ jsx("span", { className: "inline-flex h-8 min-w-[4.5rem] items-center justify-center rounded-lg border border-border bg-background/60 px-2 text-xs font-black text-foreground", "aria-live": "polite", children: NUMBER_SIZES[numberSizeIndex]?.label }),
                  /* @__PURE__ */ jsx(Button, { variant: "ghost", size: "lg", type: "button", onClick: () => resizeNumber(1), disabled: numberSizeIndex === NUMBER_SIZES.length - 1, className: "h-auto whitespace-normal inline-flex h-8 w-8 px-0 cursor-pointer items-center justify-center rounded-lg border border-border bg-card text-foreground transition-all hover:bg-secondary disabled:cursor-not-allowed disabled:opacity-40", "aria-label": "숫자 크게", children: /* @__PURE__ */ jsx(Plus, { className: "h-4 w-4" }) })
                ] })
              ] }),
              /* @__PURE__ */ jsxs("div", { className: "flex flex-col items-center gap-1 rounded-xl border border-border bg-background/40 px-3 py-1.5", "aria-label": "깜빡임 속도 조절", children: [
                /* @__PURE__ */ jsx("span", { className: "text-[11px] font-bold text-foreground/75", children: "깜빡임 속도" }),
                /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-1.5", children: [
                  /* @__PURE__ */ jsx(Button, { variant: "ghost", size: "lg", type: "button", onClick: () => setBlinkSpeedIndex((index) => Math.max(0, index - 1)), disabled: blinkSpeedIndex === 0, className: "h-auto whitespace-normal inline-flex h-8 w-8 px-0 cursor-pointer items-center justify-center rounded-lg border border-border bg-card text-foreground transition-all hover:bg-secondary disabled:cursor-not-allowed disabled:opacity-40", "aria-label": "깜빡임 느리게", children: /* @__PURE__ */ jsx(Minus, { className: "h-4 w-4" }) }),
                  /* @__PURE__ */ jsx("span", { className: "inline-flex h-8 min-w-[4.5rem] items-center justify-center rounded-lg border border-border bg-background/60 px-2 text-xs font-black text-foreground", "aria-live": "polite", children: BLINK_SPEEDS[blinkSpeedIndex]?.label }),
                  /* @__PURE__ */ jsx(Button, { variant: "ghost", size: "lg", type: "button", onClick: () => setBlinkSpeedIndex((index) => Math.min(BLINK_SPEEDS.length - 1, index + 1)), disabled: blinkSpeedIndex === BLINK_SPEEDS.length - 1, className: "h-auto whitespace-normal inline-flex h-8 w-8 px-0 cursor-pointer items-center justify-center rounded-lg border border-border bg-card text-foreground transition-all hover:bg-secondary disabled:cursor-not-allowed disabled:opacity-40", "aria-label": "깜빡임 빠르게", children: /* @__PURE__ */ jsx(Plus, { className: "h-4 w-4" }) })
                ] })
              ] })
            ] }),
            /* @__PURE__ */ jsx(
              "div",
              {
                ref: displayRef,
                className: "flex min-h-[420px] items-center justify-center gap-2 overflow-hidden md:gap-3",
                "aria-label": "조각난 숫자 표시 영역",
                children: question && question.digits.map((d, i) => {
                  const on = phase === "playing" ? question.groups[i][groupIdx] : phase === "reveal" ? question.groups[i].flat() : [];
                  return /* @__PURE__ */ jsx(
                    "div",
                    {
                      className: "min-w-0 shrink",
                      style: { width: 60 * numberScale, height: 100 * numberScale, maxWidth: `${100 / difficulty}%` },
                      children: /* @__PURE__ */ jsx(SegDigit, { on })
                    },
                    i
                  );
                })
              }
            ),
            phase === "reveal" && lastResult && /* @__PURE__ */ jsxs(
              "div",
              {
                className: "mt-5 rounded-2xl border p-5 text-center " + (lastResult.ok ? "border-success/40 bg-success/10" : lastResult.revealed ? "border-accent/40 bg-accent/10" : "border-destructive/40 bg-destructive/10"),
                children: [
                  /* @__PURE__ */ jsx(
                    "div",
                    {
                      className: "text-2xl font-extrabold " + (lastResult.ok ? "text-success" : lastResult.revealed ? "text-accent" : "text-destructive"),
                      children: lastResult.ok ? "정답! +1점" : lastResult.revealed ? "정답 공개 · 0점" : "오답"
                    }
                  ),
                  lastResult.revealed && answerMode === "number" && /* @__PURE__ */ jsxs("div", { className: "mt-2 text-sm font-semibold text-foreground", children: [
                    "원래 숫자 ",
                    /* @__PURE__ */ jsx("b", { className: "font-mono text-lg", children: lastResult.value })
                  ] }),
                  answerMode === "digitsum" && (lastResult.ok || lastResult.revealed) && /* @__PURE__ */ jsxs("div", { className: "mt-2 text-sm font-semibold text-foreground", children: [
                    "원래 숫자 ",
                    /* @__PURE__ */ jsx("b", { className: "font-mono text-lg", children: lastResult.value }),
                    " · 자릿수 합 ",
                    /* @__PURE__ */ jsxs("b", { className: "font-mono text-lg", children: [
                      String(lastResult.value).split("").join(" + "),
                      " = ",
                      digitSum(lastResult.value)
                    ] })
                  ] }),
                  answerMode === "digitproduct" && (lastResult.ok || lastResult.revealed) && /* @__PURE__ */ jsxs("div", { className: "mt-2 text-sm font-semibold text-foreground", children: [
                    "원래 숫자 ",
                    /* @__PURE__ */ jsx("b", { className: "font-mono text-lg", children: lastResult.value }),
                    " · 자릿수 곱 ",
                    /* @__PURE__ */ jsxs("b", { className: "font-mono text-lg", children: [
                      String(lastResult.value).split("").join(" × "),
                      " = ",
                      digitProduct(lastResult.value)
                    ] })
                  ] })
                ]
              }
            )
          ] }),
          /* @__PURE__ */ jsxs("div", { className: `flex min-w-0 flex-col gap-4 ${difficulty >= 3 ? "lg:w-[360px]" : ""}`, children: [
            /* @__PURE__ */ jsx("div", { className: "rounded-3xl border border-border bg-card p-4 shadow-[var(--shadow-card)] md:p-5", children: /* @__PURE__ */ jsx(Scoreboard, { scores, displayName, current: currentPlayer, onSelect: (player) => {
              setCurrentPlayer(player);
              setTurnTick((tick) => tick + 1);
            }, progress: progressLabel(problem, numProblems, "문제") }) }),
            /* @__PURE__ */ jsxs("div", { className: "rounded-2xl border border-border bg-card p-4 shadow-[var(--shadow-card)]", children: [
              /* @__PURE__ */ jsx("h3", { className: "mb-2 text-sm font-bold uppercase tracking-wider text-muted-foreground", children: "현재 차례" }),
              /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-[1fr_2fr_1fr] items-stretch gap-2 px-1 py-2", children: [
                /* @__PURE__ */ jsxs(
                  Button,
                  {
                    variant: "ghost",
                    size: "lg",
                    type: "button",
                    onClick: () => selectAdjacentPlayer(-1),
                    "aria-label": `이전 참가자 ${displayName((currentPlayer - 1 + numPlayers) % numPlayers)} 선택`,
                    className: "h-auto whitespace-normal flex cursor-pointer items-center justify-center truncate rounded-lg bg-secondary/50 px-2 py-2 text-xs font-semibold text-muted-foreground opacity-70 transition-all hover:bg-secondary hover:opacity-100",
                    title: "이전 참가자 선택",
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
                  Button,
                  {
                    variant: "ghost",
                    size: "lg",
                    type: "button",
                    onClick: () => selectAdjacentPlayer(1),
                    "aria-label": `다음 참가자 ${displayName((currentPlayer + 1) % numPlayers)} 선택`,
                    className: "h-auto whitespace-normal flex cursor-pointer items-center justify-center truncate rounded-lg bg-secondary/50 px-2 py-2 text-xs font-semibold text-muted-foreground opacity-70 transition-all hover:bg-secondary hover:opacity-100",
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
              /* @__PURE__ */ jsx("div", { className: "flex h-16 items-center justify-center rounded-xl border border-border bg-background/60 font-mono text-4xl font-black tabular-nums", children: input || /* @__PURE__ */ jsx("span", { className: "text-muted-foreground/50", children: "?" }) }),
              /* @__PURE__ */ jsxs("div", { className: "mt-3 grid grid-cols-3 gap-2", children: [
                ["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((k) => /* @__PURE__ */ jsx(
                  Button,
                  {
                    variant: "ghost",
                    size: "lg",
                    disabled: phase !== "playing",
                    onClick: () => pressKey(k),
                    className: "h-auto whitespace-normal cursor-pointer rounded-xl border-2 border-border bg-background/40 py-3 text-xl font-black transition-all hover:-translate-y-0.5 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-40",
                    children: k
                  },
                  k
                )),
                /* @__PURE__ */ jsx(
                  Button,
                  {
                    variant: "ghost",
                    size: "lg",
                    disabled: phase !== "playing",
                    onClick: () => pressKey("back"),
                    className: "h-auto whitespace-normal inline-flex cursor-pointer items-center justify-center rounded-xl border-2 border-border bg-background/40 py-3 transition-all hover:-translate-y-0.5 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-40",
                    "aria-label": "지우기",
                    children: /* @__PURE__ */ jsx(Delete, { className: "h-5 w-5" })
                  }
                ),
                /* @__PURE__ */ jsx(
                  Button,
                  {
                    variant: "ghost",
                    size: "lg",
                    disabled: phase !== "playing",
                    onClick: () => pressKey("0"),
                    className: "h-auto whitespace-normal cursor-pointer rounded-xl border-2 border-border bg-background/40 py-3 text-xl font-black transition-all hover:-translate-y-0.5 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-40",
                    children: "0"
                  }
                ),
                /* @__PURE__ */ jsx(
                  Button,
                  {
                    variant: "ghost",
                    size: "lg",
                    disabled: phase !== "playing" || input === "",
                    onClick: submit,
                    className: "h-auto whitespace-normal inline-flex cursor-pointer items-center justify-center rounded-xl bg-primary py-3 font-black text-primary-foreground transition-all hover:-translate-y-0.5 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-40",
                    "aria-label": "정답 제출",
                    children: /* @__PURE__ */ jsx(Check, { className: "h-5 w-5" })
                  }
                )
              ] }),
              /* @__PURE__ */ jsxs("div", { className: "mt-3 grid grid-cols-2 gap-2", children: [
                /* @__PURE__ */ jsxs(
                  Button,
                  {
                    variant: "ghost",
                    size: "lg",
                    type: "button",
                    onClick: showAnswer,
                    disabled: phase !== "playing",
                    className: "h-auto whitespace-normal inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-accent/50 bg-accent/10 px-4 py-3 font-bold text-accent transition-all hover:-translate-y-0.5 hover:bg-accent/15 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-40",
                    children: [
                      /* @__PURE__ */ jsx(Eye, { className: "h-4 w-4" }),
                      " 정답 보기"
                    ]
                  }
                ),
                /* @__PURE__ */ jsxs(
                  Button,
                  {
                    variant: "ghost",
                    size: "lg",
                    type: "button",
                    onClick: goNext,
                    disabled: phase !== "reveal",
                    className: "h-auto whitespace-normal inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 font-extrabold text-primary-foreground transition-all hover:-translate-y-0.5 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-40",
                    children: [
                      "다음 문제 ",
                      /* @__PURE__ */ jsx(SkipForward, { className: "h-4 w-4" })
                    ]
                  }
                )
              ] })
            ] })
          ] })
        ]
      }
    )
  ] }) });
}
