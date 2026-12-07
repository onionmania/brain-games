import { Fragment, jsx, jsxs } from "../../vendor/react.js";
import { Scoreboard } from "../components/Scoreboard.js";
import { StartButton, optionClass, sectionLabelClass, PLAYER_HINT, CountPicker } from "../components/SetupUI.js";
import { createFileRoute } from "../shims/router.js";
import { useEffect, useRef, useState } from "../../vendor/react.js";
import { Check, ChevronRight, Timer } from "../shims/lucide.js";
import { ResultScreen } from "../components/ResultScreen.js";
import { GameTopBar } from "../components/GameTopBar.js";
import { HowToPlay } from "../components/HowToPlay.js";
import { flagGardenDemo } from "../components/demos/flag-garland.js";
import { Counter, PlayerNameInputs } from "../components/PlayerSetup.js";
import { SmartImg } from "../components/SmartImg.js";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "../components/ui/accordion.js";
import { FeedbackPopup, useFeedback } from "../components/FeedbackPopup.js";
import { FLAG_REGIONS, FLAG_NAMES } from "../lib/dobble-flags.js";
import { GARLAND_DIFFICULTIES, makeRound, poolFor, scoreMarks } from "../lib/flag-garland.js";
export const Route = createFileRoute("/flag-garland")({
  head: () => ({
    meta: [
      { title: "만국기 — 두뇌 활동 게임" },
      { name: "description", content: "차례로 나오는 국기를 외운 뒤, 많은 국기 속에서 찾아 보세요." },
      { property: "og:title", content: "만국기 — 두뇌 활동 게임" },
      { property: "og:description", content: "국기를 외우고 기억만으로 찾는 기억력 게임." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" }
    ]
  }),
  component: FlagGarlandGame
});
const flagSrc = (key) => `https://flagcdn.com/w320/${key.replace("flag:", "")}.png`;
const flagName = (key) => FLAG_NAMES[key] ?? key;
const TIMING = {
  intro: { interval: 2, repeats: 2, wait: 5 },
  easy: { interval: 2, repeats: 3, wait: 10 },
  normal: { interval: 1, repeats: 3, wait: 10 },
  hard: { interval: 1, repeats: 3, wait: 10 }
};
function FlagImg({ k, className }) {
  return /* @__PURE__ */ jsx(SmartImg, { src: flagSrc(k), alt: flagName(k), draggable: false, className });
}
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
function FlagGarlandGame() {
  const [phase, setPhase] = useState("setup");
  const [mode, setMode] = useState("together");
  const [numPlayers, setNumPlayers] = useState(1);
  const [playerNames, setPlayerNames] = useState([""]);
  const [rounds, setRounds] = useState(3);
  const [region, setRegion] = useState("major");
  const [diffId, setDiffId] = useState("hard");
  const base = GARLAND_DIFFICULTIES.find((d) => d.id === diffId);
  const [showN, setShowN] = useState(base.show);
  const [gridN, setGridN] = useState(base.grid);
  const [marksN, setMarksN] = useState(base.marks);
  const [interval, setIntervalSec] = useState(TIMING.hard.interval);
  const [repeats, setRepeats] = useState(TIMING.hard.repeats);
  const [waitSec, setWaitSec] = useState(TIMING.hard.wait);
  const [custom, setCustom] = useState(false);
  const tweak = (set) => (v) => {
    set(v);
    setCustom(true);
  };
  const pickDifficulty = (d) => {
    setCustom(false);
    setDiffId(d.id);
    setShowN(d.show);
    setGridN(d.grid);
    setMarksN(d.marks);
    const t = TIMING[d.id];
    setIntervalSec(t.interval);
    setRepeats(t.repeats);
    setWaitSec(t.wait);
  };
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
  const poolSize = poolFor(region).length;
  const effCells = Math.min(gridN * gridN, poolSize);
  const marks = Math.min(marksN, showN, effCells);
  const effShow = Math.min(showN, poolSize - (effCells - marks));
  const [round, setRound] = useState(1);
  const [data, setData] = useState(null);
  const [step, setStep] = useState(0);
  const [marked, setMarked] = useState([]);
  const [scores, setScores] = useState([]);
  const [revealed, setRevealed] = useState(false);
  const fb = useFeedback();
  const [team, setTeam] = useState(null);
  const [notice, setNotice] = useState(null);
  const lastTargets = useRef(/* @__PURE__ */ new Set());
  const total = (data?.targets.length ?? 0) * repeats;
  const prepareRound = () => {
    const r = makeRound(region, effShow, gridN, marks, lastTargets.current);
    lastTargets.current = new Set(r.targets);
    setData(r);
    setStep(0);
    setMarked([]);
    setRevealed(false);
    setTeam(players === 1 ? 0 : null);
    setNotice(null);
    setPhase("ready");
  };
  const startGame = () => {
    setScores(Array(players).fill(0));
    setRound(1);
    prepareRound();
  };
  useEffect(() => {
    if (phase !== "show") return;
    const t = setTimeout(() => {
      if (step + 1 >= total) setPhase("wait");
      else setStep((s) => s + 1);
    }, interval * 1e3);
    return () => clearTimeout(t);
  }, [phase, step, total, interval]);
  const waitLeft = useCountdown(phase === "wait", waitSec, () => setPhase("pick"), data);
  const toggleMark = (k) => {
    if (revealed) return;
    setMarked((m) => m.includes(k) ? m.filter((x) => x !== k) : m.length >= marks ? m : [...m, k]);
  };
  const reveal = () => {
    setRevealed(true);
    setMarked([]);
    setPhase("review");
  };
  const submit = () => {
    if (!data || revealed || team === null || marked.length !== marks) return;
    const right = scoreMarks(data.answers, marked);
    const wrong = marks - right;
    const delta = right - wrong;
    setScores((sc) => sc.map((v, i) => i === team ? v + delta : v));
    const sign = delta > 0 ? `+${delta}` : `${delta}`;
    if (wrong === 0) {
      fb.show("정답!", `${displayName(team)} ${sign}점`, "ok");
      setNotice({ ok: true, text: `${displayName(team)}: ${right}개 모두 정답! ${sign}점` });
      reveal();
      return;
    }
    fb.show("오답", `${displayName(team)} · ${right}개 맞고 ${wrong}개 틀림
${sign}점`, "bad");
    setNotice({ ok: false, text: `${displayName(team)}: ${right}개 맞고 ${wrong}개 틀렸어요 (${sign}점). 다시 도전할 수 있어요!` });
    setMarked([]);
    if (players > 1) setTeam(null);
  };
  const adjustScore = (i, d) => setScores((sc) => sc.map((v, j) => j === i ? v + d : v));
  const nextRound = () => {
    if (round >= rounds) {
      setPhase("finished");
      return;
    }
    setRound((r) => r + 1);
    prepareRound();
  };
  if (phase === "setup") {
    return /* @__PURE__ */ jsx("div", { className: "min-h-screen bg-background", children: /* @__PURE__ */ jsxs("div", { className: "mx-auto max-w-3xl px-4 py-6 md:py-10", children: [
      /* @__PURE__ */ jsx(GameTopBar, { title: "만국기", setup: true }),
      /* @__PURE__ */ jsxs("div", { className: "setup-boxed mt-8 space-y-4", children: [
        /* @__PURE__ */ jsxs(HowToPlay, { demo: flagGardenDemo, children: [
          "화면에 ",
          /* @__PURE__ */ jsx("b", { children: "국기가 차례로" }),
          " 나타나요. 같은 순서로 여러 번 보여 준 뒤, 잠시 기다렸다가 ",
          /* @__PURE__ */ jsx("b", { children: "보기판(바둑판) 속에서 본 국기를 찾아요" }),
          ". 보기판에는 외운 국기 중 ",
          /* @__PURE__ */ jsx("b", { children: "일부만" }),
          " 들어 있어요. 정답이라고 생각하는 국기를 누른 뒤 ",
          /* @__PURE__ */ jsx("b", { children: "정답 제출" }),
          "을 누르세요. 맞힌 국기 1개마다 +1점, 틀린 국기 1개마다 −1점이에요."
        ] }),
        /* @__PURE__ */ jsx("div", { children: !solo ? /* @__PURE__ */ jsxs(Fragment, { children: [
          /* @__PURE__ */ jsx(Counter, { label: "참가자(모둠) 수", value: numPlayers, min: 1, max: 8, onChange: setNumPlayers }),
          /* @__PURE__ */ jsx("p", { className: "mt-2 text-xs text-muted-foreground", children: PLAYER_HINT }),
          /* @__PURE__ */ jsx(PlayerNameInputs, { count: numPlayers, names: playerNames, onChange: setPlayerNames })
        ] }) : /* @__PURE__ */ jsxs(Fragment, { children: [
          /* @__PURE__ */ jsx("label", { className: sectionLabelClass, children: "참가자 수" }),
          /* @__PURE__ */ jsx("p", { className: "rounded-xl border border-border bg-background/40 px-3 py-3 text-sm text-muted-foreground", children: "혼자 풀기 모드는 1명이 직접 국기를 눌러 풀어요." })
        ] }) }),
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("label", { className: sectionLabelClass, children: "게임 모드" }),
          /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-2 gap-2", children: [
            /* @__PURE__ */ jsxs("button", { type: "button", onClick: () => setMode("together"), className: optionClass(mode === "together"), children: [
              /* @__PURE__ */ jsx("div", { children: "함께 보기" }),
              /* @__PURE__ */ jsx("div", { className: "mt-0.5 text-[11px] font-medium text-muted-foreground", children: "TV로 다 같이 · 모둠을 누르고 국기 선택 · 자동 채점" })
            ] }),
            /* @__PURE__ */ jsxs("button", { type: "button", onClick: () => setMode("solo"), className: optionClass(mode === "solo"), children: [
              /* @__PURE__ */ jsx("div", { children: "혼자 풀기" }),
              /* @__PURE__ */ jsx("div", { className: "mt-0.5 text-[11px] font-medium text-muted-foreground", children: "태블릿에서 직접 국기 누르기 · 1인" })
            ] })
          ] })
        ] }),
        /* @__PURE__ */ jsx("div", { children: /* @__PURE__ */ jsx(CountPicker, { label: "라운드 수", unit: "라운드", value: rounds, onChange: setRounds, presets: [3, 5, 10], showInfinite: false, max: 30, customStart: 4 }) }),
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("label", { className: sectionLabelClass, children: "국기 범위" }),
          /* @__PURE__ */ jsx("div", { className: "flex flex-wrap gap-1.5", children: FLAG_REGIONS.map((r) => /* @__PURE__ */ jsxs(
            "button",
            {
              type: "button",
              onClick: () => setRegion(r.id),
              className: "cursor-pointer whitespace-nowrap rounded-full border-2 px-3 py-1.5 text-sm font-bold transition-all " + (region === r.id ? "border-primary bg-primary text-primary-foreground shadow-sm" : "border-border bg-card text-muted-foreground hover:border-primary/50 hover:text-foreground"),
              children: [
                r.label,
                /* @__PURE__ */ jsx("span", { className: "ml-1.5 text-[11px] font-semibold opacity-70", children: poolFor(r.id).length })
              ]
            },
            r.id
          )) }),
          /* @__PURE__ */ jsx("p", { className: "mt-2 text-xs text-muted-foreground", children: "‘전세계(주요국가)’는 익숙한 나라의 국기만 나와요." })
        ] }),
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("label", { className: sectionLabelClass, children: "난이도" }),
          /* @__PURE__ */ jsx("div", { className: "grid grid-cols-2 gap-2 md:grid-cols-4", children: GARLAND_DIFFICULTIES.map((d) => /* @__PURE__ */ jsxs("button", { type: "button", onClick: () => pickDifficulty(d), className: optionClass(!custom && diffId === d.id), children: [
            /* @__PURE__ */ jsx("div", { children: d.label }),
            /* @__PURE__ */ jsx("div", { className: "mt-0.5 text-[11px] font-medium text-muted-foreground", children: d.desc })
          ] }, d.id)) }),
          /* @__PURE__ */ jsx(Accordion, { type: "single", collapsible: true, className: "mt-4 rounded-2xl border border-border px-4", children: /* @__PURE__ */ jsxs(AccordionItem, { value: "custom", className: "border-b-0", children: [
            /* @__PURE__ */ jsx(AccordionTrigger, { className: "text-sm font-semibold", children: "⚙️ 사용자 정의" }),
            /* @__PURE__ */ jsx(AccordionContent, { className: "px-1.5 pt-1", children: /* @__PURE__ */ jsxs("div", { className: "grid gap-3 sm:grid-cols-2", children: [
              /* @__PURE__ */ jsx(Counter, { label: "보기판 한 변 (4 → 4×4)", value: gridN, min: 3, max: 6, onChange: tweak(setGridN) }),
              /* @__PURE__ */ jsx(Counter, { label: "외울 국기 수", value: showN, min: 2, max: 15, onChange: tweak((v) => {
                setShowN(v);
                if (marksN > v) setMarksN(v);
              }) }),
              /* @__PURE__ */ jsx(Counter, { label: "찾을 국기 수", value: marksN, min: 1, max: showN, onChange: tweak(setMarksN) }),
              /* @__PURE__ */ jsx(Counter, { label: "한 국기 보여 주는 시간(초)", value: interval, min: 1, max: 5, onChange: tweak(setIntervalSec) }),
              /* @__PURE__ */ jsx(Counter, { label: "반복 횟수", value: repeats, min: 1, max: 5, onChange: tweak(setRepeats) }),
              /* @__PURE__ */ jsx(Counter, { label: "기다리는 시간(초)", value: waitSec, min: 0, max: 30, onChange: tweak(setWaitSec) })
            ] }) })
          ] }) }),
          /* @__PURE__ */ jsxs("p", { className: "mt-2 text-xs text-muted-foreground", children: [
            custom ? "사용자 정의 · " : "",
            gridN,
            "×",
            gridN,
            " 보기판 · ",
            effShow,
            "개 외우고 ",
            marks,
            "개 찾기 · ",
            interval,
            "초씩 ",
            repeats,
            "번 · ",
            waitSec,
            "초 대기. 비슷하게 생긴 국기(인도네시아·모나코 등)는 한 문제에 같이 나오지 않아요."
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
        title: "만국기",
        scores,
        displayName,
        onNewGame: () => setPhase("setup"),
        detail: solo ? () => `${rounds}라운드 · 총 ${scores[0] ?? 0}점 (라운드당 최대 +${marks}점)` : void 0
      }
    );
  }
  if (!data) return null;
  const end = () => setPhase("finished");
  const progress = `${round} / ${rounds} 라운드`;
  const bar = /* @__PURE__ */ jsx(GameTopBar, { title: "만국기", onBack: () => setPhase("setup"), onEnd: end });
  if (phase === "ready") {
    return /* @__PURE__ */ jsx("div", { className: "min-h-screen bg-background", children: /* @__PURE__ */ jsxs("div", { className: "mx-auto max-w-3xl px-4 py-6 md:py-10", children: [
      bar,
      /* @__PURE__ */ jsxs("div", { className: "mt-8 rounded-3xl border border-border bg-card p-8 text-center shadow-[var(--shadow-card)]", children: [
        /* @__PURE__ */ jsx("div", { className: "text-sm font-bold text-muted-foreground", children: progress }),
        /* @__PURE__ */ jsxs("h2", { className: "mt-2 text-3xl font-extrabold", children: [
          "국기 ",
          effShow,
          "개를 외워요"
        ] }),
        /* @__PURE__ */ jsxs("p", { className: "mt-3 text-muted-foreground", children: [
          interval,
          "초마다 한 개씩, ",
          repeats,
          "번 반복해서 보여 줘요. 순서는 상관없어요."
        ] }),
        /* @__PURE__ */ jsxs(
          "button",
          {
            type: "button",
            onClick: () => {
              setStep(0);
              setPhase("show");
            },
            className: "mt-6 inline-flex cursor-pointer items-center gap-2 rounded-2xl bg-primary px-8 py-4 text-lg font-extrabold text-primary-foreground shadow-md transition-transform hover:scale-105",
            children: [
              "시작 ",
              /* @__PURE__ */ jsx(ChevronRight, { className: "h-5 w-5" })
            ]
          }
        )
      ] }),
      /* @__PURE__ */ jsx("div", { className: "hidden", children: data.targets.map((k) => /* @__PURE__ */ jsx(FlagImg, { k }, k)) })
    ] }) });
  }
  if (phase === "show") {
    const key = data.targets[step % data.targets.length];
    const turn = Math.floor(step / data.targets.length) + 1;
    return /* @__PURE__ */ jsx("div", { className: "min-h-screen bg-background", children: /* @__PURE__ */ jsxs("div", { className: "mx-auto max-w-3xl px-4 py-6", children: [
      bar,
      /* @__PURE__ */ jsxs("div", { className: "mt-6 flex flex-col items-center rounded-3xl border border-border bg-card p-6 shadow-[var(--shadow-card)]", children: [
        /* @__PURE__ */ jsxs("div", { className: "mb-4 text-sm font-bold text-muted-foreground", children: [
          progress,
          " · ",
          turn,
          " / ",
          repeats,
          "번째 · ",
          step % data.targets.length + 1,
          " / ",
          data.targets.length
        ] }),
        /* @__PURE__ */ jsx("div", { className: "flex h-[min(52vh,420px)] w-full items-center justify-center", children: /* @__PURE__ */ jsx(FlagImg, { k: key, className: "max-h-full max-w-full rounded-lg object-contain shadow-lg" }, step) })
      ] })
    ] }) });
  }
  if (phase === "wait") {
    return /* @__PURE__ */ jsx("div", { className: "min-h-screen bg-background", children: /* @__PURE__ */ jsxs("div", { className: "mx-auto max-w-3xl px-4 py-6", children: [
      bar,
      /* @__PURE__ */ jsxs("div", { className: "mt-8 flex flex-col items-center gap-4 rounded-3xl border border-border bg-card p-10 text-center shadow-[var(--shadow-card)]", children: [
        /* @__PURE__ */ jsx(Timer, { className: "h-8 w-8 text-primary" }),
        /* @__PURE__ */ jsx("div", { className: "text-lg font-bold", children: "잠깐 기다려요… 본 국기를 떠올려 보세요" }),
        /* @__PURE__ */ jsx("div", { className: "text-7xl font-extrabold tabular-nums text-primary", children: waitLeft }),
        /* @__PURE__ */ jsx("button", { type: "button", onClick: () => setPhase("pick"), className: "cursor-pointer rounded-xl border border-border px-4 py-2 text-sm font-bold text-muted-foreground hover:border-primary/50", children: "바로 고르기" })
      ] })
    ] }) });
  }
  const isReview = phase === "review";
  const answerSet = new Set(data.answers);
  const colName = (c) => String.fromCharCode(65 + c);
  const canSubmit = !isReview && team !== null && marked.length === marks;
  const labelCls = "flex items-center justify-center text-lg font-extrabold text-muted-foreground";
  return /* @__PURE__ */ jsx("div", { className: "min-h-screen bg-background", children: /* @__PURE__ */ jsxs("div", { className: "mx-auto max-w-[1400px] px-3 py-4 md:py-6", children: [
    bar,
    /* @__PURE__ */ jsxs("div", { className: "mt-3 grid gap-4 " + (solo ? "" : "lg:grid-cols-[1fr_300px]"), children: [
      /* @__PURE__ */ jsxs("div", { className: "relative rounded-3xl border border-border bg-card p-4 shadow-[var(--shadow-card)] md:p-5", children: [
        /* @__PURE__ */ jsx(FeedbackPopup, { flash: fb.flash }),
        /* @__PURE__ */ jsxs("div", { className: "mb-3 flex flex-wrap items-center justify-between gap-2", children: [
          /* @__PURE__ */ jsx("h2", { className: "text-lg font-extrabold", children: isReview ? "정답 확인" : `본 국기 ${marks}개를 찾아 눌러요` }),
          /* @__PURE__ */ jsxs("span", { className: "rounded-full bg-secondary px-3 py-1 text-sm font-bold", children: [
            progress,
            !isReview ? ` · 선택 ${marked.length} / ${marks}` : "",
            solo ? ` · ${scores[0] ?? 0}점` : ""
          ] })
        ] }),
        notice && /* @__PURE__ */ jsx("div", { className: "mb-3 rounded-xl border px-3 py-2 text-sm font-bold " + (notice.ok ? "border-success bg-success/10 text-success" : "border-destructive bg-destructive/10 text-destructive"), children: notice.text }),
        /* @__PURE__ */ jsxs(
          "div",
          {
            className: "mx-auto grid w-full gap-2",
            style: { gridTemplateColumns: `32px repeat(${gridN}, minmax(0, 1fr))`, maxWidth: `max(420px, calc((100dvh - 380px) * 1.5 + ${32 + 8 * gridN}px))` },
            children: [
              /* @__PURE__ */ jsx("div", {}),
              Array.from({ length: gridN }).map((_, c) => /* @__PURE__ */ jsx("div", { className: labelCls, children: colName(c) }, c)),
              Array.from({ length: gridN }).map((_, r) => [
                /* @__PURE__ */ jsx("div", { className: labelCls, children: r + 1 }, `r${r}`),
                ...Array.from({ length: gridN }).map((_2, c) => {
                  const k = data.options[r * gridN + c];
                  if (!k) return /* @__PURE__ */ jsx("div", {}, `${r}-${c}`);
                  const isT = answerSet.has(k);
                  const isM = marked.includes(k);
                  let cls = "border-border bg-background/40 hover:border-primary/50";
                  if (!isReview && isM) cls = "border-primary bg-primary/15 ring-2 ring-primary";
                  if (isReview && isT) cls = "border-success bg-success/15 ring-2 ring-success";
                  return /* @__PURE__ */ jsxs(
                    "button",
                    {
                      type: "button",
                      onClick: () => toggleMark(k),
                      disabled: isReview,
                      "aria-pressed": isM,
                      "aria-label": `${colName(c)}${r + 1}`,
                      className: "relative flex aspect-[3/2] items-center justify-center overflow-hidden rounded-xl border-2 p-1.5 transition-all " + (!isReview ? "cursor-pointer " : "cursor-default ") + cls,
                      children: [
                        /* @__PURE__ */ jsx(FlagImg, { k, className: "h-full w-full select-none object-contain text-5xl" }),
                        isReview && /* @__PURE__ */ jsx("span", { className: "absolute inset-x-0 bottom-0 truncate bg-white/85 px-1 py-0.5 text-center text-xs font-bold text-slate-900", children: flagName(k) }),
                        isReview && isT && /* @__PURE__ */ jsx(Check, { className: "absolute right-1 top-1 h-4 w-4 text-success" })
                      ]
                    },
                    `${r}-${c}`
                  );
                })
              ])
            ]
          }
        ),
        /* @__PURE__ */ jsx("div", { className: "mt-4 flex flex-wrap items-center justify-end gap-2", children: !isReview ? /* @__PURE__ */ jsxs(Fragment, { children: [
          !solo && team === null && /* @__PURE__ */ jsx("span", { className: "mr-auto text-sm font-bold text-muted-foreground", children: "오른쪽에서 답을 낼 참가자(모둠)를 먼저 눌러요." }),
          /* @__PURE__ */ jsx("button", { type: "button", onClick: reveal, className: "cursor-pointer rounded-2xl border border-border px-4 py-3 text-sm font-bold text-muted-foreground hover:border-primary/50", children: "정답 공개" }),
          /* @__PURE__ */ jsx(
            "button",
            {
              type: "button",
              onClick: submit,
              disabled: !canSubmit,
              className: "cursor-pointer rounded-2xl bg-primary px-6 py-3 font-extrabold text-primary-foreground shadow-md hover:scale-105 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:scale-100",
              children: "정답 제출"
            }
          )
        ] }) : /* @__PURE__ */ jsxs("button", { type: "button", onClick: nextRound, className: "inline-flex cursor-pointer items-center gap-1 rounded-2xl bg-primary px-6 py-3 font-extrabold text-primary-foreground shadow-md hover:scale-105", children: [
          round >= rounds ? "결과 보기" : "다음 라운드",
          " ",
          /* @__PURE__ */ jsx(ChevronRight, { className: "h-5 w-5" })
        ] }) }),
        isReview && /* @__PURE__ */ jsxs("div", { className: "mt-4 rounded-2xl border border-border bg-background/40 p-3", children: [
          /* @__PURE__ */ jsxs("p", { className: "mb-2 text-sm font-bold", children: [
            "처음에 보여 준 국기 ",
            data.targets.length,
            "개"
          ] }),
          /* @__PURE__ */ jsx("div", { className: "flex flex-wrap gap-2", children: data.targets.map((k) => /* @__PURE__ */ jsxs("div", { className: "flex w-[72px] flex-col items-center gap-0.5 rounded-lg border p-1 text-[10px] font-bold " + (answerSet.has(k) ? "border-success bg-success/10" : "border-border opacity-70"), children: [
            /* @__PURE__ */ jsx(FlagImg, { k, className: "h-9 w-full object-contain" }),
            /* @__PURE__ */ jsx("span", { className: "truncate", children: flagName(k) })
          ] }, k)) }),
          /* @__PURE__ */ jsx("p", { className: "mt-2 text-xs text-muted-foreground", children: "초록색이 보기판에 들어 있던 정답이에요." })
        ] })
      ] }),
      !solo && /* @__PURE__ */ jsxs("div", { className: "rounded-3xl border border-border bg-card p-4 shadow-[var(--shadow-card)] md:p-5", children: [
        /* @__PURE__ */ jsx(
          Scoreboard,
          {
            scores,
            displayName,
            progress,
            current: isReview ? null : team,
            onSelect: (i) => {
              if (!isReview) setTeam(i);
            },
            onAdjust: adjustScore
          }
        ),
        /* @__PURE__ */ jsxs("p", { className: "mt-3 text-xs text-muted-foreground", children: [
          "답을 낼 참가자를 누른 뒤 국기를 고르고 ",
          /* @__PURE__ */ jsx("b", { children: "정답 제출" }),
          ". 맞힌 국기 +1점, 틀린 국기 −1점이에요. 점수는 +/− 버튼으로 직접 고칠 수 있어요."
        ] })
      ] })
    ] })
  ] }) });
}
