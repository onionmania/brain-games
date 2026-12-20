import { jsx, jsxs } from "../../vendor/react.js";
import { createFileRoute } from "../shims/router.js";
import { useCallback, useEffect, useMemo, useRef, useState } from "../../vendor/react.js";
import { Eye, Play, SkipForward } from "../shims/lucide.js";
import { GameTopBar, progressLabel } from "../components/GameTopBar.js";
import { HowToPlay } from "../components/HowToPlay.js";
import { ResultScreen } from "../components/ResultScreen.js";
import { Scoreboard } from "../components/Scoreboard.js";
import { Counter, PlayerNameInputs } from "../components/PlayerSetup.js";
import { CountPicker, PLAYER_HINT, StartButton, optionClass, sectionLabelClass } from "../components/SetupUI.js";
import { playCorrect, playTick, playWrong } from "../lib/sfx.js";
import {
  DIFFS,
  makeChoices,
  makeQuestion
} from "../lib/shape-count.js";
export const Route = createFileRoute("/shape-count")({
  head: () => ({
    meta: [
      { title: "도형 세기 — 두뇌 활동 게임" },
      { name: "description", content: "그림 속에 숨은 삼각형·정사각형은 모두 몇 개일까요? 작은 것만 세면 함정에 빠져요." },
      { property: "og:title", content: "도형 세기 — 두뇌 활동 게임" },
      { property: "og:type", content: "website" }
    ]
  }),
  component: ShapeCountGame
});
const GROUP_COLORS = ["#ef4444", "#10b981", "#8b5cf6", "#f59e0b", "#0ea5e9"];
const STEP_MS = 1500;
const TIME_OPTIONS = [3, 5, 10, 20];
const KINDS = [
  { key: "triangle", label: "삼각형" },
  { key: "square", label: "정사각형" },
  { key: "mixed", label: "섞어서" }
];
function FigureSvg({
  q,
  fills = [],
  mini = false,
  className
}) {
  const { x, y, w, h } = q.bbox;
  const size = Math.max(w, h);
  const pad = size * (mini ? 0.1 : 0.12);
  const sw = size * (mini ? 0.06 : 0.024);
  return /* @__PURE__ */ jsxs(
    "svg",
    {
      viewBox: `${x - pad - (size - w) / 2} ${y - pad - (size - h) / 2} ${size + pad * 2} ${size + pad * 2}`,
      className,
      role: "img",
      "aria-label": `${q.kind === "triangle" ? "삼각형" : "정사각형"}을 찾는 그림`,
      children: [
        fills.map((f, i) => /* @__PURE__ */ jsx("polygon", { points: f.pts.map((p) => p.join(",")).join(" "), fill: f.color, fillOpacity: mini ? 0.75 : 0.4, stroke: "none" }, i)),
        q.segs.map((s, i) => /* @__PURE__ */ jsx(
          "line",
          {
            x1: s[0],
            y1: s[1],
            x2: s[2],
            y2: s[3],
            stroke: "currentColor",
            strokeOpacity: mini ? 0.55 : 1,
            strokeWidth: sw,
            strokeLinecap: "round"
          },
          i
        ))
      ]
    }
  );
}
function TimerRing({ left, total }) {
  const r = 34;
  const c = 2 * Math.PI * r;
  const frac = Math.max(0, Math.min(1, left / total));
  const urgent = left <= 3;
  return /* @__PURE__ */ jsxs("div", { className: "relative h-20 w-20 shrink-0 sm:h-24 sm:w-24", children: [
    /* @__PURE__ */ jsxs("svg", { viewBox: "0 0 80 80", className: "h-full w-full -rotate-90", children: [
      /* @__PURE__ */ jsx("circle", { cx: "40", cy: "40", r, fill: "none", stroke: "currentColor", strokeOpacity: "0.12", strokeWidth: "8" }),
      /* @__PURE__ */ jsx(
        "circle",
        {
          cx: "40",
          cy: "40",
          r,
          fill: "none",
          stroke: urgent ? "#ef4444" : "#f59e0b",
          strokeWidth: "8",
          strokeLinecap: "round",
          strokeDasharray: c,
          strokeDashoffset: c * (1 - frac)
        }
      )
    ] }),
    /* @__PURE__ */ jsx("span", { className: "absolute inset-0 flex items-center justify-center text-3xl font-black tabular-nums sm:text-4xl " + (urgent ? "text-destructive" : "text-foreground"), children: Math.ceil(left) })
  ] });
}
function ShapeCountGame() {
  const [phase, setPhase] = useState("setup");
  const [mode, setMode] = useState("quick");
  const [seconds, setSeconds] = useState(5);
  const [kind, setKind] = useState("triangle");
  const [diff, setDiff] = useState("easy");
  const [totalRounds, setTotalRounds] = useState(10);
  const [numPlayers, setNumPlayers] = useState(1);
  const [names, setNames] = useState(["", ""]);
  const [scores, setScores] = useState([]);
  const [turn, setTurn] = useState(0);
  const [round, setRound] = useState(1);
  const [q, setQ] = useState(null);
  const [choices, setChoices] = useState([]);
  const [answered, setAnswered] = useState(null);
  const [input, setInput] = useState("");
  const [left, setLeft] = useState(0);
  const [step, setStep] = useState(-1);
  const [auto, setAuto] = useState(true);
  const recent = useRef([]);
  const deadline = useRef(0);
  const playerNames = useMemo(
    () => Array.from({ length: numPlayers }, (_, i) => names[i]?.trim() || `참가자 ${i + 1}`),
    [names, numPlayers]
  );
  const setPlayerCount = (n) => {
    const c = Math.max(1, Math.min(8, n));
    setNumPlayers(c);
    setNames((prev) => Array.from({ length: c }, (_, i) => prev[i] ?? ""));
  };
  const newQuestion = useCallback(() => {
    const nq = makeQuestion(diff, kind, recent.current);
    recent.current = [nq.name, ...recent.current].slice(0, 4);
    setQ(nq);
    setChoices(makeChoices(nq, diff === "beginner" ? 3 : 4));
    setAnswered(null);
    setInput("");
    setStep(-1);
    setAuto(true);
    if (mode === "quick") {
      setLeft(seconds);
      deadline.current = Date.now() + seconds * 1e3;
    }
  }, [diff, kind, mode, seconds]);
  const start = () => {
    recent.current = [];
    setScores(Array.from({ length: numPlayers }, () => 0));
    setTurn(0);
    setRound(1);
    newQuestion();
    setPhase("playing");
  };
  const settle = useCallback(
    (value) => {
      if (!q || answered) return;
      const ok = value === q.answer;
      setAnswered({ value, ok });
      setStep(0);
      setAuto(true);
      if (ok) {
        playCorrect();
        setScores((s) => s.map((v, i) => i === turn ? v + 1 : v));
      } else playWrong();
    },
    [q, answered, turn]
  );
  useEffect(() => {
    if (phase !== "playing" || mode !== "quick" || answered || !q) return;
    let lastWhole = Math.ceil(seconds);
    const id = window.setInterval(() => {
      const rest = (deadline.current - Date.now()) / 1e3;
      if (rest <= 0) {
        setLeft(0);
        settle(null);
        return;
      }
      setLeft(rest);
      const whole = Math.ceil(rest);
      if (whole !== lastWhole && whole <= 3) playTick();
      lastWhole = whole;
    }, 100);
    return () => window.clearInterval(id);
  }, [phase, mode, answered, q, seconds, settle]);
  useEffect(() => {
    if (!answered || !q || !auto) return;
    if (step >= q.groups.length) return;
    const id = window.setTimeout(() => setStep((s) => s + 1), STEP_MS);
    return () => window.clearTimeout(id);
  }, [answered, q, auto, step]);
  const next = () => {
    if (totalRounds > 0 && round >= totalRounds) {
      setPhase("result");
      return;
    }
    setRound((r) => r + 1);
    setTurn((t) => (t + 1) % numPlayers);
    newQuestion();
  };
  const submitTyped = () => {
    const v = parseInt(input, 10);
    if (Number.isNaN(v)) return;
    settle(v);
  };
  if (phase === "setup") {
    return /* @__PURE__ */ jsx("div", { className: "min-h-screen bg-background text-foreground", children: /* @__PURE__ */ jsxs("div", { className: "mx-auto max-w-3xl px-4 py-6 md:py-10", children: [
      /* @__PURE__ */ jsx(GameTopBar, { title: "도형 세기", setup: true }),
      /* @__PURE__ */ jsxs("div", { className: "mt-8 space-y-4", children: [
        /* @__PURE__ */ jsx(HowToPlay, { children: "그림 속에 숨어 있는 삼각형(또는 정사각형)이 모두 몇 개인지 세어 보세요. 작은 것만 세면 틀려요! 작은 도형이 모여서 만들어지는 큰 도형도 모두 세어야 해요. 답을 고른 뒤에는 크기별로 색을 칠해서 어떻게 세는지 보여 줍니다." }),
        /* @__PURE__ */ jsxs("div", { className: "rounded-2xl border border-border bg-card p-4 shadow-sm", children: [
          /* @__PURE__ */ jsx(Counter, { label: "참가자(모둠) 수", value: numPlayers, min: 1, max: 8, onChange: setPlayerCount }),
          /* @__PURE__ */ jsx("p", { className: "mt-2 text-xs text-muted-foreground", children: PLAYER_HINT }),
          /* @__PURE__ */ jsx(PlayerNameInputs, { count: numPlayers, names, onChange: setNames })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "rounded-2xl border border-border bg-card p-4 shadow-sm", children: [
          /* @__PURE__ */ jsx("p", { className: sectionLabelClass, children: "풀이 방식" }),
          /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-2 gap-2", children: [
            /* @__PURE__ */ jsxs("button", { type: "button", onClick: () => setMode("quick"), className: optionClass(mode === "quick"), children: [
              "빠른 선택",
              /* @__PURE__ */ jsx("span", { className: "mt-0.5 block text-[11px] font-medium text-muted-foreground", children: "시간 안에 보기에서 고르기" })
            ] }),
            /* @__PURE__ */ jsxs("button", { type: "button", onClick: () => setMode("typed"), className: optionClass(mode === "typed"), children: [
              "직접 입력",
              /* @__PURE__ */ jsx("span", { className: "mt-0.5 block text-[11px] font-medium text-muted-foreground", children: "시간 제한 없이 숫자 쓰기" })
            ] })
          ] }),
          mode === "quick" && /* @__PURE__ */ jsxs("div", { className: "mt-3", children: [
            /* @__PURE__ */ jsx("p", { className: "mb-1.5 text-xs font-semibold text-muted-foreground", children: "문제마다 주어지는 시간" }),
            /* @__PURE__ */ jsx("div", { className: "grid grid-cols-4 gap-2", children: TIME_OPTIONS.map((t) => /* @__PURE__ */ jsxs("button", { type: "button", onClick: () => setSeconds(t), className: optionClass(seconds === t), children: [
              t,
              "초"
            ] }, t)) })
          ] })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "rounded-2xl border border-border bg-card p-4 shadow-sm", children: [
          /* @__PURE__ */ jsx("p", { className: sectionLabelClass, children: "찾을 도형" }),
          /* @__PURE__ */ jsx("div", { className: "grid grid-cols-3 gap-2", children: KINDS.map((k) => /* @__PURE__ */ jsx("button", { type: "button", onClick: () => setKind(k.key), className: optionClass(kind === k.key), children: k.label }, k.key)) })
        ] }),
        /* @__PURE__ */ jsx("div", { className: "rounded-2xl border border-border bg-card p-4 shadow-sm", children: /* @__PURE__ */ jsx(CountPicker, { label: "문제 수", unit: "문제", value: totalRounds, onChange: setTotalRounds, infinite: 0 }) }),
        /* @__PURE__ */ jsxs("div", { className: "rounded-2xl border border-border bg-card p-4 shadow-sm", children: [
          /* @__PURE__ */ jsx("p", { className: sectionLabelClass, children: "난이도" }),
          /* @__PURE__ */ jsx("div", { className: "grid grid-cols-2 gap-2 sm:grid-cols-4", children: DIFFS.map((d) => /* @__PURE__ */ jsxs("button", { type: "button", onClick: () => setDiff(d.key), className: optionClass(diff === d.key), children: [
            d.label,
            /* @__PURE__ */ jsx("span", { className: "mt-0.5 block text-[11px] font-medium text-muted-foreground", children: d.desc })
          ] }, d.key)) })
        ] }),
        /* @__PURE__ */ jsx(StartButton, { onClick: start })
      ] })
    ] }) });
  }
  if (phase === "result") {
    return /* @__PURE__ */ jsx(ResultScreen, { title: "도형 세기", scores, displayName: (i) => playerNames[i] ?? `참가자 ${i + 1}`, onNewGame: () => setPhase("setup") });
  }
  if (!q) return null;
  const word = q.kind === "triangle" ? "삼각형" : "정사각형";
  const done = answered !== null;
  const lastStep = q.groups.length;
  const shown = step >= 0 && step < q.groups.length ? step : -1;
  const fills = done && shown >= 0 ? q.shapes.filter((s) => s.group === shown).map((s) => ({ pts: s.pts, color: GROUP_COLORS[s.group % GROUP_COLORS.length] })) : [];
  const sumText = q.groups.map((g) => g.count).join(" + ") + " = " + q.answer;
  const trapped = done && answered.value !== null && answered.value === q.trap && q.trap !== q.answer;
  return /* @__PURE__ */ jsx("div", { className: "min-h-screen bg-background text-foreground", children: /* @__PURE__ */ jsxs("div", { className: "mx-auto max-w-6xl px-4 py-6", children: [
    /* @__PURE__ */ jsx("div", { className: "mb-5", children: /* @__PURE__ */ jsx(GameTopBar, { title: "도형 세기", onBack: () => setPhase("setup"), onEnd: () => setPhase("result") }) }),
    /* @__PURE__ */ jsxs("div", { className: "grid gap-5 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]", children: [
      /* @__PURE__ */ jsxs("div", { children: [
        /* @__PURE__ */ jsxs("div", { className: "mb-3 flex items-center justify-between gap-3 " + (mode === "quick" ? "min-h-20 sm:min-h-24" : ""), children: [
          /* @__PURE__ */ jsxs("h2", { className: "text-2xl font-black sm:text-3xl", children: [
            word,
            ", 모두 몇 개일까?"
          ] }),
          mode === "quick" && !done && /* @__PURE__ */ jsx(TimerRing, { left, total: seconds })
        ] }),
        /* @__PURE__ */ jsx("div", { className: "rounded-3xl border border-border bg-card p-3 shadow-sm sm:p-5", children: /* @__PURE__ */ jsx(FigureSvg, { q, fills, className: "mx-auto block aspect-square w-full max-w-[520px] text-foreground" }) }),
        /* @__PURE__ */ jsx("p", { className: "mt-3 rounded-2xl border border-amber-400/50 bg-amber-100/60 px-4 py-2.5 text-center text-sm font-extrabold text-amber-900 dark:bg-amber-400/10 dark:text-amber-200 sm:text-base", children: "👀 작은 것만 세면 함정에 빠져요!" })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "space-y-4", children: [
        /* @__PURE__ */ jsxs("div", { className: "rounded-2xl border border-border bg-card p-4 shadow-sm", children: [
          /* @__PURE__ */ jsx(
            Scoreboard,
            {
              scores,
              displayName: (i) => playerNames[i] ?? `참가자 ${i + 1}`,
              current: turn,
              progress: progressLabel(round, totalRounds, "문제")
            }
          ),
          /* @__PURE__ */ jsxs("p", { className: "mt-3 text-center text-xs font-bold text-muted-foreground", children: [
            "현재 차례: ",
            /* @__PURE__ */ jsx("span", { className: "text-primary", children: playerNames[turn] })
          ] })
        ] }),
        !done && mode === "quick" && /* @__PURE__ */ jsx("div", { className: "grid grid-cols-2 gap-3", children: choices.map((c, i) => /* @__PURE__ */ jsxs(
          "button",
          {
            type: "button",
            onClick: () => settle(c),
            className: "cursor-pointer rounded-2xl border-2 border-primary/40 bg-primary/10 px-4 py-6 text-4xl font-black tabular-nums shadow-sm transition-all hover:-translate-y-0.5 hover:bg-primary/20 hover:shadow-lg active:scale-95 sm:py-8",
            children: [
              /* @__PURE__ */ jsx("span", { className: "mr-2 text-lg font-bold text-muted-foreground", children: "①②③④"[i] }),
              c,
              "개"
            ]
          },
          c
        )) }),
        !done && mode === "typed" && /* @__PURE__ */ jsxs("div", { className: "rounded-2xl border border-border bg-card p-4 shadow-sm", children: [
          /* @__PURE__ */ jsxs("label", { className: "mb-2 block text-sm font-bold", htmlFor: "shape-answer", children: [
            word,
            "은 모두 몇 개일까요?"
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "flex gap-2", children: [
            /* @__PURE__ */ jsx(
              "input",
              {
                id: "shape-answer",
                value: input,
                onChange: (e) => setInput(e.target.value.replace(/[^0-9]/g, "").slice(0, 3)),
                onKeyDown: (e) => e.key === "Enter" && submitTyped(),
                inputMode: "numeric",
                autoComplete: "off",
                placeholder: "개수",
                className: "min-w-0 flex-1 rounded-xl border-2 border-border bg-background/60 px-4 py-3 text-center text-3xl font-black tabular-nums outline-none transition-colors focus:border-primary/60"
              }
            ),
            /* @__PURE__ */ jsx(
              "button",
              {
                type: "button",
                onClick: submitTyped,
                disabled: input === "",
                className: "cursor-pointer rounded-xl bg-primary px-6 text-lg font-extrabold text-primary-foreground transition-all hover:-translate-y-0.5 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-50",
                children: "확인"
              }
            )
          ] })
        ] }),
        !done && /* @__PURE__ */ jsxs(
          "button",
          {
            type: "button",
            onClick: () => settle(null),
            className: "inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-border bg-background px-3 py-2.5 text-sm font-bold shadow-sm transition-all hover:scale-[1.02] hover:shadow-lg",
            children: [
              /* @__PURE__ */ jsx(Eye, { className: "h-4 w-4" }),
              " 정답 보기 (포기)"
            ]
          }
        ),
        done && /* @__PURE__ */ jsxs("div", { className: "space-y-3 rounded-2xl border border-border bg-card p-4 shadow-sm", children: [
          /* @__PURE__ */ jsxs(
            "div",
            {
              className: "rounded-xl px-4 py-3 text-center text-lg font-black " + (answered.ok ? "bg-success/15 text-success" : "bg-destructive/10 text-destructive"),
              children: [
                answered.ok ? "정답입니다! 🎉 (+1점)" : answered.value === null ? `시간이 끝났어요! 정답은 ${q.answer}개` : `아쉬워요! 정답은 ${q.answer}개`,
                trapped && /* @__PURE__ */ jsx("div", { className: "mt-0.5 text-sm font-bold", children: "작은 것만 세었네요. 함정이에요! 😉" })
              ]
            }
          ),
          /* @__PURE__ */ jsxs("div", { children: [
            /* @__PURE__ */ jsx("p", { className: "mb-2 text-sm font-extrabold", children: "크기별로 세어 볼까요?" }),
            /* @__PURE__ */ jsx("div", { className: "flex flex-wrap gap-2", children: q.groups.map((g, i) => {
              const on = shown === i;
              const col = GROUP_COLORS[i % GROUP_COLORS.length];
              return /* @__PURE__ */ jsxs(
                "button",
                {
                  type: "button",
                  onClick: () => {
                    setAuto(false);
                    setStep(i);
                  },
                  className: "cursor-pointer rounded-xl border-2 px-3 py-2 text-sm font-extrabold transition-all hover:-translate-y-0.5",
                  style: {
                    borderColor: col,
                    backgroundColor: on ? col : "transparent",
                    color: on ? "#fff" : col
                  },
                  children: [
                    g.label,
                    " 크기 · ",
                    g.count,
                    "개"
                  ]
                },
                g.label
              );
            }) }),
            shown >= 0 && /* @__PURE__ */ jsx("div", { className: "mt-3 flex flex-wrap gap-1.5", children: q.shapes.filter((s) => s.group === shown).slice(0, 40).map((s, i) => /* @__PURE__ */ jsx("div", { className: "h-14 w-14 rounded-lg border border-border bg-background/60 p-0.5 text-foreground", children: /* @__PURE__ */ jsx(FigureSvg, { q, mini: true, fills: [{ pts: s.pts, color: GROUP_COLORS[s.group % GROUP_COLORS.length] }], className: "h-full w-full" }) }, i)) }),
            step >= lastStep && /* @__PURE__ */ jsxs("p", { className: "mt-3 rounded-xl bg-primary/10 px-4 py-3 text-center text-xl font-black text-primary sm:text-2xl", children: [
              sumText,
              "개!"
            ] })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-2 gap-2", children: [
            /* @__PURE__ */ jsxs(
              "button",
              {
                type: "button",
                onClick: () => {
                  setStep(0);
                  setAuto(true);
                },
                className: "inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-border bg-background px-3 py-2.5 text-sm font-bold shadow-sm transition-all hover:scale-[1.02] hover:shadow-lg",
                children: [
                  /* @__PURE__ */ jsx(Play, { className: "h-4 w-4" }),
                  " 다시 보기"
                ]
              }
            ),
            /* @__PURE__ */ jsxs(
              "button",
              {
                type: "button",
                onClick: next,
                className: "inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-primary px-3 py-2.5 text-sm font-extrabold text-primary-foreground shadow-sm transition-all hover:scale-[1.02] hover:shadow-lg",
                children: [
                  /* @__PURE__ */ jsx(SkipForward, { className: "h-4 w-4" }),
                  " ",
                  totalRounds > 0 && round >= totalRounds ? "결과 보기" : "다음 문제"
                ]
              }
            )
          ] })
        ] })
      ] })
    ] })
  ] }) });
}
