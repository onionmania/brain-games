import { jsx, jsxs } from "../../vendor/react.js";
import { Scoreboard } from "../components/Scoreboard.js";
import { StartButton, optionClass, PLAYER_HINT, CountPicker, TimeLimitPicker } from "../components/SetupUI.js";
import { CrossmathSettings } from "../components/CrossmathSettings.js";
import { CrossmathStats } from "../components/CrossmathStats.js";
import { creditedBlanks, hintChoice } from "../lib/crossmath-stats.js";
import { Counter, nameGridCls } from "../components/PlayerSetup.js";
import { Button } from "../components/ui/button.js";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle
} from "../components/ui/alert-dialog.js";
import { revealCrossmath } from "../lib/crossmath-reveal.js";
import { createFileRoute } from "../shims/router.js";
import { ResultScreen } from "../components/ResultScreen.js";
import { GameTopBar } from "../components/GameTopBar.js";
import { HowToPlay } from "../components/HowToPlay.js";
import { useCallback, useEffect, useRef, useState } from "../../vendor/react.js";
import {
  Timer,
  CheckCircle2,
  Eraser,
  Eye,
  Lightbulb,
  ArrowRight
} from "../shims/lucide.js";
import {
  DIFFICULTIES,
  presetSettings,
  generatePuzzle,
  checkPuzzle,
  opSymbol,
  nextHiddenOp
} from "../lib/crossmath.js";
export const Route = createFileRoute("/crossmath")({
  head: () => ({
    meta: [
      { title: "크로스매스 (Crossmath) — 두뇌 활동 게임" },
      {
        name: "description",
        content: "가로·세로 식이 모두 성립하도록 빈칸에 숫자를 채우는 사칙연산 퍼즐, 크로스매스."
      },
      { property: "og:title", content: "크로스매스 (Crossmath) — 두뇌 활동 게임" },
      {
        property: "og:description",
        content: "가로로 뻗는 십자말풀이 판에서 여럿이 차례를 돌아가며 즐기는 숫자 채우기 퍼즐."
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" }
    ]
  }),
  component: CrossmathGame
});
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
const playTick = () => tone([620], "sine", 0.08);
const PLAYER_COLORS = ["#3b82f6", "#22c55e", "#f97316", "#a855f7", "#ec4899", "#14b8a6", "#eab308", "#64748b"];
function CrossmathGame() {
  const [phase, setPhase] = useState("setup");
  const [numPlayers, setNumPlayers] = useState(1);
  const [numRounds, setNumRounds] = useState(10);
  const coop = numPlayers > 1;
  const [owners, setOwners] = useState({});
  const [playerNames, setPlayerNames] = useState(["", ""]);
  const [difficulty, setDifficulty] = useState("intro");
  const [custom, setCustom] = useState(false);
  const [options, setOptions] = useState(() => presetSettings("intro"));
  const [setupError, setSetupError] = useState("");
  const [passMode, setPassMode] = useState("manual");
  const [timeLimit, setTimeLimit] = useState(60);
  useEffect(() => {
    setPlayerNames((prev) => {
      const next = [...prev];
      while (next.length < numPlayers) next.push("");
      next.length = numPlayers;
      return next;
    });
  }, [numPlayers]);
  const [stats, setStats] = useState({ solved: 0, failed: 0, hints: 0 });
  const [badIds, setBadIds] = useState([]);
  const [badOps, setBadOps] = useState([]);
  const credited = useRef([]);
  const [hinted, setHinted] = useState([]);
  const [hintMode, setHintMode] = useState(false);
  const [hintFlying, setHintFlying] = useState(false);
  const [filledOps, setFilledOps] = useState({});
  const flightRef = useRef(null);
  const flightNode = useRef(null);
  const animationGeneration = useRef(0);
  useEffect(() => () => {
    animationGeneration.current++;
    flightRef.current?.cancel();
    flightNode.current?.remove();
  }, []);
  const [round, setRound] = useState(1);
  const [puzzle, setPuzzle] = useState(null);
  const [puzzleSeq, setPuzzleSeq] = useState(0);
  const [filled, setFilled] = useState({});
  const [usedDock, setUsedDock] = useState({});
  const [selectedCell, setSelectedCell] = useState(null);
  const [scores, setScores] = useState([]);
  const [currentPlayer, setCurrentPlayer] = useState(0);
  const [history, setHistory] = useState([]);
  const [shake, setShake] = useState(false);
  const [solved, setSolved] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const [bigFlash, setBigFlash] = useState(null);
  const [locked, setLocked] = useState(false);
  const [timeLeft, setTimeLeft] = useState(0);
  const [turnTick, setTurnTick] = useState(0);
  const [swappedCells, setSwappedCells] = useState([]);
  const swapTimer = useRef(null);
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
  const loadPuzzle = useCallback((prepared) => {
    let p;
    try {
      p = prepared ?? generatePuzzle(difficulty, options);
    } catch (error) {
      setSetupError(error instanceof Error ? error.message : "문제를 만들지 못했습니다.");
      return false;
    }
    setSetupError("");
    animationGeneration.current++;
    flightRef.current?.cancel();
    flightNode.current?.remove();
    credited.current = [];
    setBadIds([]);
    setBadOps([]);
    setHinted([]);
    setHintMode(false);
    setHintFlying(false);
    setFilledOps({});
    setPuzzle(p);
    setPuzzleSeq((s) => s + 1);
    setFilled(Object.fromEntries(p.blanks.map((id) => [id, null])));
    setUsedDock({});
    setOwners({});
    setSelectedCell(null);
    setSolved(false);
    setRevealed(false);
    setShake(false);
    setSwappedCells([]);
    return true;
  }, [difficulty, options]);
  const advanceTurn = useCallback(() => {
    setCurrentPlayer((p) => (p + 1) % numPlayers);
    setTurnTick((t) => t + 1);
  }, [numPlayers]);
  const startGame = () => {
    let prepared;
    try {
      prepared = generatePuzzle(difficulty, options);
    } catch (error) {
      setSetupError(error instanceof Error ? error.message : "문제를 만들지 못했습니다.");
      return;
    }
    setSetupError("");
    setStats({ solved: 0, failed: 0, hints: 0 });
    if (!coop) setPassMode("manual");
    const n = numPlayers;
    setPhase("playing");
    setRound(1);
    setScores(Array.from({ length: n }, () => 0));
    setCurrentPlayer(0);
    setHistory([]);
    setBigFlash(null);
    setLocked(false);
    setTimeLeft(timeLimit);
    setTurnTick(0);
    loadPuzzle(prepared);
  };
  const nextRound = useCallback(
    (passTurnAfter) => {
      if (round >= numRounds) {
        setPhase("finished");
        return;
      }
      if (!loadPuzzle()) return;
      setRound(round + 1);
      if (passTurnAfter) advanceTurn();
      else setTurnTick((t) => t + 1);
      setLocked(false);
    },
    [round, numRounds, loadPuzzle, advanceTurn]
  );
  const phaseRef = useRef(phase);
  phaseRef.current = phase;
  useEffect(() => {
    if (phase !== "playing") {
      animationGeneration.current++;
      flightRef.current?.cancel();
      flightNode.current?.remove();
      setHintFlying(false);
      setHintMode(false);
    }
  }, [phase]);
  const timeoutGuard = useRef(false);
  const handleTimeout = useCallback(() => {
    if (timeoutGuard.current || locked) return;
    timeoutGuard.current = true;
    playBuzz();
    appendHistory({ round, player: currentPlayer, type: "timeout", delta: 0 });
    showBig("시간 초과", "턴이 넘어갑니다", "bad");
    advanceTurn();
    setTimeout(() => {
      timeoutGuard.current = false;
    }, 300);
  }, [round, currentPlayer, advanceTurn, locked]);
  useEffect(() => {
    if (phase !== "playing" || !coop || passMode !== "timed" || locked) return;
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
  }, [phase, coop, passMode, timeLimit, currentPlayer, turnTick, locked]);
  const dockUsedIdx = new Set(Object.values(usedDock));
  const useHint = (id) => {
    if (!puzzle || filled[id] != null || hinted.includes(id) || hintFlying) return;
    const choice = hintChoice(puzzle, id, usedDock, hinted);
    if (!choice) return;
    const source = choice.source ? document.querySelector(`[data-cell="${choice.source}"]`) : document.querySelector(`[data-dock-index="${choice.index}"]`);
    const target = document.querySelector(`[data-cell="${id}"]`);
    if (!source || !target) return;
    const a = source.getBoundingClientRect(), b = target.getBoundingClientRect();
    const ghost = document.createElement("div");
    ghost.className = "cm-hint-flight";
    ghost.textContent = String(puzzle.solution[id]);
    Object.assign(ghost.style, { left: `${a.left}px`, top: `${a.top}px`, width: `${a.width}px`, height: `${a.height}px` });
    document.body.appendChild(ghost);
    flightNode.current = ghost;
    setHintFlying(true);
    setHintMode(false);
    const generation = animationGeneration.current;
    const animation = ghost.animate(
      [
        { transform: "translate(0, 0) scale(1)" },
        { transform: `translate(${b.left - a.left}px, ${b.top - a.top}px) scale(${b.width / a.width}, ${b.height / a.height})` }
      ],
      { duration: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 500, easing: "cubic-bezier(.22,1,.36,1)", fill: "forwards" }
    );
    flightRef.current = animation;
    animation.finished.then(() => {
      ghost.remove();
      if (generation !== animationGeneration.current) return;
      setFilled((f) => ({ ...f, ...choice.source ? { [choice.source]: null } : {}, [id]: puzzle.solution[id] }));
      setUsedDock((u) => {
        const next = { ...u, [id]: choice.index };
        if (choice.source) delete next[choice.source];
        return next;
      });
      setOwners((o) => {
        const next = { ...o };
        delete next[id];
        if (choice.source) delete next[choice.source];
        return next;
      });
      setHinted((h) => [...h, id]);
      setSelectedCell(null);
      setHintFlying(false);
      playTick();
      if (!coop) setStats((s) => ({ ...s, hints: s.hints + 1 }));
    }).catch(() => ghost.remove());
  };
  const clickCell = (id) => {
    if (locked || solved || hintFlying || hinted.includes(id)) return;
    if (hintMode) {
      if (filled[id] == null) useHint(id);
      return;
    }
    if (filled[id] != null) {
      setBadIds((b) => b.filter((x) => x !== id));
      setFilled((f) => ({ ...f, [id]: null }));
      setUsedDock((u) => {
        const next = { ...u };
        delete next[id];
        return next;
      });
      setSelectedCell(id);
      return;
    }
    setSelectedCell((s) => s === id ? null : id);
  };
  const placeTile = (target, idx) => {
    if (locked || solved || hintFlying || !puzzle) return;
    if (hintMode || hinted.includes(target) || dockUsedIdx.has(idx) || usedDock[target] != null || !puzzle.blanks.includes(target)) return;
    playTick();
    setBadIds((b) => b.filter((x) => x !== target));
    setFilled((f) => ({ ...f, [target]: puzzle.dock[idx] }));
    setUsedDock((u) => ({ ...u, [target]: idx }));
    setOwners((o) => ({ ...o, [target]: currentPlayer }));
    const nextEmpty = puzzle.blanks.find(
      (id) => id !== target && filled[id] == null
    );
    setSelectedCell(nextEmpty ?? null);
  };
  const clickDock = (idx) => {
    if (locked || solved || hintFlying || !puzzle) return;
    if (dockUsedIdx.has(idx)) return;
    const target = selectedCell ?? puzzle.blanks.find((id) => filled[id] == null) ?? null;
    if (!target) return;
    placeTile(target, idx);
  };
  const moveTile = (source, target) => {
    if (locked || solved || hintFlying || hintMode || hinted.includes(source) || hinted.includes(target) || !puzzle || source === target) return;
    const index = usedDock[source];
    if (index == null || !puzzle.blanks.includes(target)) return;
    const targetIndex = usedDock[target];
    playTick();
    setFilled((prev) => ({ ...prev, [source]: targetIndex == null ? null : puzzle.dock[targetIndex], [target]: puzzle.dock[index] }));
    setUsedDock((prev) => {
      const next = { ...prev };
      if (targetIndex == null) delete next[source];
      else next[source] = targetIndex;
      next[target] = index;
      return next;
    });
    setOwners((o) => {
      const next = { ...o };
      const sourceOwner = o[source];
      const targetOwner = o[target];
      if (targetIndex == null || targetOwner == null) delete next[source];
      else next[source] = targetOwner;
      if (sourceOwner == null) delete next[target];
      else next[target] = sourceOwner;
      return next;
    });
    setSelectedCell(targetIndex == null ? source : null);
    if (targetIndex != null) {
      if (swapTimer.current) clearTimeout(swapTimer.current);
      setSwappedCells([source, target]);
      swapTimer.current = setTimeout(() => setSwappedCells([]), 320);
    }
  };
  const returnTile = (id) => {
    if (locked || solved || hintFlying || hinted.includes(id) || usedDock[id] == null) return;
    setFilled((prev) => ({ ...prev, [id]: null }));
    setUsedDock((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
    setSelectedCell(id);
  };
  const beginTouchDrag = (e, source) => {
    const start = e.touches[0];
    if (!start) return;
    const startX = start.clientX;
    const startY = start.clientY;
    let started = false;
    let ghost = null;
    const onMove = (ev) => {
      const t = ev.touches[0];
      if (!t) return;
      if (!started) {
        if (Math.abs(t.clientX - startX) < 6 && Math.abs(t.clientY - startY) < 6)
          return;
        started = true;
        ghost = document.createElement("div");
        ghost.textContent = String(source.value);
        ghost.style.cssText = "position:fixed;z-index:100;left:0;top:0;pointer-events:none;display:flex;align-items:center;justify-content:center;width:56px;height:56px;border-radius:12px;border:2px solid var(--color-ring);background:var(--color-primary);color:var(--color-primary-foreground);font-weight:900;font-size:24px;transform:translate(-9999px,-9999px)";
        document.body.appendChild(ghost);
      }
      ev.preventDefault();
      if (ghost) ghost.style.transform = `translate(${t.clientX}px, ${t.clientY}px) translate(-50%, -50%)`;
    };
    const onEnd = (ev) => {
      document.removeEventListener("touchmove", onMove);
      document.removeEventListener("touchend", onEnd);
      document.removeEventListener("touchcancel", onEnd);
      ghost?.remove();
      if (!started) return;
      const t = ev.changedTouches[0];
      if (!t) return;
      const el = document.elementFromPoint(t.clientX, t.clientY);
      if (!el) return;
      if (source.kind === "dock") {
        const cell = el.closest("[data-cell]");
        if (cell?.dataset.cell) placeTile(cell.dataset.cell, source.idx);
      } else {
        if (el.closest("[data-dock-zone]")) {
          returnTile(source.id);
          return;
        }
        const cell = el.closest("[data-cell]");
        if (cell?.dataset.cell && cell.dataset.cell !== source.id)
          moveTile(source.id, cell.dataset.cell);
      }
    };
    document.addEventListener("touchmove", onMove, { passive: false });
    document.addEventListener("touchend", onEnd);
    document.addEventListener("touchcancel", onEnd);
  };
  const clearBoard = () => {
    if (locked || solved || hintFlying || !puzzle) return;
    setBadIds([]);
    setBadOps([]);
    setFilled(Object.fromEntries(puzzle.blanks.map((id) => [id, hinted.includes(id) ? puzzle.solution[id] : null])));
    setUsedDock((u) => Object.fromEntries(Object.entries(u).filter(([id]) => hinted.includes(id))));
    setOwners({});
    setFilledOps({});
    setHintMode(false);
    setSelectedCell(null);
  };
  const [confirmReveal, setConfirmReveal] = useState(false);
  const revealAnswer = () => {
    setConfirmReveal(false);
    if (locked || solved || hintFlying || !puzzle) return;
    if (!coop) setStats((s) => ({ ...s, solved: s.solved + credited.current.length }));
    const answer = revealCrossmath(puzzle);
    setBadIds([]);
    setBadOps([]);
    setFilled(answer.filled);
    setUsedDock(answer.usedDock);
    setOwners({});
    setSelectedCell(null);
    setFilledOps(Object.fromEntries(puzzle.cells.flat().filter((c) => c.kind === "op" && c.id).map((c) => c.kind === "op" ? [c.id, c.op] : [])));
    setHintMode(false);
    setRevealed(true);
    setLocked(true);
  };
  const checkAnswer = () => {
    if (locked || solved || hintFlying || !puzzle) return;
    const result = checkPuzzle(puzzle, filled, filledOps);
    if (!coop) {
      const earned = creditedBlanks(puzzle, filled, hinted, credited.current);
      credited.current = [...credited.current, ...earned];
    }
    if (coop) {
      const deltas = Array(scores.length).fill(0);
      for (const id of puzzle.blanks) {
        const o = owners[id];
        if (o == null || hinted.includes(id) || filled[id] == null) continue;
        deltas[o] += filled[id] === puzzle.solution[id] ? 1 : -1;
      }
      setScores((s) => s.map((v, i) => v + (deltas[i] ?? 0)));
      deltas.forEach((d, i) => {
        if (d !== 0) appendHistory({ round, player: i, type: d > 0 ? "correct" : "wrong", delta: d });
      });
      const summary = deltas.map((d, i) => d ? `${displayName(i)} ${d > 0 ? "+" : ""}${d}` : null).filter(Boolean).join("\n");
      if (result.ok) {
        playDing();
        setSolved(true);
        setLocked(true);
        showBig("정답!", summary || "완성!", "ok");
        setTimeout(() => {
          if (phaseRef.current === "playing") nextRound(true);
        }, 1300);
      } else {
        playBuzz();
        setShake(true);
        setTimeout(() => setShake(false), 550);
        showBig("오답", summary || "빈칸을 채워 주세요", "bad");
        advanceTurn();
      }
      return;
    }
    if (result.ok) {
      playDing();
      setSolved(true);
      setLocked(true);
      setStats((s) => ({ ...s, solved: s.solved + credited.current.length }));
      setScores((s) => s.map((v, i) => i === currentPlayer ? v + 1 : v));
      appendHistory({ round, player: currentPlayer, type: "correct", delta: 1 });
      showBig("정답!", "+1점", "ok");
      setTimeout(() => {
        if (phaseRef.current === "playing") nextRound(true);
      }, 1100);
      return;
    }
    playBuzz();
    setShake(true);
    setTimeout(() => setShake(false), 550);
    setStats((s) => ({ ...s, failed: s.failed + 1 }));
    setBadIds(result.badIds);
    setBadOps(result.badOps);
    setScores((s) => s.map((v, i) => i === currentPlayer ? v - 1 : v));
    appendHistory({ round, player: currentPlayer, type: "wrong", delta: -1 });
    showBig("오답", "-1점\n턴이 넘어갑니다", "bad");
    advanceTurn();
  };
  const cornerPos = (() => {
    if (!puzzle) return null;
    const R = puzzle.rows - 1, C = puzzle.cols - 1;
    const empty = (r, c) => puzzle.cells[r]?.[c]?.kind === "empty";
    const opts = [
      [0, 0, "left-2 top-2"],
      [0, C, "right-2 top-2"],
      [R, 0, "bottom-2 left-2"],
      [R, C, "bottom-2 right-2"]
    ];
    return (opts.find(([r, c]) => empty(r, c)) ?? opts[0])[2];
  })();
  if (phase === "setup") {
    return /* @__PURE__ */ jsx("div", { className: "min-h-screen bg-background", children: /* @__PURE__ */ jsxs("div", { className: "mx-auto max-w-3xl px-4 py-6 md:py-10", children: [
      /* @__PURE__ */ jsx(GameTopBar, { title: "크로스매스 — 게임 설정" }),
      /* @__PURE__ */ jsxs("div", { className: "setup-boxed mt-8 space-y-4", children: [
        /* @__PURE__ */ jsxs(HowToPlay, { children: [
          "가로줄과 세로줄의 ",
          /* @__PURE__ */ jsx("b", { children: "모든 식이 성립" }),
          "하도록 빈칸에 숫자를 채워 넣는 퍼즐입니다. 빈칸을 누른 뒤 아래 숫자 타일을 고르면 놓이고, 놓인 숫자를 다시 누르면 되돌아옵니다. 곱셈·나눗셈을 덧셈·뺄셈보다 먼저 계산합니다. 맞히면 +1점, 틀리면 -1점과 함께 차례가 넘어갑니다."
        ] }),
        /* @__PURE__ */ jsxs("div", { children: [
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
          /* @__PURE__ */ jsx("p", { className: "mt-2 text-xs text-muted-foreground", children: PLAYER_HINT }),
          /* @__PURE__ */ jsx("div", { className: nameGridCls(numPlayers), children: Array.from({ length: numPlayers }).map((_, i) => /* @__PURE__ */ jsx(
            "input",
            {
              type: "text",
              autoComplete: "off",
              value: playerNames[i] ?? "",
              onChange: (e) => setPlayerNames((prev) => {
                const next = [...prev];
                next[i] = e.target.value;
                return next;
              }),
              placeholder: `참가자 ${i + 1}`,
              maxLength: 20,
              className: "min-w-0 rounded-xl border border-border bg-background/60 px-3 py-2.5 text-sm outline-none transition-colors focus:border-primary/60",
              style: { borderColor: PLAYER_COLORS[i % PLAYER_COLORS.length] }
            },
            i
          )) })
        ] }),
        /* @__PURE__ */ jsx("div", { children: /* @__PURE__ */ jsx(CountPicker, { value: numRounds, onChange: setNumRounds }) }),
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("label", { className: "mb-2 block text-sm font-semibold", children: "난이도" }),
          /* @__PURE__ */ jsx("div", { className: "grid grid-cols-2 gap-2 md:grid-cols-4", children: DIFFICULTIES.map((d) => /* @__PURE__ */ jsxs(
            "button",
            {
              onClick: () => {
                setDifficulty(d.id);
                setOptions(presetSettings(d.id));
                setCustom(false);
                setSetupError("");
              },
              className: optionClass(!custom && difficulty === d.id),
              children: [
                /* @__PURE__ */ jsx("div", { children: d.label }),
                /* @__PURE__ */ jsx("div", { className: "mt-0.5 whitespace-pre-line text-[11px] font-medium text-muted-foreground", children: d.desc })
              ]
            },
            d.id
          )) }),
          custom && /* @__PURE__ */ jsx("p", { className: "mt-3 text-sm font-semibold text-primary", children: "사용자 정의" }),
          /* @__PURE__ */ jsx(CrossmathSettings, { value: options, onChange: (next) => {
            setOptions(next);
            setCustom(true);
            setSetupError("");
          } })
        ] }),
        coop && /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("label", { className: "mb-2 block text-sm font-semibold", children: "차례 넘기기 방식" }),
          /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-2 gap-2", children: [
            /* @__PURE__ */ jsx(
              "button",
              {
                onClick: () => setPassMode("manual"),
                className: optionClass(passMode === "manual"),
                children: "수동 넘기기"
              }
            ),
            /* @__PURE__ */ jsx(
              "button",
              {
                onClick: () => setPassMode("timed"),
                className: optionClass(passMode === "timed"),
                children: "시간 제한"
              }
            )
          ] }),
          passMode === "timed" && /* @__PURE__ */ jsx(TimeLimitPicker, { value: timeLimit, onChange: setTimeLimit })
        ] }),
        setupError && /* @__PURE__ */ jsx("p", { role: "alert", className: "text-sm text-destructive", children: setupError }),
        /* @__PURE__ */ jsx(StartButton, { onClick: startGame, disabled: !options.ops.length })
      ] })
    ] }) });
  }
  if (phase === "finished") {
    return /* @__PURE__ */ jsx(
      ResultScreen,
      {
        title: "크로스매스",
        scores,
        displayName,
        onNewGame: () => setPhase("setup"),
        hideRanking: !coop,
        detail: (player) => {
          const ph = history.filter((h) => h.player === player);
          return `정답 ${ph.filter((h) => h.delta > 0).length} / 오답 ${ph.filter((h) => h.delta < 0).length}`;
        },
        children: !coop && /* @__PURE__ */ jsx("div", { className: "mt-8", children: /* @__PURE__ */ jsx(CrossmathStats, { solved: stats.solved, failed: stats.failed, hints: stats.hints }) })
      }
    );
  }
  const ranking = scores.map((s, i) => ({ player: i, score: s })).sort((a, b) => b.score - a.score);
  const allFilled = !!puzzle && puzzle.blanks.every((id) => filled[id] != null) && puzzle.cells.flat().every((c) => c.kind !== "op" || !c.blank || !!filledOps[c.id ?? ""]);
  return /* @__PURE__ */ jsx("div", { className: "min-h-screen bg-background", children: /* @__PURE__ */ jsxs("div", { className: "mx-auto max-w-7xl px-4 py-6 md:py-8", children: [
    /* @__PURE__ */ jsx(
      GameTopBar,
      {
        title: "크로스매스",
        onBack: () => setPhase("setup"),
        onEnd: () => setPhase("finished")
      }
    ),
    /* @__PURE__ */ jsxs("div", { className: "mt-6 flex flex-col items-center gap-8 lg:flex-row lg:items-start lg:justify-center", children: [
      /* @__PURE__ */ jsx("div", { className: "relative flex w-full min-w-0 justify-center lg:w-auto lg:max-w-[calc(100%-22rem)] lg:flex-none", children: /* @__PURE__ */ jsxs("div", { className: "relative w-full max-w-full rounded-3xl border border-border bg-card px-3 pb-3 pt-4 shadow-[var(--shadow-card)]", style: puzzle ? { width: `${puzzle.cols * 72 + 48}px` } : void 0, children: [
        puzzle && /* @__PURE__ */ jsx(
          "div",
          {
            className: "relative mx-auto w-full",
            style: { containerType: "inline-size", maxWidth: `${puzzle.cols * 72}px` },
            children: /* @__PURE__ */ jsx(
              "div",
              {
                className: "dobble-flip mx-auto grid w-full gap-1.5 " + (solved ? "cm-solved " : ""),
                style: {
                  gridTemplateColumns: `repeat(${puzzle.cols}, minmax(0, 1fr))`,
                  fontSize: `calc(100cqw / ${puzzle.cols} * 0.522)`
                },
                children: puzzle.cells.flatMap(
                  (row, r) => row.map((cell, c) => {
                    const key = `${r}-${c}`;
                    if (cell.kind === "empty")
                      return /* @__PURE__ */ jsx("div", { className: "aspect-square" }, key);
                    if (cell.kind === "op" && cell.blank) {
                      const opId = cell.id ?? "";
                      const curOp = filledOps[opId] ?? null;
                      const isBad = badOps.includes(opId);
                      return /* @__PURE__ */ jsx(
                        "button",
                        {
                          type: "button",
                          "aria-label": "빈 연산자",
                          disabled: locked || hintFlying,
                          onClick: () => {
                            setBadOps((b) => b.filter((x) => x !== opId));
                            setFilledOps((v) => {
                              const next = nextHiddenOp(v[opId] ?? null, options.ops);
                              if (next == null) {
                                const w = { ...v };
                                delete w[opId];
                                return w;
                              }
                              return { ...v, [opId]: next };
                            });
                          },
                          className: "flex aspect-square items-center justify-center rounded-xl border-2 font-black transition-transform active:scale-95 select-none " + (isBad ? "cm-cell-shake border-destructive bg-destructive/10 text-destructive" : "border-dashed border-primary/40 bg-primary/10 text-primary"),
                          children: curOp ? opSymbol(curOp) : "?"
                        },
                        key
                      );
                    }
                    if (cell.kind === "op")
                      return /* @__PURE__ */ jsx(
                        "div",
                        {
                          className: "flex aspect-square items-center justify-center rounded-xl border border-border bg-secondary/50 font-black leading-none text-primary select-none",
                          children: opSymbol(cell.op)
                        },
                        key
                      );
                    if (cell.kind === "eq")
                      return /* @__PURE__ */ jsx(
                        "div",
                        {
                          className: "flex aspect-square items-center justify-center rounded-xl border border-border bg-secondary/50 font-black leading-none text-muted-foreground select-none",
                          children: "="
                        },
                        key
                      );
                    if (!cell.blank)
                      return /* @__PURE__ */ jsx(
                        "div",
                        {
                          className: "flex aspect-square items-center justify-center rounded-xl border border-border bg-background/60 font-black leading-none tabular-nums",
                          children: /* @__PURE__ */ jsx("span", { style: Math.abs(cell.value) > 99 ? { fontSize: Math.abs(cell.value) > 999 ? "0.5em" : "0.7em" } : void 0, children: cell.value })
                        },
                        key
                      );
                    const val = filled[cell.id];
                    const isSel = selectedCell === cell.id;
                    const owner = owners[cell.id];
                    const ownerColor = coop && val != null && owner != null ? PLAYER_COLORS[owner % PLAYER_COLORS.length] : void 0;
                    const letter = coop ? String.fromCharCode(65 + puzzle.blanks.indexOf(cell.id)) : null;
                    return /* @__PURE__ */ jsx(
                      "button",
                      {
                        "data-cell": cell.id,
                        onClick: () => clickCell(cell.id),
                        disabled: locked || hintFlying || hinted.includes(cell.id),
                        draggable: val != null && !locked && !solved && !hintFlying && !hintMode && !hinted.includes(cell.id),
                        onTouchStart: (e) => {
                          if (val != null && !locked && !solved && !hintFlying && !hinted.includes(cell.id))
                            beginTouchDrag(e, { kind: "board", id: cell.id, value: val });
                        },
                        onDragStart: (e) => {
                          if (val == null || hinted.includes(cell.id)) {
                            e.preventDefault();
                            return;
                          }
                          e.dataTransfer.effectAllowed = "move";
                          e.dataTransfer.setData("text/plain", `board:${cell.id}`);
                        },
                        onDragOver: (e) => {
                          if (locked) return;
                          e.preventDefault();
                        },
                        onDrop: (e) => {
                          e.preventDefault();
                          const raw = e.dataTransfer.getData("text/plain");
                          if (raw.startsWith("board:")) moveTile(raw.slice(6), cell.id);
                          else if (raw.startsWith("dock:")) {
                            const index = Number(raw.slice(5));
                            if (Number.isInteger(index)) placeTile(cell.id, index);
                          }
                        },
                        style: ownerColor ? {
                          borderColor: ownerColor,
                          background: `color-mix(in srgb, ${ownerColor} 14%, var(--color-card))`
                        } : void 0,
                        className: "relative flex aspect-square cursor-pointer select-none items-center justify-center rounded-xl border-2 font-black leading-none tabular-nums text-foreground transition-colors [&>*]:pointer-events-none " + (hintMode && val == null ? "ring-2 ring-success/50 " : "") + (val != null && !hinted.includes(cell.id) ? "touch-none " : "") + (badIds.includes(cell.id) ? "cm-cell-shake " : "") + (revealed || hinted.includes(cell.id) ? "border-success/60 bg-success/15 " : badIds.includes(cell.id) ? "border-destructive bg-destructive/10 " : isSel ? "border-primary bg-primary/15 ring-2 ring-primary/40 " : val != null ? "cursor-grab border-primary/75 bg-primary/15 active:cursor-grabbing " : coop ? "border-dashed border-primary/40 bg-primary/10 hover:bg-primary/20 " : "border-dashed border-border bg-card hover:bg-secondary "),
                        children: /* @__PURE__ */ jsx("span", { className: swappedCells.includes(cell.id) ? "cm-tile-swap" : "", style: val != null && Math.abs(val) > 99 ? { fontSize: Math.abs(val) > 999 ? "0.5em" : "0.7em" } : void 0, children: val ?? (letter ? /* @__PURE__ */ jsx("span", { className: "text-primary/60", style: { fontSize: "0.8em" }, children: letter }) : "") })
                      },
                      key
                    );
                  })
                )
              },
              puzzleSeq
            )
          }
        ),
        puzzle && /* @__PURE__ */ jsx(
          "div",
          {
            "data-dock-zone": "",
            className: "mt-4 border-t border-border pt-4",
            onDragOver: (e) => e.preventDefault(),
            onDrop: (e) => {
              e.preventDefault();
              const raw = e.dataTransfer.getData("text/plain");
              if (raw.startsWith("board:")) returnTile(raw.slice(6));
            },
            children: /* @__PURE__ */ jsx("div", { className: "flex flex-wrap justify-center gap-2", children: puzzle.dock.map((n, i) => {
              const used = dockUsedIdx.has(i);
              return /* @__PURE__ */ jsx(
                "button",
                {
                  "data-dock-index": i,
                  onClick: () => clickDock(i),
                  disabled: used || locked || hintFlying || hintMode,
                  draggable: !used && !locked && !hintFlying && !hintMode,
                  onTouchStart: (e) => {
                    if (!used && !locked && !solved)
                      beginTouchDrag(e, { kind: "dock", idx: i, value: n });
                  },
                  onDragStart: (e) => {
                    e.dataTransfer.effectAllowed = "move";
                    e.dataTransfer.setData("text/plain", `dock:${i}`);
                  },
                  className: "h-12 w-12 select-none rounded-xl border-2 text-xl font-black tabular-nums transition-colors md:h-14 md:w-14 md:text-2xl " + (!used ? "touch-none " : "") + (used ? "cursor-not-allowed border-border/40 bg-background/20 text-muted-foreground/40" : "cursor-grab border-primary/40 bg-primary/10 text-primary hover:-translate-y-0.5 hover:shadow-md active:cursor-grabbing"),
                  children: n
                },
                i
              );
            }) })
          }
        ),
        bigFlash && /* @__PURE__ */ jsx("div", { className: "pointer-events-none absolute inset-0 z-30 flex items-center justify-center px-4", children: /* @__PURE__ */ jsxs(
          "div",
          {
            className: "animate-in fade-in zoom-in-95 rounded-3xl border border-white/50 bg-white/85 px-14 py-10 text-center shadow-[0_20px_60px_-10px_rgba(0,0,0,0.55)]",
            style: { backdropFilter: "blur(14px) saturate(160%)" },
            children: [
              /* @__PURE__ */ jsx("div", { className: "text-5xl font-black tracking-tight text-slate-900 md:text-6xl", children: bigFlash.title }),
              /* @__PURE__ */ jsx(
                "div",
                {
                  className: "mt-4 whitespace-pre-line text-2xl font-extrabold leading-[1.5] md:text-3xl " + (bigFlash.kind === "ok" ? "text-emerald-600" : "text-rose-600"),
                  children: bigFlash.sub
                }
              )
            ]
          }
        ) })
      ] }) }),
      /* @__PURE__ */ jsxs("div", { className: "flex w-full shrink-0 flex-col gap-4 lg:w-80", children: [
        /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-center gap-3 rounded-2xl border border-border bg-card px-4 py-2.5 text-base font-semibold shadow-[var(--shadow-card)]", children: [
          /* @__PURE__ */ jsxs("span", { children: [
            "난이도: ",
            /* @__PURE__ */ jsx("span", { className: "text-primary", children: custom ? "사용자 정의" : DIFFICULTIES.find((d) => d.id === difficulty)?.label })
          ] }),
          /* @__PURE__ */ jsx("span", { className: "h-4 w-px bg-border" }),
          /* @__PURE__ */ jsxs("span", { children: [
            "문제 ",
            /* @__PURE__ */ jsxs("span", { className: "tabular-nums text-primary", children: [
              round,
              " / ",
              numRounds === Infinity ? "무한대" : numRounds
            ] })
          ] })
        ] }),
        !coop ? /* @__PURE__ */ jsx(CrossmathStats, { solved: stats.solved, failed: stats.failed, hints: stats.hints }) : /* @__PURE__ */ jsx("div", { className: "rounded-3xl border border-border bg-card p-4 shadow-[var(--shadow-card)] md:p-5", children: /* @__PURE__ */ jsx(Scoreboard, { scores, displayName, current: currentPlayer, dotColor: coop ? (player) => PLAYER_COLORS[player % PLAYER_COLORS.length] : void 0 }) }),
        coop && /* @__PURE__ */ jsxs("div", { className: "rounded-3xl border border-border bg-card p-4 shadow-[var(--shadow-card)] md:p-5", children: [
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
          passMode === "timed" && /* @__PURE__ */ jsxs(
            "div",
            {
              className: "mt-3 flex items-center justify-between rounded-2xl border px-4 py-3 " + (!locked && timeLeft <= 5 ? "border-destructive/50 bg-destructive/10" : "border-border bg-background/40"),
              children: [
                /* @__PURE__ */ jsxs("span", { className: "flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground", children: [
                  /* @__PURE__ */ jsx(Timer, { className: "h-4 w-4" }),
                  " 남은 시간"
                ] }),
                /* @__PURE__ */ jsx(
                  "span",
                  {
                    className: "font-mono text-4xl font-black tabular-nums " + (locked ? "text-muted-foreground" : timeLeft <= 5 ? "text-destructive" : "text-primary"),
                    children: locked ? "—" : String(timeLeft).padStart(2, "0")
                  }
                )
              ]
            }
          )
        ] }),
        setupError && /* @__PURE__ */ jsx("p", { role: "alert", className: "text-sm text-destructive", children: setupError }),
        /* @__PURE__ */ jsxs("div", { className: "flex flex-col gap-3", children: [
          /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-2 gap-2", children: [
            /* @__PURE__ */ jsxs(
              Button,
              {
                variant: "outline",
                onClick: clearBoard,
                disabled: locked || hintFlying,
                className: "h-auto inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-2xl border border-border bg-background/50 px-2 py-3 text-sm font-bold transition-all hover:-translate-y-0.5 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-40",
                children: [
                  /* @__PURE__ */ jsx(Eraser, { className: "h-4 w-4" }),
                  " 정답 지우기"
                ]
              }
            ),
            /* @__PURE__ */ jsxs(
              Button,
              {
                variant: hintMode ? "default" : "outline",
                onClick: () => {
                  setHintMode((v) => !v);
                  setSelectedCell(null);
                },
                disabled: locked || hintFlying || !puzzle?.blanks.some((id) => filled[id] == null),
                "aria-pressed": hintMode,
                className: "h-auto inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-2xl border border-border bg-background/50 px-2 py-3 text-sm font-bold transition-all hover:-translate-y-0.5 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-40",
                children: [
                  /* @__PURE__ */ jsx(Lightbulb, { className: "h-4 w-4" }),
                  " ",
                  hintMode ? "힌트 취소" : "한 칸 힌트"
                ]
              }
            )
          ] }),
          /* @__PURE__ */ jsxs(
            Button,
            {
              variant: revealed ? "default" : "outline",
              onClick: () => revealed ? nextRound(false) : setConfirmReveal(true),
              disabled: hintFlying || solved || locked && !revealed,
              className: "h-auto py-3 font-bold" + (revealed ? " shadow-md" : ""),
              children: [
                revealed ? /* @__PURE__ */ jsx(ArrowRight, {}) : /* @__PURE__ */ jsx(Eye, {}),
                " ",
                revealed ? "다음 문제" : "정답 보기"
              ]
            }
          ),
          /* @__PURE__ */ jsxs(
            Button,
            {
              onClick: checkAnswer,
              disabled: locked || hintFlying || !allFilled,
              className: "h-auto inline-flex cursor-pointer items-center justify-center gap-2 rounded-2xl bg-primary px-4 py-4 text-lg font-extrabold text-primary-foreground transition-all hover:-translate-y-0.5 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-40",
              children: [
                /* @__PURE__ */ jsx(CheckCircle2, { className: "h-4 w-4" }),
                " 정답 확인"
              ]
            }
          )
        ] }),
        /* @__PURE__ */ jsx(AlertDialog, { open: confirmReveal, onOpenChange: setConfirmReveal, children: /* @__PURE__ */ jsxs(AlertDialogContent, { children: [
          /* @__PURE__ */ jsxs(AlertDialogHeader, { children: [
            /* @__PURE__ */ jsx(AlertDialogTitle, { children: "정답 보기" }),
            /* @__PURE__ */ jsx(AlertDialogDescription, { children: "정말 포기하고 정답을 보시겠습니까?" })
          ] }),
          /* @__PURE__ */ jsxs(AlertDialogFooter, { children: [
            /* @__PURE__ */ jsx(AlertDialogCancel, { children: "계속 풀기" }),
            /* @__PURE__ */ jsx(AlertDialogAction, { onClick: revealAnswer, children: "정답 보기" })
          ] })
        ] }) })
      ] })
    ] })
  ] }) });
}
