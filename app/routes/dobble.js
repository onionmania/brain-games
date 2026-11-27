import { Fragment, jsx, jsxs } from "../../vendor/react.js";
import { CountPicker, TimeLimitPicker } from "../components/SetupUI.js";
import { Scoreboard, ProgressChip } from "../components/Scoreboard.js";
import { Counter, PlayerNameInputs } from "../components/PlayerSetup.js";
import { createFileRoute } from "../shims/router.js";
import { SmartImg } from "../components/SmartImg.js";
import { ResultScreen } from "../components/ResultScreen.js";
import { GameTopBar, progressLabel } from "../components/GameTopBar.js";
import { HowToPlay } from "../components/HowToPlay.js";
import { useCallback, useEffect, useRef, useState } from "../../vendor/react.js";
import {
  Play,
  Timer,
  SkipForward,
  ChevronLeft,
  ChevronRight,
  Trophy,
  HelpCircle,
  X,
  Monitor,
  Tablet
} from "../shims/lucide.js";
import {
  THEMES,
  THEME_MAP,
  DIFFICULTIES,
  clubLogo,
  generateCards,
  symbolName,
  isFlag,
  isClub,
  flagCode,
  isCar,
  isBrand,
  brandImage,
  isCharacter,
  characterImage,
  themePool,
  FLAG_REGIONS
} from "../lib/dobble.js";
export const Route = createFileRoute("/dobble")({
  head: () => ({
    meta: [
      { title: "같은 그림 찾기 — 두뇌 활동 게임" },
      {
        name: "description",
        content: "둥근 카드들에서 똑같은 그림 하나를 가장 먼저 찾아내는 순발력 게임."
      },
      { property: "og:title", content: "같은 그림 찾기 — 두뇌 활동 게임" },
      {
        property: "og:description",
        content: "동물·음식·국기·표정·축구 엠블럼 테마로 즐기는 그림 찾기 게임."
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" }
    ]
  }),
  component: DobbleGame
});
const TA_TIME_OPTIONS = [30, 60, 120, 180, 300];
const taTimeLabel = (s) => s < 60 ? `${s}초` : `${s / 60}분`;
const mmss = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
let audioCtx = null;
function tone(freqs, type, gain) {
  try {
    if (typeof window === "undefined") return;
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    if (!audioCtx) audioCtx = new Ctx();
    const ctx = audioCtx;
    if (ctx.state === "suspended") void ctx.resume();
    freqs.forEach((f, i) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = type;
      osc.frequency.value = f;
      const start = ctx.currentTime + i * 0.09;
      g.gain.setValueAtTime(1e-4, start);
      g.gain.exponentialRampToValueAtTime(gain, start + 0.02);
      g.gain.exponentialRampToValueAtTime(1e-4, start + 0.28);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.3);
    });
  } catch {
  }
}
const playDing = () => tone([880, 1320], "triangle", 0.18);
const playBuzz = () => tone([180, 120], "sawtooth", 0.12);
function hueFor(symbol) {
  let h = 0;
  for (let i = 0; i < symbol.length; i++) h = (h * 31 + symbol.charCodeAt(i)) % 360;
  return h;
}
function ThumbImg({
  src,
  alt,
  emoji,
  className
}) {
  const [failed, setFailed] = useState(false);
  return /* @__PURE__ */ jsx("span", { className: "flex h-8 w-8 items-center justify-center", children: failed ? /* @__PURE__ */ jsx("span", { className: "text-2xl", children: emoji }) : /* @__PURE__ */ jsx("img", { src, alt, className, onError: () => setFailed(true), draggable: false }) });
}
function ImageSymbol({
  symbol,
  src,
  className
}) {
  const [failed, setFailed] = useState(false);
  const name = symbolName(symbol);
  if (failed || !src) {
    const hue = hueFor(symbol);
    return /* @__PURE__ */ jsx(
      "span",
      {
        className: "flex h-[88%] w-[88%] select-none items-center justify-center rounded-full p-[6%] text-center font-bold leading-tight ring-1 ring-black/10",
        style: {
          background: `hsl(${hue} 70% 88%)`,
          color: `hsl(${hue} 70% 26%)`,
          fontSize: "clamp(6px, 1.1vw, 16px)"
        },
        children: name
      }
    );
  }
  return /* @__PURE__ */ jsx(
    "img",
    {
      src,
      alt: name,
      loading: "lazy",
      onError: () => setFailed(true),
      className,
      draggable: false
    }
  );
}
function SymbolIcon({ symbol }) {
  if (isFlag(symbol)) {
    return /* @__PURE__ */ jsx(
      SmartImg,
      {
        src: `https://flagcdn.com/w320/${flagCode(symbol)}.png`,
        alt: symbolName(symbol),
        loading: "lazy",
        draggable: false,
        className: "h-[80%] w-[94%] select-none object-contain drop-shadow-sm"
      }
    );
  }
  if (isClub(symbol)) {
    return /* @__PURE__ */ jsx(
      ImageSymbol,
      {
        symbol,
        src: clubLogo(symbol),
        className: "h-[88%] w-[88%] select-none object-contain drop-shadow-sm"
      }
    );
  }
  if (isCar(symbol) || isBrand(symbol)) {
    return /* @__PURE__ */ jsx(
      ImageSymbol,
      {
        symbol,
        src: brandImage(symbol),
        className: "h-[80%] w-[80%] select-none object-contain drop-shadow-sm"
      }
    );
  }
  if (isCharacter(symbol)) {
    return /* @__PURE__ */ jsx(
      ImageSymbol,
      {
        symbol,
        src: characterImage(symbol),
        className: "h-[88%] w-[88%] select-none object-contain drop-shadow-sm"
      }
    );
  }
  return /* @__PURE__ */ jsx("span", { className: "select-none", children: symbol });
}
function DobbleGame() {
  const [phase, setPhase] = useState("setup");
  const [playMode, setPlayMode] = useState("monitor");
  const [numPlayers, setNumPlayers] = useState(1);
  const [tabletPlayers, setTabletPlayers] = useState(2);
  const [numRounds, setNumRounds] = useState(10);
  const [playerNames, setPlayerNames] = useState(["", ""]);
  const [themeId, setThemeId] = useState("animals");
  const [themeInfo, setThemeInfo] = useState(null);
  const [flagRegion, setFlagRegion] = useState("all");
  const [difficulty, setDifficulty] = useState("normal");
  const [targetMatches, setTargetMatches] = useState(1);
  const [passMode, setPassMode] = useState("manual");
  const [timeLimit, setTimeLimit] = useState(30);
  const [taLimit, setTaLimit] = useState(60);
  const [taStage, setTaStage] = useState("ready");
  const [taLeft, setTaLeft] = useState(60);
  const isTablet = playMode === "tablet";
  const isTimeAttack = playMode === "timeattack";
  const activePlayers = isTablet ? tabletPlayers : numPlayers;
  const cardCount = isTablet ? tabletPlayers : 2;
  useEffect(() => {
    setPlayerNames((prev) => {
      const next = [...prev];
      while (next.length < activePlayers) next.push("");
      next.length = activePlayers;
      return next;
    });
  }, [activePlayers]);
  const iconsPerCard = DIFFICULTIES.find((d) => d.id === difficulty)?.icons ?? 8;
  const isHard = difficulty === "hard";
  const [round, setRound] = useState(1);
  const [cards, setCards] = useState([]);
  const [pairSeq, setPairSeq] = useState(0);
  const [scores, setScores] = useState([]);
  const [currentPlayer, setCurrentPlayer] = useState(0);
  const [foundSymbols, setFoundSymbols] = useState([]);
  const [boardFlash, setBoardFlash] = useState(null);
  useEffect(() => {
    if (boardFlash === null) return;
    const id = setTimeout(() => setBoardFlash(null), 450);
    return () => clearTimeout(id);
  }, [boardFlash]);
  const [wrongKey, setWrongKey] = useState(null);
  const [history, setHistory] = useState([]);
  const [bigFlash, setBigFlash] = useState(null);
  const [locked, setLocked] = useState(false);
  const [timeLeft, setTimeLeft] = useState(0);
  const [turnTick, setTurnTick] = useState(0);
  const displayName = (i) => playerNames[i]?.trim() || `참가자 ${i + 1}`;
  const historyRef = useRef(null);
  useEffect(() => {
    if (historyRef.current)
      historyRef.current.scrollTop = historyRef.current.scrollHeight;
  }, [history]);
  const appendHistory = (h) => setHistory((prev) => [...prev, h]);
  const showBig = (title, sub, kind) => {
    setBigFlash({ title, sub, kind });
    setTimeout(() => setBigFlash(null), 1200);
  };
  const newPair = useCallback(() => {
    setCards(
      generateCards(themeId, iconsPerCard, targetMatches, isHard, cardCount, flagRegion).cards
    );
    setPairSeq((s) => s + 1);
    setBoardFlash(null);
    setFoundSymbols([]);
    setWrongKey(null);
  }, [themeId, iconsPerCard, targetMatches, isHard, cardCount, flagRegion]);
  const advanceTurn = useCallback(() => {
    setCurrentPlayer((p) => (p + 1) % activePlayers);
    setTurnTick((t) => t + 1);
  }, [activePlayers]);
  const startGame = () => {
    setPhase("playing");
    setBoardFlash(null);
    setRound(1);
    setScores(Array.from({ length: activePlayers }, () => 0));
    setCurrentPlayer(0);
    setHistory([]);
    setBigFlash(null);
    setLocked(false);
    setTimeLeft(timeLimit);
    setTurnTick(0);
    setTaStage("ready");
    setTaLeft(taLimit);
    setCards(
      generateCards(themeId, iconsPerCard, targetMatches, isHard, cardCount, flagRegion).cards
    );
    setPairSeq(1);
    setFoundSymbols([]);
    setWrongKey(null);
  };
  const startTaTurn = () => {
    newPair();
    setLocked(false);
    setBigFlash(null);
    setTaLeft(taLimit);
    setTaStage("run");
  };
  const nextTaPlayer = () => {
    if (currentPlayer >= activePlayers - 1) {
      setPhase("finished");
      return;
    }
    setCurrentPlayer((p) => p + 1);
    setTaStage("ready");
    setTaLeft(taLimit);
  };
  const nextRound = useCallback(
    (passTurnAfter) => {
      setRound((r) => {
        if (r >= numRounds) {
          setPhase("finished");
          return r;
        }
        return r + 1;
      });
      newPair();
      if (passTurnAfter) advanceTurn();
      else setTurnTick((t) => t + 1);
      setLocked(false);
    },
    [numRounds, newPair, advanceTurn]
  );
  const timeoutGuard = useRef(false);
  const handleTimeout = useCallback(() => {
    if (timeoutGuard.current || locked) return;
    timeoutGuard.current = true;
    playBuzz();
    appendHistory({ round, player: currentPlayer, type: "timeout", delta: 0 });
    showBig("시간 초과", "턴이 넘어갑니다", "bad");
    setFoundSymbols([]);
    advanceTurn();
    setTimeout(() => {
      timeoutGuard.current = false;
    }, 300);
  }, [round, currentPlayer, advanceTurn, locked]);
  useEffect(() => {
    if (phase !== "playing" || isTablet || isTimeAttack || passMode !== "timed" || locked)
      return;
    setTimeLeft(timeLimit);
    const id = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          clearInterval(id);
          handleTimeout();
          return 0;
        }
        return t - 1;
      });
    }, 1e3);
    return () => clearInterval(id);
  }, [phase, passMode, timeLimit, currentPlayer, turnTick, locked, isTablet, isTimeAttack]);
  useEffect(() => {
    if (phase !== "playing" || !isTimeAttack || taStage !== "run") return;
    const id = setInterval(() => {
      setTaLeft((t) => {
        if (t <= 1) {
          clearInterval(id);
          playBuzz();
          setTaStage("done");
          setLocked(true);
          return 0;
        }
        return t - 1;
      });
    }, 1e3);
    return () => clearInterval(id);
  }, [phase, isTimeAttack, taStage, currentPlayer]);
  const clickIcon = (icon, byPlayer) => {
    if (locked || cards.length === 0) return;
    if (icon.isMatch) {
      if (foundSymbols.includes(icon.symbol)) return;
      const nextFound = [...foundSymbols, icon.symbol];
      setFoundSymbols(nextFound);
      playDing();
      if (nextFound.length >= targetMatches) {
        setLocked(true);
        if (isTablet) setBoardFlash({ player: byPlayer, kind: "ok" });
        setScores((s) => s.map((v, i) => i === byPlayer ? v + 1 : v));
        appendHistory({
          round,
          player: byPlayer,
          type: "correct",
          symbol: nextFound.join(" "),
          delta: 1
        });
        showBig(
          nextFound.map(symbolName).join(", "),
          `${displayName(byPlayer)} 정답 +1점`,
          "ok"
        );
        setTimeout(
          () => {
            if (isTimeAttack) {
              setTaStage((st) => {
                if (st !== "run") return st;
                newPair();
                setLocked(false);
                return st;
              });
            } else {
              nextRound(false);
            }
          },
          isTimeAttack ? 550 : 900
        );
      }
      return;
    }
    playBuzz();
    if (isTablet) setBoardFlash({ player: byPlayer, kind: "bad" });
    setWrongKey(icon.key);
    setTimeout(() => setWrongKey(null), 550);
    setScores((s) => s.map((v, i) => i === byPlayer ? v - 1 : v));
    appendHistory({
      round,
      player: byPlayer,
      type: "wrong",
      symbol: icon.symbol,
      delta: -1
    });
    showBig(symbolName(icon.symbol), `${displayName(byPlayer)} 오답 -1점`, "bad");
    if (!isTablet && !isTimeAttack) {
      setFoundSymbols([]);
      advanceTurn();
    }
  };
  const passTurn = () => {
    if (locked) return;
    appendHistory({ round, player: currentPlayer, type: "pass", delta: 0 });
    showBig("패스", "다음 차례", "ok");
    setFoundSymbols([]);
    advanceTurn();
  };
  if (phase === "setup") {
    return /* @__PURE__ */ jsxs("div", { className: "min-h-screen bg-background", children: [
      /* @__PURE__ */ jsxs("div", { className: "mx-auto max-w-3xl px-4 py-6 md:py-10", children: [
        /* @__PURE__ */ jsx(GameTopBar, { title: "같은 그림 찾기 — 게임 설정" }),
        /* @__PURE__ */ jsxs("div", { className: "setup-boxed mt-8 space-y-4", children: [
          /* @__PURE__ */ jsxs(HowToPlay, { children: [
            "여러 개의 둥근 카드에는 ",
            /* @__PURE__ */ jsx("b", { children: "반드시 똑같은 그림" }),
            "이 정해진 개수만큼 들어 있습니다. 카드들에서 공통으로 등장하는 그림을 찾아 눌러 보세요. 맞히면 +1점, 틀리면 -1점입니다."
          ] }),
          /* @__PURE__ */ jsxs("div", { children: [
            /* @__PURE__ */ jsx("label", { className: "mb-2 block text-sm font-semibold", children: "진행 방식" }),
            /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-1 gap-2 sm:grid-cols-3", children: [
              /* @__PURE__ */ jsxs(
                "button",
                {
                  onClick: () => setPlayMode("monitor"),
                  className: "cursor-pointer rounded-2xl border-2 px-3 py-3 text-center transition-all hover:-translate-y-0.5 hover:shadow-md " + (playMode === "monitor" ? "border-primary bg-primary/10 ring-2 ring-primary/40" : "border-border bg-background/40"),
                  children: [
                    /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-center gap-2", children: [
                      /* @__PURE__ */ jsx(Monitor, { className: "h-5 w-5" }),
                      /* @__PURE__ */ jsx("span", { className: "text-sm font-extrabold", children: "모니터 진행" })
                    ] }),
                    /* @__PURE__ */ jsx("div", { className: "mt-1 block text-[11px] text-muted-foreground", children: "한 화면을 보며 차례대로 도전" })
                  ]
                }
              ),
              /* @__PURE__ */ jsxs(
                "button",
                {
                  onClick: () => setPlayMode("tablet"),
                  className: "cursor-pointer rounded-2xl border-2 px-3 py-3 text-center transition-all hover:-translate-y-0.5 hover:shadow-md " + (playMode === "tablet" ? "border-primary bg-primary/10 ring-2 ring-primary/40" : "border-border bg-background/40"),
                  children: [
                    /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-center gap-2", children: [
                      /* @__PURE__ */ jsx(Tablet, { className: "h-5 w-5" }),
                      /* @__PURE__ */ jsx("span", { className: "text-sm font-extrabold", children: "태블릿 동시 대결" })
                    ] }),
                    /* @__PURE__ */ jsx("div", { className: "mt-1 block text-[11px] text-muted-foreground", children: "화면을 나눠 동시에 터치" })
                  ]
                }
              ),
              /* @__PURE__ */ jsxs(
                "button",
                {
                  onClick: () => setPlayMode("timeattack"),
                  className: "cursor-pointer rounded-2xl border-2 px-3 py-3 text-center transition-all hover:-translate-y-0.5 hover:shadow-md " + (playMode === "timeattack" ? "border-primary bg-primary/10 ring-2 ring-primary/40" : "border-border bg-background/40"),
                  children: [
                    /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-center gap-2", children: [
                      /* @__PURE__ */ jsx(Timer, { className: "h-5 w-5" }),
                      /* @__PURE__ */ jsx("span", { className: "text-sm font-extrabold", children: "타임 어택" })
                    ] }),
                    /* @__PURE__ */ jsx("div", { className: "mt-1 block text-[11px] text-muted-foreground", children: "제한 시간 안에 최대한 많이!" })
                  ]
                }
              )
            ] })
          ] }),
          playMode !== "tablet" ? /* @__PURE__ */ jsxs("div", { children: [
            /* @__PURE__ */ jsx(
              Counter,
              {
                label: "참가자 수",
                value: numPlayers,
                min: 1,
                max: 8,
                onChange: setNumPlayers
              }
            ),
            /* @__PURE__ */ jsx("p", { className: "mt-2 text-xs text-muted-foreground", children: "참가자는 최대 8명까지 참여 가능합니다. (카드는 항상 2장)" }),
            /* @__PURE__ */ jsx(
              PlayerNameInputs,
              {
                count: numPlayers,
                names: playerNames,
                onChange: setPlayerNames
              }
            )
          ] }) : /* @__PURE__ */ jsxs("div", { children: [
            /* @__PURE__ */ jsx("label", { className: "mb-2 block text-sm font-semibold", children: "참가자 수 (카드 수와 동일)" }),
            /* @__PURE__ */ jsx("div", { className: "grid grid-cols-3 gap-2", children: [2, 3, 4].map((n) => /* @__PURE__ */ jsxs(
              "button",
              {
                onClick: () => setTabletPlayers(n),
                className: "cursor-pointer rounded-2xl border-2 px-3 py-3 text-sm font-bold transition-all hover:-translate-y-0.5 " + (tabletPlayers === n ? "border-primary bg-primary/10 ring-2 ring-primary/40" : "border-border bg-background/40"),
                children: [
                  n,
                  "인 · ",
                  n,
                  "장"
                ]
              },
              n
            )) }),
            /* @__PURE__ */ jsx(
              PlayerNameInputs,
              {
                count: tabletPlayers,
                names: playerNames,
                onChange: setPlayerNames
              }
            )
          ] }),
          isTimeAttack ? /* @__PURE__ */ jsxs("div", { children: [
            /* @__PURE__ */ jsx("label", { className: "mb-2 block text-sm font-semibold", children: "제한 시간" }),
            /* @__PURE__ */ jsx("div", { className: "grid grid-cols-5 gap-2", children: TA_TIME_OPTIONS.map((t) => /* @__PURE__ */ jsx(
              "button",
              {
                onClick: () => setTaLimit(t),
                className: "cursor-pointer rounded-2xl border-2 px-2 py-3 text-sm font-bold transition-all hover:-translate-y-0.5 " + (taLimit === t ? "border-primary bg-primary/10 ring-2 ring-primary/40" : "border-border bg-background/40"),
                children: taTimeLabel(t)
              },
              t
            )) })
          ] }) : /* @__PURE__ */ jsx("div", { children: /* @__PURE__ */ jsx(CountPicker, { label: "라운드 수", unit: "라운드", value: numRounds, onChange: setNumRounds }) }),
          /* @__PURE__ */ jsxs("div", { children: [
            /* @__PURE__ */ jsx("label", { className: "mb-2 block text-sm font-semibold", children: "난이도" }),
            /* @__PURE__ */ jsx("div", { className: "grid grid-cols-2 gap-2 sm:grid-cols-4", children: DIFFICULTIES.map((d) => /* @__PURE__ */ jsxs(
              "button",
              {
                onClick: () => setDifficulty(d.id),
                className: "cursor-pointer rounded-2xl border-2 px-3 py-3 text-center transition-all hover:-translate-y-0.5 hover:shadow-md " + (difficulty === d.id ? "border-primary bg-primary/10 ring-2 ring-primary/40" : "border-border bg-background/40"),
                children: [
                  /* @__PURE__ */ jsx("div", { className: "text-sm font-extrabold", children: d.label }),
                  /* @__PURE__ */ jsx("div", { className: "mt-0.5 text-[11px] leading-tight text-muted-foreground", children: d.desc })
                ]
              },
              d.id
            )) })
          ] }),
          /* @__PURE__ */ jsxs("div", { children: [
            /* @__PURE__ */ jsx("label", { className: "mb-2 block text-sm font-semibold", children: "테마" }),
            /* @__PURE__ */ jsx("div", { className: "grid grid-cols-2 gap-2 sm:grid-cols-4", children: THEMES.map((t) => /* @__PURE__ */ jsxs(
              "div",
              {
                className: "relative flex flex-col items-center gap-1 rounded-2xl border-2 px-3 py-3 transition-all " + (themeId === t.id ? "border-primary bg-primary/10 ring-2 ring-primary/40" : "border-border bg-background/40"),
                children: [
                  /* @__PURE__ */ jsxs(
                    "button",
                    {
                      onClick: () => setThemeId(t.id),
                      className: "flex cursor-pointer flex-col items-center gap-1",
                      children: [
                        t.id === "flags" ? /* @__PURE__ */ jsx(
                          ThumbImg,
                          {
                            src: "https://flagcdn.com/w80/kr.png",
                            alt: "대한민국 국기",
                            emoji: t.emoji,
                            className: "h-6 w-8 rounded-[3px] object-cover ring-1 ring-black/15"
                          }
                        ) : t.id === "clubs" ? /* @__PURE__ */ jsx(
                          ThumbImg,
                          {
                            src: "https://crests.football-data.org/57.png",
                            alt: "아스날 FC 엠블럼",
                            emoji: t.emoji,
                            className: "h-8 w-8 object-contain"
                          }
                        ) : t.id === "cars" ? /* @__PURE__ */ jsx(
                          ThumbImg,
                          {
                            src: "https://cdn.simpleicons.org/tesla/CC0000",
                            alt: "테슬라 로고",
                            emoji: t.emoji,
                            className: "h-7 w-7 object-contain"
                          }
                        ) : t.id === "brands" ? /* @__PURE__ */ jsx(
                          ThumbImg,
                          {
                            src: "https://cdn.simpleicons.org/apple/000000",
                            alt: "애플 로고",
                            emoji: t.emoji,
                            className: "h-7 w-7 object-contain"
                          }
                        ) : t.id === "characters" ? /* @__PURE__ */ jsx(
                          ThumbImg,
                          {
                            src: "https://cdn.jsdelivr.net/gh/PokeAPI/sprites@master/sprites/pokemon/other/official-artwork/25.png",
                            alt: "피카츄",
                            emoji: t.emoji,
                            className: "h-8 w-8 rounded-full object-contain"
                          }
                        ) : /* @__PURE__ */ jsx("span", { className: "text-2xl", children: t.emoji }),
                        /* @__PURE__ */ jsx("span", { className: "text-sm font-bold", children: t.label })
                      ]
                    }
                  ),
                  /* @__PURE__ */ jsx(
                    "button",
                    {
                      onClick: () => setThemeInfo(t.id),
                      "aria-label": `${t.label} 그림 목록 보기`,
                      className: "absolute right-2 top-2 inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-full border border-border bg-card text-muted-foreground transition-colors hover:text-primary",
                      children: /* @__PURE__ */ jsx(HelpCircle, { className: "h-3.5 w-3.5" })
                    }
                  )
                ]
              },
              t.id
            )) }),
            themeId === "flags" && /* @__PURE__ */ jsxs("div", { className: "mt-3 rounded-2xl border border-border bg-background/40 p-3", children: [
              /* @__PURE__ */ jsx("div", { className: "mb-2 text-xs font-semibold text-muted-foreground", children: "대륙 선택 — 선택한 대륙의 국기에서만 출제됩니다" }),
              /* @__PURE__ */ jsx("div", { className: "flex flex-wrap justify-center gap-1.5", children: FLAG_REGIONS.map((r) => /* @__PURE__ */ jsxs(
                "button",
                {
                  onClick: () => setFlagRegion(r.id),
                  className: "cursor-pointer whitespace-nowrap rounded-full border-2 px-2.5 py-1.5 text-xs font-bold sm:text-sm transition-all " + (flagRegion === r.id ? "border-primary bg-primary text-primary-foreground shadow-sm" : "border-border bg-card text-muted-foreground hover:border-primary/50 hover:text-foreground"),
                  children: [
                    r.label,
                    /* @__PURE__ */ jsx("span", { className: "ml-1.5 text-[11px] font-semibold opacity-70", children: themePool("flags", r.id).length })
                  ]
                },
                r.id
              )) })
            ] })
          ] }),
          /* @__PURE__ */ jsxs("div", { children: [
            /* @__PURE__ */ jsx("label", { className: "mb-2 block text-sm font-semibold", children: "공통 그림 찾기" }),
            /* @__PURE__ */ jsx("div", { className: "grid grid-cols-2 gap-2", children: [1, 2].map((m) => /* @__PURE__ */ jsxs(
              "button",
              {
                onClick: () => setTargetMatches(m),
                className: "cursor-pointer rounded-2xl border-2 px-3 py-3 text-sm font-bold transition-all hover:-translate-y-0.5 hover:shadow-md " + (targetMatches === m ? "border-primary bg-primary/10 ring-2 ring-primary/40" : "border-border bg-background/40"),
                children: [
                  m,
                  "개 찾기",
                  /* @__PURE__ */ jsx("span", { className: "ml-1 text-xs font-medium text-muted-foreground", children: m === 1 ? "(기본)" : "(고급)" })
                ]
              },
              m
            )) })
          ] }),
          playMode === "monitor" && /* @__PURE__ */ jsxs("div", { children: [
            /* @__PURE__ */ jsx("label", { className: "mb-2 block text-sm font-semibold", children: "차례 넘기기 방식" }),
            /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-2 gap-2", children: [
              /* @__PURE__ */ jsx(
                "button",
                {
                  onClick: () => setPassMode("manual"),
                  className: "cursor-pointer rounded-2xl border-2 px-3 py-3 text-sm font-bold transition-all hover:-translate-y-0.5 " + (passMode === "manual" ? "border-primary bg-primary/10 ring-2 ring-primary/40" : "border-border bg-background/40"),
                  children: "수동 넘기기"
                }
              ),
              /* @__PURE__ */ jsx(
                "button",
                {
                  onClick: () => setPassMode("timed"),
                  className: "cursor-pointer rounded-2xl border-2 px-3 py-3 text-sm font-bold transition-all hover:-translate-y-0.5 " + (passMode === "timed" ? "border-primary bg-primary/10 ring-2 ring-primary/40" : "border-border bg-background/40"),
                  children: "시간 제한"
                }
              )
            ] }),
            passMode === "timed" && /* @__PURE__ */ jsx(TimeLimitPicker, { value: timeLimit, onChange: setTimeLimit })
          ] }),
          /* @__PURE__ */ jsxs(
            "button",
            {
              onClick: startGame,
              className: "glow-ring mt-4 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-primary px-6 py-4 text-lg font-extrabold text-primary-foreground transition-all duration-200 hover:-translate-y-0.5 hover:scale-[1.02] hover:opacity-95 hover:shadow-lg",
              children: [
                /* @__PURE__ */ jsx(Play, { className: "h-5 w-5" }),
                " 게임 시작"
              ]
            }
          )
        ] })
      ] }),
      themeInfo && /* @__PURE__ */ jsx(ThemeListModal, { id: themeInfo, onClose: () => setThemeInfo(null) })
    ] });
  }
  if (phase === "finished") {
    return /* @__PURE__ */ jsx(
      ResultScreen,
      {
        title: "같은 그림 찾기",
        scores,
        displayName,
        onNewGame: () => setPhase("setup"),
        detail: (player) => {
          const ph = history.filter((h) => h.player === player);
          return `정답 ${ph.filter((h) => h.delta > 0).length} / 오답 ${ph.filter((h) => h.delta < 0).length}`;
        }
      }
    );
  }
  const roundTitle = progressLabel(round, numRounds, "라운드");
  if (isTimeAttack) {
    const isLast = currentPlayer >= activePlayers - 1;
    return /* @__PURE__ */ jsx("div", { className: "min-h-screen bg-background", children: /* @__PURE__ */ jsxs("div", { className: "mx-auto max-w-5xl px-4 py-6 md:py-8", children: [
      /* @__PURE__ */ jsx(
        GameTopBar,
        {
          title: "같은 그림 찾기",
          onBack: () => setPhase("setup"),
          onEnd: () => setPhase("finished")
        }
      ),
      /* @__PURE__ */ jsxs("div", { className: "mt-5 flex items-center justify-between gap-3 rounded-3xl border border-border bg-card px-5 py-4 shadow-[var(--shadow-card)]", children: [
        /* @__PURE__ */ jsxs("span", { className: "flex min-w-0 items-center gap-3", children: [
          /* @__PURE__ */ jsxs(ProgressChip, { children: [
            "타임 어택 · ",
            currentPlayer + 1,
            " / ",
            activePlayers,
            "번째"
          ] }),
          /* @__PURE__ */ jsx("span", { className: "truncate text-3xl font-black md:text-4xl", children: displayName(currentPlayer) })
        ] }),
        /* @__PURE__ */ jsx(
          "span",
          {
            className: "shrink-0 font-mono text-3xl font-black tabular-nums md:text-4xl " + (taStage === "run" && taLeft <= 10 ? "text-destructive" : "text-foreground"),
            children: mmss(taLeft)
          }
        ),
        /* @__PURE__ */ jsxs("span", { className: "shrink-0 text-3xl font-black tabular-nums text-primary md:text-4xl", children: [
          scores[currentPlayer] ?? 0,
          "점"
        ] })
      ] }),
      taStage === "ready" && /* @__PURE__ */ jsxs("div", { className: "mt-6 rounded-3xl border border-border bg-card p-10 text-center shadow-[var(--shadow-card)]", children: [
        /* @__PURE__ */ jsxs("div", { className: "text-2xl font-extrabold md:text-3xl", children: [
          displayName(currentPlayer),
          " 차례입니다"
        ] }),
        /* @__PURE__ */ jsxs("p", { className: "mt-2 text-sm text-muted-foreground", children: [
          "제한 시간 ",
          taTimeLabel(taLimit),
          " 동안 최대한 많이 맞혀 주세요."
        ] }),
        /* @__PURE__ */ jsxs(
          "button",
          {
            onClick: startTaTurn,
            className: "glow-ring mt-6 inline-flex cursor-pointer items-center justify-center gap-2 rounded-2xl bg-primary px-10 py-4 text-lg font-extrabold text-primary-foreground transition-all hover:-translate-y-0.5 hover:scale-[1.02] hover:shadow-lg",
            children: [
              /* @__PURE__ */ jsx(Play, { className: "h-5 w-5" }),
              " 시작"
            ]
          }
        )
      ] }),
      taStage === "done" && /* @__PURE__ */ jsxs("div", { className: "mt-6 rounded-3xl border border-destructive/40 bg-destructive/10 p-10 text-center", children: [
        /* @__PURE__ */ jsx("div", { className: "text-4xl font-black text-destructive", children: "시간 종료!" }),
        /* @__PURE__ */ jsxs("div", { className: "mt-3 text-2xl font-extrabold", children: [
          displayName(currentPlayer),
          " — ",
          scores[currentPlayer] ?? 0,
          "점"
        ] }),
        /* @__PURE__ */ jsx(
          "button",
          {
            onClick: nextTaPlayer,
            className: "mt-6 inline-flex cursor-pointer items-center justify-center gap-2 rounded-2xl bg-primary px-10 py-4 text-lg font-extrabold text-primary-foreground transition-all hover:-translate-y-0.5 hover:scale-[1.02] hover:shadow-lg",
            children: isLast ? /* @__PURE__ */ jsxs(Fragment, { children: [
              /* @__PURE__ */ jsx(Trophy, { className: "h-5 w-5" }),
              " 최종 결과 보기"
            ] }) : /* @__PURE__ */ jsxs(Fragment, { children: [
              /* @__PURE__ */ jsx(SkipForward, { className: "h-5 w-5" }),
              " 다음 참가자 차례"
            ] })
          }
        )
      ] }),
      taStage === "run" && /* @__PURE__ */ jsxs("div", { className: "relative mt-5 rounded-3xl border border-border bg-card p-4 shadow-[var(--shadow-card)] md:p-6", children: [
        /* @__PURE__ */ jsx("div", { className: "grid grid-cols-1 gap-5 sm:grid-cols-2", children: cards.map((icons, ci) => /* @__PURE__ */ jsx(
          DobbleCard,
          {
            icons,
            foundSymbols,
            wrongKey,
            onPick: (ic) => clickIcon(ic, currentPlayer),
            disabled: locked
          },
          `${ci}-${pairSeq}`
        )) }),
        /* @__PURE__ */ jsx("div", { className: "mt-4 flex items-center justify-center gap-3", children: /* @__PURE__ */ jsxs(
          "button",
          {
            onClick: () => {
              newPair();
              setLocked(false);
            },
            className: "inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-border bg-background/50 px-4 py-2.5 text-sm font-bold transition-all hover:-translate-y-0.5 hover:shadow-md",
            children: [
              /* @__PURE__ */ jsx(SkipForward, { className: "h-4 w-4" }),
              " 다음 카드"
            ]
          }
        ) }),
        bigFlash && /* @__PURE__ */ jsx("div", { className: "pointer-events-none absolute inset-0 z-30 flex items-center justify-center px-4", children: /* @__PURE__ */ jsx(FlashCard, { flash: bigFlash }) })
      ] })
    ] }) });
  }
  if (isTablet) {
    return /* @__PURE__ */ jsx("div", { className: "min-h-screen bg-background", children: /* @__PURE__ */ jsxs("div", { className: "mx-auto max-w-7xl px-3 py-4", children: [
      /* @__PURE__ */ jsx(
        GameTopBar,
        {
          title: "같은 그림 찾기",
          onBack: () => setPhase("setup"),
          onEnd: () => setPhase("finished"),
          right: /* @__PURE__ */ jsxs(Fragment, { children: [
            /* @__PURE__ */ jsxs(ProgressChip, { children: [
              "동시 대결 · ",
              roundTitle
            ] }),
            /* @__PURE__ */ jsxs(
              "button",
              {
                onClick: () => nextRound(false),
                className: "inline-flex cursor-pointer select-none items-center gap-1.5 rounded-xl border border-border bg-card px-3 py-2 text-xs font-bold transition-all hover:-translate-y-0.5 hover:shadow-md",
                children: [
                  /* @__PURE__ */ jsx(SkipForward, { className: "h-3.5 w-3.5" }),
                  " 다음 카드"
                ]
              }
            )
          ] })
        }
      ),
      /* @__PURE__ */ jsxs(
        "div",
        {
          className: "relative mt-4 grid gap-3 " + (cards.length === 2 ? "grid-cols-1 sm:grid-cols-2" : cards.length === 3 ? "grid-cols-1 sm:grid-cols-3" : "grid-cols-2"),
          children: [
            cards.map((icons, ci) => /* @__PURE__ */ jsxs(
              "div",
              {
                className: "rounded-3xl border-2 border-border bg-card p-3 shadow-[var(--shadow-card)]",
                children: [
                  /* @__PURE__ */ jsxs("div", { className: "mb-2 flex items-center justify-between gap-2 px-1", children: [
                    /* @__PURE__ */ jsx("span", { className: "truncate text-3xl font-black md:text-4xl", children: displayName(ci) }),
                    /* @__PURE__ */ jsxs("span", { className: "shrink-0 text-3xl font-black tabular-nums text-primary md:text-4xl", children: [
                      scores[ci] ?? 0,
                      "점"
                    ] })
                  ] }),
                  /* @__PURE__ */ jsx(
                    DobbleCard,
                    {
                      icons,
                      foundSymbols,
                      wrongKey,
                      onPick: (ic) => clickIcon(ic, ci),
                      disabled: locked,
                      flash: boardFlash && boardFlash.player === ci ? boardFlash.kind : null,
                      playerLabel: displayName(ci)
                    }
                  )
                ]
              },
              `${ci}-${pairSeq}`
            )),
            bigFlash && boardFlash === null && /* @__PURE__ */ jsx("div", { className: "pointer-events-none absolute inset-0 z-30 flex items-center justify-center px-4", children: /* @__PURE__ */ jsx(FlashCard, { flash: bigFlash }) })
          ]
        }
      )
    ] }) });
  }
  const ranking = scores.map((s, i) => ({ player: i, score: s })).sort((a, b) => b.score - a.score);
  return /* @__PURE__ */ jsx("div", { className: "min-h-screen bg-background", children: /* @__PURE__ */ jsxs("div", { className: "mx-auto max-w-7xl px-4 py-6 md:py-8", children: [
    /* @__PURE__ */ jsx(
      GameTopBar,
      {
        title: "같은 그림 찾기",
        onBack: () => setPhase("setup"),
        onEnd: () => setPhase("finished"),
        right: /* @__PURE__ */ jsxs(
          "button",
          {
            onClick: () => nextRound(false),
            className: "inline-flex cursor-pointer select-none items-center gap-1.5 rounded-xl border border-border bg-card px-3 py-2 text-xs font-bold transition-all hover:-translate-y-0.5 hover:shadow-md",
            children: [
              /* @__PURE__ */ jsx(SkipForward, { className: "h-3.5 w-3.5" }),
              " 다음 카드"
            ]
          }
        )
      }
    ),
    /* @__PURE__ */ jsxs("div", { className: "mt-6 grid gap-5 lg:grid-cols-[1.6fr_1fr]", children: [
      /* @__PURE__ */ jsxs("div", { className: "relative rounded-3xl border border-border bg-card p-4 shadow-[var(--shadow-card)] md:p-6", children: [
        /* @__PURE__ */ jsx("div", { className: "grid grid-cols-1 gap-5 sm:grid-cols-2", children: cards.map((icons, ci) => /* @__PURE__ */ jsx(
          DobbleCard,
          {
            icons,
            foundSymbols,
            wrongKey,
            onPick: (ic) => clickIcon(ic, currentPlayer),
            disabled: locked
          },
          `${ci}-${pairSeq}`
        )) }),
        /* @__PURE__ */ jsxs("p", { className: "mt-4 text-center text-sm text-muted-foreground", children: [
          cards.length,
          "장의 카드에",
          " ",
          /* @__PURE__ */ jsxs("b", { className: "text-foreground", children: [
            "공통으로 있는 그림 ",
            targetMatches,
            "개"
          ] }),
          "를 찾아 눌러 주세요",
          targetMatches === 2 && /* @__PURE__ */ jsxs("span", { className: "ml-1 font-bold text-primary", children: [
            "(",
            foundSymbols.length,
            "/",
            targetMatches,
            " 찾음)"
          ] })
        ] }),
        bigFlash && /* @__PURE__ */ jsx("div", { className: "pointer-events-none absolute inset-0 z-30 flex items-center justify-center px-4", children: /* @__PURE__ */ jsx(FlashCard, { flash: bigFlash }) })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "flex flex-col gap-4", children: [
        passMode === "timed" && !isTablet && /* @__PURE__ */ jsxs(
          "div",
          {
            className: "flex flex-col items-center justify-center rounded-3xl border p-4 shadow-[var(--shadow-card)] " + (passMode === "timed" && !locked && timeLeft <= 3 ? "border-destructive/50 bg-destructive/10" : "border-border bg-card"),
            children: [
              /* @__PURE__ */ jsxs("span", { className: "mb-1 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-muted-foreground", children: [
                /* @__PURE__ */ jsx(Timer, { className: "h-4 w-4" }),
                " 남은 시간"
              ] }),
              /* @__PURE__ */ jsx(
                "span",
                {
                  className: "font-mono text-4xl font-black tabular-nums " + (passMode !== "timed" || locked ? "text-muted-foreground" : timeLeft <= 3 ? "text-destructive" : "text-primary"),
                  children: passMode !== "timed" || locked ? "—" : String(timeLeft).padStart(2, "0")
                }
              ),
              /* @__PURE__ */ jsx("span", { className: "mt-1 text-[11px] text-muted-foreground", children: passMode === "timed" ? `제한 ${timeLimit}초` : "수동 넘기기" })
            ]
          }
        ),
        /* @__PURE__ */ jsx("div", { className: "rounded-3xl border border-border bg-card p-4 shadow-[var(--shadow-card)]", children: /* @__PURE__ */ jsx(Scoreboard, { scores, displayName, current: currentPlayer, progress: roundTitle }) }),
        /* @__PURE__ */ jsxs("div", { className: "rounded-3xl border border-border bg-card p-4 shadow-[var(--shadow-card)] md:p-5", children: [
          /* @__PURE__ */ jsx("h3", { className: "mb-2 text-sm font-bold uppercase tracking-wider text-muted-foreground", children: "현재 차례" }),
          /* @__PURE__ */ jsxs("div", { className: "mb-3 grid grid-cols-[1fr_2fr_1fr] items-stretch gap-2 px-1 py-2", children: [
            /* @__PURE__ */ jsxs(
              "button",
              {
                type: "button",
                onClick: () => {
                  setCurrentPlayer(
                    (p) => (p - 1 + activePlayers) % activePlayers
                  );
                  setTurnTick((t) => t + 1);
                },
                className: "flex cursor-pointer items-center justify-center truncate rounded-lg bg-secondary/50 px-2 py-2 text-xs font-semibold text-muted-foreground opacity-70 transition-all hover:bg-secondary hover:opacity-100",
                title: "이전 참가자에게 차례 되돌리기",
                children: [
                  /* @__PURE__ */ jsx(ChevronLeft, { className: "mr-0.5 h-3.5 w-3.5" }),
                  displayName((currentPlayer - 1 + activePlayers) % activePlayers)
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
                  setCurrentPlayer((p) => (p + 1) % activePlayers);
                  setTurnTick((t) => t + 1);
                },
                className: "flex cursor-pointer items-center justify-center truncate rounded-lg bg-secondary/50 px-2 py-2 text-xs font-semibold text-muted-foreground opacity-70 transition-all hover:bg-secondary hover:opacity-100",
                children: [
                  displayName((currentPlayer + 1) % activePlayers),
                  /* @__PURE__ */ jsx(ChevronRight, { className: "ml-0.5 h-3.5 w-3.5" })
                ]
              }
            )
          ] }),
          /* @__PURE__ */ jsxs(
            "button",
            {
              onClick: passTurn,
              disabled: locked,
              className: "inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-2xl border border-border bg-background/50 px-4 py-3 font-bold transition-all hover:-translate-y-0.5 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-40",
              children: [
                /* @__PURE__ */ jsx(SkipForward, { className: "h-4 w-4" }),
                " 다음 차례"
              ]
            }
          )
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "rounded-3xl border border-border bg-card p-4 shadow-[var(--shadow-card)] md:p-5", children: [
          /* @__PURE__ */ jsx("h3", { className: "mb-2 text-sm font-bold uppercase tracking-wider text-muted-foreground", children: "기록" }),
          /* @__PURE__ */ jsxs(
            "div",
            {
              ref: historyRef,
              className: "max-h-56 space-y-1.5 overflow-y-auto pr-1 text-sm",
              children: [
                history.length === 0 && /* @__PURE__ */ jsx("p", { className: "text-muted-foreground", children: "아직 기록이 없습니다." }),
                history.map((h, i) => /* @__PURE__ */ jsxs(
                  "div",
                  {
                    className: "flex items-center justify-between gap-2 rounded-lg bg-background/40 px-3 py-1.5",
                    children: [
                      /* @__PURE__ */ jsxs("span", { className: "truncate", children: [
                        /* @__PURE__ */ jsxs("span", { className: "mr-1 text-xs text-muted-foreground", children: [
                          "R",
                          h.round
                        ] }),
                        displayName(h.player),
                        " ",
                        h.symbol && /* @__PURE__ */ jsx("span", { className: "font-semibold", children: h.symbol.split(" ").map((s) => symbolName(s)).join(", ") })
                      ] }),
                      /* @__PURE__ */ jsx(
                        "span",
                        {
                          className: "shrink-0 text-xs font-bold " + (h.delta > 0 ? "text-success" : h.delta < 0 ? "text-destructive" : "text-muted-foreground"),
                          children: h.type === "timeout" ? "시간 초과" : h.type === "pass" ? "패스" : h.delta > 0 ? "+1점" : "-1점"
                        }
                      )
                    ]
                  },
                  i
                ))
              ]
            }
          )
        ] })
      ] })
    ] })
  ] }) });
}
function FlashCard({
  flash
}) {
  return /* @__PURE__ */ jsxs(
    "div",
    {
      className: "animate-in fade-in zoom-in-95 rounded-3xl border border-white/50 bg-white/85 px-14 py-10 text-center shadow-[0_20px_60px_-10px_rgba(0,0,0,0.55)]",
      style: { backdropFilter: "blur(14px) saturate(160%)" },
      children: [
        /* @__PURE__ */ jsx("div", { className: "text-5xl font-black tracking-tight text-slate-900 md:text-6xl", children: flash.title }),
        /* @__PURE__ */ jsx(
          "div",
          {
            className: "mt-4 whitespace-pre-line text-2xl font-extrabold leading-[1.5] md:text-3xl " + (flash.kind === "ok" ? "text-emerald-600" : "text-rose-600"),
            children: flash.sub
          }
        )
      ]
    }
  );
}
function ThemeListModal({ id, onClose }) {
  const theme = THEME_MAP[id];
  return /* @__PURE__ */ jsx(
    "div",
    {
      className: "fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4",
      onClick: onClose,
      children: /* @__PURE__ */ jsxs(
        "div",
        {
          className: "max-h-[80vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-border bg-card p-6 shadow-xl",
          onClick: (e) => e.stopPropagation(),
          children: [
            /* @__PURE__ */ jsxs("div", { className: "mb-4 flex items-center justify-between", children: [
              /* @__PURE__ */ jsxs("h3", { className: "text-lg font-extrabold", children: [
                theme.emoji,
                " ",
                theme.label,
                " — 그림 목록 (",
                theme.symbols.length,
                "개)"
              ] }),
              /* @__PURE__ */ jsx(
                "button",
                {
                  onClick: onClose,
                  "aria-label": "닫기",
                  className: "inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-border hover:bg-secondary",
                  children: /* @__PURE__ */ jsx(X, { className: "h-4 w-4" })
                }
              )
            ] }),
            /* @__PURE__ */ jsx("div", { className: "grid grid-cols-2 gap-2 sm:grid-cols-3", children: theme.symbols.map((s) => /* @__PURE__ */ jsxs(
              "div",
              {
                className: "flex items-center gap-2 rounded-xl border border-border bg-background/50 px-3 py-2",
                children: [
                  /* @__PURE__ */ jsx("span", { className: "flex h-8 w-8 shrink-0 items-center justify-center text-2xl", children: /* @__PURE__ */ jsx(SymbolIcon, { symbol: s }) }),
                  /* @__PURE__ */ jsx("span", { className: "truncate text-sm font-semibold", children: symbolName(s) })
                ]
              },
              s
            )) })
          ]
        }
      )
    }
  );
}
function DobbleCard({
  icons,
  foundSymbols,
  wrongKey,
  onPick,
  disabled,
  flash = null,
  playerLabel
}) {
  return /* @__PURE__ */ jsxs(
    "div",
    {
      "aria-label": playerLabel ? `${playerLabel} 원형 보드` : void 0,
      "data-flashing": flash || void 0,
      className: "dobble-flip relative aspect-square w-full",
      style: { containerType: "size" },
      children: [
        /* @__PURE__ */ jsx(
          "div",
          {
            className: "absolute inset-0 rounded-full border-4 border-border bg-background shadow-[0_10px_40px_-10px_rgba(0,0,0,0.45)] transition-all duration-300 " + (flash === "ok" ? "ring-4 ring-green-500 shadow-[0_0_25px_rgba(34,197,94,0.8)]" : flash === "bad" ? "ring-4 ring-red-500 shadow-[0_0_25px_rgba(239,68,68,0.8)]" : "")
          }
        ),
        icons.map((ic) => {
          const found = ic.isMatch && foundSymbols.includes(ic.symbol);
          const isWrong = wrongKey === ic.key;
          return /* @__PURE__ */ jsx(
            "button",
            {
              onClick: () => onPick(ic),
              disabled,
              "aria-label": symbolName(ic.symbol),
              className: "absolute flex items-center justify-center rounded-full leading-none transition-colors duration-200 " + (disabled ? "cursor-default " : "cursor-pointer hover:bg-primary/10 ") + (found ? "z-20 border-[6px] border-emerald-500 bg-emerald-500/15 shadow-[0_0_0_5px_rgba(16,185,129,0.3)] " : "") + (isWrong ? "dobble-wrong z-20 border-[6px] border-rose-500 bg-rose-500/15 " : ""),
              style: {
                left: `${50 + ic.x * 48}%`,
                top: `${50 + ic.y * 48}%`,
                width: `${ic.size * 100}%`,
                height: `${ic.size * 100}%`,
                transform: `translate(-50%, -50%) rotate(${ic.rotation}deg)`,
                fontSize: `${ic.size * 74}cqw`
              },
              children: /* @__PURE__ */ jsx(SymbolIcon, { symbol: ic.symbol })
            },
            ic.key
          );
        })
      ]
    }
  );
}
