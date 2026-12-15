import { Fragment, jsx, jsxs } from "../../vendor/react.js";
import { createFileRoute } from "../shims/router.js";
import { useEffect, useMemo, useRef, useState } from "../../vendor/react.js";
import { Eye, EyeOff, Lightbulb, Send, Sparkles } from "../shims/lucide.js";
import { GameTopBar, progressLabel } from "../components/GameTopBar.js";
import { HowToPlay } from "../components/HowToPlay.js";
import { hiddenWordDemo } from "../components/demos/hidden-word.js";
import { Counter, PlayerNameInputs } from "../components/PlayerSetup.js";
import { ResultScreen } from "../components/ResultScreen.js";
import { Scoreboard } from "../components/Scoreboard.js";
import { CountPicker, PLAYER_HINT, StartButton, ToggleRow, optionClass, sectionLabelClass } from "../components/SetupUI.js";
import { playClear, playCorrect, playTick, playWrong } from "../lib/sfx.js";
import { clean, drawWords, fmtPct, hintProblem, loadLexicon, nearHidden, rankFor, scoreWord } from "../lib/hidden-word.js";
import { AiScorer, PROVIDERS, loadSavedKey, saveKey } from "../lib/hidden-word-ai.js";
export const Route = createFileRoute("/hidden-word")({
  head: () => ({
    meta: [
      { title: "히든 워드 — 두뇌 활동 게임" },
      { name: "description", content: "AI가 알려 주는 단어 유사도로 숨은 단어를 맞혀 보세요." },
      { property: "og:title", content: "히든 워드 — 두뇌 활동 게임" },
      { property: "og:description", content: "힌트 단어의 AI 유사도(%)를 보고 숨은 단어를 맞히는 추리 게임." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" }
    ]
  }),
  component: HiddenWordGame
});
const HINT_LIMIT = 10;
const PASS_PCT = 95;
const MAX_STAGE = 3;
const ENVELOPE = 5;
const GUESS_PRESETS = [0, 30, 60, 180];
function makeBasicJudge(lex) {
  let tr = null;
  return {
    kind: "basic",
    canHide: (w) => lex.index.has(w),
    prepare: async (w) => {
      tr = rankFor(lex, lex.index.get(w));
    },
    score: async (w) => {
      const r = scoreWord(lex, tr, w);
      if (!r.ok) throw new Error(r.reason);
      return { pct: r.pct, rank: r.rank };
    }
  };
}
function makeAiJudge(scorer) {
  let t = null;
  return {
    kind: "ai",
    canHide: (w) => /^[가-힣]{1,10}$/.test(w),
    prepare: async (w) => {
      t = await scorer.prepare(w);
    },
    score: (w) => scorer.score(t, w)
  };
}
const pctColor = (p) => p >= PASS_PCT ? "text-emerald-600 dark:text-emerald-400" : p >= 85 ? "text-amber-600 dark:text-amber-400" : p >= 60 ? "text-sky-700 dark:text-sky-300" : "text-muted-foreground";
const barColor = (p) => p >= PASS_PCT ? "bg-emerald-500" : p >= 85 ? "bg-amber-500" : p >= 60 ? "bg-sky-500" : "bg-slate-400";
function PctBar({ pct }) {
  return /* @__PURE__ */ jsx("div", { className: "h-2.5 w-full overflow-hidden rounded-full bg-muted", children: /* @__PURE__ */ jsx("div", { className: `h-full rounded-full ${barColor(pct)} transition-[width] duration-700`, style: { width: `${Math.max(2, pct)}%` } }) });
}
function HiddenWordGame() {
  const [lex, setLex] = useState(null);
  const [lexErr, setLexErr] = useState("");
  useEffect(() => {
    let alive = true;
    loadLexicon().then((l) => alive && setLex(l)).catch((e) => alive && setLexErr(String(e?.message ?? e)));
    return () => {
      alive = false;
    };
  }, []);
  const saved = useMemo(() => loadSavedKey(), []);
  const [phase, setPhase] = useState("setup");
  const [mode, setMode] = useState("host");
  const [numPlayers, setNumPlayers] = useState(4);
  const [names, setNames] = useState([]);
  const [rounds, setRounds] = useState(2);
  const [numProblems, setNumProblems] = useState(5);
  const [freePick, setFreePick] = useState(false);
  const [guessSec, setGuessSec] = useState(60);
  const [engine, setEngine] = useState("basic");
  const [provider, setProvider] = useState(saved?.provider ?? "gemini");
  const [apiKey, setApiKey] = useState(saved?.key ?? "");
  const [remember, setRemember] = useState(!!saved);
  const [startErr, setStartErr] = useState("");
  const [starting, setStarting] = useState(false);
  const judgeRef = useRef(null);
  const [judgeKind, setJudgeKind] = useState("basic");
  const [scores, setScores] = useState([]);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [hidden, setHidden] = useState("");
  const [peek, setPeek] = useState(false);
  const [input, setInput] = useState("");
  const inputRef = useRef(null);
  const [order, setOrder] = useState([]);
  const [round, setRound] = useState(1);
  const [turn, setTurn] = useState(0);
  const [envelopes, setEnvelopes] = useState([]);
  const [used, setUsed] = useState([]);
  const [step, setStep] = useState("pass");
  const [stage, setStage] = useState(1);
  const [attempts, setAttempts] = useState([]);
  const [revealed, setRevealed] = useState([]);
  const [correct, setCorrect] = useState([]);
  const [guessLeft, setGuessLeft] = useState(0);
  const [turnResult, setTurnResult] = useState("");
  const [hits, setHits] = useState([]);
  const [setterPts, setSetterPts] = useState([]);
  const [problem, setProblem] = useState(1);
  const [guesses, setGuesses] = useState([]);
  const [current, setCurrent] = useState(0);
  const [hintCount, setHintCount] = useState(0);
  const [aiHints, setAiHints] = useState([]);
  const [solvedBy, setSolvedBy] = useState(null);
  const [nearList, setNearList] = useState([]);
  const [lastGuess, setLastGuess] = useState(null);
  const displayName = (i) => names[i]?.trim() || (mode === "ai" && numPlayers === 1 ? "나" : `참가자 ${i + 1}`);
  const setter = order[turn] ?? 0;
  const mult = mode === "host" && round === 2 ? 2 : 1;
  const totalTurns = order.length * rounds;
  const turnNo = (round - 1) * order.length + turn + 1;
  const minPlayers = mode === "host" ? 2 : 1;
  useEffect(() => {
    if (numPlayers < minPlayers) setNumPlayers(minPlayers);
  }, [minPlayers, numPlayers]);
  const startGame = async () => {
    if (!lex) return;
    setStartErr("");
    let judge = makeBasicJudge(lex);
    if (engine === "ai") {
      const key = apiKey.trim();
      if (!key) {
        setStartErr("API 키를 입력해 주세요");
        return;
      }
      const scorer = new AiScorer({ provider, key }, lex.ref.map((i) => lex.words[i]), lex.words.length);
      setStarting(true);
      try {
        await scorer.test();
      } catch (e) {
        setStartErr(`${e.message}`);
        setStarting(false);
        return;
      }
      setStarting(false);
      saveKey(remember ? { provider, key } : null);
      judge = makeAiJudge(scorer);
    } else if (!remember) {
      saveKey(null);
    }
    judgeRef.current = judge;
    setJudgeKind(judge.kind);
    setScores(Array.from({ length: numPlayers }, () => 0));
    setHits(Array.from({ length: numPlayers }, () => 0));
    setSetterPts(Array.from({ length: numPlayers }, () => 0));
    setErr("");
    setPhase("play");
    if (mode === "host") {
      const ord = Array.from({ length: numPlayers }, (_, i) => i).sort(() => Math.random() - 0.5);
      const taken = /* @__PURE__ */ new Set();
      const env = Array.from({ length: numPlayers }, () => {
        const w = drawWords(lex, ENVELOPE, taken);
        w.forEach((x) => taken.add(x));
        return w;
      });
      setOrder(ord);
      setEnvelopes(env);
      setUsed([]);
      setRound(1);
      setTurn(0);
      beginTurn();
    } else {
      setProblem(1);
      setCurrent(0);
      setUsed([]);
      void newProblem([]);
    }
  };
  const fallbackToBasic = () => {
    if (!lex) return;
    judgeRef.current = makeBasicJudge(lex);
    setJudgeKind("basic");
    setErr("");
    if (mode === "ai") void newProblem(used, true);
    else if (hidden && lex.index.has(hidden)) {
      void judgeRef.current.prepare(hidden);
    } else {
      setHidden("");
      setStep("pick");
    }
  };
  const beginTurn = () => {
    setStep("pass");
    setStage(1);
    setHidden("");
    setAttempts([]);
    setRevealed([]);
    setCorrect([]);
    setTurnResult("");
    setPeek(false);
    setInput("");
    setErr("");
  };
  const chooseHidden = async (raw) => {
    const w = clean(raw);
    const j = judgeRef.current;
    if (!w) return;
    if (used.includes(w)) {
      setErr("이미 쓴 단어예요");
      return;
    }
    if (!j.canHide(w)) {
      setErr(j.kind === "basic" ? `'${w}'은(는) 사전에 없는 단어예요` : "한글 단어만 쓸 수 있어요");
      return;
    }
    setBusy(true);
    setErr("");
    try {
      await j.prepare(w);
      setHidden(w);
      setUsed((u) => [...u, w]);
      setStep("hint");
      setInput("");
    } catch (e) {
      setErr(e.message);
    } finally {
      setBusy(false);
    }
  };
  const endStage = (list, hit) => {
    const best = hit ?? [...list].sort((a, b) => b.pct - a.pct)[0];
    if (!best) return;
    setRevealed((r) => [...r, { stage, word: best.word, pct: best.pct }]);
    setGuessLeft(guessSec);
    setStep("guess");
    setPeek(false);
  };
  const submitHint = async () => {
    const j = judgeRef.current;
    const w = clean(input);
    const prob = hintProblem(hidden, w);
    if (prob) {
      setErr(prob);
      return;
    }
    if (attempts.some((a) => a.word === w) || revealed.some((r) => r.word === w)) {
      setErr("이미 낸 힌트예요");
      return;
    }
    setBusy(true);
    setErr("");
    try {
      const { pct } = await j.score(w);
      const a = { word: w, pct };
      const list = [...attempts, a];
      setAttempts(list);
      setInput("");
      if (pct >= PASS_PCT) {
        playCorrect();
        window.setTimeout(() => endStage(list, a), 900);
      } else if (list.length >= HINT_LIMIT) {
        playWrong();
        window.setTimeout(() => endStage(list), 900);
      } else {
        playTick();
      }
    } catch (e) {
      setErr(e.message);
    } finally {
      setBusy(false);
      window.setTimeout(() => inputRef.current?.focus(), 0);
    }
  };
  useEffect(() => {
    if (phase !== "play" || step !== "guess" || guessSec === 0 || guessLeft <= 0) return;
    const id = window.setTimeout(() => setGuessLeft((s) => s - 1), 1e3);
    if (guessLeft <= 5) playTick();
    return () => window.clearTimeout(id);
  }, [phase, step, guessLeft, guessSec]);
  const finishCheck = () => {
    const gain = stage * mult;
    if (correct.length > 0) {
      playCorrect();
      setScores((s) => s.map((v, i) => correct.includes(i) ? v + gain : v));
      setHits((h) => h.map((v, i) => correct.includes(i) ? v + 1 : v));
      setTurnResult(`${correct.map(displayName).join(", ")} 정답! 각자 +${gain}점`);
      setStep("done");
      return;
    }
    playWrong();
    setScores((s) => s.map((v, i) => i === setter ? v + gain : v));
    setSetterPts((p) => p.map((v, i) => i === setter ? v + gain : v));
    if (stage >= MAX_STAGE) {
      setTurnResult(`아무도 못 맞혔어요! 출제자 ${displayName(setter)} +${gain}점`);
      setStep("done");
      return;
    }
    setTurnResult(`아무도 못 맞혔어요! 출제자 ${displayName(setter)} +${gain}점 → ${stage + 1}차 힌트로`);
    setStage((s) => s + 1);
    setAttempts([]);
    setCorrect([]);
    setStep("pass");
  };
  const nextTurn = () => {
    if (turn + 1 < order.length) {
      setTurn((t) => t + 1);
      beginTurn();
    } else if (round < rounds) {
      setRound((r) => r + 1);
      setTurn(0);
      beginTurn();
    } else {
      playClear();
      setPhase("result");
    }
  };
  const newProblem = async (usedList, keepCount = false) => {
    if (!lex) return;
    const j = judgeRef.current;
    setBusy(true);
    setErr("");
    setGuesses([]);
    setLastGuess(null);
    setHintCount(0);
    setAiHints([]);
    setSolvedBy(null);
    setNearList([]);
    setInput("");
    try {
      const [w] = drawWords(lex, 1, new Set(usedList));
      await j.prepare(w);
      setHidden(w);
      if (!keepCount) setUsed([...usedList, w]);
    } catch (e) {
      setErr(e.message);
    } finally {
      setBusy(false);
      window.setTimeout(() => inputRef.current?.focus(), 0);
    }
  };
  const revealNear = () => {
    if (!lex || !hidden) return;
    const idx = lex.index.get(hidden);
    if (idx === void 0) return setNearList([]);
    setNearList(nearHidden(lex, rankFor(lex, idx), 10));
  };
  const submitGuess = async () => {
    const j = judgeRef.current;
    const w = clean(input);
    if (!w) return;
    if (!/^[가-힣]+$/.test(w)) {
      setErr("한글 단어만 쓸 수 있어요");
      return;
    }
    const prev = guesses.find((g) => g.word === w);
    if (prev) {
      setLastGuess(prev);
      setErr("이미 나온 단어예요");
      setInput("");
      return;
    }
    setBusy(true);
    setErr("");
    try {
      const { pct, rank } = await j.score(w);
      const g = { word: w, pct, rank, by: current, n: guesses.length + 1 };
      setGuesses((gs) => [...gs, g]);
      setLastGuess(g);
      setInput("");
      if (w === hidden) {
        playCorrect();
        setScores((s) => s.map((v, i) => i === current ? v + 1 : v));
        setHits((h) => h.map((v, i) => i === current ? v + 1 : v));
        setSolvedBy(current);
        revealNear();
      } else {
        if (pct >= 85) playTick();
        if (numPlayers > 1) setCurrent((c) => (c + 1) % numPlayers);
      }
    } catch (e) {
      setErr(e.message);
    } finally {
      setBusy(false);
      window.setTimeout(() => inputRef.current?.focus(), 0);
    }
  };
  const giveAiHint = async () => {
    if (!lex || hintCount >= 3) return;
    const idx = lex.index.get(hidden);
    if (idx === void 0) return;
    const near = nearHidden(lex, rankFor(lex, idx), 25);
    const pos = [19, 7, 2][hintCount];
    const pick = near[Math.min(pos, near.length - 1)];
    if (!pick) return;
    let pct = pick.pct;
    if (judgeRef.current?.kind === "ai") {
      try {
        pct = (await judgeRef.current.score(pick.word)).pct;
      } catch {
      }
    }
    setAiHints((h) => [...h, { word: pick.word, pct }]);
    setHintCount((c) => c + 1);
  };
  const giveUp = () => {
    playWrong();
    setSolvedBy("gave-up");
    revealNear();
  };
  const nextProblem = () => {
    if (Number.isFinite(numProblems) && problem >= numProblems) {
      playClear();
      setPhase("result");
      return;
    }
    setProblem((p) => p + 1);
    void newProblem(used);
  };
  const sortedGuesses = useMemo(() => [...guesses].sort((a, b) => b.pct - a.pct), [guesses]);
  if (phase === "setup") {
    const prov = PROVIDERS.find((p) => p.key === provider);
    return /* @__PURE__ */ jsx("div", { className: "min-h-screen bg-background", children: /* @__PURE__ */ jsxs("div", { className: "mx-auto max-w-3xl px-4 py-6 md:py-10", children: [
      /* @__PURE__ */ jsx(GameTopBar, { title: "히든 워드", setup: true }),
      /* @__PURE__ */ jsxs("div", { className: "setup-boxed mt-8 space-y-4", children: [
        /* @__PURE__ */ jsxs(HowToPlay, { demo: hiddenWordDemo, children: [
          "출제자가 ",
          /* @__PURE__ */ jsx("b", { children: "숨은 단어" }),
          "를 정하고, 그 단어와 비슷한 ",
          /* @__PURE__ */ jsx("b", { children: "힌트 단어" }),
          "를 내요. AI가 두 단어가 얼마나 비슷한지 ",
          /* @__PURE__ */ jsx("b", { children: "유사도(%)" }),
          "로 알려 줘요. 힌트가 ",
          /* @__PURE__ */ jsx("b", { children: "95% 이상" }),
          "이면 바로 그 힌트가 모두에게 공개되고, 10개를 다 내도 95%가 안 되면 가장 높았던 힌트가 공개돼요. 나머지 사람은 공개된 힌트를 보고 숨은 단어를 종이에 적어요. 맞힌 사람은 ",
          /* @__PURE__ */ jsx("b", { children: "1차 1점 · 2차 2점 · 3차 3점" }),
          ", 아무도 못 맞히면 출제자가 그 점수를 받고 다음 힌트로 넘어가요(최대 3차). 2라운드는 점수가 ",
          /* @__PURE__ */ jsx("b", { children: "2배" }),
          "예요."
        ] }),
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("label", { className: sectionLabelClass, children: "게임 모드" }),
          /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-2 gap-2", children: [
            /* @__PURE__ */ jsxs("button", { type: "button", onClick: () => setMode("host"), className: optionClass(mode === "host"), children: [
              /* @__PURE__ */ jsx("div", { children: "출제자 모드" }),
              /* @__PURE__ */ jsx("div", { className: "mt-0.5 text-[11px] font-medium text-muted-foreground", children: "방송 규칙 · 돌아가며 출제 (2명 이상)" })
            ] }),
            /* @__PURE__ */ jsxs("button", { type: "button", onClick: () => setMode("ai"), className: optionClass(mode === "ai"), children: [
              /* @__PURE__ */ jsx("div", { children: "AI 출제 모드" }),
              /* @__PURE__ */ jsx("div", { className: "mt-0.5 text-[11px] font-medium text-muted-foreground", children: "AI가 숨긴 단어를 유사도로 찾아가기" })
            ] })
          ] })
        ] }),
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx(Counter, { label: "참가자(모둠) 수", value: numPlayers, min: minPlayers, max: 8, onChange: setNumPlayers }),
          /* @__PURE__ */ jsx("p", { className: "mt-2 text-xs text-muted-foreground", children: PLAYER_HINT }),
          /* @__PURE__ */ jsx(PlayerNameInputs, { count: numPlayers, names, onChange: setNames })
        ] }),
        mode === "host" ? /* @__PURE__ */ jsxs(Fragment, { children: [
          /* @__PURE__ */ jsxs("div", { children: [
            /* @__PURE__ */ jsx("label", { className: sectionLabelClass, children: "라운드 수" }),
            /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-2 gap-2", children: [
              /* @__PURE__ */ jsxs("button", { type: "button", onClick: () => setRounds(1), className: optionClass(rounds === 1), children: [
                /* @__PURE__ */ jsx("div", { children: "1라운드" }),
                /* @__PURE__ */ jsx("div", { className: "mt-0.5 text-[11px] font-medium text-muted-foreground", children: "모두 한 번씩 출제" })
              ] }),
              /* @__PURE__ */ jsxs("button", { type: "button", onClick: () => setRounds(2), className: optionClass(rounds === 2), children: [
                /* @__PURE__ */ jsx("div", { children: "2라운드" }),
                /* @__PURE__ */ jsx("div", { className: "mt-0.5 text-[11px] font-medium text-muted-foreground", children: "방송 규칙 · 2라운드 점수 2배" })
              ] })
            ] })
          ] }),
          /* @__PURE__ */ jsxs("div", { children: [
            /* @__PURE__ */ jsx("label", { className: sectionLabelClass, children: "정답 적는 시간" }),
            /* @__PURE__ */ jsx("div", { className: "grid grid-cols-4 gap-2", children: GUESS_PRESETS.map((s) => /* @__PURE__ */ jsx("button", { type: "button", onClick: () => setGuessSec(s), className: optionClass(guessSec === s), children: s === 0 ? "제한 없음" : s < 60 ? `${s}초` : `${s / 60}분` }, s)) })
          ] }),
          /* @__PURE__ */ jsx("div", { className: "grid gap-3 sm:grid-cols-2", children: /* @__PURE__ */ jsx(ToggleRow, { label: "숨은 단어 직접 입력", desc: "끄면 단어 봉투 5개 중에서만 골라요 (방송 규칙)", checked: freePick, onChange: setFreePick }) })
        ] }) : /* @__PURE__ */ jsx("div", { children: /* @__PURE__ */ jsx(CountPicker, { value: numProblems, onChange: setNumProblems }) }),
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("label", { className: sectionLabelClass, children: "AI 유사도 계산" }),
          /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-2 gap-2", children: [
            /* @__PURE__ */ jsxs("button", { type: "button", onClick: () => setEngine("basic"), className: optionClass(engine === "basic"), children: [
              /* @__PURE__ */ jsx("div", { children: "기본 AI" }),
              /* @__PURE__ */ jsx("div", { className: "mt-0.5 text-[11px] font-medium text-muted-foreground", children: "무료 · 명사 3만 4천 개 내장" })
            ] }),
            /* @__PURE__ */ jsxs("button", { type: "button", onClick: () => setEngine("ai"), className: optionClass(engine === "ai"), children: [
              /* @__PURE__ */ jsxs("div", { className: "inline-flex items-center gap-1", children: [
                /* @__PURE__ */ jsx(Sparkles, { className: "h-4 w-4" }),
                " 정밀 AI"
              ] }),
              /* @__PURE__ */ jsx("div", { className: "mt-0.5 text-[11px] font-medium text-muted-foreground", children: "내 API 키 사용 · 어떤 단어든 OK" })
            ] })
          ] }),
          engine === "ai" && /* @__PURE__ */ jsxs("div", { className: "mt-3 space-y-3 rounded-2xl border border-border bg-card p-4", children: [
            /* @__PURE__ */ jsx("div", { className: "grid grid-cols-2 gap-2", children: PROVIDERS.map((p) => /* @__PURE__ */ jsx("button", { type: "button", onClick: () => setProvider(p.key), className: optionClass(provider === p.key), children: p.label }, p.key)) }),
            /* @__PURE__ */ jsx(
              "input",
              {
                type: "password",
                autoComplete: "off",
                value: apiKey,
                onChange: (e) => setApiKey(e.target.value),
                placeholder: `${prov.label} API 키 (${prov.keyHint})`,
                className: "w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm font-medium outline-none focus:border-primary"
              }
            ),
            /* @__PURE__ */ jsx(ToggleRow, { label: "이 기기에 키 저장", desc: "끄면 이번 게임에만 쓰고 저장하지 않아요", checked: remember, onChange: setRemember }),
            /* @__PURE__ */ jsxs("details", { className: "rounded-xl border border-border bg-background/60 px-3 py-2 text-sm", children: [
              /* @__PURE__ */ jsxs("summary", { className: "cursor-pointer font-bold", children: [
                prov.label,
                " 키 받는 방법 (눌러서 보기)"
              ] }),
              provider === "gemini" ? /* @__PURE__ */ jsxs("ol", { className: "mt-2 list-decimal space-y-1.5 pl-5 text-xs leading-relaxed text-muted-foreground", children: [
                /* @__PURE__ */ jsxs("li", { children: [
                  "인터넷 주소창에 ",
                  /* @__PURE__ */ jsx("b", { children: "aistudio.google.com/apikey" }),
                  "를 입력해 들어가요."
                ] }),
                /* @__PURE__ */ jsxs("li", { children: [
                  "평소 쓰는 ",
                  /* @__PURE__ */ jsx("b", { children: "구글 계정" }),
                  "으로 로그인하고, 이용 약관이 나오면 동의해요. (만 18세 이상만 쓸 수 있어요)"
                ] }),
                /* @__PURE__ */ jsxs("li", { children: [
                  /* @__PURE__ */ jsx("b", { children: "API 키 만들기(Create API key)" }),
                  " 버튼을 눌러요. 프로젝트를 고르라고 하면 새 프로젝트를 만들거나 기본 프로젝트를 골라요."
                ] }),
                /* @__PURE__ */ jsxs("li", { children: [
                  /* @__PURE__ */ jsx("b", { children: "AQ." }),
                  " 또는 ",
                  /* @__PURE__ */ jsx("b", { children: "AIza" }),
                  "로 시작하는 긴 글자가 나오면 복사해서 위 칸에 붙여 넣어요."
                ] }),
                /* @__PURE__ */ jsx("li", { children: "무료 사용량 안에서 쓰면 돈이 들지 않아요. 카드 등록도 필요 없어요." })
              ] }) : /* @__PURE__ */ jsxs("ol", { className: "mt-2 list-decimal space-y-1.5 pl-5 text-xs leading-relaxed text-muted-foreground", children: [
                /* @__PURE__ */ jsxs("li", { children: [
                  /* @__PURE__ */ jsx("b", { children: "챗GPT 구독(Plus 등)으로는 쓸 수 없어요." }),
                  " 챗GPT 사이트(chatgpt.com)와 달리 ",
                  /* @__PURE__ */ jsx("b", { children: "platform.openai.com" }),
                  "이라는 개발자용 사이트에서 따로 키를 만들고, 요금도 따로 내요."
                ] }),
                /* @__PURE__ */ jsxs("li", { children: [
                  /* @__PURE__ */ jsx("b", { children: "platform.openai.com" }),
                  "에 들어가 가입하거나 로그인해요. (이메일·전화번호 인증이 나올 수 있어요)"
                ] }),
                /* @__PURE__ */ jsxs("li", { children: [
                  /* @__PURE__ */ jsx("b", { children: "결제 수단을 등록하고 크레딧을 미리 충전" }),
                  "해요. 이 게임은 단어만 보내서 아주 적게 들어요."
                ] }),
                /* @__PURE__ */ jsxs("li", { children: [
                  "왼쪽 메뉴 ",
                  /* @__PURE__ */ jsx("b", { children: "API keys" }),
                  " → ",
                  /* @__PURE__ */ jsx("b", { children: "Create new secret key" }),
                  "를 눌러 이름을 정하고 만들어요."
                ] }),
                /* @__PURE__ */ jsxs("li", { children: [
                  /* @__PURE__ */ jsx("b", { children: "sk-" }),
                  "로 시작하는 글자는 ",
                  /* @__PURE__ */ jsx("b", { children: "한 번만 보여 줘요." }),
                  " 바로 복사해서 위 칸에 붙여 넣어요. 잃어버리면 새로 만들어야 해요."
                ] })
              ] })
            ] }),
            /* @__PURE__ */ jsxs("ul", { className: "list-disc space-y-1 pl-5 text-xs text-muted-foreground", children: [
              /* @__PURE__ */ jsx("li", { children: provider === "gemini" ? "무료 사용량이 있어요. 다만 무료 사용 때는 입력한 내용을 구글이 서비스 개선에 쓸 수 있으니, 단어만 입력하고 학생 이름 같은 개인 정보는 쓰지 마세요." : "사용한 만큼 요금이 나가요 (아주 적어요)." }),
              /* @__PURE__ */ jsxs("li", { children: [
                "키는 이 기기에서 ",
                prov.label,
                "(으)로만 바로 보내요. 이 사이트는 키를 받거나 모으지 않아요."
              ] }),
              /* @__PURE__ */ jsxs("li", { children: [
                /* @__PURE__ */ jsx("b", { children: "학교 공용 기기·전자칠판" }),
                '에서는 "이 기기에 키 저장"을 꺼 주세요.'
              ] }),
              /* @__PURE__ */ jsx("li", { children: "정밀 AI의 %는 기본 AI와 같은 기준(가장 가까운 단어 10개쯤 ≈ 95%)으로 맞췄지만 조금 다를 수 있어요." })
            ] })
          ] })
        ] }),
        lexErr && /* @__PURE__ */ jsxs("p", { className: "rounded-xl bg-destructive/10 p-3 text-sm font-bold text-destructive", children: [
          lexErr,
          " — 인터넷 연결을 확인하고 새로고침해 주세요."
        ] }),
        startErr && /* @__PURE__ */ jsx("p", { className: "rounded-xl bg-destructive/10 p-3 text-sm font-bold text-destructive", children: startErr }),
        /* @__PURE__ */ jsx(StartButton, { onClick: () => void startGame(), disabled: !lex || starting, children: !lex ? "AI 사전 내려받는 중… (약 5MB)" : starting ? "AI 연결 확인 중…" : "게임 시작" })
      ] })
    ] }) });
  }
  if (phase === "result") {
    return /* @__PURE__ */ jsx(
      ResultScreen,
      {
        title: "히든 워드",
        scores,
        displayName,
        onNewGame: () => setPhase("setup"),
        detail: (i) => mode === "host" ? `맞힘 ${hits[i] ?? 0}번 · 출제 점수 ${setterPts[i] ?? 0}점` : `맞힌 단어 ${hits[i] ?? 0}개`
      }
    );
  }
  const engineChip = /* @__PURE__ */ jsx("span", { className: `rounded-full px-2.5 py-1 text-xs font-bold ${judgeKind === "ai" ? "bg-violet-500/15 text-violet-700 dark:text-violet-300" : "bg-muted text-muted-foreground"}`, children: judgeKind === "ai" ? `정밀 AI · ${PROVIDERS.find((p) => p.key === provider)?.label}` : "기본 AI" });
  const errBox = err && /* @__PURE__ */ jsxs("div", { className: "mt-3 flex flex-wrap items-center gap-2 rounded-xl bg-destructive/10 px-3 py-2 text-sm font-bold text-destructive", children: [
    /* @__PURE__ */ jsx("span", { children: err }),
    judgeKind === "ai" && /AI|키|한도|연결/.test(err) && /* @__PURE__ */ jsx("button", { type: "button", onClick: fallbackToBasic, className: "cursor-pointer rounded-lg border border-destructive/40 bg-card px-2 py-1 text-xs text-foreground", children: "기본 AI로 바꿔서 계속하기" })
  ] });
  const wordInput = (placeholder, onSubmit, disabled = false) => /* @__PURE__ */ jsxs(
    "form",
    {
      onSubmit: (e) => {
        e.preventDefault();
        if (!busy && !disabled) onSubmit();
      },
      className: "flex gap-2",
      children: [
        /* @__PURE__ */ jsx(
          "input",
          {
            ref: inputRef,
            value: input,
            onChange: (e) => {
              setInput(e.target.value);
              if (err) setErr("");
            },
            placeholder,
            disabled,
            autoFocus: true,
            autoComplete: "off",
            className: "min-w-0 flex-1 rounded-2xl border-2 border-border bg-background px-4 py-3 text-xl font-bold outline-none focus:border-primary md:text-2xl"
          }
        ),
        /* @__PURE__ */ jsxs("button", { type: "submit", disabled: busy || disabled || !input.trim(), className: "inline-flex cursor-pointer items-center gap-1.5 rounded-2xl bg-primary px-5 text-lg font-extrabold text-primary-foreground disabled:opacity-50", children: [
          /* @__PURE__ */ jsx(Send, { className: "h-5 w-5" }),
          " ",
          busy ? "…" : "확인"
        ] })
      ]
    }
  );
  if (mode === "ai") {
    const done = solvedBy !== null;
    return /* @__PURE__ */ jsx("div", { className: "min-h-screen bg-background", children: /* @__PURE__ */ jsxs("div", { className: "mx-auto max-w-6xl px-4 py-4 md:py-6", children: [
      /* @__PURE__ */ jsx(GameTopBar, { title: "히든 워드", onBack: () => setPhase("setup"), onEnd: () => setPhase("result"), right: engineChip }),
      /* @__PURE__ */ jsxs("div", { className: "mt-4 grid gap-4 lg:grid-cols-[minmax(0,1fr)_300px]", children: [
        /* @__PURE__ */ jsxs("div", { className: "min-w-0 space-y-4", children: [
          /* @__PURE__ */ jsxs("div", { className: "rounded-3xl border border-border bg-card p-4 shadow-[var(--shadow-card)] md:p-6", children: [
            /* @__PURE__ */ jsxs("div", { className: "mb-3 flex flex-wrap items-center justify-between gap-2", children: [
              /* @__PURE__ */ jsx("div", { className: "text-lg font-extrabold", children: done ? /* @__PURE__ */ jsxs(Fragment, { children: [
                "숨은 단어는 ",
                /* @__PURE__ */ jsx("span", { className: "text-primary", children: hidden })
              ] }) : "AI가 숨긴 단어를 찾아보세요" }),
              /* @__PURE__ */ jsxs("div", { className: "text-sm font-bold text-muted-foreground", children: [
                progressLabel(problem, numProblems, "문제"),
                " · 추측 ",
                guesses.length,
                "번"
              ] })
            ] }),
            !done ? /* @__PURE__ */ jsxs(Fragment, { children: [
              numPlayers > 1 && /* @__PURE__ */ jsxs("div", { className: "mb-2 text-sm font-bold", children: [
                "지금 차례: ",
                /* @__PURE__ */ jsx("span", { className: "text-primary", children: displayName(current) })
              ] }),
              wordInput("명사를 입력하세요 (예: 바다)", () => void submitGuess(), busy && !hidden),
              errBox,
              /* @__PURE__ */ jsxs("div", { className: "mt-3 flex flex-wrap gap-2", children: [
                /* @__PURE__ */ jsxs("button", { type: "button", onClick: () => void giveAiHint(), disabled: hintCount >= 3, className: "inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-border bg-card px-3 py-2 text-sm font-bold hover:bg-secondary disabled:opacity-50", children: [
                  /* @__PURE__ */ jsx(Lightbulb, { className: "h-4 w-4" }),
                  " 힌트 보기 (",
                  3 - hintCount,
                  "번 남음)"
                ] }),
                /* @__PURE__ */ jsx("button", { type: "button", onClick: giveUp, className: "cursor-pointer rounded-xl border border-border bg-card px-3 py-2 text-sm font-bold hover:bg-secondary", children: "포기하고 정답 보기" })
              ] })
            ] }) : /* @__PURE__ */ jsxs("div", { className: "space-y-3", children: [
              /* @__PURE__ */ jsx("div", { className: `rounded-2xl p-4 text-center text-xl font-extrabold ${solvedBy === "gave-up" ? "bg-muted" : "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"}`, children: solvedBy === "gave-up" ? `정답은 '${hidden}'이었어요` : `🎉 ${displayName(solvedBy)} 정답! (${guesses.length}번 만에)` }),
              nearList.length > 0 && /* @__PURE__ */ jsxs("div", { children: [
                /* @__PURE__ */ jsxs("div", { className: "mb-1.5 text-sm font-bold text-muted-foreground", children: [
                  "'",
                  hidden,
                  "'과(와) 가까운 단어"
                ] }),
                /* @__PURE__ */ jsx("div", { className: "flex flex-wrap gap-1.5", children: nearList.map((n) => /* @__PURE__ */ jsxs("span", { className: "rounded-full bg-muted px-3 py-1 text-sm font-semibold", children: [
                  n.word,
                  " ",
                  /* @__PURE__ */ jsxs("span", { className: "text-xs text-muted-foreground", children: [
                    fmtPct(n.pct),
                    "%"
                  ] })
                ] }, n.word)) })
              ] }),
              /* @__PURE__ */ jsx("button", { type: "button", onClick: nextProblem, className: "w-full cursor-pointer rounded-2xl bg-primary py-3 text-lg font-extrabold text-primary-foreground", children: Number.isFinite(numProblems) && problem >= numProblems ? "결과 보기" : "다음 문제" })
            ] })
          ] }),
          aiHints.length > 0 && /* @__PURE__ */ jsx("div", { className: "flex flex-wrap gap-2", children: aiHints.map((h, i) => /* @__PURE__ */ jsxs("span", { className: "inline-flex items-center gap-1.5 rounded-full border border-amber-400/60 bg-amber-400/10 px-3 py-1.5 text-sm font-bold", children: [
            /* @__PURE__ */ jsx(Lightbulb, { className: "h-4 w-4 text-amber-500" }),
            " 힌트 ",
            i + 1,
            ": ",
            h.word,
            " ",
            /* @__PURE__ */ jsxs("span", { className: pctColor(h.pct), children: [
              fmtPct(h.pct),
              "%"
            ] })
          ] }, h.word)) }),
          lastGuess && /* @__PURE__ */ jsxs("div", { className: "rounded-2xl border-2 border-primary/40 bg-primary/5 p-3", children: [
            /* @__PURE__ */ jsx("div", { className: "text-xs font-bold text-muted-foreground", children: "방금 낸 단어" }),
            /* @__PURE__ */ jsx(GuessRow, { g: lastGuess, name: numPlayers > 1 ? displayName(lastGuess.by) : void 0, big: true })
          ] }),
          sortedGuesses.length > 0 && /* @__PURE__ */ jsxs("div", { className: "rounded-3xl border border-border bg-card p-3 md:p-4", children: [
            /* @__PURE__ */ jsx("div", { className: "mb-2 text-sm font-bold text-muted-foreground", children: "가까운 순서" }),
            /* @__PURE__ */ jsx("div", { className: "space-y-1.5", children: sortedGuesses.map((g) => /* @__PURE__ */ jsx(GuessRow, { g, name: numPlayers > 1 ? displayName(g.by) : void 0 }, g.word)) })
          ] })
        ] }),
        /* @__PURE__ */ jsxs("aside", { children: [
          /* @__PURE__ */ jsx(Scoreboard, { scores, displayName, current: numPlayers > 1 && !done ? current : null, progress: progressLabel(problem, numProblems, "문제") }),
          /* @__PURE__ */ jsx("p", { className: "mt-3 text-xs text-muted-foreground", children: "유사도가 높을수록 숨은 단어와 뜻이 가까워요. 95% 이상이면 아주 가까운 단어(사전 전체에서 10위 안쪽)예요." })
        ] })
      ] })
    ] }) });
  }
  const guessers = order.filter((i) => i !== setter);
  const envelope = (envelopes[setter] ?? []).filter((w) => !used.includes(w));
  const bestAttempt = attempts.length ? Math.max(...attempts.map((a) => a.pct)) : 0;
  const header = /* @__PURE__ */ jsxs("div", { className: "mb-3 flex flex-wrap items-center justify-between gap-2", children: [
    /* @__PURE__ */ jsxs("div", { className: "text-sm font-bold text-muted-foreground", children: [
      rounds > 1 && `${round}라운드${round === 2 ? " (점수 2배)" : ""} · `,
      turnNo,
      " / ",
      totalTurns,
      " 출제 · ",
      /* @__PURE__ */ jsxs("span", { className: "text-foreground", children: [
        "출제자 ",
        displayName(setter)
      ] })
    ] }),
    /* @__PURE__ */ jsx("div", { className: "flex gap-1", children: [1, 2, 3].map((s) => /* @__PURE__ */ jsxs("span", { className: `rounded-full px-2.5 py-1 text-xs font-extrabold ${s === stage ? "bg-primary text-primary-foreground" : s < stage ? "bg-muted text-muted-foreground line-through" : "bg-muted text-muted-foreground"}`, children: [
      s,
      "차 ",
      s * mult,
      "점"
    ] }, s)) })
  ] });
  const revealedList = revealed.length > 0 && /* @__PURE__ */ jsx("div", { className: "space-y-2", children: revealed.map((r) => /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-3 rounded-2xl border-2 border-emerald-500/40 bg-emerald-500/10 px-4 py-3", children: [
    /* @__PURE__ */ jsxs("span", { className: "rounded-full bg-emerald-600 px-2.5 py-1 text-xs font-extrabold text-white", children: [
      r.stage,
      "차 힌트"
    ] }),
    /* @__PURE__ */ jsx("span", { className: "text-3xl font-black md:text-5xl", children: r.word }),
    /* @__PURE__ */ jsxs("span", { className: `ml-auto text-2xl font-black tabular-nums md:text-4xl ${pctColor(r.pct)}`, children: [
      fmtPct(r.pct),
      "%"
    ] })
  ] }, r.stage)) });
  let body = null;
  if (step === "pass") {
    body = /* @__PURE__ */ jsxs("div", { className: "flex flex-col items-center gap-4 py-8 text-center", children: [
      turnResult && /* @__PURE__ */ jsx("div", { className: "rounded-xl bg-amber-400/15 px-4 py-2 text-lg font-extrabold", children: turnResult }),
      revealedList && /* @__PURE__ */ jsx("div", { className: "w-full max-w-2xl", children: revealedList }),
      /* @__PURE__ */ jsx("div", { className: "text-5xl", children: "🙈" }),
      /* @__PURE__ */ jsxs("div", { className: "text-3xl font-black md:text-4xl", children: [
        displayName(setter),
        " 차례예요"
      ] }),
      /* @__PURE__ */ jsxs("p", { className: "text-lg font-semibold text-muted-foreground", children: [
        hidden ? `${stage}차 힌트를 낼 차례예요. ` : "",
        "출제자만 화면을 보고, 다른 사람은 화면을 보지 마세요!"
      ] }),
      /* @__PURE__ */ jsx("button", { type: "button", onClick: () => setStep(hidden ? "hint" : "pick"), className: "mt-2 cursor-pointer rounded-2xl bg-primary px-8 py-4 text-xl font-extrabold text-primary-foreground hover:shadow-lg", children: "출제자가 화면을 봐요" })
    ] });
  } else if (step === "pick") {
    body = /* @__PURE__ */ jsxs("div", { className: "space-y-4", children: [
      /* @__PURE__ */ jsx("div", { className: "text-center text-2xl font-black", children: "숨은 단어를 하나 고르세요" }),
      /* @__PURE__ */ jsx("div", { className: "grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5", children: envelope.map((w) => /* @__PURE__ */ jsx("button", { type: "button", disabled: busy, onClick: () => void chooseHidden(w), className: "cursor-pointer rounded-2xl border-2 border-border bg-card px-3 py-6 text-2xl font-black transition-all hover:-translate-y-0.5 hover:border-primary hover:shadow-lg disabled:opacity-50", children: w }, w)) }),
      envelope.length === 0 && !freePick && /* @__PURE__ */ jsx("button", { type: "button", onClick: () => setEnvelopes((e) => e.map((x, i) => i === setter ? drawWords(lex, ENVELOPE, new Set(used)) : x)), className: "w-full cursor-pointer rounded-2xl border border-border py-3 font-bold", children: "새 단어 봉투 받기" }),
      freePick && /* @__PURE__ */ jsxs("div", { children: [
        /* @__PURE__ */ jsx("div", { className: "mb-2 text-sm font-bold text-muted-foreground", children: "또는 직접 입력" }),
        wordInput(judgeKind === "basic" ? "사전에 있는 명사 (예: 기차)" : "아무 한글 명사", () => void chooseHidden(input))
      ] }),
      errBox,
      /* @__PURE__ */ jsx("p", { className: "text-center text-xs text-muted-foreground", children: "한 번 쓴 단어는 다시 쓸 수 없어요." })
    ] });
  } else if (step === "hint") {
    body = /* @__PURE__ */ jsxs("div", { className: "space-y-4", children: [
      /* @__PURE__ */ jsxs("div", { className: "flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-muted px-4 py-3", children: [
        /* @__PURE__ */ jsxs("div", { className: "text-lg font-extrabold", children: [
          "🔒 숨은 단어: ",
          /* @__PURE__ */ jsx("span", { className: "text-primary", children: peek ? hidden : "●".repeat(hidden.length) })
        ] }),
        /* @__PURE__ */ jsxs("button", { type: "button", onClick: () => setPeek((p) => !p), className: "inline-flex cursor-pointer items-center gap-1 rounded-lg border border-border bg-card px-2.5 py-1.5 text-sm font-bold", children: [
          peek ? /* @__PURE__ */ jsx(EyeOff, { className: "h-4 w-4" }) : /* @__PURE__ */ jsx(Eye, { className: "h-4 w-4" }),
          " ",
          peek ? "숨기기" : "보기"
        ] })
      ] }),
      revealed.length > 0 && /* @__PURE__ */ jsxs("div", { className: "text-sm font-bold text-muted-foreground", children: [
        "이미 공개된 힌트: ",
        revealed.map((r) => `${r.word} ${fmtPct(r.pct)}%`).join(" · ")
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between text-sm font-bold", children: [
        /* @__PURE__ */ jsxs("span", { children: [
          stage,
          "차 힌트 · ",
          attempts.length,
          " / ",
          HINT_LIMIT,
          "개"
        ] }),
        /* @__PURE__ */ jsx("span", { className: "text-muted-foreground", children: "95% 이상이면 바로 공개" })
      ] }),
      wordInput("힌트 단어 (명사)", () => void submitHint(), attempts.length >= HINT_LIMIT || attempts.some((a) => a.pct >= PASS_PCT)),
      errBox,
      /* @__PURE__ */ jsx("div", { className: "space-y-1.5", children: attempts.map((a, i) => /* @__PURE__ */ jsxs("div", { className: `grid grid-cols-[1.25rem_minmax(0,1fr)_minmax(0,1.5fr)_5.2rem] items-center gap-2 md:grid-cols-[2rem_minmax(0,1fr)_minmax(0,2fr)_6rem] md:gap-3 rounded-xl border px-3 py-2 ${a.pct >= PASS_PCT ? "border-emerald-500 bg-emerald-500/10" : a.pct === bestAttempt ? "border-amber-400/60" : "border-border"}`, children: [
        /* @__PURE__ */ jsx("span", { className: "text-sm font-bold text-muted-foreground", children: i + 1 }),
        /* @__PURE__ */ jsx("span", { className: "truncate text-xl font-extrabold", children: a.word }),
        /* @__PURE__ */ jsx(PctBar, { pct: a.pct }),
        /* @__PURE__ */ jsxs("span", { className: `text-right text-lg font-black tabular-nums md:text-xl ${pctColor(a.pct)}`, children: [
          fmtPct(a.pct),
          "%"
        ] })
      ] }, a.word)) }),
      attempts.length > 0 && !attempts.some((a) => a.pct >= PASS_PCT) && /* @__PURE__ */ jsx("button", { type: "button", onClick: () => endStage(attempts), className: "w-full cursor-pointer rounded-2xl border border-border py-3 font-bold text-muted-foreground hover:bg-secondary", children: "여기서 그만 내기 (가장 높은 힌트 공개)" })
    ] });
  } else if (step === "guess") {
    body = /* @__PURE__ */ jsxs("div", { className: "space-y-5 py-2", children: [
      /* @__PURE__ */ jsx("div", { className: "text-center text-lg font-bold text-muted-foreground", children: "출제자는 화면을 모두에게 보여 주세요" }),
      revealedList,
      /* @__PURE__ */ jsxs("div", { className: "rounded-2xl bg-muted p-4 text-center", children: [
        /* @__PURE__ */ jsx("div", { className: "text-xl font-extrabold md:text-2xl", children: "출제자를 뺀 모두가 숨은 단어를 종이에 적어요 📝" }),
        guessSec > 0 && /* @__PURE__ */ jsxs("div", { className: `mt-2 text-5xl font-black tabular-nums ${guessLeft <= 5 ? "text-destructive" : ""}`, children: [
          Math.floor(Math.max(0, guessLeft) / 60),
          ":",
          String(Math.max(0, guessLeft) % 60).padStart(2, "0")
        ] })
      ] }),
      /* @__PURE__ */ jsx("button", { type: "button", onClick: () => setStep("check"), className: "w-full cursor-pointer rounded-2xl bg-primary py-4 text-xl font-extrabold text-primary-foreground", children: guessSec > 0 && guessLeft > 0 ? "다 적었어요" : "적은 답 확인하기" })
    ] });
  } else if (step === "check") {
    body = /* @__PURE__ */ jsxs("div", { className: "space-y-4", children: [
      /* @__PURE__ */ jsx("div", { className: "text-center text-xl font-extrabold", children: "모두 적은 답을 동시에 공개해요!" }),
      /* @__PURE__ */ jsx("p", { className: "text-center text-sm font-semibold text-muted-foreground", children: "출제자가 맞힌 사람을 골라 주세요. (단어는 화면에 나오지 않아요)" }),
      /* @__PURE__ */ jsx("div", { className: "flex justify-center", children: /* @__PURE__ */ jsxs(
        "button",
        {
          type: "button",
          onPointerDown: () => setPeek(true),
          onPointerUp: () => setPeek(false),
          onPointerLeave: () => setPeek(false),
          className: "inline-flex cursor-pointer select-none items-center gap-1.5 rounded-xl border border-border bg-card px-3 py-2 text-sm font-bold",
          children: [
            /* @__PURE__ */ jsx(Eye, { className: "h-4 w-4" }),
            " ",
            peek ? hidden : "출제자만: 누르고 있으면 정답 보기"
          ]
        }
      ) }),
      /* @__PURE__ */ jsx("div", { className: "grid grid-cols-2 gap-2 sm:grid-cols-3", children: guessers.map((i) => /* @__PURE__ */ jsxs("button", { type: "button", onClick: () => setCorrect((c) => c.includes(i) ? c.filter((x) => x !== i) : [...c, i]), className: optionClass(correct.includes(i)), children: [
        correct.includes(i) ? "✅ " : "",
        displayName(i)
      ] }, i)) }),
      /* @__PURE__ */ jsx("button", { type: "button", onClick: finishCheck, className: `w-full cursor-pointer rounded-2xl py-4 text-xl font-extrabold ${correct.length ? "bg-emerald-600 text-white" : "bg-muted"}`, children: correct.length ? `${correct.length}명 정답! 점수 주기 (+${stage * mult}점)` : `아무도 못 맞혔어요 (출제자 +${stage * mult}점)` })
    ] });
  } else if (step === "done") {
    body = /* @__PURE__ */ jsxs("div", { className: "flex flex-col items-center gap-4 py-6 text-center", children: [
      /* @__PURE__ */ jsx("div", { className: "text-lg font-bold text-muted-foreground", children: "숨은 단어는" }),
      /* @__PURE__ */ jsx("div", { className: "text-6xl font-black text-primary md:text-7xl", children: hidden }),
      /* @__PURE__ */ jsx("div", { className: "rounded-xl bg-amber-400/15 px-4 py-2 text-lg font-extrabold", children: turnResult }),
      revealedList && /* @__PURE__ */ jsx("div", { className: "w-full max-w-2xl", children: revealedList }),
      attempts.length > 0 && /* @__PURE__ */ jsxs("div", { className: "w-full max-w-2xl text-left", children: [
        /* @__PURE__ */ jsx("div", { className: "mb-1 text-sm font-bold text-muted-foreground", children: "출제자가 이번에 시도한 힌트" }),
        /* @__PURE__ */ jsx("div", { className: "flex flex-wrap gap-1.5", children: attempts.map((a) => /* @__PURE__ */ jsxs("span", { className: "rounded-full bg-muted px-3 py-1 text-sm font-semibold", children: [
          a.word,
          " ",
          /* @__PURE__ */ jsxs("span", { className: `text-xs ${pctColor(a.pct)}`, children: [
            fmtPct(a.pct),
            "%"
          ] })
        ] }, a.word)) })
      ] }),
      /* @__PURE__ */ jsx("button", { type: "button", onClick: nextTurn, className: "mt-2 cursor-pointer rounded-2xl bg-primary px-8 py-4 text-xl font-extrabold text-primary-foreground", children: turnNo >= totalTurns ? "결과 보기" : "다음 출제자" })
    ] });
  }
  return /* @__PURE__ */ jsx("div", { className: "min-h-screen bg-background", children: /* @__PURE__ */ jsxs("div", { className: "mx-auto max-w-6xl px-4 py-4 md:py-6", children: [
    /* @__PURE__ */ jsx(GameTopBar, { title: "히든 워드", onBack: () => setPhase("setup"), onEnd: () => setPhase("result"), right: engineChip }),
    /* @__PURE__ */ jsxs("div", { className: "mt-4 grid gap-4 lg:grid-cols-[minmax(0,1fr)_300px]", children: [
      /* @__PURE__ */ jsxs("div", { className: "min-w-0 rounded-3xl border border-border bg-card p-4 shadow-[var(--shadow-card)] md:p-6", children: [
        header,
        body
      ] }),
      /* @__PURE__ */ jsx("aside", { children: /* @__PURE__ */ jsx(Scoreboard, { scores, displayName, current: setter, progress: `${turnNo} / ${totalTurns} 출제` }) })
    ] })
  ] }) });
}
function GuessRow({ g, name, big = false }) {
  const hit = g.pct >= 100;
  return /* @__PURE__ */ jsxs("div", { className: `grid grid-cols-[1.8rem_minmax(0,1fr)_minmax(0,1.2fr)_5rem] items-center gap-2 md:grid-cols-[2.2rem_minmax(0,1fr)_minmax(0,1.6fr)_5.5rem] md:gap-3 rounded-xl px-2 py-1.5 ${hit ? "bg-emerald-500/15" : ""}`, children: [
    /* @__PURE__ */ jsxs("span", { className: "text-xs font-bold text-muted-foreground", children: [
      "#",
      g.n
    ] }),
    /* @__PURE__ */ jsxs("span", { className: `truncate font-extrabold ${big ? "text-2xl" : "text-lg"}`, children: [
      g.word,
      name && /* @__PURE__ */ jsx("span", { className: "ml-1.5 text-xs font-semibold text-muted-foreground", children: name })
    ] }),
    /* @__PURE__ */ jsx(PctBar, { pct: g.pct }),
    /* @__PURE__ */ jsxs("span", { className: `text-right font-black tabular-nums ${big ? "text-2xl" : "text-lg"} ${pctColor(g.pct)}`, children: [
      fmtPct(g.pct),
      "%"
    ] })
  ] });
}
