import { jsx, jsxs } from "../../vendor/react.js";
import { TimeLimitPicker } from "../components/SetupUI.js";
import { Scoreboard } from "../components/Scoreboard.js";
import { Counter, nameGridCls } from "../components/PlayerSetup.js";
import { createFileRoute } from "../shims/router.js";
import { Suspense, lazy, useEffect, useMemo, useRef, useState } from "../../vendor/react.js";
import { Play, Globe as GlobeIcon, Loader2, HelpCircle, Target, Eye, EyeOff, X, Timer } from "../shims/lucide.js";
import { ResultScreen } from "../components/ResultScreen.js";
import { GameTopBar } from "../components/GameTopBar.js";
import { fetchJsonWithRetry } from "../lib/geo-fetch.js";
import { HowToPlay } from "../components/HowToPlay.js";
import { SmartImg } from "../components/SmartImg.js";
import {
  GEO_JSON_URLS,
  capitalOf,
  centroidOf,
  filterPool,
  flagEmoji,
  flagUrl,
  isoOf,
  nameOf,
  shuffle
} from "../lib/globe-explorer.js";
export const Route = createFileRoute("/globe-explorer")({
  head: () => ({
    meta: [
      { title: "지구본 탐험 — 두뇌 활동 게임" },
      { name: "description", content: "3D 지구본을 돌리며 하이라이트된 나라를 맞혀 보세요." },
      { property: "og:title", content: "지구본 탐험 — 두뇌 활동 게임" },
      { property: "og:description", content: "3D 지구본에서 나라 이름 맞히기 게임." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" }
    ]
  }),
  component: GlobeExplorer
});
const Globe = lazy(async () => {
  const mod = await import("../shims/globe.js");
  return { default: mod.default };
});
const CONTINENTS = [
  { v: "world", label: "전 세계" },
  { v: "asia", label: "아시아" },
  { v: "europe", label: "유럽" },
  { v: "africa", label: "아프리카" },
  { v: "americas", label: "아메리카" },
  { v: "oceania", label: "오세아니아" }
];
const DIFFICULTIES = [
  { v: "easy", label: "쉬움" },
  { v: "normal", label: "보통" },
  { v: "hard", label: "어려움" }
];
const MAP_STYLES = [
  { v: "standard", label: "기본 지도", url: "//unpkg.com/three-globe/example/img/earth-day.jpg" },
  { v: "blank", label: "백지도", url: null },
  { v: "satellite", label: "위성사진", url: "//unpkg.com/three-globe/example/img/earth-blue-marble.jpg" }
];
function GlobeExplorer() {
  const [phase, setPhase] = useState("setup");
  const [numPlayers, setNumPlayers] = useState(1);
  const [playerNames, setPlayerNames] = useState(["", ""]);
  const [questionMode, setQuestionMode] = useState("globe");
  const [targetType, setTargetType] = useState("country");
  const [mapStyle, setMapStyle] = useState("standard");
  const [continent, setContinent] = useState("world");
  const [difficulty, setDifficulty] = useState("easy");
  const [passMode, setPassMode] = useState("manual");
  const [timeLimit, setTimeLimit] = useState(10);
  const [wrongMode, setWrongMode] = useState("continue");
  const [showDiffHelp, setShowDiffHelp] = useState(false);
  const [showLabels, setShowLabels] = useState(false);
  const [oceanMaterial, setOceanMaterial] = useState(null);
  useEffect(() => {
    let alive = true;
    void import("three").then((THREE) => {
      if (alive) setOceanMaterial(new THREE.MeshPhongMaterial({ color: "#5fb8f0" }));
    }).catch(() => {
    });
    return () => {
      alive = false;
    };
  }, []);
  useEffect(() => {
    setPlayerNames((prev) => {
      const next = [...prev];
      while (next.length < numPlayers) next.push("");
      next.length = numPlayers;
      return next;
    });
  }, [numPlayers]);
  const [features, setFeatures] = useState(null);
  const [loadError, setLoadError] = useState(null);
  const [target, setTarget] = useState(null);
  const [choices, setChoices] = useState([]);
  const [wrongChoiceIsos, setWrongChoiceIsos] = useState(/* @__PURE__ */ new Set());
  const [typed, setTyped] = useState("");
  const [scores, setScores] = useState([]);
  const [currentPlayer, setCurrentPlayer] = useState(0);
  const [turn, setTurn] = useState(1);
  const [history, setHistory] = useState([]);
  const [feedback, setFeedback] = useState(null);
  const [solvedIsos, setSolvedIsos] = useState(/* @__PURE__ */ new Set());
  const [wrongIso, setWrongIso] = useState(null);
  const [locked, setLocked] = useState(false);
  const [flashOn, setFlashOn] = useState(true);
  const [dims, setDims] = useState({ w: 700, h: 620 });
  const [hydrated, setHydrated] = useState(false);
  const [timeLeft, setTimeLeft] = useState(0);
  const [turnTick, setTurnTick] = useState(0);
  const globeRef = useRef(null);
  const globeWrapRef = useRef(null);
  const historyRef = useRef(null);
  useEffect(() => {
    setHydrated(true);
  }, []);
  useEffect(() => {
    if (features) return;
    let cancelled = false;
    (async () => {
      try {
        const json = await fetchJsonWithRetry(GEO_JSON_URLS);
        if (!cancelled) setFeatures(json.features);
      } catch (e) {
        if (!cancelled) setLoadError(e?.message || "네트워크 오류");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [features]);
  useEffect(() => {
    if (phase !== "playing") return;
    const id = setInterval(() => setFlashOn((v) => !v), 800);
    return () => clearInterval(id);
  }, [phase]);
  useEffect(() => {
    if (phase !== "playing") return;
    const el = globeWrapRef.current;
    if (!el) return;
    const update = () => {
      const w = el.clientWidth;
      const h = Math.max(480, Math.min(800, Math.round(w * 0.9)));
      setDims({ w, h });
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [phase]);
  useEffect(() => {
    if (historyRef.current) historyRef.current.scrollTop = historyRef.current.scrollHeight;
  }, [history]);
  const capOk = (f) => targetType !== "capital" || capitalOf(f) !== "";
  const choiceLabel = (f) => targetType === "capital" ? capitalOf(f) : nameOf(f);
  const fullLabel = (f) => targetType === "capital" ? `${nameOf(f)} - ${capitalOf(f)}` : nameOf(f);
  const pool = useMemo(() => {
    if (!features) return [];
    return filterPool(features, continent, difficulty).filter((f) => !solvedIsos.has(isoOf(f)) && capOk(f));
  }, [features, continent, difficulty, solvedIsos, targetType]);
  const distractorPool = useMemo(() => {
    if (!features) return [];
    return filterPool(features, continent, difficulty).filter(capOk);
  }, [features, continent, difficulty, targetType]);
  const continentCounts = useMemo(() => {
    const out = {};
    if (!features) return out;
    for (const c of CONTINENTS) {
      out[c.v] = {};
      for (const d of DIFFICULTIES) {
        out[c.v][d.v] = filterPool(features, c.v, d.v).length;
      }
    }
    return out;
  }, [features]);
  const pickNext = (available) => {
    if (available.length === 0) return null;
    const t = available[Math.floor(Math.random() * available.length)];
    const distractors = shuffle(distractorPool.filter((f) => isoOf(f) !== isoOf(t))).slice(0, 3);
    setChoices(shuffle([t, ...distractors]));
    setWrongChoiceIsos(/* @__PURE__ */ new Set());
    setTyped("");
    setTarget(t);
    setTimeout(() => {
      if (!globeRef.current) return;
      const c = centroidOf(t);
      try {
        globeRef.current.pointOfView({ lat: c.lat, lng: c.lng, altitude: 1.6 }, 900);
      } catch {
      }
    }, 50);
    return t;
  };
  useEffect(() => {
    if (phase !== "playing" || !features || target) return;
    pickNext(pool);
  }, [phase, features]);
  const displayName = (i) => playerNames[i]?.trim() || `참가자 ${i + 1}`;
  const startGame = () => {
    setScores(Array.from({ length: numPlayers }, () => 0));
    setHistory([]);
    setSolvedIsos(/* @__PURE__ */ new Set());
    setWrongChoiceIsos(/* @__PURE__ */ new Set());
    setTarget(null);
    setChoices([]);
    setTyped("");
    setTurn(1);
    setCurrentPlayer(0);
    setLoadError(null);
    setTurnTick(0);
    setPhase("playing");
  };
  const advanceTurn = () => {
    setCurrentPlayer((p) => (p + 1) % numPlayers);
    setTurn((t) => t + 1);
    setTurnTick((t) => t + 1);
  };
  useEffect(() => {
    if (phase !== "playing" || passMode !== "timed" || !target) return;
    setTimeLeft(timeLimit);
    const id = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          clearInterval(id);
          const correctIso = target ? isoOf(target) : "";
          const correctName = target ? fullLabel(target) : "";
          setHistory((h) => [...h, { turn, player: currentPlayer, iso: correctIso, answer: "시간 초과", correctName, result: "skip", delta: 0 }]);
          flashFeedback({ kind: "info", title: "시간 초과", sub: "다음 차례" }, 1e3);
          window.setTimeout(() => {
            advanceTurn();
          }, 1e3);
          return 0;
        }
        return t - 1;
      });
    }, 1e3);
    return () => clearInterval(id);
  }, [phase, passMode, timeLimit, currentPlayer, turnTick, target]);
  const flashFeedback = (fb, ms = 1200) => {
    setFeedback(fb);
    window.setTimeout(() => setFeedback(null), ms);
  };
  const submitAnswer = (guess) => {
    if (!target || locked) return;
    const correctName = fullLabel(target);
    const correctIso = isoOf(target);
    const answerText = choiceLabel(guess);
    const guessIso = isoOf(guess);
    const ok = guessIso === correctIso;
    if (ok) {
      setLocked(true);
      setScores((s) => s.map((v, i) => i === currentPlayer ? v + 1 : v));
      setSolvedIsos((prev) => new Set(prev).add(correctIso));
      setHistory((h) => [...h, { turn, player: currentPlayer, iso: correctIso, answer: answerText || "—", correctName, result: "correct", delta: 1 }]);
      flashFeedback({ kind: "ok", title: "정답!", sub: `+1점 · ${correctName}` });
      window.setTimeout(() => {
        const filtered = (features ?? []).filter((f) => {
          const iso = isoOf(f);
          if (iso === correctIso) return false;
          return true;
        });
        const nextAvail = filterPool(filtered, continent, difficulty).filter((f) => !solvedIsos.has(isoOf(f)) && isoOf(f) !== correctIso && capOk(f));
        if (nextAvail.length === 0) {
          setPhase("finished");
        } else {
          advanceTurn();
          pickNext(nextAvail);
        }
        setLocked(false);
      }, 1200);
      return;
    }
    setScores((s) => s.map((v, i) => i === currentPlayer ? Math.max(0, v - 1) : v));
    if (wrongMode === "continue" && typeof guess !== "string") {
      setWrongChoiceIsos((prev) => new Set(prev).add(guessIso));
      setHistory((h) => [...h, { turn, player: currentPlayer, iso: correctIso, answer: answerText || "—", correctName, result: "wrong", delta: -1 }]);
      flashFeedback({ kind: "bad", title: "오답", sub: "다시 도전 (−1점)" }, 900);
      return;
    }
    setLocked(true);
    setWrongIso(correctIso);
    window.setTimeout(() => setWrongIso(null), 1400);
    setHistory((h) => [...h, { turn, player: currentPlayer, iso: correctIso, answer: answerText || "—", correctName, result: "wrong", delta: -1 }]);
    flashFeedback({ kind: "bad", title: "오답", sub: `정답: ${correctName} (−1점)` }, 1400);
    window.setTimeout(() => {
      const nextAvail = filterPool(features ?? [], continent, difficulty).filter((f) => !solvedIsos.has(isoOf(f)));
      if (nextAvail.length === 0) {
        setPhase("finished");
      } else {
        advanceTurn();
        pickNext(nextAvail);
      }
      setLocked(false);
    }, 1400);
  };
  const focusTarget = () => {
    if (!target || !globeRef.current) return;
    const c = centroidOf(target);
    try {
      globeRef.current.pointOfView({ lat: c.lat, lng: c.lng, altitude: 1.4 }, 800);
    } catch {
    }
  };
  if (phase === "setup") {
    const disabledCombo = (c, d) => (continentCounts[c]?.[d] ?? 0) < 3;
    return /* @__PURE__ */ jsxs("div", { className: "min-h-screen bg-background", children: [
      /* @__PURE__ */ jsxs("div", { className: "mx-auto max-w-3xl px-4 py-6 md:py-10", children: [
        /* @__PURE__ */ jsx(GameTopBar, { title: "지구본 탐험 — 게임 설정" }),
        /* @__PURE__ */ jsxs("div", { className: "setup-boxed mt-8 space-y-4", children: [
          /* @__PURE__ */ jsx(HowToPlay, { children: "지구본을 이리저리 돌리며 불이 들어온 나라의 이름을 맞혀보세요!" }),
          /* @__PURE__ */ jsxs("div", { children: [
            /* @__PURE__ */ jsx(Counter, { label: "참가자 수", value: numPlayers, min: 1, max: 8, onChange: setNumPlayers }),
            /* @__PURE__ */ jsx("p", { className: "mt-2 text-xs text-muted-foreground", children: "참가자는 최대 8명까지 참여 가능합니다." }),
            /* @__PURE__ */ jsx("div", { className: nameGridCls(numPlayers), children: Array.from({ length: numPlayers }).map((_, i) => /* @__PURE__ */ jsx(
              "input",
              {
                type: "text",
                value: playerNames[i] ?? "",
                onChange: (e) => setPlayerNames((prev) => {
                  const n = [...prev];
                  n[i] = e.target.value;
                  return n;
                }),
                placeholder: `참가자 ${i + 1}`,
                maxLength: 20,
                className: "rounded-xl border border-border bg-background/60 px-3 py-2.5 text-sm outline-none focus:border-primary/60"
              },
              i
            )) })
          ] }),
          /* @__PURE__ */ jsxs("div", { children: [
            /* @__PURE__ */ jsx("label", { className: "mb-2 block text-sm font-semibold", children: "문제 유형" }),
            /* @__PURE__ */ jsx("div", { className: "grid grid-cols-2 gap-2", children: [
              { v: "country", label: "나라 이름" },
              { v: "capital", label: "수도 이름" }
            ].map((s) => /* @__PURE__ */ jsx(
              "button",
              {
                onClick: () => setTargetType(s.v),
                className: "cursor-pointer rounded-xl border-2 px-3 py-3 text-sm font-bold transition-all hover:-translate-y-0.5 hover:shadow-md " + (targetType === s.v ? "border-primary bg-primary/10 ring-2 ring-primary/40" : "border-border bg-background/40"),
                children: s.label
              },
              s.v
            )) })
          ] }),
          /* @__PURE__ */ jsxs("div", { children: [
            /* @__PURE__ */ jsx("label", { className: "mb-2 block text-sm font-semibold", children: "출제 모드" }),
            /* @__PURE__ */ jsx("div", { className: "grid grid-cols-2 gap-2", children: [
              { v: "globe", label: "지구본" },
              { v: "flag", label: "지구본 + 국기" }
            ].map((s) => /* @__PURE__ */ jsx(
              "button",
              {
                onClick: () => setQuestionMode(s.v),
                className: "cursor-pointer rounded-xl border-2 px-3 py-3 text-sm font-bold transition-all hover:-translate-y-0.5 hover:shadow-md " + (questionMode === s.v ? "border-primary bg-primary/10 ring-2 ring-primary/40" : "border-border bg-background/40"),
                children: s.label
              },
              s.v
            )) })
          ] }),
          /* @__PURE__ */ jsxs("div", { children: [
            /* @__PURE__ */ jsxs("div", { className: "mb-2 flex items-center gap-2", children: [
              /* @__PURE__ */ jsx("label", { className: "block text-sm font-semibold", children: "난이도" }),
              /* @__PURE__ */ jsx("button", { onClick: () => setShowDiffHelp(true), className: "inline-flex h-5 w-5 cursor-pointer items-center justify-center rounded-full text-muted-foreground hover:text-primary", "aria-label": "난이도 안내", children: /* @__PURE__ */ jsx(HelpCircle, { className: "h-4 w-4" }) })
            ] }),
            /* @__PURE__ */ jsx("div", { className: "grid grid-cols-3 gap-2", children: DIFFICULTIES.map((d) => {
              const disabled = (continentCounts[continent]?.[d.v] ?? 0) < 3;
              return /* @__PURE__ */ jsx(
                "button",
                {
                  onClick: () => !disabled && setDifficulty(d.v),
                  disabled,
                  className: "cursor-pointer rounded-xl border-2 px-3 py-3 text-sm font-bold transition-all hover:-translate-y-0.5 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-40 " + (difficulty === d.v ? "border-primary bg-primary/10 ring-2 ring-primary/40" : "border-border bg-background/40"),
                  children: /* @__PURE__ */ jsx("div", { children: d.label })
                },
                d.v
              );
            }) }),
            /* @__PURE__ */ jsx("p", { className: "mt-2 whitespace-nowrap overflow-x-auto text-xs text-muted-foreground no-scrollbar", children: "쉬움: 주요국가 위주 | 보통: 중소형 국가 포함 | 어려움: 전세계 소국·섬나라 포함" })
          ] }),
          /* @__PURE__ */ jsxs("div", { children: [
            /* @__PURE__ */ jsx("label", { className: "mb-2 block text-sm font-semibold", children: "대상 대륙" }),
            /* @__PURE__ */ jsx("div", { className: "grid grid-cols-6 gap-2", children: CONTINENTS.map((c) => {
              const n = continentCounts[c.v]?.[difficulty] ?? 0;
              const disabled = disabledCombo(c.v, difficulty);
              return /* @__PURE__ */ jsxs(
                "button",
                {
                  onClick: () => !disabled && setContinent(c.v),
                  disabled,
                  className: "cursor-pointer rounded-xl border-2 px-2 py-3 text-xs font-bold transition-all hover:-translate-y-0.5 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-40 " + (continent === c.v ? "border-primary bg-primary/10 ring-2 ring-primary/40" : "border-border bg-background/40"),
                  children: [
                    /* @__PURE__ */ jsx("div", { children: c.label }),
                    /* @__PURE__ */ jsxs("div", { className: "mt-0.5 text-[10px] font-medium text-muted-foreground", children: [
                      "(",
                      n,
                      "개국)"
                    ] })
                  ]
                },
                c.v
              );
            }) })
          ] }),
          /* @__PURE__ */ jsxs("div", { children: [
            /* @__PURE__ */ jsx("label", { className: "mb-2 block text-sm font-semibold", children: "지도 스타일" }),
            /* @__PURE__ */ jsx("div", { className: "grid grid-cols-3 gap-2", children: MAP_STYLES.map((m) => /* @__PURE__ */ jsx(
              "button",
              {
                onClick: () => setMapStyle(m.v),
                className: "cursor-pointer rounded-xl border-2 px-3 py-3 text-sm font-bold transition-all hover:-translate-y-0.5 hover:shadow-md " + (mapStyle === m.v ? "border-primary bg-primary/10 ring-2 ring-primary/40" : "border-border bg-background/40"),
                children: m.label
              },
              m.v
            )) })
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
          /* @__PURE__ */ jsxs("div", { children: [
            /* @__PURE__ */ jsx("label", { className: "mb-2 block text-sm font-semibold", children: "오답 처리 방식" }),
            /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-2 gap-2", children: [
              /* @__PURE__ */ jsxs(
                "button",
                {
                  onClick: () => setWrongMode("continue"),
                  className: "cursor-pointer rounded-xl border-2 px-3 py-3 text-sm font-bold transition-all hover:-translate-y-0.5 hover:shadow-md " + (wrongMode === "continue" ? "border-primary bg-primary/10 ring-2 ring-primary/40" : "border-border bg-background/40"),
                  children: [
                    /* @__PURE__ */ jsx("div", { children: "남은 보기 계속 도전" }),
                    /* @__PURE__ */ jsx("div", { className: "mt-0.5 text-[11px] font-medium text-muted-foreground", children: "−1점 · 같은 문제 유지" })
                  ]
                }
              ),
              /* @__PURE__ */ jsxs(
                "button",
                {
                  onClick: () => setWrongMode("reveal"),
                  className: "cursor-pointer rounded-xl border-2 px-3 py-3 text-sm font-bold transition-all hover:-translate-y-0.5 hover:shadow-md " + (wrongMode === "reveal" ? "border-primary bg-primary/10 ring-2 ring-primary/40" : "border-border bg-background/40"),
                  children: [
                    /* @__PURE__ */ jsx("div", { children: "정답 즉시 공개" }),
                    /* @__PURE__ */ jsx("div", { className: "mt-0.5 text-[11px] font-medium text-muted-foreground", children: "−1점 · 차례 넘김" })
                  ]
                }
              )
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
      ] }),
      showDiffHelp && /* @__PURE__ */ jsx("div", { className: "fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4", onClick: () => setShowDiffHelp(false), children: /* @__PURE__ */ jsxs("div", { className: "w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-2xl", onClick: (e) => e.stopPropagation(), children: [
        /* @__PURE__ */ jsxs("div", { className: "mb-3 flex items-center justify-between", children: [
          /* @__PURE__ */ jsx("h3", { className: "text-lg font-extrabold", children: "난이도 기준" }),
          /* @__PURE__ */ jsx("button", { onClick: () => setShowDiffHelp(false), className: "cursor-pointer text-muted-foreground hover:text-foreground", children: /* @__PURE__ */ jsx(X, { className: "h-5 w-5" }) })
        ] }),
        /* @__PURE__ */ jsxs("ul", { className: "space-y-3 text-sm", children: [
          /* @__PURE__ */ jsxs("li", { children: [
            /* @__PURE__ */ jsx("b", { className: "text-emerald-600", children: "쉬움" }),
            " — 인구 3,000만 명 이상의 대국 위주"
          ] }),
          /* @__PURE__ */ jsxs("li", { children: [
            /* @__PURE__ */ jsx("b", { className: "text-amber-600", children: "보통" }),
            " — 인구 500만 명 이상 또는 면적 100,000km² 이상"
          ] }),
          /* @__PURE__ */ jsxs("li", { children: [
            /* @__PURE__ */ jsx("b", { className: "text-rose-600", children: "어려움" }),
            " — 모든 국가 포함"
          ] })
        ] }),
        /* @__PURE__ */ jsx("p", { className: "mt-3 text-xs text-muted-foreground", children: "기준: 인구 5,000만 명 · 면적 500,000km² 등을 참고합니다." })
      ] }) })
    ] });
  }
  if (phase === "finished") {
    return /* @__PURE__ */ jsx(ResultScreen, { title: "지구본 탐험", scores, displayName, onNewGame: () => setPhase("setup") });
  }
  const styleUrl = MAP_STYLES.find((s) => s.v === mapStyle)?.url ?? null;
  const isBlank = mapStyle === "blank";
  const polygonCap = (d) => {
    const iso = isoOf(d);
    if (solvedIsos.has(iso)) return "rgba(34,197,94,0.75)";
    if (wrongIso === iso) return "rgba(239,68,68,0.85)";
    if (target && iso === isoOf(target)) return flashOn ? "rgba(250,204,21,0.9)" : "rgba(250,204,21,0.35)";
    if (isBlank) return "#ffffff";
    if (mapStyle === "standard") {
      let h = 0;
      for (let i = 0; i < iso.length; i++) h = h * 31 + iso.charCodeAt(i) | 0;
      const hue = Math.abs(h) % 360;
      return `hsla(${hue}, 55%, 70%, 0.55)`;
    }
    return "rgba(0,0,0,0)";
  };
  const polygonSide = () => isBlank ? "rgba(255,255,255,1)" : "rgba(0,0,0,0.15)";
  const polygonStroke = () => isBlank ? "#000000" : "#1f2937";
  return /* @__PURE__ */ jsx("div", { className: "min-h-screen bg-background", children: /* @__PURE__ */ jsxs("div", { className: "mx-auto max-w-[88rem] px-4 py-6 md:py-8", children: [
    /* @__PURE__ */ jsx(
      GameTopBar,
      {
        title: "지구본 탐험",
        onBack: () => setPhase("setup"),
        onEnd: () => setPhase("finished")
      }
    ),
    /* @__PURE__ */ jsxs("div", { className: "mt-6 grid gap-5 lg:grid-cols-[1fr_360px]", children: [
      /* @__PURE__ */ jsxs("div", { className: "relative rounded-3xl border border-border bg-card p-3 shadow-[var(--shadow-card)]", ref: globeWrapRef, style: { background: isBlank ? "#f8fafc" : void 0 }, children: [
        loadError && /* @__PURE__ */ jsxs("div", { className: "flex h-[500px] items-center justify-center text-center text-sm text-destructive", children: [
          "지도 데이터 로드 실패: ",
          loadError
        ] }),
        !loadError && (!hydrated || !features) && /* @__PURE__ */ jsxs("div", { className: "flex h-[500px] items-center justify-center text-muted-foreground", children: [
          /* @__PURE__ */ jsx(Loader2, { className: "mr-2 h-5 w-5 animate-spin" }),
          " 지도를 불러오는 중입니다..."
        ] }),
        hydrated && features && !loadError && /* @__PURE__ */ jsx(Suspense, { fallback: /* @__PURE__ */ jsxs("div", { className: "flex h-[500px] items-center justify-center text-muted-foreground", children: [
          /* @__PURE__ */ jsx(Loader2, { className: "mr-2 h-5 w-5 animate-spin" }),
          " 렌더링 중…"
        ] }), children: /* @__PURE__ */ jsx(
          Globe,
          {
            ref: globeRef,
            width: dims.w - 24,
            height: dims.h,
            backgroundColor: "rgba(0,0,0,0)",
            globeImageUrl: styleUrl ?? void 0,
            ...isBlank && oceanMaterial ? { globeMaterial: oceanMaterial } : {},
            showGlobe: true,
            showAtmosphere: !isBlank,
            atmosphereColor: "#7dd3fc",
            atmosphereAltitude: 0.18,
            polygonsData: features,
            polygonAltitude: (d) => target && isoOf(d) === isoOf(target) ? 0.03 : 6e-3,
            polygonCapColor: polygonCap,
            polygonSideColor: polygonSide,
            polygonStrokeColor: polygonStroke,
            polygonLabel: showLabels ? (d) => `<div style="background:rgba(15,23,42,0.85);color:#fff;padding:4px 8px;border-radius:6px;font-weight:700">${nameOf(d)}</div>` : (() => ""),
            onPolygonClick: (d) => {
              if (globeRef.current) {
                const c = centroidOf(d);
                try {
                  globeRef.current.pointOfView({ lat: c.lat, lng: c.lng, altitude: 1.6 }, 700);
                } catch {
                }
              }
            }
          }
        ) }),
        /* @__PURE__ */ jsxs("div", { className: "absolute left-5 top-5 z-20 flex flex-col items-start gap-2", children: [
          /* @__PURE__ */ jsxs(
            "button",
            {
              onClick: () => setShowLabels((v) => !v),
              className: "inline-flex w-44 cursor-pointer items-center justify-center gap-1.5 rounded-full border-2 px-3 py-1.5 text-xs font-bold shadow-md transition-all hover:-translate-y-0.5 " + (showLabels ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background/90 text-foreground"),
              children: [
                showLabels ? /* @__PURE__ */ jsx(Eye, { className: "h-3.5 w-3.5" }) : /* @__PURE__ */ jsx(EyeOff, { className: "h-3.5 w-3.5" }),
                "국명 미리보기 ",
                showLabels ? "ON" : "OFF"
              ]
            }
          ),
          /* @__PURE__ */ jsxs(
            "button",
            {
              onClick: focusTarget,
              className: "inline-flex w-44 cursor-pointer items-center justify-center gap-1.5 rounded-full border-2 border-primary bg-primary px-3.5 py-1.5 text-xs font-bold text-primary-foreground shadow-md transition-all hover:-translate-y-0.5",
              children: [
                /* @__PURE__ */ jsx(Target, { className: "h-3.5 w-3.5" }),
                " 타겟 찾기"
              ]
            }
          )
        ] }),
        passMode === "timed" && /* @__PURE__ */ jsxs(
          "div",
          {
            className: "absolute right-5 top-5 z-20 inline-flex min-w-[11rem] items-center justify-center gap-3 rounded-3xl border-2 px-8 py-5 shadow-md backdrop-blur " + (timeLeft <= 3 ? "border-rose-400/70 bg-rose-50/85 text-rose-600" : "border-border/70 bg-background/85 text-primary"),
            children: [
              /* @__PURE__ */ jsx(Timer, { className: "h-8 w-8" }),
              /* @__PURE__ */ jsx("span", { className: "font-mono text-5xl font-black tabular-nums", children: String(timeLeft).padStart(2, "0") })
            ]
          }
        ),
        questionMode === "flag" && target && /* @__PURE__ */ jsx("div", { className: "pointer-events-none absolute right-4 top-4 z-20", children: /* @__PURE__ */ jsx("div", { className: "rounded-2xl border-2 border-border/70 bg-background/90 px-5 py-4 text-center shadow-xl backdrop-blur", children: flagUrl(target) ? /* @__PURE__ */ jsx(SmartImg, { src: flagUrl(target), alt: "정답 나라의 국기", className: "h-48 w-72 rounded-md border border-border/60 object-cover shadow-sm" }) : /* @__PURE__ */ jsx("div", { className: "text-6xl leading-none", children: flagEmoji(target) || "🏳️" }) }) }),
        /* @__PURE__ */ jsx("div", { className: "pointer-events-none absolute inset-x-0 bottom-5 z-10 flex justify-center", children: /* @__PURE__ */ jsxs("div", { className: "rounded-full border border-border/80 bg-background/85 px-4 py-1.5 text-xs font-bold shadow-md backdrop-blur", children: [
          /* @__PURE__ */ jsx("span", { className: "text-muted-foreground", children: "턴 " }),
          /* @__PURE__ */ jsx("span", { className: "tabular-nums", children: turn }),
          /* @__PURE__ */ jsx("span", { className: "mx-2 text-muted-foreground", children: "·" }),
          /* @__PURE__ */ jsx("span", { children: CONTINENTS.find((c) => c.v === continent)?.label }),
          /* @__PURE__ */ jsx("span", { className: "mx-2 text-muted-foreground", children: "·" }),
          /* @__PURE__ */ jsx("span", { children: DIFFICULTIES.find((d) => d.v === difficulty)?.label })
        ] }) }),
        feedback && /* @__PURE__ */ jsx("div", { className: "pointer-events-none absolute inset-0 z-30 flex items-center justify-center px-4", children: /* @__PURE__ */ jsxs("div", { className: "animate-in fade-in zoom-in-95 rounded-3xl border border-white/50 bg-white/90 px-14 py-12 text-center shadow-[0_25px_80px_-10px_rgba(0,0,0,0.6)]", style: { backdropFilter: "blur(14px)" }, children: [
          /* @__PURE__ */ jsx("div", { className: "text-5xl font-black md:text-6xl " + (feedback.kind === "ok" ? "text-emerald-600" : feedback.kind === "bad" ? "text-rose-600" : "text-primary"), children: feedback.title }),
          /* @__PURE__ */ jsx("div", { className: "mt-3 text-2xl font-extrabold text-slate-900 md:text-3xl", children: feedback.sub })
        ] }) })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "flex flex-col gap-4", children: [
        /* @__PURE__ */ jsx("div", { className: "rounded-2xl border border-border bg-card p-4 shadow-[var(--shadow-card)]", children: /* @__PURE__ */ jsx(Scoreboard, { scores, displayName, current: currentPlayer }) }),
        /* @__PURE__ */ jsxs("div", { className: "rounded-2xl border border-border bg-card p-4 shadow-[var(--shadow-card)]", children: [
          /* @__PURE__ */ jsx("h3", { className: "mb-2 text-sm font-bold uppercase tracking-wider text-muted-foreground", children: "현재 차례" }),
          /* @__PURE__ */ jsxs("div", { className: "mb-3 grid grid-cols-[1fr_2fr_1fr] items-stretch gap-2 px-1 py-2", children: [
            /* @__PURE__ */ jsxs(
              "button",
              {
                type: "button",
                onClick: () => {
                  setCurrentPlayer((p) => (p - 1 + numPlayers) % numPlayers);
                  setTurnTick((t) => t + 1);
                },
                className: "flex cursor-pointer items-center justify-center truncate rounded-lg bg-secondary/50 px-2 py-2 text-xs font-semibold text-muted-foreground opacity-70 transition-all hover:bg-secondary hover:opacity-100",
                title: "이전 참가자에게 차례 되돌리기",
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
              "button",
              {
                type: "button",
                onClick: () => {
                  setCurrentPlayer((p) => (p + 1) % numPlayers);
                  setTurnTick((t) => t + 1);
                },
                className: "flex cursor-pointer items-center justify-center truncate rounded-lg bg-secondary/50 px-2 py-2 text-xs font-semibold text-muted-foreground opacity-70 transition-all hover:bg-secondary hover:opacity-100",
                children: [
                  displayName((currentPlayer + 1) % numPlayers),
                  " →"
                ]
              }
            )
          ] }),
          /* @__PURE__ */ jsx("p", { className: "mt-1 text-xs text-muted-foreground", children: targetType === "capital" ? "노란색으로 깜빡이는 나라의 수도를 맞혀 보세요." : "노란색으로 깜빡이는 나라를 맞혀 보세요." })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "rounded-2xl border-2 border-primary/40 bg-primary/5 p-4 shadow-[var(--shadow-card)]", children: [
          /* @__PURE__ */ jsxs("div", { className: "mb-2 flex items-center gap-2 text-sm font-bold text-foreground", children: [
            /* @__PURE__ */ jsx(GlobeIcon, { className: "h-4 w-4 text-primary" }),
            "정답 선택"
          ] }),
          /* @__PURE__ */ jsx("div", { className: "grid grid-cols-1 gap-2", children: choices.map((c) => {
            const iso = isoOf(c);
            const isWrong = wrongChoiceIsos.has(iso);
            const url = flagUrl(c);
            return /* @__PURE__ */ jsxs(
              "button",
              {
                onClick: (e) => {
                  e.currentTarget.blur();
                  submitAnswer(c);
                },
                disabled: locked || isWrong,
                className: "flex cursor-pointer items-center gap-3 rounded-xl border-2 px-4 py-3 text-left text-base font-bold outline-none transition-all hover:-translate-y-0.5 hover:shadow-md focus:outline-none disabled:cursor-not-allowed " + (isWrong ? "border-rose-400 bg-rose-100 text-rose-500 line-through opacity-60" : "border-border bg-background/60 hover:border-primary hover:bg-primary/10"),
                children: [
                  questionMode === "globe" && (url ? /* @__PURE__ */ jsx(SmartImg, { src: url, alt: "", className: "h-6 w-9 shrink-0 rounded-sm border border-border/60 object-cover", loading: "lazy" }) : /* @__PURE__ */ jsx("span", { className: "w-9 shrink-0 text-center text-xl leading-none", children: flagEmoji(c) || "🏳️" })),
                  /* @__PURE__ */ jsx("span", { className: "truncate", children: choiceLabel(c) })
                ]
              },
              `${turn}-${iso}`
            );
          }) })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "rounded-2xl border border-border bg-card p-4 shadow-[var(--shadow-card)]", children: [
          /* @__PURE__ */ jsx("h3", { className: "mb-2 text-sm font-bold uppercase tracking-wider text-muted-foreground", children: "기록" }),
          /* @__PURE__ */ jsxs("div", { ref: historyRef, className: "max-h-20 overflow-y-auto pr-1", children: [
            history.length === 0 && /* @__PURE__ */ jsx("p", { className: "text-xs text-muted-foreground", children: "아직 기록이 없어요." }),
            /* @__PURE__ */ jsx("div", { className: "space-y-1", children: history.map((h, i) => {
              const resultText = h.result === "correct" ? "정답" : h.result === "wrong" ? "오답" : "패스";
              const resultClass = h.result === "correct" ? "text-emerald-600" : h.result === "wrong" ? "text-rose-600" : "text-muted-foreground";
              return /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-[36px_1fr_1fr_36px_40px] items-center gap-2 rounded-md border border-border/60 bg-background/40 px-2 py-1.5 text-xs text-foreground", children: [
                /* @__PURE__ */ jsx("span", { className: "font-bold tabular-nums", children: h.turn }),
                /* @__PURE__ */ jsx("span", { className: "truncate font-bold", children: displayName(h.player) }),
                /* @__PURE__ */ jsx("span", { className: "truncate font-bold", children: h.answer }),
                /* @__PURE__ */ jsx("span", { className: "font-black " + resultClass, children: resultText }),
                /* @__PURE__ */ jsx("span", { className: "text-right font-black tabular-nums " + (h.delta > 0 ? "text-emerald-600" : h.delta < 0 ? "text-rose-600" : "text-muted-foreground"), children: h.delta > 0 ? `+${h.delta}` : h.delta < 0 ? `${h.delta}` : "—" })
              ] }, i);
            }) })
          ] })
        ] })
      ] })
    ] })
  ] }) });
}
