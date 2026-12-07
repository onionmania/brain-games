import { Fragment, jsx, jsxs } from "../../vendor/react.js";
import { Scoreboard } from "../components/Scoreboard.js";
import { StartButton, PLAYER_HINT, CountPicker } from "../components/SetupUI.js";
import { createFileRoute } from "../shims/router.js";
import { useCallback, useEffect, useRef, useState } from "../../vendor/react.js";
import { ChevronDown, ChevronUp, BookOpen, Table, X, ArrowRight, Flag, Minus, Plus } from "../shims/lucide.js";
import { Button } from "../components/ui/button.js";
import { HowToPlay } from "../components/HowToPlay.js";
import { numberNamesDemo } from "../components/demos/number-names.js";
import { ResultScreen } from "../components/ResultScreen.js";
import { GameTopBar } from "../components/GameTopBar.js";
import { Counter, PlayerNameInputs } from "../components/PlayerSetup.js";
import { applyQuizAnswer, createNumberNameQuestion, randomQuizExp } from "../lib/number-names-quiz.js";
import { playCorrect as playQuizCorrect, playWrong as playQuizWrong } from "../lib/sfx.js";
import {
  REFERENCE_COLUMNS,
  illionParts,
  MIN_EXP,
  moveExponent,
  rulerLabels,
  selectExponent,
  REFERENCE_NOTES,
  groupDigits,
  illionName,
  powerName
} from "../lib/number-names.js";
export const Route = createFileRoute("/number-names")({
  head: () => ({
    meta: [
      { title: "영어 숫자 탐험 — 10의 거듭제곱 영어 이름" },
      { name: "description", content: "Conway–Wechsler short-scale 규칙으로 큰 수의 영어 이름을 탐험하고 5지선다 퀴즈로 도전해 보세요." },
      { property: "og:title", content: "영어 숫자 탐험 — 10의 거듭제곱 영어 이름" },
      { property: "og:description", content: "탐험 모드와 퀴즈 모드에서 million부터 아주 큰 수까지 영어 숫자 이름의 규칙을 발견해요." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" }
    ]
  }),
  component: NumberNamesPage
});
const roleColor = (r) => `var(--nn-${r})`;
const RULER_SPACING = 52;
function NumberNamesPage() {
  const [mode, setMode] = useState("explore");
  const [phase, setPhase] = useState("setup");
  const [numPlayers, setNumPlayers] = useState(1);
  const [playerNames, setPlayerNames] = useState([""]);
  const [count, setCount] = useState(10);
  const [wrongMode, setWrongMode] = useState("continue");
  const [question, setQuestion] = useState(null);
  const [index, setIndex] = useState(0);
  const [scores, setScores] = useState([]);
  const [currentPlayer, setCurrentPlayer] = useState(0);
  const [turnTick, setTurnTick] = useState(0);
  const [selected, setSelected] = useState(null);
  const [wrongChoices, setWrongChoices] = useState(/* @__PURE__ */ new Set());
  const usedExps = useRef(/* @__PURE__ */ new Set());
  const answerGuard = useRef({ resolved: false, choices: /* @__PURE__ */ new Set() });
  useEffect(() => {
    setPlayerNames((prev) => {
      const next2 = [...prev];
      while (next2.length < numPlayers) next2.push("");
      next2.length = numPlayers;
      return next2;
    });
  }, [numPlayers]);
  const displayName = (i) => playerNames[i]?.trim() || `참가자 ${i + 1}`;
  const drawQuestion = () => {
    let next2 = createNumberNameQuestion(randomQuizExp());
    for (let guard = 0; usedExps.current.has(next2.exp) && guard < 60; guard++) {
      next2 = createNumberNameQuestion(randomQuizExp());
    }
    usedExps.current.add(next2.exp);
    return next2;
  };
  const start = () => {
    if (mode === "quiz") {
      usedExps.current = /* @__PURE__ */ new Set();
      setQuestion(drawQuestion());
      setScores(Array.from({ length: numPlayers }, () => 0));
      setCurrentPlayer(0);
      setTurnTick(0);
      setIndex(0);
      setSelected(null);
      setWrongChoices(/* @__PURE__ */ new Set());
      answerGuard.current = { resolved: false, choices: /* @__PURE__ */ new Set() };
    }
    setPhase("playing");
  };
  const answer = (choice) => {
    if (!question || answerGuard.current.resolved || answerGuard.current.choices.has(choice)) return;
    const state = { question, scores, currentPlayer, selected, wrongChoices };
    const result = applyQuizAnswer(state, choice, wrongMode);
    if (result === state) return;
    answerGuard.current.choices.add(choice);
    answerGuard.current.resolved = result.selected !== null;
    setScores(result.scores);
    setSelected(result.selected);
    setWrongChoices(result.wrongChoices);
    setCurrentPlayer(result.currentPlayer);
    if (choice === question.answer) playQuizCorrect();
    else {
      playQuizWrong();
      if (wrongMode === "continue") setTurnTick((t) => t + 1);
    }
  };
  const next = () => {
    if (selected === null) return;
    if (count !== Infinity && index + 1 >= count) {
      setPhase("finished");
      return;
    }
    setQuestion(drawQuestion());
    answerGuard.current = { resolved: false, choices: /* @__PURE__ */ new Set() };
    setIndex((i) => i + 1);
    setSelected(null);
    setWrongChoices(/* @__PURE__ */ new Set());
    setCurrentPlayer((p) => (p + 1) % numPlayers);
    setTurnTick((t) => t + 1);
  };
  const selectAdjacentPlayer = (direction) => {
    setCurrentPlayer((p) => (p + direction + numPlayers) % numPlayers);
    setTurnTick((t) => t + 1);
  };
  const selectionClass = (active) => `h-auto whitespace-normal rounded-xl border-2 px-3 py-3 text-sm font-semibold transition-all hover:-translate-y-0.5 hover:shadow-md ${active ? "border-primary bg-primary/10 text-foreground ring-2 ring-primary/40 hover:bg-primary/10" : "border-border bg-background/40 text-foreground hover:bg-secondary"}`;
  return /* @__PURE__ */ jsx("div", { className: "number-names-game", children: phase === "setup" ? /* @__PURE__ */ jsx("div", { className: "min-h-screen bg-background", children: /* @__PURE__ */ jsxs("div", { className: "mx-auto max-w-3xl px-4 py-6 md:py-10", children: [
    /* @__PURE__ */ jsx(GameTopBar, { title: "영어 숫자 탐험 — 게임 설정" }),
    /* @__PURE__ */ jsxs("div", { className: "setup-boxed mt-8 space-y-4", children: [
      /* @__PURE__ */ jsx(HowToPlay, { demo: numberNamesDemo, children: "10의 거듭제곱을 영어로 읽는 규칙을 탐험하고, 큰 수의 이름을 맞히는 퀴즈에 도전하세요." }),
      /* @__PURE__ */ jsxs("div", { children: [
        /* @__PURE__ */ jsx("h2", { className: "mb-2 text-sm font-semibold", children: "게임 모드" }),
        /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-2 gap-2", role: "group", "aria-label": "게임 모드", children: [
          /* @__PURE__ */ jsx(Button, { variant: "outline", "aria-pressed": mode === "explore", className: selectionClass(mode === "explore"), onClick: () => setMode("explore"), children: "탐험 모드" }),
          /* @__PURE__ */ jsx(Button, { variant: "outline", "aria-pressed": mode === "quiz", className: selectionClass(mode === "quiz"), onClick: () => setMode("quiz"), children: "퀴즈 모드" })
        ] })
      ] }),
      mode === "quiz" && /* @__PURE__ */ jsxs(Fragment, { children: [
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx(Counter, { label: "참가자(모둠) 수", value: numPlayers, min: 1, max: 8, onChange: setNumPlayers }),
          /* @__PURE__ */ jsx("p", { className: "mt-2 text-xs text-muted-foreground", children: PLAYER_HINT }),
          /* @__PURE__ */ jsx(PlayerNameInputs, { count: numPlayers, names: playerNames, onChange: setPlayerNames })
        ] }),
        /* @__PURE__ */ jsx("div", { children: /* @__PURE__ */ jsx(CountPicker, { value: count, onChange: setCount }) }),
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("h2", { className: "mb-2 text-sm font-semibold", children: "오답 처리 방식" }),
          /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-2 gap-2", role: "group", "aria-label": "오답 처리 방식", children: [
            /* @__PURE__ */ jsx(Button, { variant: "outline", "aria-pressed": wrongMode === "continue", className: selectionClass(wrongMode === "continue"), onClick: () => setWrongMode("continue"), children: /* @__PURE__ */ jsxs("span", { className: "block w-full", children: [
              /* @__PURE__ */ jsx("span", { className: "block", children: "남은 보기 계속 도전" }),
              /* @__PURE__ */ jsx("span", { className: "mt-0.5 block text-[11px] font-medium text-muted-foreground", children: "−1점 · 같은 문제 유지" })
            ] }) }),
            /* @__PURE__ */ jsx(Button, { variant: "outline", "aria-pressed": wrongMode === "reveal", className: selectionClass(wrongMode === "reveal"), onClick: () => setWrongMode("reveal"), children: /* @__PURE__ */ jsxs("span", { className: "block w-full", children: [
              /* @__PURE__ */ jsx("span", { className: "block", children: "정답 즉시 공개" }),
              /* @__PURE__ */ jsx("span", { className: "mt-0.5 block text-[11px] font-medium text-muted-foreground", children: "−1점 · 차례 넘김" })
            ] }) })
          ] })
        ] })
      ] }),
      /* @__PURE__ */ jsx(StartButton, { onClick: start })
    ] })
  ] }) }) : mode === "explore" ? /* @__PURE__ */ jsx(NumberNamesExplorer, { onBack: () => setPhase("setup") }) : phase === "finished" ? /* @__PURE__ */ jsx(ResultScreen, { title: "영어 숫자 탐험", scores, displayName, onNewGame: () => setPhase("setup") }) : /* @__PURE__ */ jsx(
    NumberNamesQuiz,
    {
      question,
      index,
      count,
      selected,
      wrongChoices,
      scores,
      currentPlayer,
      turnTick,
      displayName,
      onBack: () => setPhase("setup"),
      onAnswer: answer,
      onNext: next,
      onEnd: () => setPhase("finished"),
      onSelectPlayer: selectAdjacentPlayer
    }
  ) });
}
function ColoredChoice({ exp }) {
  const pn = powerName(exp);
  return /* @__PURE__ */ jsxs("span", { className: "min-w-0 break-words font-mono", children: [
    pn.multiplier && /* @__PURE__ */ jsxs("span", { style: { color: roleColor("multiplier") }, children: [
      pn.multiplier,
      " "
    ] }),
    pn.parts.map((p, i) => /* @__PURE__ */ jsx("span", { style: { color: roleColor(p.role) }, children: p.text }, i))
  ] });
}
function NumberNamesQuiz({ question, index, count, selected, wrongChoices, scores, currentPlayer, turnTick, displayName, onBack, onAnswer, onNext, onEnd, onSelectPlayer }) {
  const [fontLevel, setFontLevel] = useState(2);
  const gameplayRef = useRef(null);
  const resizeFont = (direction) => setFontLevel((level) => Math.max(1, Math.min(5, level + direction)));
  useEffect(() => {
    const display = gameplayRef.current;
    if (!display) return;
    const onWheel = (event) => {
      if (event.deltaY === 0) return;
      event.preventDefault();
      setFontLevel((level) => Math.max(1, Math.min(5, level + (event.deltaY > 0 ? -1 : 1))));
    };
    display.addEventListener("wheel", onWheel, { passive: false });
    return () => display.removeEventListener("wheel", onWheel);
  }, []);
  if (!question) return null;
  const answered = selected !== null;
  const numPlayers = scores.length;
  return /* @__PURE__ */ jsx("div", { className: "min-h-screen bg-background px-4 py-6 md:py-10", children: /* @__PURE__ */ jsxs("div", { className: "mx-auto max-w-6xl space-y-6", children: [
    /* @__PURE__ */ jsx(GameTopBar, { title: "영어 숫자 탐험", onBack }),
    /* @__PURE__ */ jsxs("div", { className: "grid gap-4 lg:grid-cols-[minmax(0,1fr)_300px]", children: [
      /* @__PURE__ */ jsxs("section", { ref: gameplayRef, "data-font-level": fontLevel, className: "nn-quiz-display relative min-w-0 rounded-3xl border border-border bg-card p-4 pt-16 sm:p-6 sm:pt-16 md:p-10 md:pt-16", children: [
        /* @__PURE__ */ jsxs("div", { className: "absolute left-3 top-3 inline-flex items-center gap-2 rounded-xl border border-border bg-background/40 px-3 py-1.5", "aria-label": "현재 문제", children: [
          /* @__PURE__ */ jsx("span", { className: "text-[11px] font-bold text-foreground/75", children: "문제" }),
          /* @__PURE__ */ jsx("span", { className: "text-sm font-black tabular-nums", children: count === Infinity ? `${index + 1}번째` : `${index + 1} / ${count}` })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "absolute right-3 top-3 flex items-center gap-1.5 rounded-xl border border-border bg-background/40 px-2.5 py-1.5", "aria-label": "글자 크기 조절", children: [
          /* @__PURE__ */ jsx("span", { className: "hidden text-[11px] font-bold text-foreground/75 sm:inline", children: "글자 크기" }),
          /* @__PURE__ */ jsx(Button, { variant: "outline", onClick: () => resizeFont(-1), disabled: fontLevel === 1, "aria-label": "글자 작게", className: "inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-border bg-card p-0 text-foreground transition-all hover:bg-secondary disabled:cursor-not-allowed disabled:opacity-40", children: /* @__PURE__ */ jsx(Minus, { className: "h-4 w-4" }) }),
          /* @__PURE__ */ jsx("span", { className: "inline-flex h-8 w-[4.5rem] items-center gap-0.5 rounded-lg border border-border bg-background/60 p-1", role: "meter", "aria-valuemin": 1, "aria-valuemax": 5, "aria-valuenow": fontLevel, "aria-label": `글자 크기 ${fontLevel}/5`, children: [1, 2, 3, 4, 5].map((n) => /* @__PURE__ */ jsx("span", { className: `h-full flex-1 rounded-sm ${n <= fontLevel ? "bg-primary" : "bg-muted"}` }, n)) }),
          /* @__PURE__ */ jsx(Button, { variant: "outline", onClick: () => resizeFont(1), disabled: fontLevel === 5, "aria-label": "글자 크게", className: "inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-border bg-card p-0 text-foreground transition-all hover:bg-secondary disabled:cursor-not-allowed disabled:opacity-40", children: /* @__PURE__ */ jsx(Plus, { className: "h-4 w-4" }) })
        ] }),
        /* @__PURE__ */ jsx("div", { className: "nn-quiz-question mt-6 text-center font-extrabold", children: /* @__PURE__ */ jsx(PowerNotation, { exp: question.exp }) }),
        /* @__PURE__ */ jsx("div", { className: "space-y-3", role: "group", "aria-label": "정답 선택", children: question.choices.map((choice, i) => {
          const isWrongPick = wrongChoices.has(choice) || answered && choice === selected && choice !== question.answer;
          return /* @__PURE__ */ jsxs("div", { className: "relative", children: [
            /* @__PURE__ */ jsxs(
              Button,
              {
                variant: "outline",
                disabled: answered || wrongChoices.has(choice),
                "aria-pressed": selected === choice,
                onClick: () => onAnswer(choice),
                className: `nn-quiz-choice h-auto min-h-16 w-full justify-start ${answered && choice === question.answer ? "!pr-36" : ""} gap-3 whitespace-normal rounded-xl border-2 px-4 py-3 text-left font-semibold disabled:opacity-100 ${answered && choice === question.answer ? "border-success bg-success/10 text-foreground" : isWrongPick ? "border-destructive bg-destructive/10 text-foreground" : "border-border bg-background/40 text-foreground"}`,
                children: [
                  /* @__PURE__ */ jsx("span", { className: "shrink-0 text-sm text-muted-foreground", children: i + 1 }),
                  /* @__PURE__ */ jsx(ColoredChoice, { exp: question.choiceExps[i] }),
                  isWrongPick && /* @__PURE__ */ jsx(X, { className: "ml-auto shrink-0 text-destructive" })
                ]
              }
            ),
            answered && choice === question.answer && /* @__PURE__ */ jsxs(Button, { onClick: onNext, className: "absolute right-3 top-1/2 -translate-y-1/2 rounded-lg font-bold", children: [
              count !== Infinity && index + 1 === count ? "결과 보기" : "다음 문제",
              /* @__PURE__ */ jsx(ArrowRight, { className: "h-4 w-4" })
            ] })
          ] }, choice);
        }) }),
        !answered && wrongChoices.size > 0 && /* @__PURE__ */ jsx("p", { role: "status", className: "mt-5 font-semibold text-destructive", children: "오답 · 남은 보기 중에서 다시 골라 보세요. (−1점)" }),
        answered && /* @__PURE__ */ jsx("div", { role: "status", className: "mt-5 space-y-2", children: /* @__PURE__ */ jsx("p", { className: `font-semibold ${selected === question.answer ? "text-success" : "text-destructive"}`, children: selected === question.answer ? "정답이에요! +1점" : "아쉬워요. 정답을 확인해 보세요. (−1점)" }) })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "flex min-w-0 flex-col gap-4", children: [
        /* @__PURE__ */ jsx("div", { className: "rounded-2xl border border-border bg-card p-4 shadow-[var(--shadow-card)]", children: /* @__PURE__ */ jsx(Scoreboard, { scores, displayName, current: currentPlayer }) }),
        /* @__PURE__ */ jsxs("div", { className: "rounded-2xl border border-border bg-card p-4 shadow-[var(--shadow-card)]", children: [
          /* @__PURE__ */ jsx("h3", { className: "mb-2 text-sm font-bold uppercase tracking-normal text-muted-foreground", children: "현재 차례" }),
          /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-[1fr_2fr_1fr] items-stretch gap-2 px-1 py-2", children: [
            /* @__PURE__ */ jsxs(
              Button,
              {
                variant: "outline",
                type: "button",
                onClick: () => onSelectPlayer(-1),
                "aria-label": `이전 참가자 ${displayName((currentPlayer - 1 + numPlayers) % numPlayers)} 선택`,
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
                className: "animate-in slide-in-from-right-4 fade-in flex items-center justify-center rounded-xl bg-primary/15 px-3 py-3 text-xl font-black text-primary ring-2 ring-primary/40 duration-300",
                children: displayName(currentPlayer)
              },
              `cur-${currentPlayer}-${turnTick}`
            ),
            /* @__PURE__ */ jsxs(
              Button,
              {
                variant: "outline",
                type: "button",
                onClick: () => onSelectPlayer(1),
                "aria-label": `다음 참가자 ${displayName((currentPlayer + 1) % numPlayers)} 선택`,
                className: "flex cursor-pointer items-center justify-center truncate rounded-lg bg-secondary/50 px-2 py-2 text-xs font-semibold text-muted-foreground opacity-70 transition-all hover:bg-secondary hover:opacity-100",
                children: [
                  displayName((currentPlayer + 1) % numPlayers),
                  " →"
                ]
              }
            )
          ] })
        ] }),
        count === Infinity && /* @__PURE__ */ jsxs(Button, { variant: "outline", onClick: onEnd, className: "h-auto w-full rounded-xl py-3", children: [
          /* @__PURE__ */ jsx(Flag, {}),
          " 게임 종료"
        ] })
      ] })
    ] })
  ] }) });
}
function NumberNamesExplorer({ onBack }) {
  const [exp, setExp] = useState(6);
  const [showRules, setShowRules] = useState(false);
  const [showReference, setShowReference] = useState(false);
  const [stepSize, setStepSize] = useState(1);
  const step = useCallback((d) => setExp((e) => moveExponent(e, d, stepSize)), [stepSize]);
  useEffect(() => {
    const onKey = (ev) => {
      if (ev.target?.tagName === "INPUT") return;
      if (ev.key === "ArrowUp") {
        ev.preventDefault();
        step(1);
      }
      if (ev.key === "ArrowDown") {
        ev.preventDefault();
        step(-1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [step]);
  const pn = powerName(exp);
  return /* @__PURE__ */ jsx("div", { className: "min-h-screen bg-background px-3 py-4 md:px-6", children: /* @__PURE__ */ jsxs("div", { className: "mx-auto max-w-6xl space-y-4", children: [
    /* @__PURE__ */ jsx(GameTopBar, { title: "영어 숫자 탐험", onBack }),
    /* @__PURE__ */ jsxs("div", { className: "grid gap-4 md:grid-cols-[240px_minmax(0,1fr)]", children: [
      /* @__PURE__ */ jsx(Timeline, { exp, onChange: setExp, onStep: step, stepSize, onStepSize: setStepSize }),
      /* @__PURE__ */ jsxs("div", { className: "min-w-0 space-y-4", children: [
        /* @__PURE__ */ jsxs("section", { className: "rounded-3xl border border-border bg-card p-5 shadow-sm md:p-8", children: [
          /* @__PURE__ */ jsx("div", { className: "flex flex-wrap items-baseline justify-between gap-2", children: /* @__PURE__ */ jsx("div", { className: "min-w-0 break-all font-mono text-4xl font-bold md:text-6xl", children: /* @__PURE__ */ jsx(PowerNotation, { exp }) }) }),
          /* @__PURE__ */ jsx(NameDisplay, { exp }),
          /* @__PURE__ */ jsx("div", { className: "mt-4 max-h-28 overflow-y-auto break-all rounded-xl border border-border bg-muted/40 px-3 py-2 font-mono text-sm text-muted-foreground", children: groupDigits(pn.digits) })
        ] }),
        /* @__PURE__ */ jsxs(
          Button,
          {
            variant: "outline",
            onClick: () => setShowRules((v) => !v),
            "aria-expanded": showRules,
            className: "inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-border bg-card px-4 py-3 font-bold transition-colors hover:border-primary/50 hover:bg-secondary",
            children: [
              /* @__PURE__ */ jsx(BookOpen, { className: "h-5 w-5" }),
              " 규칙 보기 ",
              showRules ? /* @__PURE__ */ jsx(ChevronUp, { className: "h-4 w-4" }) : /* @__PURE__ */ jsx(ChevronDown, { className: "h-4 w-4" })
            ]
          }
        ),
        showRules && /* @__PURE__ */ jsx(RulesPanel, { exp, onJump: setExp }),
        /* @__PURE__ */ jsxs(
          Button,
          {
            variant: "outline",
            onClick: () => setShowReference((v) => !v),
            "aria-expanded": showReference,
            className: "inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-border bg-card px-4 py-3 font-bold transition-colors hover:border-primary/50 hover:bg-secondary",
            children: [
              /* @__PURE__ */ jsx(Table, { className: "h-5 w-5" }),
              " 단어 구성 참고표 ",
              showReference ? /* @__PURE__ */ jsx(ChevronUp, { className: "h-4 w-4" }) : /* @__PURE__ */ jsx(ChevronDown, { className: "h-4 w-4" })
            ]
          }
        ),
        showReference && /* @__PURE__ */ jsx(ReferencePanel, {})
      ] })
    ] })
  ] }) });
}
function Timeline({ exp, onChange, onStep, stepSize, onStepSize }) {
  const drag = useRef(null);
  const positionRef = useRef(exp);
  const [position, setPosition] = useState(exp);
  const [draft, setDraft] = useState(String(exp));
  const animation = useRef(null);
  const immediate = useRef(false);
  const cancelAnimation = () => {
    if (animation.current !== null) cancelAnimationFrame(animation.current);
    animation.current = null;
  };
  useEffect(() => {
    setDraft(String(exp));
    if (drag.current) return;
    const from = positionRef.current;
    if (immediate.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      immediate.current = false;
      positionRef.current = exp;
      setPosition(exp);
      return;
    }
    const started = performance.now();
    const animate = (now) => {
      const progress = Math.min(1, (now - started) / 280);
      const next = from + (exp - from) * (1 - (1 - progress) ** 3);
      positionRef.current = next;
      setPosition(next);
      animation.current = progress < 1 ? requestAnimationFrame(animate) : null;
    };
    animation.current = requestAnimationFrame(animate);
    return cancelAnimation;
  }, [exp]);
  const commit = () => {
    const value = Number(draft);
    if (draft.trim() && Number.isFinite(value)) {
      cancelAnimation();
      const next = selectExponent(value);
      immediate.current = next !== exp;
      positionRef.current = next;
      setPosition(next);
      onChange(next);
    } else setDraft(String(exp));
  };
  const finishDrag = () => {
    if (!drag.current) return;
    drag.current = null;
    const snapped = selectExponent(positionRef.current);
    positionRef.current = snapped;
    setPosition(snapped);
    onChange(snapped);
  };
  return /* @__PURE__ */ jsxs("aside", { className: "rounded-3xl border border-border bg-card p-4 shadow-sm", children: [
    /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2", children: [
      /* @__PURE__ */ jsx("label", { className: "shrink-0 text-xs font-bold text-muted-foreground", htmlFor: "exp-input", children: "지수로 이동" }),
      /* @__PURE__ */ jsx(Button, { variant: "outline", size: "icon", onClick: () => onChange(selectExponent(exp - 1)), disabled: exp <= MIN_EXP, "aria-label": "지수 1 줄이기", className: "h-8 w-8 shrink-0 rounded-lg", children: /* @__PURE__ */ jsx(Minus, { className: "h-4 w-4" }) }),
      /* @__PURE__ */ jsx(
        "input",
        {
          id: "exp-input",
          type: "text",
          inputMode: "numeric",
          value: draft,
          onChange: (e) => setDraft(e.target.value.replace(/[^0-9]/g, "")),
          onBlur: commit,
          onKeyDown: (e) => e.key === "Enter" && commit(),
          className: "min-w-0 w-full rounded-lg border border-border bg-background px-1 py-1 text-center font-bold"
        }
      ),
      /* @__PURE__ */ jsx(Button, { variant: "outline", size: "icon", onClick: () => onChange(selectExponent(exp + 1)), "aria-label": "지수 1 늘리기", className: "h-8 w-8 shrink-0 rounded-lg", children: /* @__PURE__ */ jsx(Plus, { className: "h-4 w-4" }) })
    ] }),
    /* @__PURE__ */ jsx("div", { className: "mt-3 grid grid-cols-2 gap-1 rounded-lg border border-border p-1", role: "group", "aria-label": "이동 간격", children: [1, 3].map((value) => /* @__PURE__ */ jsxs(
      Button,
      {
        size: "sm",
        variant: stepSize === value ? "default" : "ghost",
        "aria-pressed": stepSize === value,
        onClick: () => onStepSize(value),
        className: "px-1 font-bold",
        children: [
          value,
          "씩 이동"
        ]
      },
      value
    )) }),
    /* @__PURE__ */ jsxs("div", { className: "mt-3 flex flex-col gap-3", children: [
      /* @__PURE__ */ jsx(Button, { variant: "outline", onClick: () => onStep(1), "aria-label": "지수 올리기", className: "w-full rounded-xl", children: /* @__PURE__ */ jsx(ChevronUp, { className: "h-5 w-5" }) }),
      /* @__PURE__ */ jsxs("div", { className: "relative h-[264px] select-none overflow-hidden rounded-xl bg-muted/40 md:h-[440px]", children: [
        /* @__PURE__ */ jsx(
          "div",
          {
            className: "absolute inset-0 cursor-grab touch-none active:cursor-grabbing",
            tabIndex: 0,
            role: "slider",
            "aria-valuemin": MIN_EXP,
            "aria-valuenow": exp,
            "aria-valuetext": `10의 ${exp}제곱`,
            "aria-label": "지수 선택",
            onPointerDown: (e) => {
              cancelAnimation();
              e.currentTarget.setPointerCapture(e.pointerId);
              drag.current = { y: e.clientY, position: positionRef.current };
            },
            onPointerMove: (e) => {
              const start = drag.current;
              if (!start) return;
              const next = Math.max(MIN_EXP, Math.min(Number.MAX_SAFE_INTEGER, start.position + (e.clientY - start.y) / RULER_SPACING));
              positionRef.current = next;
              setPosition(next);
              onChange(selectExponent(next));
            },
            onPointerUp: finishDrag,
            onPointerCancel: finishDrag,
            onLostPointerCapture: finishDrag,
            children: rulerLabels(position).map((value) => /* @__PURE__ */ jsxs(
              "div",
              {
                className: "absolute left-0 right-0 flex h-11 -translate-y-1/2 items-center justify-center gap-2 px-3",
                style: { top: `calc(50% + ${(position - value) * RULER_SPACING}px)` },
                children: [
                  /* @__PURE__ */ jsx("span", { className: `h-px ${value % 3 === 0 ? "w-6 bg-foreground/50" : "w-3 bg-border"}` }),
                  /* @__PURE__ */ jsx(
                    Button,
                    {
                      variant: "ghost",
                      size: "sm",
                      tabIndex: -1,
                      onPointerDown: (e) => e.stopPropagation(),
                      onClick: () => onChange(value),
                      className: `h-11 min-w-0 px-1 font-mono text-2xl font-bold ${value === exp ? "text-primary" : "text-muted-foreground"}`,
                      children: /* @__PURE__ */ jsx(PowerNotation, { exp: value })
                    }
                  )
                ]
              },
              value
            ))
          }
        ),
        /* @__PURE__ */ jsx("div", { "data-ruler-pointer": true, className: "pointer-events-none absolute left-0 right-0 top-1/2 flex h-12 -translate-y-1/2 items-center border-y-2 border-primary bg-primary/10", children: /* @__PURE__ */ jsx("span", { className: "ml-1 text-lg font-black text-primary", children: "▸" }) })
      ] }),
      /* @__PURE__ */ jsx(Button, { variant: "outline", onClick: () => onStep(-1), disabled: exp <= MIN_EXP, "aria-label": "지수 내리기", className: "w-full rounded-xl", children: /* @__PURE__ */ jsx(ChevronDown, { className: "h-5 w-5" }) })
    ] })
  ] });
}
function PowerNotation({ exp }) {
  return /* @__PURE__ */ jsxs("span", { className: "font-mono font-[inherit] tracking-normal", children: [
    "10",
    /* @__PURE__ */ jsx("sup", { className: "text-[0.65em] font-[inherit]", children: exp })
  ] });
}
function NameComponent({ text, role, meaning, changed = false }) {
  return /* @__PURE__ */ jsxs(
    "span",
    {
      className: `inline-grid min-w-0 grid-rows-[auto_1fr] text-center align-top ${changed ? "animate-in fade-in duration-300 motion-reduce:animate-none" : ""}`,
      style: { color: roleColor(role) },
      children: [
        /* @__PURE__ */ jsx("span", { className: "break-words underline decoration-2 underline-offset-[0.18em]", children: text }),
        /* @__PURE__ */ jsx("span", { className: "mt-2 whitespace-normal break-keep font-sans text-xs font-medium leading-snug md:text-sm", children: meaning })
      ]
    }
  );
}
function NameDisplay({ exp }) {
  const pn = powerName(exp);
  const prev = exp > MIN_EXP ? powerName(exp - 1) : null;
  const components = pn.parts.filter((p) => p.role !== "ending" || p.text !== "illion");
  const extended = pn.parts.some((p) => p.text === "illi") || components.map((p) => p.text).join("").length > 16;
  const word = pn.parts.find((p) => p.role === "word");
  const isSingle = exp <= 2;
  const multText = isSingle ? exp === 2 ? "one" : "" : pn.multiplier ?? "one";
  return /* @__PURE__ */ jsxs("div", { className: "mt-6 [container-type:inline-size]", "aria-label": pn.full, children: [
    /* @__PURE__ */ jsx("div", { className: "min-h-16 text-center font-mono text-xl font-bold md:min-h-20 md:text-3xl", children: multText && /* @__PURE__ */ jsx(NameComponent, { text: multText, role: "multiplier", meaning: `${multText === "ten" ? "10" : multText === "one hundred" ? "100" : "1"}을 뜻함` }) }),
    /* @__PURE__ */ jsx("div", { className: "grid grid-cols-[minmax(0,14fr)_minmax(0,9fr)] items-start font-mono text-[clamp(1rem,5.4cqw,3.6rem)] font-black leading-tight", children: word ? /* @__PURE__ */ jsx("div", { className: "col-span-2 text-center", children: /* @__PURE__ */ jsx(NameComponent, { text: word.text, role: "word", meaning: word.meaning, changed: true }, word.text) }) : extended ? /* @__PURE__ */ jsx("div", { className: "col-span-2 flex flex-wrap items-start justify-center gap-x-3 gap-y-4 text-xl md:text-3xl", children: pn.parts.map((part, i) => /* @__PURE__ */ jsx(
      NameComponent,
      {
        text: part.text,
        role: part.role,
        meaning: part.meaning,
        changed: part.text !== prev?.parts[i]?.text
      },
      `${i}-${part.text}`
    )) }) : /* @__PURE__ */ jsxs(Fragment, { children: [
      /* @__PURE__ */ jsx("div", { className: "flex min-w-0 flex-wrap items-start justify-end gap-y-3", children: components.map((part, i) => /* @__PURE__ */ jsx(
        NameComponent,
        {
          text: part.text,
          role: part.role,
          meaning: part.meaning,
          changed: part.text !== prev?.parts[i]?.text
        },
        `${i}-${part.text}`
      )) }),
      /* @__PURE__ */ jsx("div", { className: "min-w-0 text-left", children: /* @__PURE__ */ jsx(NameComponent, { text: "illion", role: "ending", meaning: "큰 수 이름의 어미" }) })
    ] }) }),
    pn.alias && /* @__PURE__ */ jsxs("div", { className: "mt-4 text-center text-sm text-muted-foreground", children: [
      "별명 ",
      /* @__PURE__ */ jsx(NameComponent, { text: pn.alias, role: "word", meaning: "10의 100제곱" })
    ] })
  ] });
}
function ReferencePanel() {
  const columns = [REFERENCE_COLUMNS[2], REFERENCE_COLUMNS[0], REFERENCE_COLUMNS[1], REFERENCE_COLUMNS[3]].filter((column) => column !== void 0);
  const rows = Array.from({ length: 10 }, (_, row) => columns.map((column, col) => col === 0 ? column.entries[row] : row === 0 ? null : column.entries[row - 1]));
  return /* @__PURE__ */ jsxs("section", { className: "rounded-3xl border border-border bg-card p-5 text-xs shadow-sm md:p-6", "aria-label": "단어 구성 참고표", children: [
    /* @__PURE__ */ jsx("div", { className: "overflow-x-auto", children: /* @__PURE__ */ jsxs("table", { className: "w-full min-w-[34rem] border-collapse", children: [
      /* @__PURE__ */ jsx("thead", { children: /* @__PURE__ */ jsx("tr", { children: columns.map((column) => /* @__PURE__ */ jsx("th", { scope: "col", className: "border-b border-l border-border px-3 pb-1.5 text-left first:border-l-0 first:pl-0 align-bottom font-bold last:pr-0", children: /* @__PURE__ */ jsxs("span", { className: "flex items-center gap-1.5", children: [
        /* @__PURE__ */ jsx("span", { "aria-hidden": true, className: "h-2.5 w-2.5 shrink-0 rounded-full", style: { background: roleColor(column.role) } }),
        column.label
      ] }) }, column.label)) }) }),
      /* @__PURE__ */ jsx("tbody", { children: rows.map((cells, row) => /* @__PURE__ */ jsx("tr", { children: cells.map((entry, col) => /* @__PURE__ */ jsx("td", { className: "border-l border-border px-3 py-1 align-top leading-snug first:border-l-0 first:pl-0", children: entry && /* @__PURE__ */ jsxs("span", { className: "flex items-baseline gap-2", children: [
        /* @__PURE__ */ jsx("span", { className: "w-8 shrink-0 whitespace-nowrap text-right tabular-nums text-muted-foreground", children: entry[1] }),
        /* @__PURE__ */ jsx("span", { className: "min-w-0 break-words font-mono font-semibold", style: { color: roleColor(columns[col].role) }, children: entry[0] })
      ] }) }, columns[col].label)) }, row)) })
    ] }) }),
    /* @__PURE__ */ jsx("div", { className: "mt-4 space-y-1 border-t border-border pt-3 leading-relaxed", children: REFERENCE_NOTES.map((note) => /* @__PURE__ */ jsxs("div", { className: "flex flex-wrap items-baseline gap-x-2 gap-y-1", children: [
      /* @__PURE__ */ jsxs("span", { className: "inline-flex items-center gap-1.5 font-bold", children: [
        /* @__PURE__ */ jsx("span", { "aria-hidden": true, className: "h-2.5 w-2.5 shrink-0 rounded-full", style: { background: roleColor(note.role) } }),
        note.label
      ] }),
      note.entries.map(([text, meaning]) => /* @__PURE__ */ jsxs("span", { className: "min-w-0 break-words", children: [
        /* @__PURE__ */ jsx("span", { className: "font-mono font-semibold", style: { color: roleColor(note.role) }, children: text }),
        " ",
        /* @__PURE__ */ jsx("span", { className: "text-muted-foreground", children: meaning })
      ] }, text))
    ] }, note.label)) })
  ] });
}
function Colored({ parts }) {
  return /* @__PURE__ */ jsx("span", { className: "break-all font-mono font-bold", children: parts.map((p, i) => /* @__PURE__ */ jsx("span", { style: { color: roleColor(p.role) }, children: p.text }, i)) });
}
function RulesPanel({ exp, onJump }) {
  const pn = powerName(exp);
  const r = exp % 3;
  const groupExp = exp - r;
  const multKo = r === 0 ? "1" : r === 1 ? "10" : "100";
  return /* @__PURE__ */ jsxs("section", { className: "space-y-4 rounded-3xl border border-border bg-card p-5 text-sm leading-relaxed shadow-sm md:p-6", children: [
    exp <= 2 && /* @__PURE__ */ jsx("p", { children: pn.special }),
    exp >= 3 && /* @__PURE__ */ jsxs("div", { className: "rounded-2xl bg-muted/50 p-4", children: [
      /* @__PURE__ */ jsx("div", { className: "font-bold", children: "① 세 자리씩 묶어요" }),
      /* @__PURE__ */ jsxs("p", { className: "mt-1", children: [
        "영어는 0을 ",
        /* @__PURE__ */ jsx("b", { children: "세 개씩" }),
        " 묶어서 새 이름을 붙여요. ",
        /* @__PURE__ */ jsx(PowerNotation, { exp }),
        " = ",
        /* @__PURE__ */ jsx("b", { children: multKo }),
        " × ",
        /* @__PURE__ */ jsx(PowerNotation, { exp: groupExp }),
        " → ",
        /* @__PURE__ */ jsx("span", { className: "font-mono font-semibold", children: pn.full })
      ] }),
      /* @__PURE__ */ jsxs("p", { className: "mt-1 text-muted-foreground", children: [
        "그래서 지수를 1씩 올리면 ",
        /* @__PURE__ */ jsx("span", { className: "font-mono", children: "one → ten → one hundred" }),
        " 가 반복되고, 3번마다 이름이 바뀌어요."
      ] })
    ] }),
    exp >= 3 && exp < 6 && /* @__PURE__ */ jsxs("p", { children: [
      pn.special,
      " (thousand = 10³)"
    ] }),
    pn.illionN !== null && /* @__PURE__ */ jsxs("div", { className: "rounded-2xl bg-muted/50 p-4", children: [
      /* @__PURE__ */ jsx("div", { className: "font-bold", children: '② -illion 앞의 조각은 "몇 번째" 를 뜻해요' }),
      /* @__PURE__ */ jsxs("p", { className: "mt-1", children: [
        /* @__PURE__ */ jsx(Colored, { parts: pn.parts }),
        " = ",
        /* @__PURE__ */ jsx("b", { children: pn.illionN }),
        "번째 -illion"
      ] }),
      /* @__PURE__ */ jsx("div", { className: "mt-2 flex flex-wrap gap-x-3 gap-y-1", children: pn.parts.filter((p) => p.role !== "ending").map((p, i) => /* @__PURE__ */ jsxs("span", { style: { color: roleColor(p.role) }, children: [
        p.text,
        ": ",
        p.meaning
      ] }, i)) }),
      /* @__PURE__ */ jsxs("p", { className: "mt-1", children: [
        "n번째 -illion = 10",
        /* @__PURE__ */ jsx("sup", { children: "3n+3" }),
        " → 3×",
        pn.illionN,
        "+3 = ",
        /* @__PURE__ */ jsx("b", { children: groupExp })
      ] }),
      /* @__PURE__ */ jsx("p", { className: "mt-1 text-muted-foreground", children: "Conway–Wechsler 규칙은 일의 자리 → 십의 자리 → 백의 자리 순서예요. 이어지는 어근에 따라 tre → tres, se → ses / sex, septe → septen / septem, nove → noven / novem으로 바뀌며, 각 묶음의 마지막 모음은 어미 앞에서 빠져요." }),
      /* @__PURE__ */ jsx("p", { className: "mt-1 text-muted-foreground", children: "순번이 1,000 이상이면 세 자리씩 묶어 -illi-로 연결해요. 0인 묶음은 nilli로 남겨 자리값을 보존해요." })
    ] }),
    pn.alias && /* @__PURE__ */ jsxs("p", { className: "rounded-2xl bg-muted/50 p-4", children: [
      "10¹⁰⁰은 ",
      /* @__PURE__ */ jsx("b", { children: "ten duotrigintillion" }),
      "이고, 특별히 ",
      /* @__PURE__ */ jsx("b", { children: "googol" }),
      "이라는 별명이 있어요. googol은 -illion 규칙과 상관없는 이름이에요."
    ] }),
    pn.illionN !== null && /* @__PURE__ */ jsxs("div", { children: [
      /* @__PURE__ */ jsx("div", { className: "mb-2 font-bold", children: "③ 이웃한 이름과 비교해 보세요 (바뀐 조각을 찾아봐요)" }),
      /* @__PURE__ */ jsx("div", { className: "grid gap-1.5", children: [-2, -1, 0, 1, 2].map((d) => {
        const n = (pn.illionN ?? 0) + d;
        const ex = 3 * n + 3;
        if (n < 1 || !Number.isSafeInteger(ex)) return null;
        return /* @__PURE__ */ jsxs(
          Button,
          {
            variant: "outline",
            onClick: () => onJump(ex),
            className: `grid grid-cols-[4rem_minmax(0,1fr)_3rem] items-center gap-2 rounded-xl border px-3 py-1.5 text-left transition-colors ${d === 0 ? "border-primary bg-primary/10" : "border-border hover:bg-secondary"}`,
            children: [
              /* @__PURE__ */ jsx("span", { className: "text-muted-foreground", children: /* @__PURE__ */ jsx(PowerNotation, { exp: ex }) }),
              /* @__PURE__ */ jsx("span", { className: "min-w-0", title: illionName(n), children: /* @__PURE__ */ jsx(Colored, { parts: illionParts(n) }) }),
              /* @__PURE__ */ jsxs("span", { className: "text-right text-xs text-muted-foreground", children: [
                n,
                "번째"
              ] })
            ]
          },
          n
        );
      }) })
    ] })
  ] });
}
