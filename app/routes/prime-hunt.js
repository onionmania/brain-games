import { Fragment, jsx, jsxs } from "../../vendor/react.js";
import { Scoreboard } from "../components/Scoreboard.js";
import { createFileRoute } from "../shims/router.js";
import { useCallback, useEffect, useMemo, useRef, useState } from "../../vendor/react.js";
import { Eye, Play, SkipForward, Timer, X } from "../shims/lucide.js";
import { ResultScreen } from "../components/ResultScreen.js";
import { GameTopBar, progressLabel } from "../components/GameTopBar.js";
import { HowToPlay } from "../components/HowToPlay.js";
import { Counter as Slider, nameGridCls } from "../components/PlayerSetup.js";
import {
  FILTER_BASES,
  GRID_SIZES,
  TIME_OPTIONS,
  boardNumbers,
  factorizationText,
  isPrime,
  primeFactors,
  perRound
} from "../lib/prime-hunt.js";
export const Route = createFileRoute("/prime-hunt")({
  head: () => ({
    meta: [
      { title: "소수 찾기 — 두뇌 활동 게임" },
      {
        name: "description",
        content: "숫자판에서 소수만 골라내는 수학 게임. 합성수를 누르면 완전 소인수분해로 이유를 알려줍니다."
      },
      { property: "og:title", content: "소수 찾기 — 두뇌 활동 게임" },
      { property: "og:description", content: "소수를 모두 찾아야 다음 숫자판으로 넘어갈 수 있어요." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" }
    ]
  }),
  component: PrimeHuntGame
});
function useBeep() {
  const ctxRef = useRef(null);
  return useCallback((kind) => {
    try {
      const AC = window.AudioContext ?? window.webkitAudioContext;
      const ctx = ctxRef.current ??= new AC();
      if (ctx.state === "suspended") void ctx.resume();
      const notes = kind === "ok" ? [660, 880, 1170] : [300, 200];
      notes.forEach((f, i) => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = kind === "ok" ? "triangle" : "sawtooth";
        o.frequency.value = f;
        const t = ctx.currentTime + i * 0.1;
        g.gain.setValueAtTime(1e-4, t);
        g.gain.exponentialRampToValueAtTime(0.22, t + 0.02);
        g.gain.exponentialRampToValueAtTime(1e-4, t + 0.16);
        o.connect(g).connect(ctx.destination);
        o.start(t);
        o.stop(t + 0.2);
      });
    } catch {
    }
  }, []);
}
const fmtTime = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
const HINT_COLORS = {
  2: "oklch(0.72 0.18 55)",
  3: "oklch(0.85 0.17 95)",
  5: "oklch(0.68 0.17 250)",
  7: "oklch(0.65 0.2 310)"
};
function stripeBackground(bases) {
  if (bases.length === 0) return void 0;
  const step = 100 / bases.length;
  const stops = bases.map((b, i) => {
    const c = HINT_COLORS[b];
    return `${c} ${i * step}%, ${c} ${(i + 1) * step}%`;
  });
  return `linear-gradient(135deg, ${stops.join(", ")})`;
}
function PrimeHuntGame() {
  const beep = useBeep();
  const [phase, setPhase] = useState("setup");
  const [numPlayers, setNumPlayers] = useState(1);
  const [playerNames, setPlayerNames] = useState(["", ""]);
  const [size, setSize] = useState(7);
  const [mode, setMode] = useState("practice");
  const [timeLimit, setTimeLimit] = useState(120);
  const [filters, setFilters] = useState([]);
  const [showRemaining, setShowRemaining] = useState(true);
  const [hintStyle, setHintStyle] = useState("dots");
  const [hintEnabled, setHintEnabled] = useState(true);
  const toggleFilter = (b) => setFilters(
    (prev) => prev.includes(b) ? prev.filter((x) => x !== b) : [...prev, b].sort((a, c) => a - c)
  );
  useEffect(() => {
    setPlayerNames((prev) => {
      const next = [...prev];
      while (next.length < numPlayers) next.push("");
      next.length = numPlayers;
      return next;
    });
  }, [numPlayers]);
  const displayName = (i) => playerNames[i]?.trim() || `참가자 ${i + 1}`;
  const [round, setRound] = useState(1);
  const [scores, setScores] = useState([]);
  const [selected, setSelected] = useState(0);
  const [picked, setPicked] = useState({});
  const [wrongClicks, setWrongClicks] = useState([]);
  const [floats, setFloats] = useState([]);
  const lastOkRef = useRef(0);
  const floatId = useRef(0);
  const comboTimeoutRef = useRef(null);
  const allFoundShownRef = useRef(false);
  const [gaugeWidth, setGaugeWidth] = useState(0);
  const [gaugeActive, setGaugeActive] = useState(false);
  const [allFoundToast, setAllFoundToast] = useState(false);
  const pushFloat = (n, text, combo) => {
    const id = ++floatId.current;
    setFloats((f) => [...f, { id, n, text, combo }]);
    setTimeout(() => setFloats((f) => f.filter((x) => x.id !== id)), 1e3);
  };
  const resetGauge = useCallback(() => {
    setGaugeActive(false);
    setGaugeWidth(0);
  }, []);
  const startGauge = useCallback(() => {
    if (comboTimeoutRef.current) clearTimeout(comboTimeoutRef.current);
    setGaugeActive(false);
    setGaugeWidth(100);
    requestAnimationFrame(() => {
      setGaugeActive(true);
      setGaugeWidth(0);
    });
    comboTimeoutRef.current = setTimeout(() => {
      lastOkRef.current = 0;
    }, 3e3);
  }, []);
  const [modal, setModal] = useState(null);
  const [confirmNext, setConfirmNext] = useState(false);
  const [left, setLeft] = useState(0);
  const [activeFilters, setActiveFilters] = useState([]);
  const [hintBases, setHintBases] = useState([]);
  const [revealed, setRevealed] = useState(false);
  const toggleHint = (b) => setHintBases(
    (prev) => prev.includes(b) ? prev.filter((x) => x !== b) : [...prev, b].sort((a, c) => a - c)
  );
  const numbers = useMemo(
    () => boardNumbers(size, round, activeFilters),
    [size, round, activeFilters]
  );
  const primesOnBoard = useMemo(() => numbers.filter(isPrime), [numbers]);
  const foundPrimes = primesOnBoard.filter((n) => picked[n] === "ok").length;
  const remaining = primesOnBoard.length - foundPrimes;
  useEffect(() => {
    if (phase !== "playing" || mode !== "timeattack") return;
    const id = setInterval(() => {
      setLeft((v) => {
        if (v <= 1) {
          clearInterval(id);
          setPhase("finished");
          return 0;
        }
        return v - 1;
      });
    }, 1e3);
    return () => clearInterval(id);
  }, [phase, mode]);
  useEffect(() => {
    if (phase === "playing" && remaining === 0 && primesOnBoard.length > 0 && !allFoundShownRef.current) {
      allFoundShownRef.current = true;
      setAllFoundToast(true);
    }
  }, [phase, remaining, primesOnBoard.length]);
  useEffect(() => {
    if (!allFoundToast) return;
    const id = setTimeout(() => setAllFoundToast(false), 3e3);
    return () => clearTimeout(id);
  }, [allFoundToast]);
  useEffect(() => {
    return () => {
      if (comboTimeoutRef.current) clearTimeout(comboTimeoutRef.current);
    };
  }, []);
  const startGame = () => {
    setScores(Array.from({ length: numPlayers }, () => 0));
    setSelected(0);
    setRound(1);
    setPicked({});
    setModal(null);
    setConfirmNext(false);
    setActiveFilters(filters);
    setRevealed(false);
    setWrongClicks([]);
    setFloats([]);
    lastOkRef.current = 0;
    allFoundShownRef.current = false;
    setAllFoundToast(false);
    resetGauge();
    setLeft(timeLimit);
    setPhase("playing");
  };
  const registerWrong = (n) => {
    if (comboTimeoutRef.current) clearTimeout(comboTimeoutRef.current);
    comboTimeoutRef.current = null;
    lastOkRef.current = 0;
    resetGauge();
    setWrongClicks((w) => w.includes(n) ? w : [...w, n]);
  };
  const clickTile = (n) => {
    if (picked[n]) return;
    if (n === 1) {
      beep("bad");
      setPicked((p) => ({ ...p, 1: "bad" }));
      setScores((s) => s.map((v, i) => i === selected ? v - 1 : v));
      registerWrong(1);
      setModal({ n: 1, one: true });
      return;
    }
    if (isPrime(n)) {
      beep("ok");
      const now = Date.now();
      const combo = lastOkRef.current > 0 && now - lastOkRef.current <= 3e3;
      lastOkRef.current = now;
      const gain = combo ? 2 : 1;
      setPicked((p) => ({ ...p, [n]: "ok" }));
      setScores((s) => s.map((v, i) => i === selected ? v + gain : v));
      pushFloat(n, combo ? "+2 (COMBO! 🔥)" : "+1", combo);
      startGauge();
    } else {
      beep("bad");
      setPicked((p) => ({ ...p, [n]: "bad" }));
      setScores((s) => s.map((v, i) => i === selected ? v - 1 : v));
      registerWrong(n);
      setModal({ n, one: false });
    }
  };
  const goNext = () => {
    beep("ok");
    setRound((r) => r + 1);
    setPicked({});
    setModal(null);
    setConfirmNext(false);
    setRevealed(false);
    setAllFoundToast(false);
    allFoundShownRef.current = false;
  };
  const nextNumbers = () => {
    if (remaining > 0) {
      beep("bad");
      setConfirmNext(true);
      return;
    }
    goNext();
  };
  if (phase === "setup") {
    return /* @__PURE__ */ jsx("div", { className: "min-h-screen bg-background", children: /* @__PURE__ */ jsxs("div", { className: "mx-auto max-w-3xl px-4 py-6 md:py-10", children: [
      /* @__PURE__ */ jsx(GameTopBar, { title: "소수 찾기 — 게임 설정" }),
      /* @__PURE__ */ jsxs("div", { className: "setup-boxed mt-8 space-y-4", children: [
        /* @__PURE__ */ jsx(HowToPlay, { children: "숫자판에서 소수만 찾아 누르세요. 소수를 누르면 초록색으로 +1점, 합성수를 누르면 빨간색으로 −1점이며 완전 소인수분해로 이유를 알려줍니다." }),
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
              className: "min-w-0 rounded-xl border border-border bg-background/60 px-3 py-2.5 text-sm outline-none focus:border-primary/60"
            },
            i
          )) })
        ] }),
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("label", { className: "mb-2 block text-sm font-semibold", children: "게임 모드" }),
          /* @__PURE__ */ jsx("div", { className: "grid grid-cols-1 gap-2 md:grid-cols-2", children: [
            { v: "practice", label: "연습 모드", desc: "시간 제한 없이 천천히" },
            { v: "timeattack", label: "타임어택 모드", desc: "제한 시간 안에 최대한 많이" }
          ].map((m) => /* @__PURE__ */ jsxs(
            "button",
            {
              onClick: () => setMode(m.v),
              className: "cursor-pointer rounded-xl border-2 px-3 py-3 text-sm font-bold transition-all hover:-translate-y-0.5 hover:shadow-md " + (mode === m.v ? "border-primary bg-primary/10 ring-2 ring-primary/40" : "border-border bg-background/40"),
              children: [
                /* @__PURE__ */ jsx("div", { children: m.label }),
                /* @__PURE__ */ jsx("div", { className: "mt-0.5 text-[11px] font-medium text-muted-foreground", children: m.desc })
              ]
            },
            m.v
          )) })
        ] }),
        mode === "timeattack" && /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("label", { className: "mb-2 block text-sm font-semibold", children: "제한 시간" }),
          /* @__PURE__ */ jsx("div", { className: "grid grid-cols-4 gap-2", children: TIME_OPTIONS.map((t) => /* @__PURE__ */ jsx(
            "button",
            {
              onClick: () => setTimeLimit(t),
              className: "cursor-pointer rounded-xl border-2 px-3 py-3 text-sm font-bold transition-all hover:-translate-y-0.5 hover:shadow-md " + (timeLimit === t ? "border-primary bg-primary/10 ring-2 ring-primary/40" : "border-border bg-background/40"),
              children: t < 60 ? `${t}초` : `${t / 60}분`
            },
            t
          )) })
        ] }),
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("label", { className: "mb-2 block text-sm font-semibold", children: "숫자판 크기" }),
          /* @__PURE__ */ jsx("div", { className: "grid grid-cols-3 gap-2", children: GRID_SIZES.map((g) => /* @__PURE__ */ jsx(
            "button",
            {
              onClick: () => setSize(g.v),
              className: "cursor-pointer rounded-xl border-2 px-3 py-3 text-sm font-bold transition-all hover:-translate-y-0.5 hover:shadow-md " + (size === g.v ? "border-primary bg-primary/10 ring-2 ring-primary/40" : "border-border bg-background/40"),
              children: g.label
            },
            g.v
          )) }),
          /* @__PURE__ */ jsxs("p", { className: "mt-2 text-xs text-muted-foreground", children: [
            "1라운드는 1~",
            perRound(size),
            ", 2라운드는 ",
            perRound(size) + 1,
            "~",
            perRound(size) * 2,
            " … 이렇게 이어집니다."
          ] })
        ] }),
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("label", { className: "mb-2 block text-sm font-semibold", children: "배수 제거 옵션" }),
          /* @__PURE__ */ jsx("div", { className: "grid grid-cols-4 gap-2", children: FILTER_BASES.map((b) => {
            const on = filters.includes(b);
            return /* @__PURE__ */ jsxs(
              "button",
              {
                onClick: () => toggleFilter(b),
                "aria-pressed": on,
                className: "cursor-pointer rounded-xl border-2 px-3 py-3 text-center text-sm font-bold transition-all hover:-translate-y-0.5 hover:shadow-md " + (on ? "border-primary bg-primary/10 ring-2 ring-primary/40" : "border-border bg-background/40"),
                children: [
                  b,
                  "의 배수"
                ]
              },
              b
            );
          }) }),
          /* @__PURE__ */ jsx("p", { className: "mt-2 text-xs text-muted-foreground", children: "선택한 배수는 숫자판에서 처음부터 제거되고, 빈칸 없이 다음 숫자들로 채워집니다." })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "space-y-3", children: [
          /* @__PURE__ */ jsxs(
            "button",
            {
              onClick: () => setShowRemaining((v) => !v),
              className: "flex w-full cursor-pointer items-center justify-between rounded-xl border-2 border-border bg-background/40 px-4 py-3 text-sm font-bold transition-all hover:bg-background/60",
              children: [
                /* @__PURE__ */ jsx("span", { children: "남은 소수 개수 표시" }),
                /* @__PURE__ */ jsx(
                  "span",
                  {
                    className: "relative flex h-6 w-12 shrink-0 items-center rounded-full border px-0.5 transition-all " + (showRemaining ? "justify-end border-primary bg-primary/30" : "justify-start border-border bg-secondary"),
                    children: /* @__PURE__ */ jsx(
                      "span",
                      {
                        className: "block h-5 w-5 rounded-full shadow transition-all " + (showRemaining ? "bg-primary" : "bg-muted-foreground/60")
                      }
                    )
                  }
                )
              ]
            }
          ),
          /* @__PURE__ */ jsxs(
            "button",
            {
              onClick: () => setHintEnabled((v) => !v),
              className: "flex w-full cursor-pointer items-center justify-between rounded-xl border-2 border-border bg-background/40 px-4 py-3 text-sm font-bold transition-all hover:bg-background/60",
              children: [
                /* @__PURE__ */ jsx("span", { children: "배수 힌트 사용" }),
                /* @__PURE__ */ jsx(
                  "span",
                  {
                    className: "relative flex h-6 w-12 shrink-0 items-center rounded-full border px-0.5 transition-all " + (hintEnabled ? "justify-end border-primary bg-primary/30" : "justify-start border-border bg-secondary"),
                    children: /* @__PURE__ */ jsx(
                      "span",
                      {
                        className: "block h-5 w-5 rounded-full shadow transition-all " + (hintEnabled ? "bg-primary" : "bg-muted-foreground/60")
                      }
                    )
                  }
                )
              ]
            }
          )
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
    return /* @__PURE__ */ jsx(ResultScreen, { title: "소수 찾기", scores, displayName, onNewGame: () => setPhase("setup"), children: /* @__PURE__ */ jsxs("div", { className: "mt-6 rounded-3xl border border-destructive/30 bg-destructive/5 p-5", children: [
      /* @__PURE__ */ jsx("h3", { className: "mb-3 text-sm font-bold uppercase tracking-wider text-destructive", children: "⚠️ 클릭했던 오답 (함정 수) 분석" }),
      wrongClicks.length === 0 ? /* @__PURE__ */ jsx("p", { className: "rounded-xl border border-dashed border-border bg-background/30 px-4 py-6 text-center text-sm text-muted-foreground", children: "오답 없이 완벽하게 소수만 찾으셨습니다! 👏" }) : /* @__PURE__ */ jsx("div", { className: "grid grid-cols-1 gap-2 sm:grid-cols-2", children: wrongClicks.map((n) => /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-3 rounded-lg border border-border/60 bg-background/40 px-3 py-2 text-sm", children: [
        /* @__PURE__ */ jsx("span", { className: "text-lg font-black tabular-nums text-foreground", children: n }),
        /* @__PURE__ */ jsx("span", { className: "text-xs text-muted-foreground", children: n === 1 ? "소수도 합성수도 아님" : `${primeFactors(n).join(" × ")} (합성수)` })
      ] }, n)) })
    ] }) });
  }
  const lowTime = mode === "timeattack" && left <= 10;
  return /* @__PURE__ */ jsxs("div", { className: "min-h-screen bg-background", children: [
    /* @__PURE__ */ jsxs("div", { className: "mx-auto max-w-6xl px-4 py-6 md:py-8", children: [
      /* @__PURE__ */ jsx(
        GameTopBar,
        {
          title: "소수 찾기",
          onBack: () => setPhase("setup"),
          onEnd: () => setPhase("finished")
        }
      ),
      /* @__PURE__ */ jsxs("div", { className: "mt-6 grid gap-5 lg:grid-cols-[1.4fr_1fr]", children: [
        /* @__PURE__ */ jsx("div", { className: "relative rounded-3xl border border-border bg-card p-4 shadow-[var(--shadow-card)] md:p-6", children: /* @__PURE__ */ jsx(
          "div",
          {
            className: "grid gap-1.5",
            style: { gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))` },
            children: numbers.map((n) => {
              const st = picked[n];
              const dots = hintBases.filter((b) => n % b === 0);
              const fill = hintStyle === "fill" && !st ? stripeBackground(dots) : void 0;
              const reveal = revealed && !st && isPrime(n);
              return /* @__PURE__ */ jsxs(
                "button",
                {
                  onClick: () => clickTile(n),
                  disabled: !!st,
                  style: {
                    fontSize: `clamp(0.7rem, calc(min(58vh, 62vw) / ${size} * 0.42), 3rem)`,
                    ...fill ? { backgroundImage: fill } : null
                  },
                  className: "relative flex aspect-square min-h-0 min-w-0 items-center justify-center rounded-xl border-2 font-extrabold leading-none tabular-nums transition-all " + (st === "ok" ? "border-success bg-success/20 text-success" : st === "bad" ? "border-destructive bg-destructive/20 text-destructive line-through" : reveal ? "cursor-pointer border-success bg-success/10 text-success shadow-[0_0_18px_var(--color-success)] ring-2 ring-success/60" : "cursor-pointer border-border bg-background/50 hover:border-primary hover:bg-primary/10 hover:shadow-md"),
                  children: [
                    n,
                    hintStyle === "dots" && dots.length > 0 && /* @__PURE__ */ jsx("span", { className: "pointer-events-none absolute bottom-1 flex gap-0.5", children: dots.map((b) => /* @__PURE__ */ jsx(
                      "span",
                      {
                        className: "block h-1.5 w-1.5 rounded-full",
                        style: { background: HINT_COLORS[b] }
                      },
                      b
                    )) }),
                    floats.filter((f) => f.n === n).map((f) => /* @__PURE__ */ jsx(
                      "span",
                      {
                        className: "pointer-events-none absolute -top-2 left-1/2 -translate-x-1/2 animate-pulse text-xs font-black " + (f.combo ? "text-primary" : "text-success"),
                        children: f.text
                      },
                      f.id
                    ))
                  ]
                },
                n
              );
            })
          }
        ) }),
        /* @__PURE__ */ jsxs("div", { className: "flex flex-col gap-4", children: [
          mode === "timeattack" && /* @__PURE__ */ jsxs(
            "div",
            {
              className: "rounded-3xl border p-4 text-center shadow-[var(--shadow-card)] md:p-5 " + (lowTime ? "border-destructive/50 bg-destructive/10" : "border-border bg-card"),
              children: [
                /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-center gap-1.5 text-xs font-bold uppercase tracking-wider text-muted-foreground", children: [
                  /* @__PURE__ */ jsx(Timer, { className: "h-3.5 w-3.5" }),
                  " 남은 시간"
                ] }),
                /* @__PURE__ */ jsx(
                  "div",
                  {
                    className: "mt-1 text-4xl font-black tabular-nums " + (lowTime ? "text-destructive" : "text-foreground"),
                    children: fmtTime(left)
                  }
                )
              ]
            }
          ),
          /* @__PURE__ */ jsxs("div", { className: "rounded-3xl border border-border bg-card p-4 shadow-[var(--shadow-card)] md:p-5", children: [
            /* @__PURE__ */ jsxs("div", { className: "mb-2 flex items-center justify-between text-sm font-bold", children: [
              /* @__PURE__ */ jsx("span", { children: "콤보 게이지" }),
              /* @__PURE__ */ jsx("span", { className: gaugeWidth > 0 ? "text-primary" : "text-muted-foreground", children: gaugeWidth > 0 ? "🔥 콤보 가능!" : "콤보 대기" })
            ] }),
            /* @__PURE__ */ jsx("div", { className: "h-3 overflow-hidden rounded-full bg-secondary", children: /* @__PURE__ */ jsx(
              "div",
              {
                className: "h-full rounded-full bg-primary transition-[width] duration-300",
                style: {
                  width: `${gaugeWidth}%`,
                  transitionDuration: gaugeActive ? "3000ms" : "0ms",
                  transitionTimingFunction: "linear"
                }
              }
            ) })
          ] }),
          /* @__PURE__ */ jsx("div", { className: "rounded-3xl border border-border bg-card p-4 shadow-[var(--shadow-card)] md:p-5", children: /* @__PURE__ */ jsx(Scoreboard, { scores, displayName, current: selected, onSelect: setSelected, progress: progressLabel(round, Infinity, "라운드") }) }),
          showRemaining && /* @__PURE__ */ jsxs("div", { className: "rounded-3xl border border-border bg-card p-4 text-center shadow-[var(--shadow-card)] md:p-5", children: [
            /* @__PURE__ */ jsx("div", { className: "text-xs font-bold uppercase tracking-wider text-muted-foreground", children: "찾은 소수" }),
            /* @__PURE__ */ jsxs("div", { className: "mt-1 text-2xl font-black tabular-nums text-foreground", children: [
              foundPrimes,
              " / ",
              primesOnBoard.length
            ] })
          ] }),
          hintEnabled && /* @__PURE__ */ jsxs("div", { className: "rounded-3xl border border-border bg-card p-4 shadow-[var(--shadow-card)] md:p-5", children: [
            /* @__PURE__ */ jsxs("div", { className: "mb-3 flex items-center justify-between", children: [
              /* @__PURE__ */ jsx("h3", { className: "text-sm font-bold uppercase tracking-wider text-muted-foreground", children: "배수 힌트" }),
              /* @__PURE__ */ jsx("div", { className: "flex gap-1", children: [
                { v: "dots", label: "점 표시" },
                { v: "fill", label: "배경색 표시" }
              ].map((h) => /* @__PURE__ */ jsx(
                "button",
                {
                  onClick: () => setHintStyle(h.v),
                  className: "rounded-full px-2.5 py-1 text-[11px] font-bold transition-all " + (hintStyle === h.v ? "bg-primary text-primary-foreground shadow" : "text-muted-foreground hover:text-foreground"),
                  children: h.label
                },
                h.v
              )) })
            ] }),
            /* @__PURE__ */ jsx("div", { className: "grid grid-cols-4 gap-2", children: FILTER_BASES.map((b) => {
              const on = hintBases.includes(b);
              return /* @__PURE__ */ jsxs(
                "button",
                {
                  onClick: () => toggleHint(b),
                  "aria-pressed": on,
                  className: "flex cursor-pointer items-center justify-center gap-1 rounded-lg border-2 px-1.5 py-2 text-xs font-bold transition-all hover:-translate-y-0.5 " + (on ? "border-primary bg-primary/10 ring-2 ring-primary/40" : "border-border bg-background/40"),
                  children: [
                    /* @__PURE__ */ jsx(
                      "span",
                      {
                        className: "block h-2 w-2 rounded-full",
                        style: { background: HINT_COLORS[b] }
                      }
                    ),
                    b,
                    "의 배수"
                  ]
                },
                b
              );
            }) }),
            /* @__PURE__ */ jsx("p", { className: "mt-2 text-xs text-muted-foreground", children: hintStyle === "dots" ? "켜면 해당 배수 칸 아래에 색 점이 표시됩니다." : "켜면 해당 배수 칸의 배경색이 칠해집니다." })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "flex gap-2", children: [
            /* @__PURE__ */ jsxs(
              "button",
              {
                onClick: () => setRevealed((v) => !v),
                "aria-pressed": revealed,
                className: "inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-2xl border-2 px-4 py-3 text-base font-extrabold transition-all hover:shadow-lg " + (revealed ? "border-success bg-success/15 text-success" : "border-border bg-background/50"),
                children: [
                  /* @__PURE__ */ jsx(Eye, { className: "h-4 w-4" }),
                  " 정답 보기"
                ]
              }
            ),
            /* @__PURE__ */ jsxs(
              "button",
              {
                onClick: nextNumbers,
                className: "inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-2xl bg-primary px-4 py-3 text-base font-extrabold text-primary-foreground transition-all hover:-translate-y-0.5 hover:shadow-lg",
                children: [
                  /* @__PURE__ */ jsx(SkipForward, { className: "h-4 w-4" }),
                  " 다음 숫자로"
                ]
              }
            )
          ] })
        ] })
      ] })
    ] }),
    allFoundToast && /* @__PURE__ */ jsx("div", { className: "pointer-events-none fixed bottom-6 left-1/2 z-40 -translate-x-1/2 rounded-2xl border border-success/40 bg-success/20 px-6 py-3 text-center text-sm font-bold text-success shadow-lg backdrop-blur", children: "🎉 모든 소수를 다 찾았습니다!" }),
    confirmNext && /* @__PURE__ */ jsx(
      "div",
      {
        className: "fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4",
        onClick: () => setConfirmNext(false),
        children: /* @__PURE__ */ jsxs(
          "div",
          {
            className: "w-full max-w-sm rounded-2xl border border-border bg-card p-6 text-center shadow-2xl",
            onClick: (e) => e.stopPropagation(),
            children: [
              /* @__PURE__ */ jsx("div", { className: "text-4xl", children: "🤔" }),
              /* @__PURE__ */ jsxs("p", { className: "mt-3 text-base font-extrabold text-foreground", children: [
                "아직 찾지 못한 소수가 ",
                remaining,
                "개 남아있습니다.",
                /* @__PURE__ */ jsx("br", {}),
                "그래도 다음으로 넘어가시겠습니까?"
              ] }),
              /* @__PURE__ */ jsxs("div", { className: "mt-5 flex gap-2", children: [
                /* @__PURE__ */ jsx(
                  "button",
                  {
                    onClick: () => setConfirmNext(false),
                    className: "flex-1 cursor-pointer rounded-2xl border-2 border-border bg-background/60 px-4 py-3 font-bold transition-all hover:-translate-y-0.5",
                    children: "계속 찾기"
                  }
                ),
                /* @__PURE__ */ jsx(
                  "button",
                  {
                    onClick: goNext,
                    className: "flex-1 cursor-pointer rounded-2xl bg-primary px-4 py-3 font-bold text-primary-foreground transition-all hover:-translate-y-0.5 hover:shadow-lg",
                    children: "넘어가기"
                  }
                )
              ] })
            ]
          }
        )
      }
    ),
    modal && /* @__PURE__ */ jsx(
      "div",
      {
        className: "fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4",
        onClick: () => setModal(null),
        children: /* @__PURE__ */ jsxs(
          "div",
          {
            className: "relative w-full max-w-md rounded-2xl border border-border bg-card p-6 text-center shadow-2xl",
            onClick: (e) => e.stopPropagation(),
            children: [
              /* @__PURE__ */ jsx(
                "button",
                {
                  onClick: () => setModal(null),
                  "aria-label": "닫기",
                  className: "absolute right-4 top-4 cursor-pointer rounded-lg p-1 text-muted-foreground hover:bg-secondary",
                  children: /* @__PURE__ */ jsx(X, { className: "h-5 w-5" })
                }
              ),
              /* @__PURE__ */ jsx("div", { className: "text-4xl", children: "❌" }),
              modal.one ? /* @__PURE__ */ jsxs(Fragment, { children: [
                /* @__PURE__ */ jsx("h3", { className: "mt-3 text-xl font-extrabold text-foreground", children: "1은 소수도 합성수도 아닙니다." }),
                /* @__PURE__ */ jsxs("p", { className: "mt-3 text-sm leading-relaxed text-muted-foreground", children: [
                  "소수는 1보다 큰 수 중에서 약수가 1과 자기 자신뿐인 수예요.",
                  /* @__PURE__ */ jsx("br", {}),
                  "1은 약수가 1뿐이므로 소수도 합성수도 아니에요."
                ] })
              ] }) : /* @__PURE__ */ jsxs(Fragment, { children: [
                /* @__PURE__ */ jsxs("h3", { className: "mt-3 text-xl font-extrabold text-destructive", children: [
                  modal.n,
                  "는 소수가 아닙니다!"
                ] }),
                /* @__PURE__ */ jsx("div", { className: "mt-4 rounded-xl border border-primary/30 bg-primary/10 p-4 text-2xl font-black tabular-nums text-foreground", children: factorizationText(modal.n) }),
                /* @__PURE__ */ jsx("p", { className: "mt-3 text-sm leading-relaxed text-muted-foreground", children: "소인수가 두 개 이상이므로 합성수예요." })
              ] }),
              /* @__PURE__ */ jsx(
                "button",
                {
                  onClick: () => setModal(null),
                  className: "mt-6 w-full cursor-pointer rounded-2xl bg-primary px-6 py-3 font-bold text-primary-foreground transition-all hover:-translate-y-0.5 hover:shadow-lg",
                  children: "확인"
                }
              )
            ]
          }
        )
      }
    )
  ] });
}
