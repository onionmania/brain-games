import { Fragment, jsx, jsxs } from "../../vendor/react.js";
import { createFileRoute } from "../shims/router.js";
import { useEffect, useMemo, useRef, useState } from "../../vendor/react.js";
import { Bell, Check, Eye, Lock, Plus, SkipForward, X } from "../shims/lucide.js";
import { GameTopBar, progressLabel } from "../components/GameTopBar.js";
import { HowToPlay } from "../components/HowToPlay.js";
import { secretCodeDemo } from "../components/demos/secret-code.js";
import { Counter, PlayerNameInputs } from "../components/PlayerSetup.js";
import { ResultScreen } from "../components/ResultScreen.js";
import { Scoreboard } from "../components/Scoreboard.js";
import { CountPicker, PLAYER_HINT, StartButton, ToggleRow, optionClass, sectionLabelClass } from "../components/SetupUI.js";
import { CodeCardFace, ConditionText, PICK_COLOR } from "../components/SecretCodeCard.js";
import { playClear, playCorrect, playTick, playWrong } from "../lib/sfx.js";
import { SECRET_DIFFICULTIES, checkEach, isAnswer, makePuzzle } from "../lib/secret-code.js";
export const Route = createFileRoute("/secret-code")({
  head: () => ({
    meta: [
      { title: "비밀 코드 — 두뇌 활동 게임" },
      { name: "description", content: "조건을 모두 만족하는 카드를 찾아 알파벳 비밀 코드를 맞혀 보세요." },
      { property: "og:title", content: "비밀 코드 — 두뇌 활동 게임" },
      { property: "og:description", content: "숫자·색·도형 조건을 모두 만족하는 카드를 찾는 추리 게임." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" }
    ]
  }),
  component: SecretCodeGame
});
const ANSWER_SECONDS = 10;
const STEP_PRESETS = [15, 30, 60];
const BOARD_COLS = { 12: [4, 6], 16: [4, 8], 20: [5, 7], 26: [6, 9] };
function SecretCodeGame() {
  const [phase, setPhase] = useState("setup");
  const [numPlayers, setNumPlayers] = useState(1);
  const [names, setNames] = useState([]);
  const [revealMode, setRevealMode] = useState("all");
  const [stepSec, setStepSec] = useState(30);
  const [numProblems, setNumProblems] = useState(5);
  const [diff, setDiff] = useState("easy");
  const [answerTimer, setAnswerTimer] = useState(true);
  const [wrongMode, setWrongMode] = useState("lock");
  const [puzzle, setPuzzle] = useState(null);
  const [round, setRound] = useState(1);
  const [scores, setScores] = useState([]);
  const [solvedCount, setSolvedCount] = useState([]);
  const [status, setStatus] = useState("thinking");
  const [shown, setShown] = useState(0);
  const [stepLeft, setStepLeft] = useState(0);
  const [answering, setAnswering] = useState(null);
  const [ansLeft, setAnsLeft] = useState(ANSWER_SECONDS);
  const [picked, setPicked] = useState([]);
  const [locked, setLocked] = useState([]);
  const [fails, setFails] = useState(null);
  const [lastWinner, setLastWinner] = useState(null);
  const [banner, setBanner] = useState(null);
  const bannerTimer = useRef(void 0);
  const solo = numPlayers === 1;
  const total = puzzle?.conditions.length ?? 0;
  const pick = puzzle?.answer.length ?? 4;
  const cfg = SECRET_DIFFICULTIES.find((d) => d.key === diff);
  const displayName = (i) => names[i]?.trim() || `참가자 ${i + 1}`;
  const flash = (ok, text) => {
    setBanner({ ok, text });
    window.clearTimeout(bannerTimer.current);
    bannerTimer.current = window.setTimeout(() => setBanner(null), 1600);
  };
  const loadPuzzle = () => {
    const p = makePuzzle(diff);
    setPuzzle(p);
    setStatus("thinking");
    setShown(revealMode === "all" ? p.conditions.length : 1);
    setStepLeft(stepSec);
    setAnswering(solo ? 0 : null);
    setPicked([]);
    setLocked([]);
    setFails(null);
    setLastWinner(null);
  };
  const startGame = () => {
    setScores(Array.from({ length: numPlayers }, () => 0));
    setSolvedCount(Array.from({ length: numPlayers }, () => 0));
    setRound(1);
    setPhase("playing");
    loadPuzzle();
  };
  const nextProblem = () => {
    if (numProblems !== Infinity && round >= numProblems) {
      playClear();
      setPhase("result");
      return;
    }
    setRound((r) => r + 1);
    loadPuzzle();
  };
  useEffect(() => {
    if (phase !== "playing" || revealMode !== "step" || status !== "thinking" || shown >= total) return;
    if (!solo && answering !== null) return;
    const id = window.setInterval(() => setStepLeft((s) => s - 1), 1e3);
    return () => window.clearInterval(id);
  }, [phase, revealMode, status, shown, total, answering, solo]);
  useEffect(() => {
    if (stepLeft > 0 || phase !== "playing" || revealMode !== "step") return;
    if (shown < total) setShown((n) => n + 1);
    setStepLeft(stepSec);
  }, [stepLeft]);
  const answerTimed = answerTimer && !solo;
  useEffect(() => {
    if (phase !== "playing" || status !== "answering" || !answerTimed) return;
    const id = window.setInterval(() => setAnsLeft((s) => s - 1), 1e3);
    return () => window.clearInterval(id);
  }, [phase, status, answerTimed]);
  const submitRef = useRef(() => {
  });
  useEffect(() => {
    if (status !== "answering" || !answerTimed) return;
    if (ansLeft <= 3 && ansLeft > 0) playTick();
    if (ansLeft <= 0) submitRef.current(true);
  }, [ansLeft, status, answerTimed]);
  const buzz = (player) => {
    if (status !== "thinking" || locked.includes(player)) return;
    setAnswering(player);
    setPicked([]);
    setFails(null);
    setAnsLeft(ANSWER_SECONDS);
    setStatus("answering");
  };
  const cancelBuzz = () => {
    if (status !== "answering") return;
    setAnswering(null);
    setPicked([]);
    setStatus("thinking");
  };
  const toggleCard = (i) => {
    if (!puzzle) return;
    const canPick = solo ? status === "thinking" : status === "answering";
    if (!canPick) {
      if (!solo && status === "thinking") flash(false, "먼저 답할 모둠의 버저를 눌러 주세요");
      return;
    }
    setFails(null);
    setPicked((p) => p.includes(i) ? p.filter((x) => x !== i) : p.length >= pick ? p : [...p, i]);
  };
  const submit = (timeout = false) => {
    if (!puzzle || answering === null) return;
    const player = answering;
    if (!timeout && picked.length !== pick) return;
    const ok = !timeout && isAnswer(puzzle, picked);
    if (ok) {
      const bonus = revealMode === "step" ? total - shown : 0;
      const gain = 1 + bonus;
      playCorrect();
      setScores((s) => s.map((v, i) => i === player ? v + gain : v));
      setSolvedCount((s) => s.map((v, i) => i === player ? v + 1 : v));
      setLastWinner({ player, gain });
      setShown(total);
      setStatus("solved");
      flash(true, `정답! ${puzzle.code}  +${gain}점`);
      return;
    }
    playWrong();
    const visibleFails = timeout || picked.length !== pick ? null : checkEach(puzzle, picked).map((ok2, i) => i < shown ? !ok2 : false);
    setFails(visibleFails);
    flash(false, timeout ? `시간 초과! ${solo ? "" : displayName(player)}` : "오답이에요");
    if (solo) {
      if (wrongMode === "lock") {
        setStatus("revealed");
        setShown(total);
      } else {
        setPicked([]);
      }
      return;
    }
    const nextLocked = wrongMode === "lock" ? [...locked, player] : locked;
    setLocked(nextLocked);
    setAnswering(null);
    setPicked([]);
    if (nextLocked.length >= numPlayers) {
      setStatus("revealed");
      setShown(total);
    } else {
      setStatus("thinking");
    }
  };
  submitRef.current = submit;
  const revealAnswer = () => {
    setStatus("revealed");
    setShown(total);
    setAnswering(solo ? 0 : null);
    setPicked([]);
    setFails(null);
  };
  const answerSet = useMemo(() => new Set(puzzle?.answer ?? []), [puzzle]);
  const done = status === "solved" || status === "revealed";
  const sortedPicked = [...picked].sort((a, b) => a - b);
  const slots = done && puzzle ? puzzle.answer : sortedPicked;
  if (phase === "setup") {
    return /* @__PURE__ */ jsx("div", { className: "min-h-screen bg-background", children: /* @__PURE__ */ jsxs("div", { className: "mx-auto max-w-3xl px-4 py-6 md:py-10", children: [
      /* @__PURE__ */ jsx(GameTopBar, { title: "비밀 코드", setup: true }),
      /* @__PURE__ */ jsxs("div", { className: "setup-boxed mt-8 space-y-4", children: [
        /* @__PURE__ */ jsxs(HowToPlay, { demo: secretCodeDemo, children: [
          "알파벳·숫자·색·도형이 그려진 카드 중에서 ",
          /* @__PURE__ */ jsx("b", { children: "화면의 조건을 모두 만족하는 카드" }),
          '를 찾아보세요. 찾은 카드의 알파벳을 순서대로 늘어놓은 것이 비밀 코드예요. 숫자는 알파벳 순서와 같아요(A=1, B=2 … Z=26). "첫 번째 카드"처럼 순서를 말하는 조건은, 정답 카드들을 알파벳이 빠른 순서(A→Z, 숫자가 작은 쪽이 앞)로 늘어놓았을 때의 순서예요. 답이 떠오르면 버저를 누르고 10초 안에 카드를 말해요. 틀리면 그 문제에서는 다시 도전할 수 없어요.'
        ] }),
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx(Counter, { label: "참가자(모둠) 수", value: numPlayers, min: 1, max: 8, onChange: setNumPlayers }),
          /* @__PURE__ */ jsx("p", { className: "mt-2 text-xs text-muted-foreground", children: PLAYER_HINT }),
          /* @__PURE__ */ jsx(PlayerNameInputs, { count: numPlayers, names, onChange: setNames })
        ] }),
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("label", { className: sectionLabelClass, children: "게임 모드" }),
          /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-2 gap-2", children: [
            /* @__PURE__ */ jsxs("button", { type: "button", onClick: () => setRevealMode("all"), className: optionClass(revealMode === "all"), children: [
              /* @__PURE__ */ jsx("div", { children: "조건 한 번에 공개" }),
              /* @__PURE__ */ jsx("div", { className: "mt-0.5 text-[11px] font-medium text-muted-foreground", children: "처음부터 조건이 모두 보여요 · 정답 +1점" })
            ] }),
            /* @__PURE__ */ jsxs("button", { type: "button", onClick: () => setRevealMode("step"), className: optionClass(revealMode === "step"), children: [
              /* @__PURE__ */ jsx("div", { children: "조건 하나씩 공개" }),
              /* @__PURE__ */ jsx("div", { className: "mt-0.5 text-[11px] font-medium text-muted-foreground", children: "일찍 맞히면 숨은 조건 수만큼 보너스" })
            ] })
          ] }),
          revealMode === "step" && /* @__PURE__ */ jsxs("div", { className: "mt-3", children: [
            /* @__PURE__ */ jsx("p", { className: "mb-2 text-xs font-semibold text-muted-foreground", children: "다음 조건이 열리는 간격" }),
            /* @__PURE__ */ jsx("div", { className: "grid grid-cols-3 gap-2", children: STEP_PRESETS.map((s) => /* @__PURE__ */ jsxs("button", { type: "button", onClick: () => setStepSec(s), className: optionClass(stepSec === s), children: [
              s,
              "초"
            ] }, s)) })
          ] })
        ] }),
        /* @__PURE__ */ jsx("div", { children: /* @__PURE__ */ jsx(CountPicker, { value: numProblems, onChange: setNumProblems }) }),
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("label", { className: sectionLabelClass, children: "난이도" }),
          /* @__PURE__ */ jsx("div", { className: "grid grid-cols-2 gap-2 md:grid-cols-4", children: SECRET_DIFFICULTIES.map((d) => /* @__PURE__ */ jsxs("button", { type: "button", onClick: () => setDiff(d.key), className: optionClass(diff === d.key), children: [
            /* @__PURE__ */ jsx("div", { children: d.label }),
            /* @__PURE__ */ jsxs("div", { className: "mt-0.5 text-[11px] font-medium text-muted-foreground", children: [
              "카드 ",
              d.cards,
              "장 · ",
              d.pick,
              "장 찾기"
            ] })
          ] }, d.key)) }),
          /* @__PURE__ */ jsxs("p", { className: "mt-2 text-xs text-muted-foreground", children: [
            diff === "beginner" && "합·색·도형처럼 쉬운 조건만 나와요. 색과 도형은 4가지씩이에요.",
            diff === "easy" && "홀수 개수 조건이 더해져요.",
            diff === "normal" && "'두 번째 카드' 같은 순서 조건과 숫자 차이 조건이 나와요.",
            diff === "hard" && "A부터 Z까지 26장 전부, '판 전체에서 가장 적은 색' 같은 꼬인 조건까지 나와요."
          ] })
        ] }),
        numPlayers > 1 && /* @__PURE__ */ jsx("div", { className: "grid gap-3 sm:grid-cols-2", children: /* @__PURE__ */ jsx(ToggleRow, { label: "답 말하기 10초 제한", desc: "버저를 누른 모둠은 10초 안에 카드를 골라야 해요.", checked: answerTimer, onChange: setAnswerTimer }) }),
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("label", { className: sectionLabelClass, children: "오답 처리 방식" }),
          /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-2 gap-2", children: [
            /* @__PURE__ */ jsxs("button", { type: "button", onClick: () => setWrongMode("lock"), className: optionClass(wrongMode === "lock"), children: [
              /* @__PURE__ */ jsx("div", { children: "도전 기회 잃기" }),
              /* @__PURE__ */ jsxs("div", { className: "mt-0.5 text-[11px] font-medium text-muted-foreground", children: [
                "방송 규칙 · ",
                solo ? "틀리면 정답 공개" : "그 문제는 다른 모둠만 도전"
              ] })
            ] }),
            /* @__PURE__ */ jsxs("button", { type: "button", onClick: () => setWrongMode("retry"), className: optionClass(wrongMode === "retry"), children: [
              /* @__PURE__ */ jsx("div", { children: "다시 도전" }),
              /* @__PURE__ */ jsx("div", { className: "mt-0.5 text-[11px] font-medium text-muted-foreground", children: "틀려도 같은 문제에 또 도전" })
            ] })
          ] })
        ] }),
        /* @__PURE__ */ jsx(StartButton, { onClick: startGame })
      ] })
    ] }) });
  }
  if (phase === "result") {
    return /* @__PURE__ */ jsx(
      ResultScreen,
      {
        title: "비밀 코드",
        scores,
        displayName,
        onNewGame: () => setPhase("setup"),
        detail: (i) => `맞힌 코드 ${solvedCount[i] ?? 0}개`
      }
    );
  }
  if (!puzzle) return null;
  const [colsSm, colsLg] = BOARD_COLS[puzzle.cards.length] ?? [6, 8];
  return /* @__PURE__ */ jsx("div", { className: "min-h-screen bg-background text-foreground", children: /* @__PURE__ */ jsxs("div", { className: "mx-auto max-w-[1680px] px-3 py-4 sm:px-4 md:py-6", children: [
    /* @__PURE__ */ jsx(GameTopBar, { title: "비밀 코드", onBack: () => setPhase("setup"), onEnd: () => setPhase("result") }),
    banner && /* @__PURE__ */ jsx("div", { className: "pointer-events-none fixed inset-x-0 top-6 z-50 flex justify-center px-4", children: /* @__PURE__ */ jsx("div", { className: `animate-fade-in rounded-2xl px-6 py-3 text-lg font-black shadow-xl ${banner.ok ? "bg-success text-background" : "bg-destructive text-destructive-foreground"}`, children: banner.text }) }),
    /* @__PURE__ */ jsxs("div", { className: "mt-4 grid gap-4 lg:grid-cols-[minmax(0,1fr)_360px]", children: [
      /* @__PURE__ */ jsxs("div", { className: "space-y-4", children: [
        /* @__PURE__ */ jsx("div", { className: "rounded-2xl border border-border bg-[#1d1a2b] p-3 shadow-sm sm:p-4", children: /* @__PURE__ */ jsx(
          "div",
          {
            className: "grid gap-1.5 sm:gap-2 grid-cols-[repeat(var(--cm),minmax(0,1fr))] sm:grid-cols-[repeat(var(--cl),minmax(0,1fr))]",
            style: { ["--cm"]: colsSm, ["--cl"]: colsLg },
            children: puzzle.cards.map((card, i) => {
              const sel = !done && picked.includes(i);
              const isAns = done && answerSet.has(i);
              const dim = done && !isAns;
              return /* @__PURE__ */ jsxs(
                "button",
                {
                  type: "button",
                  onClick: () => toggleCard(i),
                  "aria-label": `${card.letter} ${card.num}`,
                  "aria-pressed": sel,
                  "data-card": card.letter,
                  className: `relative cursor-pointer transition-transform duration-150 ${sel ? "-translate-y-1" : ""} ${!done ? "hover:-translate-y-0.5" : ""}`,
                  children: [
                    /* @__PURE__ */ jsx(CodeCardFace, { card, dim, ring: sel || isAns ? PICK_COLOR : void 0 }),
                    sel && /* @__PURE__ */ jsx("span", { className: "absolute -right-1.5 -top-1.5 flex h-6 w-6 items-center justify-center rounded-full text-xs font-black text-white shadow", style: { background: PICK_COLOR }, children: /* @__PURE__ */ jsx(Check, { className: "h-4 w-4" }) })
                  ]
                },
                card.letter
              );
            })
          }
        ) }),
        /* @__PURE__ */ jsxs("div", { className: "rounded-2xl border border-border bg-card p-4 shadow-sm", children: [
          /* @__PURE__ */ jsxs("div", { className: "mb-3 flex items-center justify-between gap-2 border-b border-border pb-2", children: [
            /* @__PURE__ */ jsxs("p", { className: "text-sm font-bold text-muted-foreground", children: [
              "조건을 모두 만족하는 ",
              pick,
              "글자 코드"
            ] }),
            revealMode === "step" && shown < total && !done && /* @__PURE__ */ jsxs("span", { className: "shrink-0 rounded-full bg-secondary px-2.5 py-1 text-xs font-bold tabular-nums", children: [
              "다음 조건 ",
              stepLeft,
              "초"
            ] })
          ] }),
          /* @__PURE__ */ jsx("ol", { className: "space-y-2", children: puzzle.conditions.map((c, i) => {
            const visible = i < shown;
            const fail = fails?.[i];
            return /* @__PURE__ */ jsxs(
              "li",
              {
                className: `flex items-start gap-3 rounded-xl px-3 py-2.5 text-base font-semibold leading-snug sm:text-lg ${fail ? "bg-destructive/10 ring-1 ring-destructive/40" : "bg-secondary/40"}`,
                children: [
                  /* @__PURE__ */ jsx("span", { className: "mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-border text-xs font-black text-muted-foreground", children: i + 1 }),
                  /* @__PURE__ */ jsx("span", { className: "min-w-0 flex-1 break-keep", children: visible ? /* @__PURE__ */ jsx(ConditionText, { pieces: c.text }) : /* @__PURE__ */ jsxs("span", { className: "inline-flex items-center gap-1.5 text-muted-foreground", children: [
                    /* @__PURE__ */ jsx(Lock, { className: "h-4 w-4" }),
                    " 아직 숨겨진 조건"
                  ] }) }),
                  fail && /* @__PURE__ */ jsx(X, { className: "mt-0.5 h-5 w-5 shrink-0 text-destructive", "aria-label": "맞지 않는 조건" })
                ]
              },
              i
            );
          }) }),
          puzzle.conditions.slice(0, shown).some((c) => c.text.some((t) => typeof t === "string" && t.includes("번째 카드"))) && /* @__PURE__ */ jsx("p", { className: "mt-2 rounded-lg bg-primary/10 px-3 py-2 text-sm font-bold text-foreground", children: "💡 “N번째 카드”는 정답 카드들을 알파벳이 빠른 순서(A→Z, 숫자가 작은 쪽이 앞)로 늘어놓았을 때의 순서예요." }),
          fails && fails.some(Boolean) && /* @__PURE__ */ jsx("p", { className: "mt-2 text-xs font-semibold text-destructive", children: "✗ 표시는 방금 고른 카드가 맞지 않는 조건이에요." })
        ] })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "space-y-4", children: [
        /* @__PURE__ */ jsxs("div", { className: "rounded-2xl border border-border bg-card p-4 shadow-sm", children: [
          /* @__PURE__ */ jsxs("div", { className: "mb-2 flex items-center justify-between gap-2", children: [
            /* @__PURE__ */ jsx("p", { className: "text-sm font-extrabold", children: done ? "정답 코드" : "고른 카드" }),
            status === "answering" && answerTimed && /* @__PURE__ */ jsxs("span", { className: `rounded-full px-2.5 py-1 text-sm font-black tabular-nums ${ansLeft <= 3 ? "bg-destructive text-destructive-foreground" : "bg-primary/15 text-primary"}`, children: [
              Math.max(0, ansLeft),
              "초"
            ] })
          ] }),
          /* @__PURE__ */ jsx("div", { className: "flex justify-center gap-2", children: Array.from({ length: pick }, (_, k) => {
            const idx = slots[k];
            const letter = idx !== void 0 ? puzzle.cards[idx].letter : "";
            return /* @__PURE__ */ jsx(
              "span",
              {
                className: `flex h-14 w-12 items-center justify-center rounded-xl border-2 text-3xl font-black ${letter ? "text-foreground" : "border-dashed border-border text-muted-foreground"}`,
                style: { fontFamily: "Georgia, 'Times New Roman', serif", ...letter ? { borderColor: PICK_COLOR, background: "rgba(255,122,26,0.12)" } : {} },
                children: letter || "?"
              },
              k
            );
          }) }),
          status === "solved" && lastWinner && /* @__PURE__ */ jsxs("p", { className: "mt-3 text-center text-sm font-bold text-success", children: [
            solo ? "" : `${displayName(lastWinner.player)} `,
            "정답! +",
            lastWinner.gain,
            "점"
          ] }),
          status === "revealed" && /* @__PURE__ */ jsx("p", { className: "mt-3 text-center text-sm font-bold text-muted-foreground", children: "정답을 공개했어요" }),
          !done && /* @__PURE__ */ jsxs("div", { className: "mt-3 grid gap-2", children: [
            (solo || status === "answering") && /* @__PURE__ */ jsxs(
              "button",
              {
                type: "button",
                onClick: () => submit(false),
                disabled: picked.length !== pick,
                className: "inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-primary px-3 py-3 text-base font-black text-primary-foreground shadow-sm transition-all hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40",
                children: [
                  /* @__PURE__ */ jsx(Check, { className: "h-5 w-5" }),
                  " ",
                  picked.length === pick ? "정답 확인" : `카드 ${pick - picked.length}장 더 고르기`
                ]
              }
            ),
            !solo && status === "answering" && /* @__PURE__ */ jsx("button", { type: "button", onClick: cancelBuzz, className: "cursor-pointer rounded-xl border border-border bg-background px-3 py-2 text-sm font-bold transition-all hover:bg-secondary", children: "취소 (버저 다시 받기)" })
          ] }),
          done && /* @__PURE__ */ jsxs(
            "button",
            {
              type: "button",
              onClick: nextProblem,
              className: "mt-3 inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-primary px-3 py-3 text-base font-black text-primary-foreground shadow-sm transition-all hover:brightness-110",
              children: [
                /* @__PURE__ */ jsx(SkipForward, { className: "h-5 w-5" }),
                " ",
                numProblems !== Infinity && round >= numProblems ? "결과 보기" : "다음 문제"
              ]
            }
          )
        ] }),
        !solo && !done && /* @__PURE__ */ jsxs("div", { className: "rounded-2xl border border-border bg-card p-4 shadow-sm", children: [
          /* @__PURE__ */ jsx("p", { className: "mb-2 text-sm font-extrabold", children: "버저" }),
          /* @__PURE__ */ jsx("p", { className: "mb-3 text-xs text-muted-foreground", children: status === "answering" && answering !== null ? /* @__PURE__ */ jsxs(Fragment, { children: [
            /* @__PURE__ */ jsx("b", { className: "text-primary", children: displayName(answering) }),
            "이(가) 답하는 중 — 말하는 카드 ",
            pick,
            "장을 눌러 주세요."
          ] }) : "먼저 손을 든 모둠을 누르세요." }),
          /* @__PURE__ */ jsx("div", { className: "grid grid-cols-2 gap-2", children: Array.from({ length: numPlayers }, (_, i) => {
            const isLocked = locked.includes(i);
            const active = answering === i && status === "answering";
            return /* @__PURE__ */ jsxs(
              "button",
              {
                type: "button",
                onClick: () => buzz(i),
                disabled: isLocked || status === "answering",
                className: `inline-flex min-w-0 cursor-pointer items-center justify-center gap-1.5 rounded-xl border-2 px-2 py-3 text-sm font-black transition-all disabled:cursor-not-allowed ${active ? "border-primary bg-primary text-primary-foreground" : isLocked ? "border-border bg-muted text-muted-foreground line-through opacity-60" : "border-amber-400/70 bg-amber-400/15 hover:-translate-y-0.5 hover:shadow-md disabled:opacity-50"}`,
                children: [
                  isLocked ? /* @__PURE__ */ jsx(Lock, { className: "h-4 w-4 shrink-0" }) : /* @__PURE__ */ jsx(Bell, { className: "h-4 w-4 shrink-0" }),
                  /* @__PURE__ */ jsx("span", { className: "truncate", children: displayName(i) })
                ]
              },
              i
            );
          }) })
        ] }),
        /* @__PURE__ */ jsx("div", { className: "rounded-2xl border border-border bg-card p-4 shadow-sm", children: /* @__PURE__ */ jsx(Scoreboard, { scores, displayName, current: status === "answering" ? answering : null, progress: progressLabel(round, numProblems, "문제") }) }),
        !done && /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-2 gap-2", children: [
          revealMode === "step" && shown < total && /* @__PURE__ */ jsxs("button", { type: "button", onClick: () => {
            setShown((n) => n + 1);
            setStepLeft(stepSec);
          }, className: "col-span-2 inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-border bg-card px-3 py-2 text-sm font-bold shadow-sm transition-all hover:bg-secondary", children: [
            /* @__PURE__ */ jsx(Plus, { className: "h-4 w-4" }),
            " 조건 하나 더 열기"
          ] }),
          /* @__PURE__ */ jsxs("button", { type: "button", onClick: revealAnswer, className: "inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-border bg-card px-3 py-2 text-sm font-bold shadow-sm transition-all hover:bg-secondary", children: [
            /* @__PURE__ */ jsx(Eye, { className: "h-4 w-4" }),
            " 정답 보기"
          ] }),
          /* @__PURE__ */ jsxs("button", { type: "button", onClick: nextProblem, className: "inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-border bg-card px-3 py-2 text-sm font-bold shadow-sm transition-all hover:bg-secondary", children: [
            /* @__PURE__ */ jsx(SkipForward, { className: "h-4 w-4" }),
            " 건너뛰기"
          ] })
        ] }),
        cfg && /* @__PURE__ */ jsxs("p", { className: "text-center text-xs text-muted-foreground", children: [
          cfg.label,
          " · 카드 ",
          cfg.cards,
          "장 중 ",
          cfg.pick,
          "장"
        ] })
      ] })
    ] })
  ] }) });
}
