import { Fragment, jsx, jsxs } from "../../vendor/react.js";
import { CountPicker, TimeLimitPicker } from "../components/SetupUI.js";
import { Scoreboard } from "../components/Scoreboard.js";
import { Counter as Slider, nameGridCls } from "../components/PlayerSetup.js";
import { createFileRoute } from "../shims/router.js";
import { ResultScreen } from "../components/ResultScreen.js";
import { GameTopBar, progressLabel } from "../components/GameTopBar.js";
import { HowToPlay } from "../components/HowToPlay.js";
import { useEffect, useMemo, useRef, useState } from "../../vendor/react.js";
import {
  Play,
  Timer,
  SkipForward,
  Eye,
  Flame,
  HelpCircle,
  X,
  ListChecks
} from "../shims/lucide.js";
import {
  generateBoard,
  pickTarget,
  evaluate,
  evalUnary,
  isUnary,
  opLabel,
  findEquations,
  tileLetter
} from "../lib/memory-math.js";
import { useTheme } from "../hooks/use-theme.js";
export const Route = createFileRoute("/memory-math")({
  head: () => ({
    meta: [
      { title: "기억 연산 — 두뇌 활동 게임" },
      { name: "description", content: "타일 뒤 숫자를 기억해 목표 숫자를 만들어 보세요." },
      { property: "og:title", content: "기억 연산 — 두뇌 활동 게임" },
      { property: "og:description", content: "타일 뒤 숫자를 기억해 목표 숫자를 만들어 보세요." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" }
    ]
  }),
  component: MemoryMathGame
});
function MemoryMathGame() {
  const { theme: uiTheme } = useTheme();
  const [phase, setPhase] = useState("setup");
  const [numPlayers, setNumPlayers] = useState(1);
  const [numProblems, setNumProblems] = useState(10);
  const [playerNames, setPlayerNames] = useState(["", ""]);
  const [boardSize, setBoardSize] = useState(4);
  const memorizeSeconds = 10;
  const [shuffleLetters, setShuffleLetters] = useState(false);
  const [specialOps, setSpecialOps] = useState(false);
  const [comboPoints, setComboPoints] = useState(2);
  const [showSpecialHelp, setShowSpecialHelp] = useState(false);
  const [passMode, setPassMode] = useState("manual");
  const [timeLimit, setTimeLimit] = useState(10);
  useEffect(() => {
    setPlayerNames((prev) => {
      const next = [...prev];
      while (next.length < numPlayers) next.push("");
      next.length = numPlayers;
      return next;
    });
  }, [numPlayers]);
  useEffect(() => {
    if (boardSize === 3 && specialOps) setSpecialOps(false);
  }, [boardSize, specialOps]);
  const [problem, setProblem] = useState(1);
  const [tiles, setTiles] = useState([]);
  const [target, setTarget] = useState(0);
  const [revealed, setRevealed] = useState(/* @__PURE__ */ new Set());
  const [scores, setScores] = useState([]);
  const [currentPlayer, setCurrentPlayer] = useState(0);
  const [selected, setSelected] = useState([]);
  const [history, setHistory] = useState([]);
  const [bigFlash, setBigFlash] = useState(null);
  const [memorizeLeft, setMemorizeLeft] = useState(memorizeSeconds);
  const [letterOrder, setLetterOrder] = useState([]);
  const [peek, setPeek] = useState(false);
  const [comboMode, setComboMode] = useState(false);
  const [inputLocked, setInputLocked] = useState(false);
  const [usedTargets, setUsedTargets] = useState(/* @__PURE__ */ new Set());
  const [showAnswersModal, setShowAnswersModal] = useState(false);
  const [timeLeft, setTimeLeft] = useState(0);
  const [turnTick, setTurnTick] = useState(0);
  const selectedRef = useRef([]);
  useEffect(() => {
    selectedRef.current = selected;
  }, [selected]);
  const displayName = (i) => playerNames[i]?.trim() || `참가자 ${i + 1}`;
  const historyRef = useRef(null);
  useEffect(() => {
    if (historyRef.current) historyRef.current.scrollTop = historyRef.current.scrollHeight;
  }, [history]);
  useEffect(() => {
    if (phase !== "memorize") return;
    setMemorizeLeft(memorizeSeconds);
    const id = setInterval(() => {
      setMemorizeLeft((t) => {
        if (t <= 1) {
          clearInterval(id);
          setPhase("playing");
          return 0;
        }
        return t - 1;
      });
    }, 1e3);
    return () => clearInterval(id);
  }, [phase, memorizeSeconds]);
  const makeLetterOrder = (n) => {
    const arr = Array.from({ length: n }, (_, i) => i);
    if (shuffleLetters) {
      for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
      }
    }
    return arr;
  };
  const startGame = () => {
    const t = generateBoard(boardSize, specialOps);
    const initial = pickTarget(t);
    setTiles(t);
    setUsedTargets(/* @__PURE__ */ new Set([initial]));
    setTarget(initial);
    setRevealed(/* @__PURE__ */ new Set());
    setScores(Array.from({ length: numPlayers }, () => 0));
    setCurrentPlayer(0);
    setSelected([]);
    setHistory([]);
    setBigFlash(null);
    setProblem(1);
    setLetterOrder(makeLetterOrder(t.length));
    setPhase("memorize");
  };
  const showBig = (title, sub, kind) => {
    setBigFlash({ title, sub, kind });
    setTimeout(() => setBigFlash(null), 1500);
  };
  const appendHistory = (h) => setHistory((prev) => [...prev, h]);
  const advanceTurn = () => {
    setCurrentPlayer((p) => (p + 1) % numPlayers);
    setSelected([]);
    setTurnTick((t) => t + 1);
  };
  useEffect(() => {
    if (phase !== "playing" || passMode !== "timed") return;
    setTimeLeft(timeLimit);
    const id = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          clearInterval(id);
          appendHistory({ problem, player: currentPlayer, input: "시간 초과", result: "skip", delta: 0 });
          showBig("시간 초과", "다음 차례", "info");
          setRevealed((r) => {
            const n = new Set(r);
            selectedRef.current.forEach((sid) => n.delete(sid));
            return n;
          });
          setCurrentPlayer((p) => (p + 1) % numPlayers);
          setSelected([]);
          setTurnTick((tt) => tt + 1);
          return 0;
        }
        return t - 1;
      });
    }, 1e3);
    return () => clearInterval(id);
  }, [phase, passMode, timeLimit, currentPlayer, turnTick, problem]);
  const baseLen = comboMode ? 5 : 3;
  const unaryExpanded = useMemo(() => {
    if (selected.length === 0) return false;
    const t0 = tiles.find((t) => t.id === selected[0]);
    if (t0?.kind === "op" && t0.op === "√") return true;
    if (selected.length >= 2) {
      const t1 = tiles.find((t) => t.id === selected[1]);
      if (t0?.kind === "num" && t1?.kind === "op" && t1.op === "!") return true;
    }
    return false;
  }, [selected, tiles]);
  const requiredLen = baseLen + (unaryExpanded ? 1 : 0);
  const nextUniqueTarget = (t, used, exclude) => {
    for (let i = 0; i < 40; i++) {
      const v = pickTarget(t, exclude);
      if (!used.has(v)) return v;
    }
    used.clear();
    return pickTarget(t, exclude);
  };
  const parseAndEval = (ids) => {
    const toks = ids.map((id) => tiles.find((t) => t.id === id));
    const raw = toks.map((t) => t.label).join(" ");
    let i = 0;
    let cur;
    const parts = [];
    const t0 = toks[i];
    if (!t0) return { value: null, expr: raw };
    if (t0.kind === "op" && t0.op === "√") {
      const t1 = toks[i + 1];
      if (!t1 || t1.kind !== "num") return { value: null, expr: raw };
      cur = evalUnary("√", t1.value);
      parts.push(`√${t1.value}`);
      i += 2;
    } else if (t0.kind === "num") {
      const t1 = toks[i + 1];
      if (t1 && t1.kind === "op" && t1.op === "!") {
        cur = evalUnary("!", t0.value);
        parts.push(`${t0.value}!`);
        i += 2;
      } else {
        cur = t0.value;
        parts.push(String(t0.value));
        i += 1;
      }
    } else {
      return { value: null, expr: raw };
    }
    if (cur === null) return { value: null, expr: parts.join(" ") };
    while (i < toks.length) {
      const op = toks[i];
      const b = toks[i + 1];
      if (!op || !b || op.kind !== "op" || isUnary(op.op) || b.kind !== "num") {
        return { value: null, expr: raw };
      }
      const r = evaluate(cur, op.op, b.value);
      parts.push(opLabel(op.op), String(b.value));
      if (r === null) return { value: null, expr: parts.join(" ") };
      cur = r;
      i += 2;
    }
    return { value: cur, expr: parts.join(" ") };
  };
  const clickTile = (id) => {
    if (phase !== "playing" || inputLocked) return;
    if (selected.includes(id)) return;
    if (selected.length >= requiredLen) return;
    const tile = tiles.find((t) => t.id === id);
    const nextSel = [...selected, id];
    if (tile.kind === "op" && tile.op === "√" && selected.length === 0) {
      const total = comboMode ? 6 : 4;
      showBig("특수 기호 사용", `총 ${total}장의 카드로 정답을 완성해 주세요!`, "info");
    } else if (tile.kind === "op" && tile.op === "!" && selected.length === 1) {
      const first = tiles.find((t) => t.id === selected[0]);
      if (first?.kind === "num") {
        const total = comboMode ? 6 : 4;
        showBig("특수 기호 사용", `총 ${total}장의 카드로 정답을 완성해 주세요!`, "info");
      }
    }
    setSelected(nextSel);
    setRevealed((r) => new Set(r).add(id));
    const t0 = tiles.find((t) => t.id === nextSel[0]);
    let dynReq = baseLen;
    if (t0.kind === "op" && t0.op === "√") dynReq += 1;
    if (nextSel.length >= 2) {
      const t1 = tiles.find((t) => t.id === nextSel[1]);
      if (t0.kind === "num" && t1.kind === "op" && t1.op === "!") dynReq += 1;
    }
    if (nextSel.length === dynReq) {
      const { value, expr } = parseAndEval(nextSel);
      const usedCombo = comboMode;
      if (value !== null && value === target) {
        const pts = usedCombo ? comboPoints : 1;
        setScores((s) => s.map((v, i) => i === currentPlayer ? v + pts : v));
        appendHistory({ problem, player: currentPlayer, input: `${expr} = ${value}`, result: "correct", delta: pts });
        showBig(`${expr} = ${value}`, `정답 +${pts}점`, "ok");
        if (usedCombo) setComboMode(false);
        const usedIds = [...nextSel];
        setInputLocked(true);
        setTimeout(() => {
          setRevealed((r) => {
            const n = new Set(r);
            usedIds.forEach((uid) => n.delete(uid));
            return n;
          });
          setUsedTargets((prev) => {
            const n = new Set(prev);
            n.add(target);
            setTarget(nextUniqueTarget(tiles, n, target));
            return n;
          });
          setSelected([]);
          nextProblem();
          setInputLocked(false);
        }, 900);
      } else {
        appendHistory({ problem, player: currentPlayer, input: `${expr}${value !== null ? ` = ${value}` : ""}`, result: "wrong", delta: 0 });
        showBig(`${expr}${value !== null ? ` = ${value}` : ""}`, "오답", "bad");
        if (usedCombo) setComboMode(false);
        setInputLocked(true);
        setTimeout(() => {
          setRevealed((r) => {
            const n = new Set(r);
            nextSel.forEach((sid) => n.delete(sid));
            return n;
          });
          setSelected([]);
          advanceTurn();
          setInputLocked(false);
        }, 1e3);
      }
    }
  };
  const nextProblem = () => {
    if (problem >= numProblems) {
      setPhase("finished");
      return;
    }
    setProblem((p) => p + 1);
  };
  const skipProblem = () => {
    appendHistory({ problem, player: currentPlayer, input: "—", result: "skip", delta: 0 });
    setSelected([]);
    setRevealed((r) => {
      const n = new Set(r);
      selected.forEach((s) => n.delete(s));
      return n;
    });
    setUsedTargets((prev) => {
      const n = new Set(prev);
      n.add(target);
      setTarget(nextUniqueTarget(tiles, n, target));
      return n;
    });
    if (comboMode) setComboMode(false);
    nextProblem();
  };
  const equations = useMemo(() => showAnswersModal ? findEquations(tiles, target) : [], [showAnswersModal, tiles, target]);
  if (phase === "setup") {
    return /* @__PURE__ */ jsxs("div", { className: "min-h-screen bg-background", children: [
      /* @__PURE__ */ jsxs("div", { className: "mx-auto max-w-3xl px-4 py-6 md:py-10", children: [
        /* @__PURE__ */ jsx(TopBar, { title: "기억 연산 — 게임 설정" }),
        /* @__PURE__ */ jsxs("div", { className: "setup-boxed mt-8 space-y-4", children: [
          /* @__PURE__ */ jsx(HowToPlay, { children: "카드 뒤에 숨겨진 숫자와 연산 기호를 잘 기억해 두세요! 제시된 목표 숫자를 만들기 위해 필요한 카드를 찾아 뒤집는 기억력 연산 게임입니다." }),
          /* @__PURE__ */ jsxs("div", { children: [
            /* @__PURE__ */ jsx(Slider, { label: "참가자 수", value: numPlayers, min: 1, max: 8, onChange: setNumPlayers }),
            /* @__PURE__ */ jsx("p", { className: "mt-2 text-xs text-muted-foreground", children: "참가자는 최대 8명까지 참여 가능합니다." }),
            /* @__PURE__ */ jsx("div", { className: nameGridCls(numPlayers), children: Array.from({ length: numPlayers }).map((_, i) => /* @__PURE__ */ jsx(
              "input",
              {
                type: "text",
                inputMode: "text",
                autoComplete: "off",
                value: playerNames[i] ?? "",
                onChange: (e) => setPlayerNames((prev) => {
                  const next = [...prev];
                  next[i] = e.target.value;
                  return next;
                }),
                placeholder: `참가자 ${i + 1}`,
                maxLength: 20,
                className: "rounded-xl border border-border bg-background/60 px-3 py-2.5 text-sm outline-none transition-colors focus:border-primary/60"
              },
              i
            )) })
          ] }),
          /* @__PURE__ */ jsxs("div", { children: [
            /* @__PURE__ */ jsx(CountPicker, { value: numProblems, onChange: setNumProblems }),
            /* @__PURE__ */ jsx("p", { className: "mt-2 text-xs text-muted-foreground", children: "제시될 목표 숫자의 개수입니다. 카드판은 게임 도중 초기화되지 않습니다." })
          ] }),
          /* @__PURE__ */ jsxs("div", { children: [
            /* @__PURE__ */ jsx("label", { className: "mb-2 block text-sm font-semibold", children: "보드 크기" }),
            /* @__PURE__ */ jsx("div", { className: "grid grid-cols-4 gap-2", children: [3, 4, 5, 6].map((s) => {
              const label = s === 3 ? "입문·3x3" : s === 4 ? "쉬움·4x4" : s === 5 ? "보통·5x5" : "어려움·6x6";
              return /* @__PURE__ */ jsx(
                "button",
                {
                  onClick: () => setBoardSize(s),
                  className: "cursor-pointer rounded-xl border-2 px-3 py-3 text-sm font-bold transition-all hover:-translate-y-0.5 hover:shadow-md " + (boardSize === s ? "border-primary bg-primary/10 ring-2 ring-primary/40" : "border-border bg-background/40"),
                  children: label
                },
                s
              );
            }) })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-2 gap-3", children: [
            /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between gap-3 rounded-xl border border-border bg-background/40 p-3 " + (boardSize === 3 ? "opacity-50" : ""), children: [
              /* @__PURE__ */ jsxs("div", { className: "flex min-w-0 items-center gap-1.5", children: [
                /* @__PURE__ */ jsx("label", { className: "text-sm font-semibold", children: "특수 기호 사용" }),
                /* @__PURE__ */ jsx(
                  "button",
                  {
                    type: "button",
                    onClick: () => setShowSpecialHelp(true),
                    className: "cursor-pointer text-muted-foreground hover:text-primary",
                    "aria-label": "특수 기호 설명",
                    disabled: boardSize === 3,
                    children: /* @__PURE__ */ jsx(HelpCircle, { className: "h-4 w-4" })
                  }
                )
              ] }),
              /* @__PURE__ */ jsx(
                "button",
                {
                  onClick: () => boardSize !== 3 && setSpecialOps((v) => !v),
                  disabled: boardSize === 3,
                  className: "relative flex h-7 w-14 shrink-0 cursor-pointer items-center rounded-full border px-0.5 transition-all disabled:cursor-not-allowed " + (specialOps ? "justify-end border-primary bg-primary/30" : "justify-start border-border bg-secondary"),
                  "aria-pressed": specialOps,
                  children: /* @__PURE__ */ jsx("span", { className: "block h-6 w-6 rounded-full shadow transition-all " + (specialOps ? "bg-primary" : "bg-muted-foreground/60") })
                }
              )
            ] }),
            /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between gap-3 rounded-xl border border-border bg-background/40 p-3", children: [
              /* @__PURE__ */ jsx("div", { className: "min-w-0", children: /* @__PURE__ */ jsx("label", { className: "text-sm font-semibold", children: "카드 뒷면 기호 무작위 배치" }) }),
              /* @__PURE__ */ jsx(
                "button",
                {
                  onClick: () => setShuffleLetters((v) => !v),
                  className: "relative flex h-7 w-14 shrink-0 cursor-pointer items-center rounded-full border px-0.5 transition-all " + (shuffleLetters ? "justify-end border-primary bg-primary/30" : "justify-start border-border bg-secondary"),
                  "aria-pressed": shuffleLetters,
                  children: /* @__PURE__ */ jsx("span", { className: "block h-6 w-6 rounded-full shadow transition-all " + (shuffleLetters ? "bg-primary" : "bg-muted-foreground/60") })
                }
              )
            ] })
          ] }),
          /* @__PURE__ */ jsxs("div", { children: [
            /* @__PURE__ */ jsx("label", { className: "mb-2 block text-sm font-semibold", children: "5장 콤보 정답 점수" }),
            /* @__PURE__ */ jsx("div", { className: "grid grid-cols-4 gap-2", children: [2, 3, 4, 5].map((v) => /* @__PURE__ */ jsxs(
              "button",
              {
                onClick: () => setComboPoints(v),
                className: "cursor-pointer rounded-xl border-2 px-3 py-3 text-sm font-bold transition-all hover:-translate-y-0.5 hover:shadow-md " + (comboPoints === v ? "border-primary bg-primary/10 ring-2 ring-primary/40" : "border-border bg-background/40"),
                children: [
                  v,
                  "점"
                ]
              },
              v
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
          /* @__PURE__ */ jsxs(
            "button",
            {
              onClick: startGame,
              className: "mt-4 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-primary px-6 py-4 text-lg font-extrabold text-primary-foreground transition-all duration-200 hover:-translate-y-0.5 hover:scale-[1.02] hover:opacity-95 hover:shadow-lg glow-ring",
              children: [
                /* @__PURE__ */ jsx(Play, { className: "h-5 w-5" }),
                " 게임 시작"
              ]
            }
          )
        ] })
      ] }),
      showSpecialHelp && /* @__PURE__ */ jsx("div", { className: "fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4", onClick: () => setShowSpecialHelp(false), children: /* @__PURE__ */ jsxs("div", { className: "w-full max-w-lg rounded-2xl border border-border bg-card p-6 shadow-2xl", onClick: (e) => e.stopPropagation(), children: [
        /* @__PURE__ */ jsxs("div", { className: "mb-4 flex items-center justify-between", children: [
          /* @__PURE__ */ jsx("h3", { className: "text-lg font-extrabold", children: "특수 기호 사용 안내" }),
          /* @__PURE__ */ jsx("button", { onClick: () => setShowSpecialHelp(false), className: "cursor-pointer text-muted-foreground hover:text-foreground", children: /* @__PURE__ */ jsx(X, { className: "h-5 w-5" }) })
        ] }),
        /* @__PURE__ */ jsxs("ul", { className: "space-y-2 text-sm", children: [
          /* @__PURE__ */ jsxs("li", { children: [
            /* @__PURE__ */ jsx("b", { className: "text-purple-600 dark:text-purple-400", children: "%" }),
            " — 나머지 연산 (예: 10 % 3 = 1)"
          ] }),
          /* @__PURE__ */ jsxs("li", { children: [
            /* @__PURE__ */ jsx("b", { className: "text-purple-600 dark:text-purple-400", children: "^" }),
            " — 제곱 연산 (예: 2 ^ 3 = 8)"
          ] }),
          /* @__PURE__ */ jsxs("li", { children: [
            /* @__PURE__ */ jsx("b", { className: "text-purple-600 dark:text-purple-400", children: "√" }),
            " — 제곱근 (예: √9 × 4 = 12).",
            /* @__PURE__ */ jsx("span", { className: "ml-1 block text-muted-foreground", children: "반드시 1번째 카드로만 선택 가능하며 바로 뒤에 숫자 1장이 옵니다." })
          ] }),
          /* @__PURE__ */ jsxs("li", { children: [
            /* @__PURE__ */ jsx("b", { className: "text-purple-600 dark:text-purple-400", children: "!" }),
            " — 팩토리얼 (예: 3 ! + 4 = 10).",
            /* @__PURE__ */ jsx("span", { className: "ml-1 block text-muted-foreground", children: "반드시 1번째 숫자 카드 바로 뒤에만 선택 가능합니다." })
          ] }),
          /* @__PURE__ */ jsx("li", { className: "mt-2 rounded-md bg-rose-500/10 p-2 font-bold text-rose-600 dark:text-rose-400", children: "√ 또는 ! 을 사용하면 기호의 특성상 제시할 카드의 개수가 표준 3장이 4장으로, 콤보 5장이 6장으로 자동 확장됩니다." })
        ] })
      ] }) })
    ] });
  }
  if (phase === "finished") {
    return /* @__PURE__ */ jsx(ResultScreen, { title: "기억 연산", scores, displayName, onNewGame: () => setPhase("setup") });
  }
  const showAll = phase === "memorize" || peek;
  return /* @__PURE__ */ jsxs("div", { className: "min-h-screen bg-background", children: [
    /* @__PURE__ */ jsxs("div", { className: "mx-auto max-w-7xl px-4 py-6 md:py-8", children: [
      /* @__PURE__ */ jsx(
        TopBar,
        {
          title: "기억 연산",
          onBack: () => setPhase("setup"),
          onEnd: () => setPhase("finished")
        }
      ),
      /* @__PURE__ */ jsxs("div", { className: "mt-6 grid gap-5 lg:grid-cols-[1.5fr_1fr]", children: [
        /* @__PURE__ */ jsxs("div", { className: "relative rounded-3xl border border-border bg-card p-4 shadow-[var(--shadow-card)] md:p-6", children: [
          phase === "memorize" && /* @__PURE__ */ jsxs("div", { className: "mb-3 flex items-center justify-center gap-2 rounded-xl border border-accent/40 bg-accent/10 px-4 py-2 text-sm font-bold text-accent", children: [
            /* @__PURE__ */ jsx(Timer, { className: "h-4 w-4" }),
            " 기억하세요! ",
            memorizeLeft,
            "초 남음"
          ] }),
          phase === "playing" && /* @__PURE__ */ jsxs("div", { className: "mb-3 flex flex-wrap items-center justify-between gap-2", children: [
            /* @__PURE__ */ jsxs(
              "button",
              {
                onClick: () => setComboMode((v) => !v),
                className: "inline-flex cursor-pointer items-center gap-2 rounded-xl border-2 px-3 py-2 text-sm font-black transition-all hover:-translate-y-0.5 hover:scale-105 hover:shadow-md " + (comboMode ? "border-orange-500 bg-orange-500/15 text-orange-500 ring-2 ring-orange-500/40" : "border-border bg-background/40"),
                children: [
                  /* @__PURE__ */ jsx(Flame, { className: "h-4 w-4" }),
                  " 5장 콤보 도전 ",
                  comboMode ? "ON" : "OFF"
                ]
              }
            ),
            /* @__PURE__ */ jsxs("div", { className: "ml-auto flex gap-2", children: [
              /* @__PURE__ */ jsxs(
                "button",
                {
                  onMouseDown: () => setPeek(true),
                  onMouseUp: () => setPeek(false),
                  onMouseLeave: () => setPeek(false),
                  onTouchStart: () => setPeek(true),
                  onTouchEnd: () => setPeek(false),
                  className: "inline-flex cursor-pointer select-none items-center gap-1.5 rounded-xl border border-accent/40 bg-accent/10 px-3 py-2 text-xs font-bold text-accent transition-all hover:-translate-y-0.5 hover:scale-105 hover:bg-accent/20 hover:shadow-md",
                  children: [
                    /* @__PURE__ */ jsx(Eye, { className: "h-3.5 w-3.5" }),
                    " 다시 보기"
                  ]
                }
              ),
              /* @__PURE__ */ jsxs(
                "button",
                {
                  onClick: () => setShowAnswersModal(true),
                  className: "inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-accent/40 bg-accent/10 px-3 py-2 text-xs font-bold text-accent transition-all hover:-translate-y-0.5 hover:shadow-md",
                  children: [
                    /* @__PURE__ */ jsx(ListChecks, { className: "h-3.5 w-3.5" }),
                    " 정답 확인"
                  ]
                }
              ),
              /* @__PURE__ */ jsxs(
                "button",
                {
                  onClick: skipProblem,
                  className: "inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-border bg-card px-3 py-2 text-xs font-bold transition-all hover:-translate-y-0.5 hover:shadow-md",
                  children: [
                    "다음 목표 숫자 ",
                    /* @__PURE__ */ jsx(SkipForward, { className: "h-3.5 w-3.5" })
                  ]
                }
              )
            ] })
          ] }),
          /* @__PURE__ */ jsx("div", { className: "grid gap-2 md:gap-3", style: { gridTemplateColumns: `repeat(${boardSize}, minmax(0, 1fr))` }, children: tiles.map((tile, idx) => {
            const isRevealed = showAll || revealed.has(tile.id);
            const isSelected = selected.includes(tile.id);
            return /* @__PURE__ */ jsx(
              "button",
              {
                disabled: phase !== "playing",
                onClick: () => clickTile(tile.id),
                className: "group relative flex aspect-square cursor-pointer items-center justify-center overflow-hidden rounded-xl font-black transition-all duration-200 disabled:cursor-not-allowed " + (isSelected ? "scale-[1.04] shadow-lg" : "hover:-translate-y-0.5 hover:scale-[1.03] hover:shadow-md"),
                style: {
                  background: isRevealed ? tile.kind === "num" ? "linear-gradient(135deg, #6366f1, #8b5cf6)" : "linear-gradient(135deg, #f43f5e, #ec4899)" : uiTheme === "light" ? "linear-gradient(135deg, #cbd5e1, #94a3b8)" : "linear-gradient(135deg, #334155, #1e293b)",
                  color: isRevealed ? "#fff" : uiTheme === "light" ? "#0f172a" : "#e2e8f0",
                  border: isSelected ? `4px solid ${uiTheme === "dark" ? "#5eead4" : "#0f172a"}` : "2px solid var(--border)"
                },
                children: /* @__PURE__ */ jsx("span", { className: "select-none text-3xl md:text-4xl lg:text-5xl", children: isRevealed ? tile.label : tileLetter(idx, true, letterOrder) })
              },
              tile.id
            );
          }) })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "flex flex-col gap-4", children: [
          /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-2 items-stretch gap-3 rounded-3xl border border-primary/30 bg-gradient-to-br from-primary/15 to-accent/10 p-4 shadow-[var(--shadow-card)]", children: [
            /* @__PURE__ */ jsxs("div", { className: "flex flex-col items-center justify-center border-r border-primary/20 pr-2", children: [
              /* @__PURE__ */ jsx("div", { className: "text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground", children: "목표 숫자" }),
              /* @__PURE__ */ jsx("div", { className: "font-mono text-5xl font-black tabular-nums text-primary drop-shadow md:text-6xl", children: phase === "memorize" ? "???" : target })
            ] }),
            /* @__PURE__ */ jsxs("div", { className: "flex flex-col items-center justify-center pl-2", children: [
              /* @__PURE__ */ jsx("div", { className: "text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground", children: phase === "memorize" ? "암기 시간" : passMode === "timed" ? "남은 시간" : "차례" }),
              phase === "memorize" ? /* @__PURE__ */ jsxs("div", { className: "font-mono text-5xl font-black tabular-nums text-accent md:text-6xl", children: [
                memorizeLeft,
                "s"
              ] }) : passMode === "timed" ? /* @__PURE__ */ jsxs("div", { className: "font-mono text-5xl font-black tabular-nums drop-shadow md:text-6xl " + (timeLeft <= 3 ? "text-rose-500" : "text-accent"), children: [
                timeLeft,
                "s"
              ] }) : /* @__PURE__ */ jsx("div", { className: "text-center text-lg font-black text-primary", children: displayName(currentPlayer) })
            ] })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "relative rounded-3xl border border-border bg-card p-4 shadow-[var(--shadow-card)] md:p-5", children: [
            bigFlash && /* @__PURE__ */ jsx("div", { className: "pointer-events-none absolute inset-0 z-30 flex items-center justify-center rounded-3xl px-4", children: /* @__PURE__ */ jsxs(
              "div",
              {
                className: "animate-in fade-in zoom-in-95 rounded-3xl border border-white/50 bg-white/90 px-14 py-14 text-center shadow-[0_25px_80px_-10px_rgba(0,0,0,0.6)]",
                style: { backdropFilter: "blur(14px) saturate(160%)" },
                children: [
                  /* @__PURE__ */ jsx("div", { className: "text-5xl font-black tracking-tight text-slate-900 md:text-6xl", children: bigFlash.title }),
                  /* @__PURE__ */ jsx("div", { className: "mt-4 whitespace-pre-line text-3xl font-extrabold md:text-4xl " + (bigFlash.kind === "ok" ? "text-emerald-600" : bigFlash.kind === "bad" ? "text-rose-600" : "text-primary"), children: bigFlash.sub })
                ]
              }
            ) }),
            /* @__PURE__ */ jsx(Scoreboard, { scores, displayName, current: currentPlayer, progress: progressLabel(problem, numProblems, "문제") }),
            /* @__PURE__ */ jsx("h3", { className: "mb-2 mt-4 text-sm font-bold uppercase tracking-wider text-muted-foreground", children: "기록" }),
            /* @__PURE__ */ jsxs("div", { ref: historyRef, className: "max-h-28 overflow-y-auto pr-1", children: [
              history.length === 0 && /* @__PURE__ */ jsx("p", { className: "text-xs text-muted-foreground", children: "아직 기록이 없어요." }),
              /* @__PURE__ */ jsx("div", { className: "space-y-1", children: history.map((h, i) => {
                const resultText = h.result === "correct" ? "정답" : h.result === "wrong" ? "오답" : "패스";
                const resultClass = h.result === "correct" ? "text-emerald-600" : h.result === "wrong" ? "text-rose-600" : "text-muted-foreground";
                return /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-[56px_72px_1fr_36px_40px] items-center gap-2 rounded-md border border-border/60 bg-background/40 px-2.5 py-1.5 text-xs text-foreground", children: [
                  /* @__PURE__ */ jsxs("span", { className: "font-bold tabular-nums", children: [
                    h.problem,
                    "번"
                  ] }),
                  /* @__PURE__ */ jsx("span", { className: "truncate font-bold", children: displayName(h.player) }),
                  /* @__PURE__ */ jsx("span", { className: "truncate font-bold tabular-nums", children: h.input }),
                  /* @__PURE__ */ jsx("span", { className: "font-black " + resultClass, children: resultText }),
                  /* @__PURE__ */ jsx("span", { className: "text-right font-black tabular-nums " + (h.delta > 0 ? "text-emerald-600" : "text-muted-foreground"), children: h.delta > 0 ? `+${h.delta}` : "—" })
                ] }, i);
              }) })
            ] })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "rounded-3xl border border-border bg-card p-4 shadow-[var(--shadow-card)] md:p-5", children: [
            /* @__PURE__ */ jsx("h3", { className: "mb-2 text-sm font-bold uppercase tracking-wider text-muted-foreground", children: "현재 차례" }),
            /* @__PURE__ */ jsxs("div", { className: "mb-3 grid grid-cols-[1fr_2fr_1fr] items-stretch gap-2 px-1 py-2", children: [
              /* @__PURE__ */ jsxs(
                "button",
                {
                  type: "button",
                  disabled: phase !== "playing",
                  onClick: () => {
                    setCurrentPlayer((p) => (p - 1 + numPlayers) % numPlayers);
                    setSelected([]);
                    setRevealed((r) => {
                      const n = new Set(r);
                      selectedRef.current.forEach((sid) => n.delete(sid));
                      return n;
                    });
                    setTurnTick((t) => t + 1);
                  },
                  className: "flex items-center justify-center rounded-lg bg-secondary/50 px-2 py-2 text-xs font-semibold text-muted-foreground opacity-70 transition-all hover:bg-secondary hover:opacity-100 disabled:cursor-not-allowed disabled:hover:bg-secondary/50 truncate cursor-pointer",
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
                  disabled: phase !== "playing",
                  onClick: () => {
                    setCurrentPlayer((p) => (p + 1) % numPlayers);
                    setSelected([]);
                    setRevealed((r) => {
                      const n = new Set(r);
                      selectedRef.current.forEach((sid) => n.delete(sid));
                      return n;
                    });
                    setTurnTick((t) => t + 1);
                  },
                  className: "flex items-center justify-center rounded-lg bg-secondary/50 px-2 py-2 text-xs font-semibold text-muted-foreground opacity-70 transition-all hover:bg-secondary hover:opacity-100 disabled:cursor-not-allowed disabled:hover:bg-secondary/50 truncate cursor-pointer",
                  children: [
                    displayName((currentPlayer + 1) % numPlayers),
                    " →"
                  ]
                }
              )
            ] }),
            /* @__PURE__ */ jsx("div", { className: "mb-3 rounded-lg border border-border/60 bg-background/40 px-3 py-2 text-xs leading-snug text-muted-foreground", children: comboMode ? /* @__PURE__ */ jsxs(Fragment, { children: [
              /* @__PURE__ */ jsxs("div", { className: "font-semibold text-foreground", children: [
                "숫자 → 연산자 → 숫자 → 연산자 → 숫자 (성공 +",
                comboPoints,
                "점)"
              ] }),
              /* @__PURE__ */ jsx("div", { className: "mt-1", children: "앞에서부터 순서대로 계산합니다." })
            ] }) : /* @__PURE__ */ jsx("div", { className: "font-semibold text-foreground", children: "숫자 → 연산자 → 숫자 (성공 +1점)" }) }),
            /* @__PURE__ */ jsxs("p", { className: "mb-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground", children: [
              "선택한 타일 (",
              selected.length,
              "/",
              requiredLen,
              ")"
            ] }),
            /* @__PURE__ */ jsxs("div", { className: "flex min-h-[44px] flex-wrap items-center gap-2", children: [
              selected.length === 0 && /* @__PURE__ */ jsxs("span", { className: "text-xs text-muted-foreground", children: [
                comboMode ? "숫자→연산자→숫자→연산자→숫자" : "숫자→연산자→숫자",
                " 순서로 클릭"
              ] }),
              selected.map((id) => {
                const t = tiles.find((x) => x.id === id);
                return /* @__PURE__ */ jsx("span", { className: "inline-flex h-10 min-w-10 items-center justify-center rounded-full border border-primary/50 bg-primary/15 px-2 text-sm font-black leading-none text-primary", children: t.label }, id);
              })
            ] }),
            /* @__PURE__ */ jsx("p", { className: "mt-3 text-xs text-muted-foreground", children: "모든 카드를 뒤집은 후 정답 여부가 결정됩니다." })
          ] })
        ] })
      ] })
    ] }),
    showAnswersModal && /* @__PURE__ */ jsx("div", { className: "fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4", onClick: () => setShowAnswersModal(false), children: /* @__PURE__ */ jsxs("div", { className: "w-full max-w-lg rounded-2xl border border-border bg-card p-6 shadow-2xl", onClick: (e) => e.stopPropagation(), children: [
      /* @__PURE__ */ jsxs("div", { className: "mb-4 flex items-center justify-between", children: [
        /* @__PURE__ */ jsxs("h3", { className: "text-lg font-extrabold", children: [
          "목표 ",
          target,
          " — 가능한 정답"
        ] }),
        /* @__PURE__ */ jsx("button", { onClick: () => setShowAnswersModal(false), className: "cursor-pointer text-muted-foreground hover:text-foreground", children: /* @__PURE__ */ jsx(X, { className: "h-5 w-5" }) })
      ] }),
      /* @__PURE__ */ jsx("div", { className: "max-h-[60vh] overflow-y-auto", children: equations.length === 0 ? /* @__PURE__ */ jsx("p", { className: "text-sm text-muted-foreground", children: "가능한 정답이 없습니다." }) : /* @__PURE__ */ jsx("ul", { className: "grid grid-cols-1 gap-1.5 sm:grid-cols-2", children: equations.map((eq, i) => /* @__PURE__ */ jsx("li", { className: "rounded-md border border-border/60 bg-background/40 px-2.5 py-1.5 font-mono text-sm font-bold tabular-nums", children: eq }, i)) }) })
    ] }) })
  ] });
}
function TopBar({ title, right, onBack, onEnd }) {
  return /* @__PURE__ */ jsx(GameTopBar, { title, right, onBack, onEnd });
}
