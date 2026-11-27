import { jsx, jsxs } from "../../vendor/react.js";
import { CountPicker } from "../components/SetupUI.js";
import { Scoreboard } from "../components/Scoreboard.js";
import { Counter, nameGridCls } from "../components/PlayerSetup.js";
import { createFileRoute } from "../shims/router.js";
import { useEffect, useMemo, useRef, useState } from "../../vendor/react.js";
import { Play, Check, Minus, Plus, Eye, X } from "../shims/lucide.js";
import { ResultScreen } from "../components/ResultScreen.js";
import { GameTopBar, progressLabel } from "../components/GameTopBar.js";
import { HowToPlay } from "../components/HowToPlay.js";
import { generateProblem, explainSteps } from "../lib/mystery-sign.js";
export const Route = createFileRoute("/mystery-sign")({
  head: () => ({
    meta: [
      { title: "미스터리 사인 — 두뇌 활동 게임" },
      { name: "description", content: "숨겨진 기호의 규칙을 힌트로 추리해 보세요." },
      { property: "og:title", content: "미스터리 사인 — 두뇌 활동 게임" },
      { property: "og:description", content: "숨겨진 기호의 규칙을 힌트로 추리해 보세요." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" }
    ]
  }),
  component: MysterySign
});
const LEVELS = [
  { v: "intro", label: "입문", desc: "1-step 사칙연산", points: 1 },
  { v: "easy", label: "쉬움", desc: "단순 변형·자릿수 결합", points: 1 },
  { v: "normal", label: "보통", desc: "2단계 계산·수학적 성질", points: 2 },
  { v: "hard", label: "어려움", desc: "고급 추론", points: 3 }
];
function MysterySign() {
  const [phase, setPhase] = useState("setup");
  const [numPlayers, setNumPlayers] = useState(1);
  const [level, setLevel] = useState("intro");
  const [numProblems, setNumProblems] = useState(10);
  const [scoreMode, setScoreMode] = useState("manual");
  const [initialHint, setInitialHint] = useState(true);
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
  const [rule, setRule] = useState(null);
  const [target, setTarget] = useState([0, 0]);
  const [hints, setHints] = useState([]);
  const [manualHintCount, setManualHintCount] = useState(0);
  const [hintA, setHintA] = useState("");
  const [hintB, setHintB] = useState("");
  const [answer, setAnswer] = useState("");
  const [solved, setSolved] = useState(false);
  const [awarded, setAwarded] = useState(/* @__PURE__ */ new Set());
  const [scores, setScores] = useState([]);
  const [history, setHistory] = useState([]);
  const [flash, setFlash] = useState(null);
  const [wrongShake, setWrongShake] = useState(false);
  const [explainModal, setExplainModal] = useState(null);
  const historyRef = useRef(null);
  useEffect(() => {
    if (historyRef.current) historyRef.current.scrollTop = historyRef.current.scrollHeight;
  }, [history]);
  const displayName = (i) => playerNames[i]?.trim() || `참가자 ${i + 1}`;
  const potentialPoints = useMemo(() => {
    if (scoreMode === "manual") return LEVELS.find((l) => l.v === level)?.points ?? 1;
    const n = Math.max(1, manualHintCount);
    return Math.max(1, 6 - n);
  }, [scoreMode, level, manualHintCount]);
  const [currentPlayer, setCurrentPlayer] = useState(0);
  const [usedRuleIds, setUsedRuleIds] = useState([]);
  const loadProblem = (initial) => {
    const exclude = initial ? [] : usedRuleIds;
    const prob = generateProblem(level, exclude);
    setRule(prob.rule);
    setUsedRuleIds((prev) => initial ? [prob.rule.id] : [...prev, prob.rule.id]);
    setTarget(prob.target);
    setHints(initialHint ? prob.seedHints : []);
    setManualHintCount(0);
    setHintA("");
    setHintB("");
    setAnswer("");
    setSolved(false);
    setAwarded(/* @__PURE__ */ new Set());
    setExplainModal(null);
    if (initial) setProblem(1);
  };
  const startGame = () => {
    loadProblem(true);
    setScores(Array.from({ length: numPlayers }, () => 0));
    setHistory([]);
    setPhase("playing");
  };
  const showBig = (title, sub, kind) => {
    setFlash({ title, sub, kind });
    setTimeout(() => setFlash(null), 1500);
  };
  const addHint = () => {
    if (!rule) return;
    const a = parseInt(hintA, 10);
    const b = parseInt(hintB, 10);
    if (Number.isNaN(a) || Number.isNaN(b)) return;
    const result = rule.fn(a, b);
    if (result === null || !Number.isFinite(result)) {
      showBig("힌트 불가", "이 조합은 규칙 적용 불가", "bad");
      return;
    }
    setHints((h) => [...h, { a, b, result }]);
    setManualHintCount((c) => c + 1);
    setHintA("");
    setHintB("");
  };
  const submitAnswer = () => {
    if (!rule || solved) return;
    const guess = parseInt(answer, 10);
    if (Number.isNaN(guess)) return;
    const correct = rule.fn(target[0], target[1]);
    if (guess === correct) {
      setSolved(true);
      setFlash(null);
      setExplainModal({ open: true, kind: "correct" });
      if (scoreMode === "auto") {
        const pts = potentialPoints;
        setScores((s) => s.map((v, i) => i === currentPlayer ? v + pts : v));
        setAwarded((prev) => new Set(prev).add(currentPlayer));
        setHistory((h) => [
          ...h,
          { problem, player: currentPlayer, input: `? = ${guess}`, result: "correct", delta: pts }
        ]);
      }
    } else {
      setWrongShake(true);
      setTimeout(() => setWrongShake(false), 500);
      showBig("오답!", "다시 생각해 보세요", "bad");
      setScores((s) => s.map((v, i) => i === currentPlayer ? Math.max(0, v - 1) : v));
      setHistory((h) => [
        ...h,
        { problem, player: currentPlayer, input: `? = ${guess}`, result: "wrong", delta: -1 }
      ]);
      setAnswer("");
    }
  };
  const revealAnswer = () => {
    if (!rule || solved) return;
    const correct = rule.fn(target[0], target[1]);
    setAnswer(String(correct ?? ""));
    setSolved(true);
    setExplainModal({ open: true, kind: "reveal" });
  };
  const award = (playerIdx) => {
    if (!rule || !solved || awarded.has(playerIdx)) return;
    setScores((s) => s.map((v, i) => i === playerIdx ? v + potentialPoints : v));
    setAwarded((prev) => new Set(prev).add(playerIdx));
    setHistory((h) => [
      ...h,
      { problem, player: playerIdx, input: `? = ${rule.fn(target[0], target[1])}`, result: "correct", delta: potentialPoints }
    ]);
  };
  const adjustScore = (playerIdx, delta) => {
    setScores((s) => s.map((v, i) => i === playerIdx ? Math.max(0, v + delta) : v));
  };
  const nextProblem = () => {
    if (!rule) return;
    if (numProblems !== Infinity && problem >= numProblems) {
      setPhase("finished");
      return;
    }
    loadProblem(false);
    setProblem((n) => n + 1);
  };
  if (phase === "setup") {
    return /* @__PURE__ */ jsx("div", { className: "min-h-screen bg-background", children: /* @__PURE__ */ jsxs("div", { className: "mx-auto max-w-3xl px-4 py-6 md:py-10", children: [
      /* @__PURE__ */ jsx(GameTopBar, { title: "미스터리 사인 — 게임 설정" }),
      /* @__PURE__ */ jsxs("div", { className: "setup-boxed mt-8 space-y-4", children: [
        /* @__PURE__ */ jsx(HowToPlay, { children: "숫자를 직접 입력하여 힌트를 수집하고, 미스터리 기호(?) 뒤에 숨겨진 비밀 규칙을 추리하여 최종 문제를 맞혀 보세요!" }),
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx(Counter, { label: "참가자 수", value: numPlayers, min: 1, max: 8, onChange: setNumPlayers }),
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
          /* @__PURE__ */ jsx("div", { className: "grid grid-cols-2 gap-2 md:grid-cols-4", children: LEVELS.map((d) => /* @__PURE__ */ jsxs(
            "button",
            {
              onClick: () => setLevel(d.v),
              className: "cursor-pointer rounded-xl border-2 px-3 py-3 text-sm font-bold transition-all hover:-translate-y-0.5 hover:shadow-md " + (level === d.v ? "border-primary bg-primary/10 ring-2 ring-primary/40" : "border-border bg-background/40"),
              children: [
                /* @__PURE__ */ jsx("div", { children: d.label }),
                /* @__PURE__ */ jsx("div", { className: "mt-0.5 text-[11px] font-medium text-muted-foreground", children: d.desc })
              ]
            },
            d.v
          )) })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between gap-3 rounded-xl border border-border bg-background/40 p-3", children: [
          /* @__PURE__ */ jsxs("div", { className: "min-w-0", children: [
            /* @__PURE__ */ jsx("label", { className: "text-sm font-semibold", children: "초기 힌트 제공" }),
            /* @__PURE__ */ jsx("p", { className: "mt-0.5 text-xs text-muted-foreground", children: "켜두면 힌트 2개가 기본 제공됩니다 (차등 점수 감점에 포함되지 않음)." })
          ] }),
          /* @__PURE__ */ jsx(
            "button",
            {
              onClick: () => setInitialHint((v) => !v),
              className: "relative flex h-7 w-14 shrink-0 cursor-pointer items-center rounded-full border px-0.5 transition-all " + (initialHint ? "justify-end border-primary bg-primary/30" : "justify-start border-border bg-secondary"),
              "aria-pressed": initialHint,
              children: /* @__PURE__ */ jsx("span", { className: "block h-6 w-6 rounded-full shadow transition-all " + (initialHint ? "bg-primary" : "bg-muted-foreground/60") })
            }
          )
        ] }),
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("label", { className: "mb-2 block text-sm font-semibold", children: "점수 모드" }),
          /* @__PURE__ */ jsx("div", { className: "grid grid-cols-2 gap-2", children: [
            { v: "manual", label: "수동 점수 모드", desc: "순위표 +/− 버튼으로 자유롭게 조정" },
            { v: "auto", label: "차등 점수 모드", desc: "힌트 수에 따라 자동 감점·오답 −1" }
          ].map((s) => /* @__PURE__ */ jsxs(
            "button",
            {
              onClick: () => setScoreMode(s.v),
              className: "cursor-pointer rounded-xl border-2 px-3 py-3 text-sm font-bold transition-all hover:-translate-y-0.5 hover:shadow-md " + (scoreMode === s.v ? "border-primary bg-primary/10 ring-2 ring-primary/40" : "border-border bg-background/40"),
              children: [
                /* @__PURE__ */ jsx("div", { children: s.label }),
                /* @__PURE__ */ jsx("div", { className: "mt-0.5 text-[11px] font-medium text-muted-foreground", children: s.desc })
              ]
            },
            s.v
          )) }),
          /* @__PURE__ */ jsxs("p", { className: "mt-2 text-xs text-muted-foreground", children: [
            /* @__PURE__ */ jsx("b", { children: "차등 점수 규칙:" }),
            " 힌트 1개→5점 · 2개→4점 · 3개→3점 · 4개→2점 · 5개 이상→1점. 오답 시 ",
            /* @__PURE__ */ jsx("b", { children: "−1점" }),
            ". 자동 제공되는 초기 힌트는 감점 대상이 아니며, 직접 요청한 힌트만 계산됩니다."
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
    return /* @__PURE__ */ jsx(ResultScreen, { title: "미스터리 사인", scores, displayName, onNewGame: () => setPhase("setup") });
  }
  if (!rule) return null;
  const correctAnswer = rule.fn(target[0], target[1]);
  return /* @__PURE__ */ jsxs("div", { className: "min-h-screen bg-background", children: [
    /* @__PURE__ */ jsxs("div", { className: "mx-auto max-w-6xl px-4 py-6 md:py-8", children: [
      /* @__PURE__ */ jsx(
        GameTopBar,
        {
          title: "미스터리 사인",
          onBack: () => setPhase("setup"),
          onEnd: () => setPhase("finished")
        }
      ),
      /* @__PURE__ */ jsxs("div", { className: "mt-6 grid gap-5 lg:grid-cols-[1.5fr_1fr]", children: [
        /* @__PURE__ */ jsxs("div", { className: "relative rounded-3xl border border-border bg-card p-5 shadow-[var(--shadow-card)] md:p-7", children: [
          /* @__PURE__ */ jsx("div", { className: "overflow-hidden rounded-2xl border border-primary/30 bg-gradient-to-br from-primary/10 to-accent/10 px-4 py-10 text-center", children: /* @__PURE__ */ jsxs(
            "div",
            {
              className: "flex flex-nowrap items-center justify-center gap-2 whitespace-nowrap font-black tabular-nums text-foreground md:gap-4",
              style: {
                fontFamily: "'Pretendard Variable', Pretendard, system-ui, sans-serif",
                fontSize: "clamp(1.75rem, 7vw, 5.5rem)",
                lineHeight: 1
              },
              children: [
                /* @__PURE__ */ jsx("span", { children: target[0] }),
                /* @__PURE__ */ jsx("span", { className: "rounded-xl border-2 border-dashed border-primary bg-primary/15 px-3 py-1 text-primary", children: "?" }),
                /* @__PURE__ */ jsx("span", { children: target[1] }),
                /* @__PURE__ */ jsx("span", { className: "text-muted-foreground", children: "=" }),
                /* @__PURE__ */ jsx("span", { className: "min-w-[2ch] rounded-xl border-2 px-3 py-1 " + (solved ? "border-emerald-500 bg-emerald-500/10 text-emerald-600" : "border-border bg-background/50 text-muted-foreground"), children: solved ? correctAnswer : "?" })
              ]
            }
          ) }),
          /* @__PURE__ */ jsxs("div", { className: "mt-6", children: [
            /* @__PURE__ */ jsx("div", { className: "mb-3 flex items-center justify-between text-base font-bold text-muted-foreground", children: /* @__PURE__ */ jsxs("span", { children: [
              "힌트 기록 (",
              hints.length,
              ")"
            ] }) }),
            hints.length === 0 ? /* @__PURE__ */ jsxs("p", { className: "rounded-xl border border-dashed border-border bg-background/30 px-4 py-8 text-center text-base text-muted-foreground", children: [
              "아직 힌트가 없어요. 오른쪽 ",
              /* @__PURE__ */ jsx("b", { children: "힌트 탐색기" }),
              "에서 두 수를 입력해 규칙을 탐색해 보세요."
            ] }) : /* @__PURE__ */ jsx("div", { className: "grid gap-2 grid-cols-2", children: hints.map((h, i) => /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2 rounded-xl border border-border/60 bg-background/40 px-3 py-3 font-black tabular-nums text-foreground", style: { fontSize: "clamp(1rem, 2.6vw, 1.75rem)", wordBreak: "break-all" }, children: [
              /* @__PURE__ */ jsxs("span", { className: "shrink-0 text-xs font-bold text-muted-foreground", children: [
                "#",
                i + 1
              ] }),
              /* @__PURE__ */ jsx("span", { children: h.a }),
              /* @__PURE__ */ jsx("span", { className: "text-accent", children: "?" }),
              /* @__PURE__ */ jsx("span", { children: h.b }),
              /* @__PURE__ */ jsx("span", { className: "text-muted-foreground", children: "=" }),
              /* @__PURE__ */ jsx("span", { className: "text-primary", children: h.result })
            ] }, i)) })
          ] }),
          flash && /* @__PURE__ */ jsx("div", { className: "pointer-events-none absolute inset-0 z-30 flex items-center justify-center px-4", children: /* @__PURE__ */ jsxs("div", { className: "animate-in fade-in zoom-in-95 rounded-3xl border border-white/50 bg-white/85 px-14 py-10 text-center shadow-[0_20px_60px_-10px_rgba(0,0,0,0.55)]", style: { backdropFilter: "blur(14px)" }, children: [
            /* @__PURE__ */ jsx("div", { className: "text-5xl font-black text-slate-900 md:text-6xl", children: flash.title }),
            /* @__PURE__ */ jsx("div", { className: "mt-3 whitespace-pre-line text-2xl font-extrabold md:text-3xl " + (flash.kind === "ok" ? "text-emerald-600" : "text-rose-600"), children: flash.sub })
          ] }) })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "flex flex-col gap-4", children: [
          /* @__PURE__ */ jsx("div", { className: "rounded-3xl border border-border bg-card p-4 shadow-[var(--shadow-card)] md:p-5", children: /* @__PURE__ */ jsx(Scoreboard, { scores, displayName, progress: progressLabel(problem, numProblems, "문제") }) }),
          /* @__PURE__ */ jsxs("div", { className: "rounded-3xl border border-border bg-card p-4 shadow-[var(--shadow-card)] md:p-5", children: [
            /* @__PURE__ */ jsx("h3", { className: "mb-3 text-sm font-bold uppercase tracking-wider text-muted-foreground", children: "참가자 점수 조정" }),
            /* @__PURE__ */ jsx("div", { className: "space-y-1.5", children: scores.map((_, playerIdx) => {
              const locked = awarded.has(playerIdx);
              const isCurrent = playerIdx === currentPlayer;
              return /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2 rounded-lg px-3 py-2 text-sm " + (isCurrent ? "bg-primary/15 ring-2 ring-primary/40" : "bg-secondary/40"), children: [
                /* @__PURE__ */ jsx(
                  "button",
                  {
                    onClick: () => setCurrentPlayer(playerIdx),
                    className: "flex-1 truncate text-left font-semibold hover:text-primary",
                    title: "현재 참가자 선택",
                    children: displayName(playerIdx)
                  }
                ),
                scoreMode === "auto" && /* @__PURE__ */ jsxs(
                  "button",
                  {
                    onClick: () => award(playerIdx),
                    disabled: !solved || locked,
                    title: locked ? "이미 획득함" : solved ? "점수 획득" : `현재 획득 가능: ${potentialPoints}점 (정답 후 활성화)`,
                    className: "inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-xs font-black transition-all " + (solved && !locked ? "cursor-pointer border-primary/50 bg-primary/10 text-primary hover:-translate-y-0.5 hover:shadow-md" : "cursor-not-allowed border-border/60 bg-background/40 text-muted-foreground opacity-80"),
                    children: [
                      "+",
                      potentialPoints
                    ]
                  }
                ),
                /* @__PURE__ */ jsx("button", { onClick: () => adjustScore(playerIdx, -1), className: "inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md border border-border bg-background/60 hover:bg-destructive/20", "aria-label": "점수 감소", children: /* @__PURE__ */ jsx(Minus, { className: "h-3.5 w-3.5" }) }),
                /* @__PURE__ */ jsx("button", { onClick: () => adjustScore(playerIdx, 1), className: "inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md border border-border bg-background/60 hover:bg-success/20", "aria-label": "점수 증가", children: /* @__PURE__ */ jsx(Plus, { className: "h-3.5 w-3.5" }) })
              ] }, playerIdx);
            }) })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "rounded-3xl border border-border bg-card p-4 shadow-[var(--shadow-card)] md:p-5", children: [
            /* @__PURE__ */ jsx("div", { className: "mb-3 flex items-center gap-1.5 text-sm font-bold text-foreground", children: "힌트 탐색기" }),
            /* @__PURE__ */ jsxs("div", { className: "flex flex-wrap items-center justify-center gap-2 text-2xl font-black", children: [
              /* @__PURE__ */ jsx("input", { type: "number", value: hintA, onChange: (e) => setHintA(e.target.value), placeholder: "A", className: "w-20 rounded-xl border-2 border-border bg-card px-2 py-2 text-center font-black tabular-nums outline-none focus:border-primary" }),
              /* @__PURE__ */ jsx("span", { className: "rounded-lg border-2 border-dashed border-accent bg-accent/10 px-3 py-1 text-accent", children: "?" }),
              /* @__PURE__ */ jsx("input", { type: "number", value: hintB, onChange: (e) => setHintB(e.target.value), placeholder: "B", className: "w-20 rounded-xl border-2 border-border bg-card px-2 py-2 text-center font-black tabular-nums outline-none focus:border-primary" }),
              /* @__PURE__ */ jsx("button", { onClick: addHint, disabled: hintA === "" || hintB === "", className: "cursor-pointer rounded-xl bg-accent px-4 py-2 text-sm font-extrabold text-accent-foreground transition-all hover:-translate-y-0.5 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-40", children: "힌트 확인" })
            ] })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "rounded-3xl border-2 p-4 shadow-[var(--shadow-card)] md:p-5 " + (solved ? "border-emerald-500/50 bg-emerald-500/5" : "border-primary/40 bg-primary/5") + (wrongShake ? " animate-pulse" : ""), children: [
            /* @__PURE__ */ jsxs("div", { className: "mb-2 flex items-center justify-between text-sm font-bold text-foreground", children: [
              /* @__PURE__ */ jsx("span", { children: "최종 정답 제출" }),
              scoreMode === "auto" && /* @__PURE__ */ jsxs("span", { className: "text-xs font-bold text-primary", children: [
                "현재: ",
                displayName(currentPlayer)
              ] })
            ] }),
            /* @__PURE__ */ jsxs("div", { className: "flex flex-wrap items-center gap-2", children: [
              /* @__PURE__ */ jsx("input", { type: "number", value: answer, onChange: (e) => setAnswer(e.target.value), onKeyDown: (e) => {
                if (e.key === "Enter") submitAnswer();
              }, disabled: solved, placeholder: "정답", className: "flex-1 min-w-[6rem] rounded-xl border-2 border-border bg-card px-4 py-2.5 text-lg font-black tabular-nums outline-none focus:border-primary disabled:opacity-60" }),
              /* @__PURE__ */ jsxs("button", { onClick: submitAnswer, disabled: solved || answer === "", className: "cursor-pointer rounded-xl bg-primary px-4 py-2.5 font-extrabold text-primary-foreground transition-all hover:-translate-y-0.5 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-40", children: [
                /* @__PURE__ */ jsx(Check, { className: "mr-1 inline h-4 w-4" }),
                " 제출"
              ] })
            ] }),
            /* @__PURE__ */ jsxs("div", { className: "mt-2 flex flex-wrap gap-2", children: [
              /* @__PURE__ */ jsxs("button", { onClick: revealAnswer, disabled: solved, className: "flex-1 cursor-pointer rounded-xl border border-border bg-card px-3 py-2 text-xs font-bold transition-all hover:-translate-y-0.5 hover:shadow-md disabled:opacity-40", children: [
                /* @__PURE__ */ jsx(Eye, { className: "mr-1 inline h-3.5 w-3.5" }),
                " 정답 확인"
              ] }),
              /* @__PURE__ */ jsx("button", { onClick: nextProblem, className: "flex-1 cursor-pointer rounded-xl border border-border bg-card px-3 py-2 text-xs font-bold transition-all hover:-translate-y-0.5 hover:shadow-md", children: "다음 문제" })
            ] }),
            solved && /* @__PURE__ */ jsx(
              "button",
              {
                onClick: () => setExplainModal({ open: true, kind: "reveal" }),
                className: "mt-3 w-full cursor-pointer rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-xs font-bold text-emerald-700 transition-all hover:bg-emerald-500/15 dark:text-emerald-400",
                children: "규칙 설명 다시 보기"
              }
            )
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "rounded-3xl border border-border bg-card p-4 shadow-[var(--shadow-card)] md:p-5", children: [
            /* @__PURE__ */ jsx("h3", { className: "mb-2 text-sm font-bold uppercase tracking-wider text-muted-foreground", children: "기록" }),
            /* @__PURE__ */ jsxs("div", { ref: historyRef, className: "max-h-56 overflow-y-auto pr-1", children: [
              history.length === 0 && /* @__PURE__ */ jsx("p", { className: "text-xs text-muted-foreground", children: "아직 기록이 없어요." }),
              /* @__PURE__ */ jsx("div", { className: "space-y-1", children: history.map((h, i) => {
                const resultText = h.result === "correct" ? "정답" : "오답";
                const resultClass = h.result === "correct" ? "text-emerald-600" : "text-rose-600";
                return /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-[48px_72px_1fr_40px_44px] items-center gap-2 rounded-md border border-border/60 bg-background/40 px-2.5 py-1.5 text-xs text-foreground", children: [
                  /* @__PURE__ */ jsxs("span", { className: "font-bold tabular-nums", children: [
                    h.problem,
                    "번"
                  ] }),
                  /* @__PURE__ */ jsx("span", { className: "truncate font-bold", children: h.player < 0 ? "—" : displayName(h.player) }),
                  /* @__PURE__ */ jsx("span", { className: "truncate font-bold tabular-nums", children: h.input }),
                  /* @__PURE__ */ jsx("span", { className: "font-black " + resultClass, children: resultText }),
                  /* @__PURE__ */ jsx("span", { className: "text-right font-black tabular-nums " + (h.delta > 0 ? "text-emerald-600" : h.delta < 0 ? "text-rose-600" : "text-muted-foreground"), children: h.delta > 0 ? `+${h.delta}` : h.delta < 0 ? `${h.delta}` : "—" })
                ] }, i);
              }) })
            ] })
          ] })
        ] })
      ] })
    ] }),
    explainModal?.open && rule && /* @__PURE__ */ jsx("div", { className: "fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4", children: /* @__PURE__ */ jsxs("div", { className: "w-full max-w-lg rounded-2xl border border-border bg-card p-6 shadow-2xl", children: [
      /* @__PURE__ */ jsxs("div", { className: "mb-4 flex items-center justify-between", children: [
        /* @__PURE__ */ jsx("h3", { className: "text-lg font-extrabold text-foreground", children: explainModal.kind === "correct" ? "🎉 정답입니다!" : "정답 공개" }),
        /* @__PURE__ */ jsx(
          "button",
          {
            onClick: () => setExplainModal(null),
            "aria-label": "닫기",
            className: "cursor-pointer rounded-md p-1 text-muted-foreground hover:bg-secondary hover:text-foreground",
            children: /* @__PURE__ */ jsx(X, { className: "h-5 w-5" })
          }
        )
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "rounded-xl border border-primary/30 bg-primary/10 p-4 text-center", children: [
        /* @__PURE__ */ jsx("div", { className: "text-xs font-bold uppercase tracking-widest text-muted-foreground", children: "이번 문제" }),
        /* @__PURE__ */ jsxs("div", { className: "mt-1 text-2xl font-black tabular-nums text-foreground md:text-3xl", children: [
          target[0],
          " ",
          /* @__PURE__ */ jsx("span", { className: "text-primary", children: "?" }),
          " ",
          target[1],
          " = ",
          /* @__PURE__ */ jsx("span", { className: "text-emerald-600", children: correctAnswer })
        ] })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "mt-4 rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-4", children: [
        /* @__PURE__ */ jsx("div", { className: "text-xs font-bold uppercase tracking-widest text-emerald-700 dark:text-emerald-400", children: "숨겨진 규칙 (?)" }),
        /* @__PURE__ */ jsx("div", { className: "mt-1 text-base font-extrabold leading-relaxed text-foreground md:text-lg", children: rule.description }),
        /* @__PURE__ */ jsxs("div", { className: "mt-3 rounded-lg border border-primary/30 bg-primary/5 px-3 py-2 font-mono text-sm font-black tabular-nums text-foreground", children: [
          "이번 문제 계산: ",
          explainSteps(rule, target[0], target[1])
        ] })
      ] }),
      /* @__PURE__ */ jsx(
        "button",
        {
          onClick: () => setExplainModal(null),
          className: "mt-5 w-full cursor-pointer rounded-xl bg-primary px-4 py-3 font-extrabold text-primary-foreground transition-all hover:-translate-y-0.5 hover:shadow-lg",
          children: "닫기"
        }
      )
    ] }) })
  ] });
}
