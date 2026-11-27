import { jsx, jsxs } from "../../vendor/react.js";
import { CountPicker, TimeLimitPicker } from "../components/SetupUI.js";
import { Scoreboard } from "../components/Scoreboard.js";
import { Counter, PlayerNameInputs } from "../components/PlayerSetup.js";
import { createFileRoute } from "../shims/router.js";
import { useEffect, useMemo, useRef, useState } from "../../vendor/react.js";
import { Play, RotateCcw, Loader2, Target, Eye, EyeOff, Timer, MapPin } from "../shims/lucide.js";
import { ResultScreen } from "../components/ResultScreen.js";
import { GameTopBar } from "../components/GameTopBar.js";
import { fetchJsonWithRetry } from "../lib/geo-fetch.js";
import { HowToPlay } from "../components/HowToPlay.js";
import {
  CITY_CODES,
  DO_CODES,
  KR_MUNICIPALITIES_URLS,
  KR_PROVINCES_URLS,
  PROVINCE_NAMES,
  SHORT_NAME,
  centerOf,
  codeOf,
  makeProjection,
  mergeCityDistricts,
  nationwideUnits,
  nameOf,
  pathOf,
  playTone,
  provinceCodeOf,
  screenBBox,
  shuffle
} from "../lib/korea-map.js";
export const Route = createFileRoute("/korea-explorer")({
  head: () => ({
    meta: [
      { title: "대한민국 탐험 — 두뇌 활동 게임" },
      { name: "description", content: "대한민국 지도에서 시·도와 시·군·구 위치를 맞혀 보는 지리 게임." },
      { property: "og:title", content: "대한민국 탐험 — 두뇌 활동 게임" },
      { property: "og:description", content: "우리나라 행정구역 이름과 위치를 맞히는 지도 게임." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" }
    ]
  }),
  component: KoreaExplorer
});
const VB_W = 1e3;
const VB_H = 1100;
const INITIAL_SCALE = 1.22;
const INITIAL_VIEW = {
  scale: INITIAL_SCALE,
  x: VB_W * (1 - INITIAL_SCALE) / 2,
  y: VB_H * (1 - INITIAL_SCALE) / 2
};
const FULL_BOX = { minX: 0, minY: 0, maxX: VB_W, maxY: VB_H };
function clampView(v, box = FULL_BOX) {
  const s = v.scale;
  const axis = (val, lo, hi, size) => {
    const margin = size * 0.4;
    const upper = size / 2 - lo * s + margin;
    const lower = size / 2 - hi * s - margin;
    if (lower > upper) return (lower + upper) / 2;
    return Math.min(upper, Math.max(lower, val));
  };
  return {
    scale: s,
    x: axis(v.x, box.minX, box.maxX, VB_W),
    y: axis(v.y, box.minY, box.maxY, VB_H)
  };
}
function KoreaExplorer() {
  const [phase, setPhase] = useState("setup");
  const [numPlayers, setNumPlayers] = useState(1);
  const [playerNames, setPlayerNames] = useState(["", ""]);
  const [scopeKind, setScopeKind] = useState("sido");
  const [scopeCode, setScopeCode] = useState("31");
  const [inputMode, setInputMode] = useState("choice");
  const [passMode, setPassMode] = useState("manual");
  const [timeLimit, setTimeLimit] = useState(10);
  const [rounds, setRounds] = useState(10);
  const [wrongMode, setWrongMode] = useState("continue");
  useEffect(() => {
    setPlayerNames((prev) => {
      const next = [...prev];
      while (next.length < numPlayers) next.push("");
      next.length = numPlayers;
      return next;
    });
  }, [numPlayers]);
  const [provinces, setProvinces] = useState(null);
  const [municipalities, setMunicipalities] = useState(null);
  const [loadError, setLoadError] = useState(null);
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [p, m] = await Promise.all([
          fetchJsonWithRetry(KR_PROVINCES_URLS),
          fetchJsonWithRetry(KR_MUNICIPALITIES_URLS)
        ]);
        if (cancelled) return;
        setProvinces(p.features);
        setMunicipalities(m.features);
      } catch (e) {
        if (!cancelled) setLoadError(e?.message || "네트워크 오류");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);
  const [target, setTarget] = useState(null);
  const [choices, setChoices] = useState([]);
  const [wrongCodes, setWrongCodes] = useState(/* @__PURE__ */ new Set());
  const [usedCodes, setUsedCodes] = useState(/* @__PURE__ */ new Set());
  const [scores, setScores] = useState([]);
  const [currentPlayer, setCurrentPlayer] = useState(0);
  const [turn, setTurn] = useState(1);
  const [history, setHistory] = useState([]);
  const [feedback, setFeedback] = useState(null);
  const [correctFlash, setCorrectFlash] = useState(null);
  const [revealCode, setRevealCode] = useState(null);
  const [locked, setLocked] = useState(false);
  const [flashOn, setFlashOn] = useState(true);
  const [showLabels, setShowLabels] = useState(false);
  const [timeLeft, setTimeLeft] = useState(0);
  const [turnTick, setTurnTick] = useState(0);
  const [view, setView] = useState(INITIAL_VIEW);
  const [animate, setAnimate] = useState(true);
  const svgRef = useRef(null);
  const panRef = useRef({ active: false, startX: 0, startY: 0, ox: 0, oy: 0, moved: 0 });
  const historyRef = useRef(null);
  useEffect(() => {
    if (historyRef.current) historyRef.current.scrollTop = historyRef.current.scrollHeight;
  }, [history]);
  useEffect(() => {
    if (phase !== "playing") return;
    const id = setInterval(() => setFlashOn((v) => !v), 700);
    return () => clearInterval(id);
  }, [phase]);
  const scope = useMemo(() => {
    const empty = { drawn: [], targets: [] };
    if (!provinces || !municipalities) return empty;
    if (scopeKind === "sido") return { drawn: provinces, targets: provinces };
    if (scopeKind === "sigungu") {
      const units = nationwideUnits(provinces, municipalities);
      return { drawn: units, targets: units };
    }
    const raw = municipalities.filter((f) => provinceCodeOf(f) === scopeCode);
    const inside = scopeKind === "province" ? mergeCityDistricts(raw) : raw;
    return { drawn: inside, targets: inside };
  }, [provinces, municipalities, scopeKind, scopeCode]);
  const proj = useMemo(() => {
    if (scope.drawn.length === 0) return null;
    return makeProjection(scope.drawn, VB_W, VB_H, 12);
  }, [scope.drawn]);
  const landBox = useMemo(() => {
    if (!proj || scope.drawn.length === 0) return FULL_BOX;
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (const f of scope.drawn) {
      const b = screenBBox(f, proj);
      minX = Math.min(minX, b.minX);
      minY = Math.min(minY, b.minY);
      maxX = Math.max(maxX, b.maxX);
      maxY = Math.max(maxY, b.maxY);
    }
    return { minX, minY, maxX, maxY };
  }, [proj, scope.drawn]);
  const baseView = useMemo(() => {
    const bw = Math.max(1, landBox.maxX - landBox.minX);
    const bh = Math.max(1, landBox.maxY - landBox.minY);
    const scale = Math.min(VB_W / bw, VB_H / bh);
    return clampView({
      scale,
      x: VB_W / 2 - (landBox.minX + landBox.maxX) / 2 * scale,
      y: VB_H / 2 - (landBox.minY + landBox.maxY) / 2 * scale
    }, landBox);
  }, [landBox]);
  const clamp = (v) => clampView(v, landBox);
  const paths = useMemo(() => {
    if (!proj) return [];
    return scope.drawn.map((f) => ({ f, d: pathOf(f, proj), code: codeOf(f) }));
  }, [scope.drawn, proj]);
  const labelPoints = useMemo(() => {
    if (!proj) return [];
    return scope.drawn.map((f) => {
      const c = centerOf(f, proj);
      return { code: codeOf(f), name: nameOf(f), x: c.x, y: c.y };
    });
  }, [scope.drawn, proj]);
  const displayName = (i) => playerNames[i]?.trim() || `참가자 ${i + 1}`;
  const labelFor = (f) => {
    if (scopeKind === "sigungu") return `${SHORT_NAME[provinceCodeOf(f)] ?? ""} ${nameOf(f)}`.trim();
    return nameOf(f);
  };
  const upperHint = (f) => {
    if (scopeKind === "sido") return "대한민국 시·도";
    return `${PROVINCE_NAMES[provinceCodeOf(f)] ?? "대한민국"} 소재`;
  };
  const pickNext = (avail) => {
    if (avail.length === 0) return null;
    const t = avail[Math.floor(Math.random() * avail.length)];
    if (inputMode === "choice") {
      const n = Math.min(6, Math.max(4, scope.targets.length >= 6 ? 5 : 4));
      const distractors = shuffle(scope.targets.filter((f) => codeOf(f) !== codeOf(t))).slice(0, n - 1);
      setChoices(shuffle([t, ...distractors]));
    } else {
      setChoices([]);
    }
    setWrongCodes(/* @__PURE__ */ new Set());
    setTarget(t);
    return t;
  };
  useEffect(() => {
    if (phase !== "playing" || target || scope.targets.length === 0) return;
    pickNext(scope.targets);
  }, [phase, scope.targets]);
  const startGame = () => {
    setScores(Array.from({ length: numPlayers }, () => 0));
    setHistory([]);
    setUsedCodes(/* @__PURE__ */ new Set());
    setWrongCodes(/* @__PURE__ */ new Set());
    setTarget(null);
    setChoices([]);
    setTurn(1);
    setCurrentPlayer(0);
    setTurnTick(0);
    setView(baseView);
    setPhase("playing");
  };
  const advanceTurn = () => {
    setCurrentPlayer((p) => (p + 1) % numPlayers);
    setTurn((t) => t + 1);
    setTurnTick((t) => t + 1);
  };
  const nextRound = (justSolved) => {
    const used = new Set(usedCodes);
    if (justSolved) used.add(justSolved);
    setUsedCodes(used);
    if (Number.isFinite(rounds) && turn >= rounds) {
      setPhase("finished");
      return;
    }
    let avail = scope.targets.filter((f) => !used.has(codeOf(f)));
    if (avail.length === 0) {
      setUsedCodes(/* @__PURE__ */ new Set());
      avail = scope.targets;
    }
    advanceTurn();
    pickNext(avail);
    setView(baseView);
  };
  const flashFeedback = (fb, ms = 1200) => {
    setFeedback(fb);
    window.setTimeout(() => setFeedback(null), ms);
  };
  useEffect(() => {
    if (phase !== "playing" || passMode !== "timed" || !target) return;
    setTimeLeft(timeLimit);
    const id = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          clearInterval(id);
          const correctName = target ? labelFor(target) : "";
          setHistory((h) => [...h, { turn, player: currentPlayer, answer: "시간 초과", correctName, result: "skip", delta: 0 }]);
          flashFeedback({ kind: "info", title: "시간 초과", sub: "다음 차례" }, 1e3);
          window.setTimeout(() => advanceTurn(), 1e3);
          return 0;
        }
        return t - 1;
      });
    }, 1e3);
    return () => clearInterval(id);
  }, [phase, passMode, timeLimit, currentPlayer, turnTick, target]);
  const submitAnswer = (guess) => {
    if (!target || locked) return;
    const correctCode = codeOf(target);
    const correctName = labelFor(target);
    const guessCode = codeOf(guess);
    const ok = guessCode === correctCode;
    if (ok) {
      setLocked(true);
      playTone("ok");
      setCorrectFlash(correctCode);
      setScores((s) => s.map((v, i) => i === currentPlayer ? v + 1 : v));
      setHistory((h) => [...h, { turn, player: currentPlayer, answer: labelFor(guess), correctName, result: "correct", delta: 1 }]);
      flashFeedback({ kind: "ok", title: "정답!", sub: `+1점 · ${correctName}` });
      window.setTimeout(() => {
        setCorrectFlash(null);
        setLocked(false);
        nextRound(correctCode);
      }, 1200);
      return;
    }
    playTone("bad");
    setScores((s) => s.map((v, i) => i === currentPlayer ? Math.max(0, v - 1) : v));
    if (wrongMode === "continue") {
      setWrongCodes((prev) => new Set(prev).add(guessCode));
      setHistory((h) => [...h, { turn, player: currentPlayer, answer: labelFor(guess), correctName, result: "wrong", delta: -1 }]);
      flashFeedback({ kind: "bad", title: "오답", sub: "다시 도전 (−1점)" }, 900);
      return;
    }
    setLocked(true);
    setRevealCode(correctCode);
    setHistory((h) => [...h, { turn, player: currentPlayer, answer: labelFor(guess), correctName, result: "wrong", delta: -1 }]);
    flashFeedback({ kind: "bad", title: "오답", sub: `정답: ${correctName} (−1점)` }, 1400);
    window.setTimeout(() => {
      setRevealCode(null);
      setLocked(false);
      nextRound();
    }, 1400);
  };
  const focusTarget = () => {
    if (!target || !proj) return;
    const b = screenBBox(target, proj);
    const w = Math.max(1, b.maxX - b.minX);
    const h = Math.max(1, b.maxY - b.minY);
    const scale = Math.min(6, Math.max(1.2, Math.min(VB_W * 0.55 / w, VB_H * 0.55 / h)));
    const cx = (b.minX + b.maxX) / 2;
    const cy = (b.minY + b.maxY) / 2;
    setAnimate(true);
    setView(clamp({ scale, x: VB_W / 2 - cx * scale, y: VB_H / 2 - cy * scale }));
  };
  const clientToUser = (clientX, clientY) => {
    const svg = svgRef.current;
    if (!svg) return { x: 0, y: 0 };
    const ctm = svg.getScreenCTM();
    if (!ctm) return { x: 0, y: 0 };
    const pt = new DOMPoint(clientX, clientY).matrixTransform(ctm.inverse());
    return { x: pt.x, y: pt.y };
  };
  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const onWheel = (e) => {
      e.preventDefault();
      const dy = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 100 : 1);
      const p = clientToUser(e.clientX, e.clientY);
      setAnimate(false);
      setView((v) => {
        const next = Math.min(12, Math.max(baseView.scale * 0.3, v.scale * Math.exp(-dy * 18e-4)));
        const k = next / v.scale;
        return clamp({ scale: next, x: p.x - (p.x - v.x) * k, y: p.y - (p.y - v.y) * k });
      });
    };
    svg.addEventListener("wheel", onWheel, { passive: false });
    return () => svg.removeEventListener("wheel", onWheel);
  }, [phase, proj, landBox, baseView]);
  const onPanStart = (e) => {
    if (e.button !== 0) return;
    const p = clientToUser(e.clientX, e.clientY);
    panRef.current = { active: true, startX: p.x, startY: p.y, ox: view.x, oy: view.y, moved: 0 };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };
  const onPanMove = (e) => {
    const pan = panRef.current;
    if (!pan.active) return;
    const p = clientToUser(e.clientX, e.clientY);
    const dx = p.x - pan.startX;
    const dy = p.y - pan.startY;
    pan.moved = Math.max(pan.moved, Math.abs(dx) + Math.abs(dy));
    setAnimate(false);
    setView((v) => clamp({ ...v, x: pan.ox + dx, y: pan.oy + dy }));
  };
  const onPanEnd = (e) => {
    panRef.current.active = false;
    e.currentTarget.releasePointerCapture?.(e.pointerId);
    window.setTimeout(() => {
      panRef.current.moved = 0;
    }, 0);
  };
  useEffect(() => {
    setAnimate(false);
    setView(baseView);
  }, [baseView]);
  const resetView = () => {
    setAnimate(true);
    setView(baseView);
  };
  if (phase === "setup") {
    const scopeCount = scopeKind === "sido" ? provinces?.length ?? 0 : scopeKind === "sigungu" ? scope.targets.length : scope.targets.length;
    return /* @__PURE__ */ jsx("div", { className: "min-h-screen bg-background", children: /* @__PURE__ */ jsxs("div", { className: "mx-auto max-w-3xl px-4 py-6 md:py-10", children: [
      /* @__PURE__ */ jsx(GameTopBar, { title: "대한민국 탐험 — 게임 설정" }),
      /* @__PURE__ */ jsxs("div", { className: "setup-boxed mt-8 space-y-4", children: [
        /* @__PURE__ */ jsx(HowToPlay, { children: "대한민국 지도에서 노란색으로 깜빡이는 지역의 이름을 맞혀 보세요! 시·도 단위부터 시·군·구까지 원하는 범위를 골라 즐길 수 있습니다." }),
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx(Counter, { label: "참가자 수", value: numPlayers, min: 1, max: 8, onChange: setNumPlayers }),
          /* @__PURE__ */ jsx("p", { className: "mt-2 text-xs text-muted-foreground", children: "참가자는 최대 8명까지 참여 가능합니다." }),
          /* @__PURE__ */ jsx(PlayerNameInputs, { count: numPlayers, names: playerNames, onChange: setPlayerNames })
        ] }),
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("label", { className: "mb-2 block text-sm font-semibold", children: "입력 방식" }),
          /* @__PURE__ */ jsx("div", { className: "grid grid-cols-2 gap-2", children: [
            { v: "choice", label: "객관식 선택", desc: "보기에서 정답 선택" },
            { v: "map", label: "지도 직접 클릭", desc: "지도에서 해당 지역 탭" }
          ].map((s) => /* @__PURE__ */ jsxs(
            "button",
            {
              onClick: () => setInputMode(s.v),
              className: "cursor-pointer rounded-xl border-2 px-3 py-3 text-sm font-bold transition-all hover:-translate-y-0.5 hover:shadow-md " + (inputMode === s.v ? "border-primary bg-primary/10 ring-2 ring-primary/40" : "border-border bg-background/40"),
              children: [
                /* @__PURE__ */ jsx("div", { children: s.label }),
                /* @__PURE__ */ jsx("div", { className: "mt-0.5 text-[11px] font-medium text-muted-foreground", children: s.desc })
              ]
            },
            s.v
          )) })
        ] }),
        /* @__PURE__ */ jsx("div", { children: /* @__PURE__ */ jsx(CountPicker, { label: "라운드 수", unit: "라운드", value: rounds, onChange: setRounds }) }),
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("label", { className: "mb-2 block text-sm font-semibold", children: "탐험 영역" }),
          /* @__PURE__ */ jsx("div", { className: "grid grid-cols-2 gap-2", children: [
            { v: "sido", label: "전국 (광역 17개 시·도)", desc: "17개 광역 시·도" },
            { v: "sigungu", label: "전국 (기초 시·군 전체)", desc: "전국 기초 자치단체" },
            { v: "province", label: "특정 도 선택", desc: "도 안의 시·군 맞히기" },
            { v: "city", label: "특별시 및 광역시 선택", desc: "시 안의 구·군 맞히기" }
          ].map((s) => /* @__PURE__ */ jsxs(
            "button",
            {
              onClick: () => {
                setScopeKind(s.v);
                if (s.v === "province") setScopeCode("31");
                if (s.v === "city") setScopeCode("11");
              },
              className: "cursor-pointer rounded-xl border-2 px-3 py-3 text-sm font-bold transition-all hover:-translate-y-0.5 hover:shadow-md " + (scopeKind === s.v ? "border-primary bg-primary/10 ring-2 ring-primary/40" : "border-border bg-background/40"),
              children: [
                /* @__PURE__ */ jsx("div", { children: s.label }),
                /* @__PURE__ */ jsx("div", { className: "mt-0.5 text-[11px] font-medium text-muted-foreground", children: s.desc })
              ]
            },
            s.v
          )) }),
          (scopeKind === "province" || scopeKind === "city") && /* @__PURE__ */ jsx("div", { className: "mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4", children: (scopeKind === "province" ? DO_CODES : CITY_CODES).map((code) => {
            const raw = (municipalities ?? []).filter((f) => provinceCodeOf(f) === code);
            const n = (scopeKind === "province" ? mergeCityDistricts(raw) : raw).length;
            const disabled = n < 4;
            return /* @__PURE__ */ jsxs(
              "button",
              {
                onClick: () => !disabled && setScopeCode(code),
                disabled,
                className: "cursor-pointer rounded-xl border-2 px-2 py-2.5 text-xs font-bold transition-all hover:-translate-y-0.5 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-40 " + (scopeCode === code ? "border-primary bg-primary/10 ring-2 ring-primary/40" : "border-border bg-background/40"),
                children: [
                  /* @__PURE__ */ jsx("div", { children: PROVINCE_NAMES[code] }),
                  /* @__PURE__ */ jsxs("div", { className: "mt-0.5 text-[10px] font-medium text-muted-foreground", children: [
                    "(",
                    n,
                    "곳)"
                  ] })
                ]
              },
              code
            );
          }) }),
          /* @__PURE__ */ jsx("p", { className: "mt-2 text-xs text-muted-foreground", children: municipalities ? `문제 대상: ${scopeCount}곳` : "지도를 불러오는 중입니다..." })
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
            disabled: !provinces || !municipalities,
            className: "mt-4 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-primary px-6 py-4 text-lg font-extrabold text-primary-foreground transition-all hover:-translate-y-0.5 hover:scale-[1.02] hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-50",
            children: [
              /* @__PURE__ */ jsx(Play, { className: "h-5 w-5" }),
              " 게임 시작"
            ]
          }
        ),
        !loadError && (!provinces || !municipalities) && /* @__PURE__ */ jsxs("p", { className: "mt-3 flex items-center justify-center gap-2 text-sm text-muted-foreground", children: [
          /* @__PURE__ */ jsx(Loader2, { className: "h-4 w-4 animate-spin" }),
          " 지도를 불러오는 중입니다..."
        ] }),
        loadError && /* @__PURE__ */ jsxs("p", { className: "text-center text-sm text-destructive", children: [
          "지도 데이터 로드 실패: ",
          loadError
        ] })
      ] })
    ] }) });
  }
  if (phase === "finished") {
    return /* @__PURE__ */ jsx(ResultScreen, { title: "대한민국 탐험", scores, displayName, onNewGame: () => setPhase("setup") });
  }
  const targetCode = target ? codeOf(target) : null;
  const fillFor = (code) => {
    if (correctFlash === code) return "#22c55e";
    if (revealCode === code) return "#f87171";
    if (wrongCodes.has(code)) return "#fecaca";
    if (usedCodes.has(code)) return "#d1fae5";
    if (code === targetCode && inputMode !== "map") return flashOn ? "#facc15" : "#fde68a";
    return "#f8fafc";
  };
  return /* @__PURE__ */ jsx("div", { className: "min-h-screen bg-background", children: /* @__PURE__ */ jsxs("div", { className: "mx-auto max-w-[110rem] px-4 py-6 md:py-8", children: [
    /* @__PURE__ */ jsx(GameTopBar, { title: "대한민국 탐험", onBack: () => setPhase("setup"), onEnd: () => setPhase("finished") }),
    /* @__PURE__ */ jsxs("div", { className: "mt-6 grid gap-5 lg:grid-cols-[1fr_360px]", children: [
      /* @__PURE__ */ jsxs("div", { className: "relative h-[70vh] max-h-[900px] min-h-[520px] overflow-hidden rounded-3xl border border-border shadow-[var(--shadow-card)]", style: { background: "#cbeafe" }, children: [
        !proj && /* @__PURE__ */ jsxs("div", { className: "absolute inset-0 flex items-center justify-center text-muted-foreground", children: [
          /* @__PURE__ */ jsx(Loader2, { className: "mr-2 h-5 w-5 animate-spin" }),
          " 지도를 불러오는 중입니다..."
        ] }),
        proj && /* @__PURE__ */ jsxs(
          "svg",
          {
            ref: svgRef,
            viewBox: `0 0 ${VB_W} ${VB_H}`,
            className: "absolute inset-0 block h-full w-full cursor-grab select-none touch-none active:cursor-grabbing",
            preserveAspectRatio: "xMidYMid slice",
            role: "img",
            "aria-label": "대한민국 지도",
            onPointerDown: onPanStart,
            onPointerMove: onPanMove,
            onPointerUp: onPanEnd,
            onPointerCancel: onPanEnd,
            children: [
              /* @__PURE__ */ jsx("rect", { x: "0", y: "0", width: VB_W, height: VB_H, fill: "#cbeafe" }),
              /* @__PURE__ */ jsxs(
                "g",
                {
                  style: { transform: `translate(${view.x}px, ${view.y}px) scale(${view.scale})`, transition: animate ? "transform 800ms cubic-bezier(0.22,1,0.36,1)" : "none" },
                  children: [
                    paths.map(({ d, code, f }) => {
                      const isTarget = code === targetCode && inputMode !== "map";
                      return /* @__PURE__ */ jsx(
                        "path",
                        {
                          d,
                          fill: fillFor(code),
                          stroke: isTarget ? "#b45309" : "#334155",
                          strokeWidth: (isTarget ? 2.6 : 1) / view.scale,
                          strokeLinejoin: "round",
                          onClick: () => {
                            if (panRef.current.moved > 4) return;
                            if (inputMode === "map" && !locked) submitAnswer(f);
                          },
                          style: { cursor: inputMode === "map" ? "pointer" : "default" }
                        },
                        code
                      );
                    }),
                    showLabels && labelPoints.map((p) => /* @__PURE__ */ jsx(
                      "text",
                      {
                        x: p.x,
                        y: p.y,
                        textAnchor: "middle",
                        fontSize: (scopeKind === "sido" ? 20 : 13) / view.scale,
                        fontWeight: "800",
                        fill: "#0f172a",
                        stroke: "#ffffff",
                        strokeWidth: 3 / view.scale,
                        paintOrder: "stroke",
                        style: { pointerEvents: "none" },
                        children: p.name
                      },
                      p.code
                    ))
                  ]
                }
              )
            ]
          }
        ),
        /* @__PURE__ */ jsxs("div", { className: "absolute left-5 top-5 z-20 flex flex-col items-start gap-2", children: [
          /* @__PURE__ */ jsxs(
            "button",
            {
              onClick: () => setShowLabels((v) => !v),
              className: "inline-flex w-44 cursor-pointer items-center justify-center gap-1.5 rounded-full border-2 px-3 py-1.5 text-xs font-bold shadow-md transition-all hover:-translate-y-0.5 " + (showLabels ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background/90 text-foreground"),
              children: [
                showLabels ? /* @__PURE__ */ jsx(Eye, { className: "h-3.5 w-3.5" }) : /* @__PURE__ */ jsx(EyeOff, { className: "h-3.5 w-3.5" }),
                "지명 미리보기 ",
                showLabels ? "ON" : "OFF"
              ]
            }
          ),
          inputMode !== "map" && /* @__PURE__ */ jsxs(
            "button",
            {
              onClick: focusTarget,
              className: "inline-flex w-44 cursor-pointer items-center justify-center gap-1.5 rounded-full border-2 border-primary bg-primary px-3 py-1.5 text-xs font-bold text-primary-foreground shadow-md transition-all hover:-translate-y-0.5",
              children: [
                /* @__PURE__ */ jsx(Target, { className: "h-3.5 w-3.5" }),
                " 타겟 찾기"
              ]
            }
          ),
          /* @__PURE__ */ jsxs(
            "button",
            {
              onClick: resetView,
              className: "inline-flex w-44 cursor-pointer items-center justify-center gap-1.5 rounded-full border-2 border-border bg-background/90 px-3 py-1.5 text-xs font-bold text-foreground shadow-md transition-all hover:-translate-y-0.5",
              children: [
                /* @__PURE__ */ jsx(RotateCcw, { className: "h-3.5 w-3.5" }),
                " 지도 초기화"
              ]
            }
          )
        ] }),
        passMode === "timed" && /* @__PURE__ */ jsxs("div", { className: "absolute right-5 top-5 z-20 inline-flex min-w-[11rem] items-center justify-center gap-3 rounded-3xl border-2 px-8 py-5 shadow-md backdrop-blur " + (timeLeft <= 3 ? "border-rose-400/70 bg-rose-50/85 text-rose-600" : "border-border/70 bg-background/85 text-primary"), children: [
          /* @__PURE__ */ jsx(Timer, { className: "h-8 w-8" }),
          /* @__PURE__ */ jsx("span", { className: "font-mono text-5xl font-black tabular-nums", children: String(timeLeft).padStart(2, "0") })
        ] }),
        /* @__PURE__ */ jsx("div", { className: "pointer-events-none absolute inset-x-0 bottom-5 z-10 flex justify-center", children: /* @__PURE__ */ jsxs("div", { className: "rounded-full border border-border/80 bg-background/85 px-4 py-1.5 text-xs font-bold shadow-md backdrop-blur", children: [
          /* @__PURE__ */ jsx("span", { className: "text-muted-foreground", children: "턴 " }),
          /* @__PURE__ */ jsx("span", { className: "tabular-nums", children: Number.isFinite(rounds) ? `${turn} / ${rounds}` : `${turn}번째` }),
          /* @__PURE__ */ jsx("span", { className: "mx-2 text-muted-foreground", children: "·" }),
          /* @__PURE__ */ jsx("span", { children: target ? upperHint(target) : "—" })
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
          /* @__PURE__ */ jsx("p", { className: "mt-1 text-xs text-muted-foreground", children: inputMode === "map" ? "아래 지역 이름을 보고 지도에서 직접 찾아 클릭하세요." : "노란색으로 깜빡이는 지역을 맞혀 보세요." })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "rounded-2xl border-2 border-primary/40 bg-primary/5 p-4 shadow-[var(--shadow-card)]", children: [
          /* @__PURE__ */ jsxs("div", { className: "mb-2 flex items-center gap-2 text-sm font-bold text-foreground", children: [
            /* @__PURE__ */ jsx(MapPin, { className: "h-4 w-4 text-primary" }),
            inputMode === "map" ? "지도에서 찾기" : "정답 선택"
          ] }),
          inputMode === "map" ? /* @__PURE__ */ jsxs("div", { className: "rounded-xl border-2 border-border bg-card px-4 py-4 text-center", children: [
            /* @__PURE__ */ jsx("div", { className: "text-xs font-semibold text-muted-foreground", children: "이 지역을 지도에서 찾아 클릭하세요" }),
            /* @__PURE__ */ jsx("div", { className: "mt-1 text-2xl font-black text-primary", children: target ? labelFor(target) : "—" })
          ] }) : /* @__PURE__ */ jsx("div", { className: "grid grid-cols-1 gap-2", children: choices.map((c) => {
            const code = codeOf(c);
            const isWrong = wrongCodes.has(code);
            return /* @__PURE__ */ jsx(
              "button",
              {
                onClick: (e) => {
                  e.currentTarget.blur();
                  submitAnswer(c);
                },
                disabled: locked || isWrong,
                className: "cursor-pointer rounded-xl border-2 px-4 py-3 text-left text-base font-bold outline-none transition-all hover:-translate-y-0.5 hover:shadow-md focus:outline-none disabled:cursor-not-allowed " + (isWrong ? "border-rose-400 bg-rose-100 text-rose-500 line-through opacity-60" : "border-border bg-background/60 hover:border-primary hover:bg-primary/10"),
                children: labelFor(c)
              },
              `${turn}-${turnTick}-${code}`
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
