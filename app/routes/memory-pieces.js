import { Fragment, jsx, jsxs } from "../../vendor/react.js";
import { Scoreboard, ProgressChip } from "../components/Scoreboard.js";
import { playCorrect, playWrong } from "../lib/sfx.js";
import { StartButton, optionClass, sectionLabelClass, PLAYER_HINT, CountPicker } from "../components/SetupUI.js";
import { createFileRoute } from "../shims/router.js";
import { useEffect, useRef, useState } from "../../vendor/react.js";
import { Check, ChevronRight, Eye, Heart, Play, Timer, Trophy, X } from "../shims/lucide.js";
import { ResultScreen } from "../components/ResultScreen.js";
import { GameTopBar } from "../components/GameTopBar.js";
import { HowToPlay } from "../components/HowToPlay.js";
import { memoryPiecesDemo } from "../components/demos/memory-pieces.js";
import { Counter, PlayerNameInputs } from "../components/PlayerSetup.js";
import { MemorySceneView, cropAround } from "../components/MemorySceneView.js";
import { DIFFICULTIES, PLACES, makeQuestions, makeScene, pickQuestions } from "../lib/memory-scene.js";
export const Route = createFileRoute("/memory-pieces")({
  head: () => ({
    meta: [
      { title: "기억의 조각 — 두뇌 활동 게임" },
      { name: "description", content: "복잡한 그림을 외운 뒤, 그림을 보지 않고 퀴즈를 맞혀 보세요." },
      { property: "og:title", content: "기억의 조각 — 두뇌 활동 게임" },
      { property: "og:description", content: "그림을 외우고 기억만으로 푸는 퀴즈." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" }
    ]
  }),
  component: MemoryPiecesGame
});
const MEETING_TIMES = [0, 15, 30, 60];
const Q_TIMES = [0, 15, 30, 60];
const CHOICE_COUNTS = [4, 5, 6];
const HEARTS = [0, 3, 5];
const CIRCLED = ["①", "②", "③", "④", "⑤", "⑥"];
const timeLabel = (s) => s === 0 ? "없음" : s < 60 ? `${s}초` : `${s / 60}분`;
function useCountdown(active, seconds, onDone, resetKey) {
  const [left, setLeft] = useState(seconds);
  const done = useRef(onDone);
  done.current = onDone;
  useEffect(() => {
    setLeft(seconds);
    if (!active || seconds <= 0) return;
    const end = Date.now() + seconds * 1e3;
    const t = setInterval(() => {
      const l = Math.max(0, Math.ceil((end - Date.now()) / 1e3));
      setLeft(l);
      if (l <= 0) {
        clearInterval(t);
        done.current();
      }
    }, 200);
    return () => clearInterval(t);
  }, [active, seconds, resetKey]);
  return left;
}
function TimeBar({ left, total, label }) {
  const pct = total > 0 ? left / total * 100 : 0;
  const m = Math.floor(left / 60);
  const s = left % 60;
  return /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-3", children: [
    /* @__PURE__ */ jsx(Timer, { className: "h-5 w-5 shrink-0 text-primary" }),
    /* @__PURE__ */ jsx("div", { className: "h-3 flex-1 overflow-hidden rounded-full bg-secondary", children: /* @__PURE__ */ jsx("div", { className: "h-full rounded-full transition-all duration-200 " + (left <= 10 ? "bg-destructive" : "bg-primary"), style: { width: `${pct}%` } }) }),
    /* @__PURE__ */ jsxs("span", { className: "w-24 shrink-0 text-right text-sm font-extrabold tabular-nums", children: [
      label,
      " ",
      m > 0 ? `${m}:${String(s).padStart(2, "0")}` : `${s}초`
    ] })
  ] });
}
function MemoryPiecesGame() {
  const [phase, setPhase] = useState("setup");
  const [mode, setMode] = useState("together");
  const [numPlayers, setNumPlayers] = useState(1);
  const [playerNames, setPlayerNames] = useState([""]);
  const [numQuestions, setNumQuestions] = useState(10);
  const [difficulty, setDifficulty] = useState(1);
  const [viewTime, setViewTime] = useState(120);
  const [placeKey, setPlaceKey] = useState("random");
  const [lastPlace, setLastPlace] = useState(null);
  const [meetingTime, setMeetingTime] = useState(0);
  const [qTime, setQTime] = useState(0);
  const [choiceCount, setChoiceCount] = useState(4);
  const [heartsSetting, setHeartsSetting] = useState(3);
  useEffect(() => {
    setPlayerNames((prev) => {
      const next = [...prev];
      while (next.length < numPlayers) next.push("");
      next.length = numPlayers;
      return next;
    });
  }, [numPlayers]);
  const solo = mode === "solo";
  const players = solo ? 1 : numPlayers;
  const displayName = (i) => solo ? "나" : playerNames[i]?.trim() || `참가자 ${i + 1}`;
  const [scene, setScene] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [qIndex, setQIndex] = useState(0);
  const [picture, setPicture] = useState(1);
  const [revealed, setRevealed] = useState(false);
  const [removed, setRemoved] = useState([]);
  const [chosen, setChosen] = useState(null);
  const [scores, setScores] = useState([]);
  const [awarded, setAwarded] = useState(/* @__PURE__ */ new Set());
  const [hearts, setHearts] = useState(0);
  const [picCorrect, setPicCorrect] = useState(0);
  const [totalAsked, setTotalAsked] = useState(0);
  const [totalCorrect, setTotalCorrect] = useState(0);
  const [showPeek, setShowPeek] = useState(true);
  const q = questions[qIndex];
  const newPicture = () => {
    const key = placeKey === "random" ? (() => {
      const pool = PLACES.map((p) => p.key).filter((k) => k !== lastPlace);
      return pool[Math.floor(Math.random() * pool.length)];
    })() : placeKey;
    setLastPlace(key);
    const sc = makeScene(difficulty, key);
    const all = makeQuestions(sc, choiceCount);
    setScene(sc);
    setQuestions(pickQuestions(all, Number.isFinite(numQuestions) ? numQuestions : all.length));
    setQIndex(0);
    setRevealed(false);
    setRemoved([]);
    setChosen(null);
    setAwarded(/* @__PURE__ */ new Set());
    setPicCorrect(0);
    setShowPeek(true);
    setPhase("memorize");
  };
  const startGame = () => {
    setScores(Array(players).fill(0));
    setPicture(1);
    setHearts(solo ? heartsSetting : 0);
    setTotalAsked(0);
    setTotalCorrect(0);
    newPicture();
  };
  const toQuiz = () => setPhase(meetingTime > 0 && phase === "memorize" ? "meeting" : "quiz");
  const reveal = () => {
    if (revealed) return;
    setRevealed(true);
    setTotalAsked((n) => n + 1);
  };
  const nextQuestion = () => {
    if (solo && heartsSetting > 0 && hearts <= 0) {
      setPhase("finished");
      return;
    }
    if (qIndex + 1 >= questions.length) {
      setPhase("pictureDone");
      return;
    }
    setQIndex((i) => i + 1);
    setRevealed(false);
    setRemoved([]);
    setChosen(null);
    setAwarded(/* @__PURE__ */ new Set());
  };
  const choose = (c) => {
    if (!q || revealed || removed.includes(c)) return;
    setChosen(c);
    if (c === q.answer) {
      playCorrect();
      setScores((s) => [s[0] + 1]);
      setPicCorrect((n) => n + 1);
      setTotalCorrect((n) => n + 1);
      reveal();
      return;
    }
    playWrong();
    if (heartsSetting > 0) {
      const left = hearts - 1;
      setHearts(left);
      if (left <= 0) reveal();
      else setRemoved((r) => [...r, c]);
    } else reveal();
  };
  const toggleAward = (i) => {
    const has = awarded.has(i);
    const n = new Set(awarded);
    if (has) n.delete(i);
    else n.add(i);
    setAwarded(n);
    setScores((s) => s.map((v, j) => j === i ? v + (has ? -1 : 1) : v));
  };
  const memLeft = useCountdown(phase === "memorize", viewTime, () => setPhase(meetingTime > 0 ? "meeting" : "quiz"), scene);
  const meetLeft = useCountdown(phase === "meeting", meetingTime, () => setPhase("quiz"), scene);
  const qLeft = useCountdown(phase === "quiz" && !revealed && qTime > 0, qTime, () => {
    if (solo && heartsSetting > 0) setHearts((h) => h - 1);
    reveal();
  }, `${qIndex}-${picture}`);
  if (phase === "setup") {
    return /* @__PURE__ */ jsx("div", { className: "min-h-screen bg-background", children: /* @__PURE__ */ jsxs("div", { className: "mx-auto max-w-3xl px-4 py-6 md:py-10", children: [
      /* @__PURE__ */ jsx(GameTopBar, { title: "기억의 조각", setup: true }),
      /* @__PURE__ */ jsxs("div", { className: "setup-boxed mt-8 space-y-4", children: [
        /* @__PURE__ */ jsxs(HowToPlay, { demo: memoryPiecesDemo, children: [
          "사람과 물건이 가득한 그림을 정해진 시간 동안 ",
          /* @__PURE__ */ jsx("b", { children: "외운 뒤" }),
          ", 그림을 보지 않고 퀴즈를 풀어요. 오른손·왼손은 ",
          /* @__PURE__ */ jsx("b", { children: "그림 속 인물 기준" }),
          "이에요. 정면을 보는 사람의 오른손은 화면에서 왼쪽에 있어요."
        ] }),
        /* @__PURE__ */ jsx("div", { children: !solo ? /* @__PURE__ */ jsxs(Fragment, { children: [
          /* @__PURE__ */ jsx(Counter, { label: "참가자(모둠) 수", value: numPlayers, min: 1, max: 8, onChange: setNumPlayers }),
          /* @__PURE__ */ jsx("p", { className: "mt-2 text-xs text-muted-foreground", children: PLAYER_HINT }),
          /* @__PURE__ */ jsx(PlayerNameInputs, { count: numPlayers, names: playerNames, onChange: setPlayerNames })
        ] }) : /* @__PURE__ */ jsxs(Fragment, { children: [
          /* @__PURE__ */ jsx("label", { className: sectionLabelClass, children: "참가자 수" }),
          /* @__PURE__ */ jsx("p", { className: "rounded-xl border border-border bg-background/40 px-3 py-3 text-sm text-muted-foreground", children: "혼자 풀기 모드는 1명이 직접 보기를 눌러 풀어요." })
        ] }) }),
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("label", { className: sectionLabelClass, children: "게임 모드" }),
          /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-2 gap-2", children: [
            /* @__PURE__ */ jsxs("button", { type: "button", onClick: () => setMode("together"), className: optionClass(mode === "together"), children: [
              /* @__PURE__ */ jsx("div", { children: "함께 보기" }),
              /* @__PURE__ */ jsx("div", { className: "mt-0.5 text-[11px] font-medium text-muted-foreground", children: "TV로 다 같이 · 선생님이 정답자 표시" })
            ] }),
            /* @__PURE__ */ jsxs("button", { type: "button", onClick: () => setMode("solo"), className: optionClass(mode === "solo"), children: [
              /* @__PURE__ */ jsx("div", { children: "혼자 풀기" }),
              /* @__PURE__ */ jsx("div", { className: "mt-0.5 text-[11px] font-medium text-muted-foreground", children: "태블릿에서 직접 보기 누르기 · 1인" })
            ] })
          ] })
        ] }),
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx(CountPicker, { value: numQuestions, onChange: setNumQuestions }),
          /* @__PURE__ */ jsx("p", { className: "mt-2 text-xs text-muted-foreground", children: "그림 한 장에서 나오는 문제 수예요. 무한대를 고르면 그 그림으로 만들 수 있는 문제를 모두 내요." })
        ] }),
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("label", { className: sectionLabelClass, children: "난이도" }),
          /* @__PURE__ */ jsx("div", { className: "grid grid-cols-2 gap-2 md:grid-cols-4", children: DIFFICULTIES.map((d) => /* @__PURE__ */ jsxs("button", { type: "button", onClick: () => setDifficulty(d.v), className: optionClass(difficulty === d.v), children: [
            /* @__PURE__ */ jsx("div", { children: d.label }),
            /* @__PURE__ */ jsx("div", { className: "mt-0.5 text-[11px] font-medium text-muted-foreground", children: d.desc })
          ] }, d.v)) })
        ] }),
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("label", { className: sectionLabelClass, children: "장소" }),
          /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-4 gap-2 md:grid-cols-7", children: [
            /* @__PURE__ */ jsxs("button", { type: "button", onClick: () => setPlaceKey("random"), className: optionClass(placeKey === "random"), children: [
              /* @__PURE__ */ jsx("div", { children: "🎲" }),
              /* @__PURE__ */ jsx("div", { children: "무작위" })
            ] }),
            PLACES.map((p) => /* @__PURE__ */ jsxs("button", { type: "button", onClick: () => setPlaceKey(p.key), className: optionClass(placeKey === p.key), children: [
              /* @__PURE__ */ jsx("div", { children: p.emoji }),
              /* @__PURE__ */ jsx("div", { className: "break-keep", children: p.name })
            ] }, p.key))
          ] }),
          /* @__PURE__ */ jsx("p", { className: "mt-2 text-xs text-muted-foreground", children: "무작위를 고르면 그림마다 다른 장소가 나와요." })
        ] }),
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx(
            CountPicker,
            {
              label: "그림 보는 시간",
              unit: "초",
              value: viewTime,
              onChange: setViewTime,
              presets: [60, 120, 180],
              presetLabel: (v) => `${v / 60}분`,
              showInfinite: false,
              min: 10,
              max: 600,
              customStart: 90
            }
          ),
          /* @__PURE__ */ jsx("p", { className: "mt-2 text-xs text-muted-foreground", children: "직접 입력은 초 단위예요 (10~600초)." })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "grid gap-4 md:grid-cols-2", children: [
          /* @__PURE__ */ jsxs("div", { children: [
            /* @__PURE__ */ jsx("label", { className: sectionLabelClass, children: "작전 회의 시간" }),
            /* @__PURE__ */ jsx("div", { className: "grid grid-cols-4 gap-2", children: MEETING_TIMES.map((t) => /* @__PURE__ */ jsx("button", { type: "button", onClick: () => setMeetingTime(t), className: optionClass(meetingTime === t), children: timeLabel(t) }, t)) }),
            /* @__PURE__ */ jsx("p", { className: "mt-2 text-xs text-muted-foreground", children: "그림이 사라진 뒤 모둠끼리 기억을 맞춰 보는 시간이에요." })
          ] }),
          /* @__PURE__ */ jsxs("div", { children: [
            /* @__PURE__ */ jsx("label", { className: sectionLabelClass, children: "문제당 시간" }),
            /* @__PURE__ */ jsx("div", { className: "grid grid-cols-4 gap-2", children: Q_TIMES.map((t) => /* @__PURE__ */ jsx("button", { type: "button", onClick: () => setQTime(t), className: optionClass(qTime === t), children: timeLabel(t) }, t)) })
          ] })
        ] }),
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("label", { className: sectionLabelClass, children: "보기 개수" }),
          /* @__PURE__ */ jsx("div", { className: "grid grid-cols-3 gap-2", children: CHOICE_COUNTS.map((n) => /* @__PURE__ */ jsxs("button", { type: "button", onClick: () => setChoiceCount(n), className: optionClass(choiceCount === n), children: [
            n,
            "개"
          ] }, n)) })
        ] }),
        solo && /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("label", { className: sectionLabelClass, children: "오답 처리 방식" }),
          /* @__PURE__ */ jsx("div", { className: "grid grid-cols-3 gap-2", children: HEARTS.map((n) => /* @__PURE__ */ jsxs("button", { type: "button", onClick: () => setHeartsSetting(n), className: optionClass(heartsSetting === n), children: [
            /* @__PURE__ */ jsx("div", { children: n === 0 ? "하트 없음" : `하트 ${n}개` }),
            /* @__PURE__ */ jsx("div", { className: "mt-0.5 text-[11px] font-medium text-muted-foreground", children: n === 0 ? "틀리면 정답 공개" : "틀린 보기를 지우고 다시" })
          ] }, n)) })
        ] }),
        /* @__PURE__ */ jsx(StartButton, { onClick: startGame })
      ] })
    ] }) });
  }
  if (phase === "finished") {
    return /* @__PURE__ */ jsx(
      ResultScreen,
      {
        title: "기억의 조각",
        scores,
        displayName,
        onNewGame: () => setPhase("setup"),
        detail: solo ? () => `그림 ${picture}장 · ${totalAsked}문제 중 ${totalCorrect}문제 정답${heartsSetting > 0 && hearts <= 0 ? " · 하트를 모두 잃었어요" : ""}` : void 0
      }
    );
  }
  if (!scene) return null;
  const progress = `그림 ${picture} · ${Math.min(qIndex + 1, questions.length)} / ${questions.length} 문제`;
  const end = () => setPhase("finished");
  const heartRow = solo && heartsSetting > 0 ? /* @__PURE__ */ jsx("div", { className: "flex items-center gap-1", "aria-label": `남은 하트 ${hearts}개`, children: Array.from({ length: heartsSetting }).map((_, i) => /* @__PURE__ */ jsx(Heart, { className: "h-5 w-5 " + (i < hearts ? "fill-rose-500 text-rose-500" : "fill-muted-foreground/20 text-muted-foreground/30") }, i)) }) : null;
  if (phase === "memorize") {
    return /* @__PURE__ */ jsx("div", { className: "min-h-screen bg-background", children: /* @__PURE__ */ jsxs("div", { className: "mx-auto max-w-[1400px] px-3 py-4 md:py-6", children: [
      /* @__PURE__ */ jsx(GameTopBar, { title: "기억의 조각", onBack: () => setPhase("setup"), onEnd: end }),
      /* @__PURE__ */ jsxs("div", { className: "mt-4 rounded-3xl border border-border bg-card p-3 shadow-[var(--shadow-card)] sm:p-4", children: [
        /* @__PURE__ */ jsxs("div", { className: "mb-3 flex flex-wrap items-center gap-3", children: [
          /* @__PURE__ */ jsxs(ProgressChip, { children: [
            "그림 ",
            picture
          ] }),
          /* @__PURE__ */ jsx("span", { className: "text-sm font-bold", children: "그림을 잘 외우세요!" }),
          /* @__PURE__ */ jsx("div", { className: "min-w-[220px] flex-1", children: /* @__PURE__ */ jsx(TimeBar, { left: memLeft, total: viewTime, label: "남은 시간" }) })
        ] }),
        /* @__PURE__ */ jsx(MemorySceneView, { scene, className: "block w-full rounded-2xl" }),
        /* @__PURE__ */ jsx("div", { className: "mt-3 flex justify-end", children: /* @__PURE__ */ jsxs("button", { onClick: toQuiz, className: "inline-flex cursor-pointer items-center gap-2 rounded-2xl bg-primary px-5 py-3 text-sm font-bold text-primary-foreground transition-all hover:-translate-y-0.5 hover:shadow-lg", children: [
          /* @__PURE__ */ jsx(Play, { className: "h-4 w-4" }),
          " 다 외웠어요"
        ] }) })
      ] })
    ] }) });
  }
  if (phase === "meeting") {
    return /* @__PURE__ */ jsx("div", { className: "min-h-screen bg-background", children: /* @__PURE__ */ jsxs("div", { className: "mx-auto max-w-3xl px-4 py-6 md:py-10", children: [
      /* @__PURE__ */ jsx(GameTopBar, { title: "기억의 조각", onBack: () => setPhase("setup"), onEnd: end }),
      /* @__PURE__ */ jsxs("div", { className: "mt-8 rounded-3xl border border-border bg-card p-8 text-center shadow-[var(--shadow-card)]", children: [
        /* @__PURE__ */ jsx("div", { className: "text-5xl", children: "🤝" }),
        /* @__PURE__ */ jsx("h2", { className: "mt-3 text-2xl font-extrabold", children: "작전 회의 시간" }),
        /* @__PURE__ */ jsx("p", { className: "mt-2 text-sm text-muted-foreground", children: "그림은 사라졌어요. 모둠끼리 기억한 내용을 맞춰 보세요." }),
        /* @__PURE__ */ jsx("div", { className: "mx-auto mt-6 max-w-md", children: /* @__PURE__ */ jsx(TimeBar, { left: meetLeft, total: meetingTime, label: "" }) }),
        /* @__PURE__ */ jsxs("button", { onClick: () => setPhase("quiz"), className: "mt-6 inline-flex cursor-pointer items-center gap-2 rounded-2xl bg-primary px-6 py-3 text-sm font-bold text-primary-foreground transition-all hover:-translate-y-0.5 hover:shadow-lg", children: [
          /* @__PURE__ */ jsx(Play, { className: "h-4 w-4" }),
          " 문제 시작"
        ] })
      ] })
    ] }) });
  }
  if (phase === "pictureDone") {
    return /* @__PURE__ */ jsx("div", { className: "min-h-screen bg-background", children: /* @__PURE__ */ jsxs("div", { className: "mx-auto max-w-[1400px] px-3 py-4 md:py-6", children: [
      /* @__PURE__ */ jsx(GameTopBar, { title: "기억의 조각", onBack: () => setPhase("setup"), onEnd: end }),
      /* @__PURE__ */ jsxs("div", { className: "mt-4 rounded-3xl border border-border bg-card p-4 shadow-[var(--shadow-card)]", children: [
        /* @__PURE__ */ jsxs("div", { className: "mb-3 flex flex-wrap items-center gap-3", children: [
          /* @__PURE__ */ jsxs(ProgressChip, { children: [
            "그림 ",
            picture,
            " 끝"
          ] }),
          /* @__PURE__ */ jsx("span", { className: "text-sm font-bold", children: solo ? `${questions.length}문제 중 ${picCorrect}문제를 맞혔어요!` : "이 그림의 문제를 모두 풀었어요. 그림을 다시 확인해 보세요." }),
          heartRow
        ] }),
        /* @__PURE__ */ jsx(MemorySceneView, { scene, className: "block w-full rounded-2xl" }),
        /* @__PURE__ */ jsxs("div", { className: "mt-4 grid gap-3 sm:grid-cols-2", children: [
          /* @__PURE__ */ jsxs(
            "button",
            {
              onClick: () => {
                setPicture((p) => p + 1);
                newPicture();
              },
              className: "inline-flex cursor-pointer items-center justify-center gap-2 rounded-2xl bg-primary px-5 py-3.5 text-sm font-bold text-primary-foreground transition-all hover:-translate-y-0.5 hover:shadow-lg",
              children: [
                /* @__PURE__ */ jsx(ChevronRight, { className: "h-4 w-4" }),
                " 새 그림으로 계속"
              ]
            }
          ),
          /* @__PURE__ */ jsxs("button", { onClick: end, className: "inline-flex cursor-pointer items-center justify-center gap-2 rounded-2xl border border-border bg-card px-5 py-3.5 text-sm font-bold transition-all hover:-translate-y-0.5 hover:shadow-lg", children: [
            /* @__PURE__ */ jsx(Trophy, { className: "h-4 w-4" }),
            " 결과 보기"
          ] })
        ] })
      ] }),
      !solo && /* @__PURE__ */ jsx("div", { className: "mt-4 rounded-3xl border border-border bg-card p-4 shadow-[var(--shadow-card)]", children: /* @__PURE__ */ jsx(Scoreboard, { scores, displayName }) })
    ] }) });
  }
  if (!q) return null;
  const gameOver = solo && heartsSetting > 0 && hearts <= 0;
  const cropBox = cropAround(scene, q.focus);
  const peekBox = cropBox && cropBox.w * cropBox.h <= scene.w * scene.h * 0.3 ? cropBox : null;
  const choiceCls = (c) => {
    const base = "flex min-h-[64px] w-full items-center gap-3 rounded-2xl border-2 px-4 py-3 text-left text-base font-bold transition-all sm:text-lg ";
    if (revealed) {
      if (c === q.answer) return base + "border-success bg-success/15 text-success";
      if (c === chosen) return base + "border-destructive bg-destructive/10 text-destructive";
      return base + "border-border bg-background/40 opacity-60";
    }
    if (removed.includes(c)) return base + "border-border bg-background/40 line-through opacity-30";
    return base + "border-border bg-background/60 " + (solo ? "cursor-pointer hover:-translate-y-0.5 hover:border-primary hover:shadow-md" : "");
  };
  return /* @__PURE__ */ jsx("div", { className: "min-h-screen bg-background", children: /* @__PURE__ */ jsxs("div", { className: "mx-auto max-w-7xl px-4 py-6 md:py-8", children: [
    /* @__PURE__ */ jsx(GameTopBar, { title: "기억의 조각", onBack: () => setPhase("setup"), onEnd: end }),
    /* @__PURE__ */ jsxs("div", { className: "mt-5 " + (!solo ? "grid gap-5 lg:grid-cols-[1.7fr_1fr]" : "mx-auto max-w-4xl"), children: [
      /* @__PURE__ */ jsxs("div", { children: [
        /* @__PURE__ */ jsxs("div", { className: "rounded-3xl border border-border bg-card p-5 shadow-[var(--shadow-card)] md:p-7", children: [
          /* @__PURE__ */ jsxs("div", { className: "mb-4 flex flex-wrap items-center gap-3", children: [
            /* @__PURE__ */ jsx(ProgressChip, { children: progress }),
            heartRow,
            qTime > 0 && !revealed && /* @__PURE__ */ jsx("div", { className: "min-w-[200px] flex-1", children: /* @__PURE__ */ jsx(TimeBar, { left: qLeft, total: qTime, label: "" }) })
          ] }),
          /* @__PURE__ */ jsx("h2", { className: "break-keep text-2xl font-extrabold leading-snug md:text-3xl", children: q.text }),
          /* @__PURE__ */ jsx("div", { className: "mt-6 grid gap-3 " + (q.choices.length > 4 ? "sm:grid-cols-3" : "sm:grid-cols-2"), children: q.choices.map((c, i) => /* @__PURE__ */ jsxs("button", { type: "button", onClick: () => solo && choose(c), disabled: !solo || revealed || removed.includes(c), className: choiceCls(c), children: [
            /* @__PURE__ */ jsx("span", { className: "text-xl text-muted-foreground", children: CIRCLED[i] }),
            /* @__PURE__ */ jsx("span", { className: "flex-1 break-keep", children: c }),
            revealed && c === q.answer && /* @__PURE__ */ jsx(Check, { className: "h-6 w-6" }),
            (revealed ? c === chosen && c !== q.answer : removed.includes(c)) && /* @__PURE__ */ jsx(X, { className: "h-6 w-6" })
          ] }, c)) }),
          solo && !revealed && removed.length > 0 && /* @__PURE__ */ jsx("p", { className: "mt-4 text-center text-sm font-bold text-destructive", children: "틀렸어요! 하트가 하나 줄었어요. 다시 골라 보세요." }),
          /* @__PURE__ */ jsxs("div", { className: "mt-6 flex flex-wrap justify-end gap-3", children: [
            !revealed && /* @__PURE__ */ jsxs("button", { onClick: reveal, className: "inline-flex cursor-pointer items-center gap-2 rounded-2xl border border-accent/30 bg-accent/10 px-5 py-3 text-sm font-bold text-accent transition-all hover:-translate-y-0.5 hover:shadow-lg", children: [
              /* @__PURE__ */ jsx(Eye, { className: "h-4 w-4" }),
              " ",
              solo ? "모르겠어요 · 정답 보기" : "정답 공개"
            ] }),
            revealed && /* @__PURE__ */ jsxs("button", { onClick: nextQuestion, className: "inline-flex cursor-pointer items-center gap-2 rounded-2xl bg-primary px-5 py-3 text-sm font-bold text-primary-foreground transition-all hover:-translate-y-0.5 hover:shadow-lg", children: [
              /* @__PURE__ */ jsx(ChevronRight, { className: "h-4 w-4" }),
              " ",
              gameOver ? "결과 보기" : qIndex + 1 >= questions.length ? "이 그림 끝" : "다음 문제"
            ] })
          ] })
        ] }),
        revealed && /* @__PURE__ */ jsxs("div", { className: "mt-4 rounded-3xl border border-border bg-card p-3 shadow-[var(--shadow-card)]", children: [
          /* @__PURE__ */ jsxs("div", { className: "mb-2 flex items-center justify-between gap-2 px-1", children: [
            /* @__PURE__ */ jsxs("span", { className: "text-sm font-bold", children: [
              solo ? chosen === q.answer ? "정답이에요! 🎉" : gameOver ? "하트를 모두 잃었어요." : "아쉬워요!" : "정답",
              " · ",
              /* @__PURE__ */ jsx("span", { className: "text-success", children: q.answer })
            ] }),
            peekBox && /* @__PURE__ */ jsx("button", { onClick: () => setShowPeek((v) => !v), className: "cursor-pointer rounded-lg border border-border px-2.5 py-1 text-xs font-semibold hover:bg-secondary", children: showPeek ? "그림 접기" : "그림에서 확인" })
          ] }),
          peekBox ? showPeek && /* @__PURE__ */ jsx(MemorySceneView, { scene, focus: q.focus, crop: peekBox, className: "mx-auto block max-h-[360px] w-full rounded-2xl" }) : /* @__PURE__ */ jsx("p", { className: "px-1 text-xs text-muted-foreground", children: "이 문제는 그림 전체와 관련 있어서, 이 그림의 문제가 모두 끝나면 그림을 다시 보여 드려요." })
        ] })
      ] }),
      !solo && /* @__PURE__ */ jsxs("div", { className: "flex flex-col gap-4", children: [
        /* @__PURE__ */ jsx("div", { className: "rounded-3xl border border-border bg-card p-4 shadow-[var(--shadow-card)] md:p-5", children: /* @__PURE__ */ jsx(Scoreboard, { scores, displayName, progress: `그림 ${picture}` }) }),
        /* @__PURE__ */ jsxs("div", { className: "rounded-3xl border border-border bg-card p-4 shadow-[var(--shadow-card)] md:p-5", children: [
          /* @__PURE__ */ jsx("h3", { className: "mb-2 text-sm font-bold uppercase tracking-wider text-muted-foreground", children: "맞힌 참가자 표시" }),
          /* @__PURE__ */ jsx("p", { className: "mb-3 text-xs text-muted-foreground", children: "정답을 공개한 뒤 맞힌 참가자(모둠)를 누르면 1점을 받아요. 다시 누르면 취소돼요." }),
          /* @__PURE__ */ jsx("div", { className: "grid grid-cols-2 gap-2", children: Array.from({ length: players }).map((_, i) => /* @__PURE__ */ jsxs(
            "button",
            {
              type: "button",
              onClick: () => toggleAward(i),
              disabled: !revealed,
              "aria-pressed": awarded.has(i),
              className: "flex cursor-pointer items-center justify-between gap-2 rounded-xl border-2 px-3 py-2.5 text-sm font-bold transition-all disabled:cursor-not-allowed disabled:opacity-40 " + (awarded.has(i) ? "border-success bg-success/15 text-success" : "border-border bg-background/40 hover:border-primary/50"),
              children: [
                /* @__PURE__ */ jsx("span", { className: "truncate", children: displayName(i) }),
                awarded.has(i) ? /* @__PURE__ */ jsx(Check, { className: "h-4 w-4 shrink-0" }) : /* @__PURE__ */ jsx("span", { className: "text-xs text-muted-foreground", children: "+1" })
              ]
            },
            i
          )) })
        ] })
      ] })
    ] })
  ] }) });
}
