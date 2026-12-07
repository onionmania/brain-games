import { Fragment, jsx, jsxs } from "../../vendor/react.js";
import { Scoreboard } from "../components/Scoreboard.js";
import { playCorrect as playSuccess, playWrong as playError } from "../lib/sfx.js";
import { StartButton, Toggle, sectionLabelClass, CountPicker } from "../components/SetupUI.js";
import { createFileRoute } from "../shims/router.js";
import { Fragment as Fragment2, useCallback, useEffect, useMemo, useRef, useState } from "../../vendor/react.js";
import { Eye, Info, RotateCw, SkipForward } from "../shims/lucide.js";
import { ResultScreen } from "../components/ResultScreen.js";
import { GameTopBar, progressLabel } from "../components/GameTopBar.js";
import { HowToPlay } from "../components/HowToPlay.js";
import { colorCodeDemo } from "../components/demos/color-code.js";
import { Counter } from "../components/PlayerSetup.js";
import { Button } from "../components/ui/button.js";
import {
  COLOR_HEX,
  generateBoardWithUniqueTarget,
  matchesAnyRotation,
  pickUniqueTarget,
  originalCard
} from "../lib/color-code.js";
export const Route = createFileRoute("/color-code")({
  head: () => ({
    meta: [
      { title: "컬러코드 — 두뇌 활동 게임" },
      { name: "description", content: "회전된 2x2 색 카드의 원래 위치를 색판에서 찾아보세요." },
      { property: "og:title", content: "컬러코드 — 두뇌 활동 게임" },
      { property: "og:description", content: "회전된 2x2 색 카드의 원래 위치를 찾는 관찰력 퍼즐 게임." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" }
    ]
  }),
  component: ColorCodeGame
});
const DIFFICULTIES = [
  { key: "beginner", label: "입문", rows: 4, cols: 5, colors: 5, rotate: false },
  { key: "easy", label: "쉬움", rows: 5, cols: 7, colors: 5, rotate: true },
  { key: "normal", label: "보통", rows: 6, cols: 9, colors: 6, rotate: true },
  { key: "hard", label: "어려움", rows: 7, cols: 11, colors: 6, rotate: true }
];
const FLIGHT_MS = 800;
const BLINK_MS = 1200;
function medal(rank) {
  return rank === 0 ? "🥇" : rank === 1 ? "🥈" : rank === 2 ? "🥉" : `${rank + 1}등`;
}
function ToggleRow({
  title,
  tooltip,
  checked,
  onChange
}) {
  return /* @__PURE__ */ jsxs("div", { className: "flex items-start justify-between gap-3 rounded-2xl border border-border bg-card p-4 shadow-sm", children: [
    /* @__PURE__ */ jsxs("div", { className: "min-w-0", children: [
      /* @__PURE__ */ jsx("p", { className: "text-sm font-semibold", children: title }),
      /* @__PURE__ */ jsxs("p", { className: "mt-1 flex items-start gap-1.5 text-xs text-muted-foreground", children: [
        /* @__PURE__ */ jsx(Info, { className: "mt-0.5 h-3.5 w-3.5 shrink-0" }),
        /* @__PURE__ */ jsx("span", { children: tooltip })
      ] })
    ] }),
    /* @__PURE__ */ jsx(Toggle, { label: title, checked, onChange })
  ] });
}
function ColorCodeGame() {
  const [phase, setPhase] = useState("setup");
  const [diff, setDiff] = useState("normal");
  const [totalRounds, setTotalRounds] = useState(10);
  const [mode, setMode] = useState("free");
  const [timeLimit, setTimeLimit] = useState(2);
  const [showCoords, setShowCoords] = useState(true);
  const [rotateOn, setRotateOn] = useState(true);
  const [timeLeft, setTimeLeft] = useState(0);
  const [numPlayers, setNumPlayers] = useState(1);
  const [names, setNames] = useState(["", ""]);
  const [scores, setScores] = useState([]);
  const [turn, setTurn] = useState(0);
  const [round, setRound] = useState(1);
  const [board, setBoard] = useState([]);
  const [target, setTarget] = useState(null);
  const [spin, setSpin] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [hover, setHover] = useState(null);
  const [flash, setFlash] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [fly, setFly] = useState(null);
  const [merged, setMerged] = useState(null);
  const cardRef = useRef(null);
  const recentCards = useRef([]);
  const rememberCard = useCallback((t) => {
    recentCards.current = [originalCard(t), ...recentCards.current].slice(0, 5);
  }, []);
  const config = useMemo(() => DIFFICULTIES.find((d) => d.key === diff), [diff]);
  const rows = board.length || config.rows;
  const cols = board[0]?.length ?? config.cols;
  const playerNames = useMemo(
    () => Array.from({ length: numPlayers }, (_, i) => names[i]?.trim() || `참가자 ${i + 1}`),
    [names, numPlayers]
  );
  const chooseDiff = (key) => {
    setDiff(key);
    setRotateOn(DIFFICULTIES.find((d) => d.key === key).rotate);
  };
  const setPlayerCount = (n) => {
    const clamped = Math.max(1, Math.min(8, n));
    setNumPlayers(clamped);
    setNames((prev) => Array.from({ length: clamped }, (_, i) => prev[i] ?? ""));
  };
  const start = () => {
    recentCards.current = [];
    const { board: b, target: t } = generateBoardWithUniqueTarget(
      config.rows,
      config.cols,
      config.colors,
      rotateOn
    );
    rememberCard(t);
    setBoard(b);
    setTarget(t);
    setSpin(0);
    setRevealed(false);
    setScores(Array.from({ length: numPlayers }, () => 0));
    setTurn(0);
    setRound(1);
    setTimeLeft(timeLimit * 60);
    setPhase("playing");
  };
  useEffect(() => {
    if (phase !== "playing" || mode !== "time") return;
    if (timeLeft <= 0) {
      setPhase("result");
      return;
    }
    const id = window.setInterval(() => setTimeLeft((t) => t - 1), 1e3);
    return () => window.clearInterval(id);
  }, [phase, mode, timeLeft]);
  const timeText = `${Math.floor(timeLeft / 60)}:${String(timeLeft % 60).padStart(2, "0")}`;
  const advanceRound = useCallback(
    (b) => {
      setSpin(0);
      setRevealed(false);
      if (totalRounds > 0 && round >= totalRounds) {
        setPhase("result");
        return;
      }
      setRound((r) => r + 1);
      const next = pickUniqueTarget(b, rotateOn, recentCards.current);
      if (next) {
        rememberCard(next);
        setTarget(next);
      } else {
        const fresh = generateBoardWithUniqueTarget(
          config.rows,
          config.cols,
          config.colors,
          rotateOn,
          recentCards.current
        );
        rememberCard(fresh.target);
        setBoard(fresh.board);
        setTarget(fresh.target);
      }
    },
    [round, totalRounds, config, rotateOn, rememberCard]
  );
  const nextTurn = () => setTurn((t) => (t + 1) % numPlayers);
  const guess = (row, col) => {
    if (!target || board.length === 0 || revealed || fly) return;
    const ok = matchesAnyRotation(board, row, col, target.card);
    setFeedback({ ok, message: ok ? "정답입니다! 🎉 (+1점)" : "오답입니다! ❌" });
    window.setTimeout(() => setFeedback(null), 1e3);
    if (ok) {
      playSuccess();
      setScores((s) => s.map((v, i) => i === turn ? v + 1 : v));
      const cardEl = cardRef.current;
      const tl = document.querySelector(`[data-cell="${row}-${col}"]`);
      const br = document.querySelector(`[data-cell="${row + 1}-${col + 1}"]`);
      if (cardEl && tl && br) {
        const cardRect = cardEl.getBoundingClientRect();
        const r1 = tl.getBoundingClientRect();
        const r2 = br.getBoundingClientRect();
        const fromRot = spin * 90;
        let quarterTurns = ((-target.rotation - spin) % 4 + 4) % 4;
        if (quarterTurns === 3) quarterTurns = -1;
        setFly({
          card: target.card,
          sx: cardRect.left,
          sy: cardRect.top,
          sw: cardRect.width,
          dx: r1.left,
          dy: r1.top,
          dw: r2.right - r1.left,
          fromRot,
          toRot: fromRot + quarterTurns * 90,
          go: false
        });
        requestAnimationFrame(
          () => requestAnimationFrame(() => setFly((f) => f ? { ...f, go: true } : f))
        );
        window.setTimeout(() => {
          setFly(null);
          setMerged({ r: row, c: col });
        }, FLIGHT_MS);
        window.setTimeout(() => {
          setMerged(null);
          advanceRound(board);
        }, FLIGHT_MS + BLINK_MS);
      } else {
        setFlash({ r: row, c: col, ok });
        window.setTimeout(() => setFlash(null), 600);
        advanceRound(board);
      }
    } else {
      playError();
      setFlash({ r: row, c: col, ok });
      window.setTimeout(() => setFlash(null), 600);
      nextTurn();
    }
  };
  const skip = () => {
    if (board.length === 0) return;
    advanceRound(board);
    nextTurn();
  };
  const reveal = () => {
    if (!target || revealed) return;
    setSpin((s) => s + (-(target.rotation + s) % 4 + 4) % 4);
    setRevealed(true);
  };
  const ranking = useMemo(
    () => playerNames.map((name, i) => ({ name, score: scores[i] ?? 0, i })).sort((a, b) => b.score - a.score || a.i - b.i),
    [playerNames, scores]
  );
  const top = hover ? { r: Math.min(hover.r, rows - 2), c: Math.min(hover.c, cols - 2) } : null;
  if (phase === "setup") {
    return /* @__PURE__ */ jsx("div", { className: "min-h-screen bg-background text-foreground", children: /* @__PURE__ */ jsxs("div", { className: "mx-auto max-w-3xl px-4 py-6 md:py-10", children: [
      /* @__PURE__ */ jsx(GameTopBar, { title: "컬러 코드", setup: true }),
      /* @__PURE__ */ jsxs("div", { className: "mt-8 space-y-4", children: [
        /* @__PURE__ */ jsx(HowToPlay, { demo: colorCodeDemo, children: "회전된 2×2 색 카드가 색판의 어디에서 왔는지 찾는 관찰력 퍼즐입니다. 카드를 돌려 비교할 수 있으며, 정답을 찾으면 점수를 얻습니다." }),
        /* @__PURE__ */ jsxs("div", { className: "rounded-2xl border border-border bg-card p-4 shadow-sm", children: [
          /* @__PURE__ */ jsx(Counter, { label: "참가자 수", value: numPlayers, min: 1, max: 8, onChange: setPlayerCount }),
          /* @__PURE__ */ jsx("p", { className: "mt-2 text-xs text-muted-foreground", children: "참가자는 최대 8명까지 참여 가능합니다." }),
          /* @__PURE__ */ jsx("div", { className: "mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3", children: Array.from({ length: numPlayers }, (_, i) => /* @__PURE__ */ jsx(
            "input",
            {
              value: names[i] ?? "",
              onChange: (e) => setNames((prev) => {
                const next = prev.slice();
                next[i] = e.target.value;
                return next;
              }),
              placeholder: `참가자 ${i + 1}`,
              maxLength: 20,
              className: "min-w-0 rounded-xl border border-border bg-background/60 px-3 py-2.5 text-sm outline-none transition-colors focus:border-primary/60"
            },
            i
          )) })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "rounded-2xl border border-border bg-card p-4 shadow-sm", children: [
          /* @__PURE__ */ jsx("p", { className: sectionLabelClass, children: "게임 모드" }),
          /* @__PURE__ */ jsx("div", { className: "grid grid-cols-2 gap-2", children: [
            { key: "free", label: "자유 플레이" },
            { key: "time", label: "타임어택" }
          ].map((m) => /* @__PURE__ */ jsx(
            Button,
            {
              type: "button",
              variant: "outline",
              onClick: () => setMode(m.key),
              className: `h-auto rounded-xl border-2 px-3 py-3 text-sm font-bold transition-all hover:-translate-y-0.5 hover:shadow-md ${mode === m.key ? "border-primary bg-primary/10 text-foreground ring-2 ring-primary/40 hover:bg-primary/15 hover:text-foreground" : "border-border bg-background/40 text-foreground hover:bg-background/60 hover:text-foreground"}`,
              children: m.label
            },
            m.key
          )) }),
          mode === "time" && /* @__PURE__ */ jsx("div", { className: "mt-3 grid grid-cols-4 gap-2", children: [1, 2, 3, 5].map((m) => /* @__PURE__ */ jsxs(
            Button,
            {
              type: "button",
              variant: "outline",
              onClick: () => setTimeLimit(m),
              className: `h-auto rounded-xl border-2 px-3 py-3 text-sm font-bold transition-all hover:-translate-y-0.5 hover:shadow-md ${timeLimit === m ? "border-primary bg-primary/10 text-foreground ring-2 ring-primary/40 hover:bg-primary/15 hover:text-foreground" : "border-border bg-background/40 text-foreground hover:bg-background/60 hover:text-foreground"}`,
              children: [
                m,
                "분"
              ]
            },
            m
          )) })
        ] }),
        /* @__PURE__ */ jsx("div", { className: "rounded-2xl border border-border bg-card p-4 shadow-sm", children: /* @__PURE__ */ jsx(CountPicker, { label: "라운드 수", unit: "라운드", value: totalRounds, onChange: setTotalRounds, infinite: 0 }) }),
        /* @__PURE__ */ jsxs("div", { className: "rounded-2xl border border-border bg-card p-4 shadow-sm", children: [
          /* @__PURE__ */ jsx("p", { className: sectionLabelClass, children: "난이도" }),
          /* @__PURE__ */ jsx("div", { className: "grid grid-cols-2 gap-2 sm:grid-cols-4", children: DIFFICULTIES.map((d) => /* @__PURE__ */ jsxs(
            Button,
            {
              type: "button",
              variant: "outline",
              onClick: () => chooseDiff(d.key),
              className: `h-auto flex-col rounded-xl border-2 px-3 py-3 text-sm font-bold transition-all hover:-translate-y-0.5 hover:shadow-md ${diff === d.key ? "border-primary bg-primary/10 text-foreground ring-2 ring-primary/40 hover:bg-primary/15 hover:text-foreground" : "border-border bg-background/40 text-foreground hover:bg-background/60 hover:text-foreground"}`,
              children: [
                d.label,
                /* @__PURE__ */ jsxs("span", { className: "mt-0.5 block text-[11px] font-medium text-muted-foreground", children: [
                  d.rows,
                  "×",
                  d.cols,
                  " · ",
                  d.colors,
                  "색"
                ] })
              ]
            },
            d.key
          )) })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "grid gap-3 sm:grid-cols-2", children: [
          /* @__PURE__ */ jsx(
            ToggleRow,
            {
              title: "좌표 표시",
              tooltip: "색판 둘레에 행(A, B, C…)과 열(1, 2, 3…) 좌표를 표시합니다.",
              checked: showCoords,
              onChange: setShowCoords
            }
          ),
          /* @__PURE__ */ jsx(
            ToggleRow,
            {
              title: "카드 회전",
              tooltip: "목표 카드를 무작위로 회전해서 보여줍니다. 끄면 항상 원래 방향으로 나옵니다.",
              checked: rotateOn,
              onChange: setRotateOn
            }
          )
        ] }),
        /* @__PURE__ */ jsx(StartButton, { onClick: start })
      ] })
    ] }) });
  }
  if (phase === "result") {
    return /* @__PURE__ */ jsx(ResultScreen, { title: "컬러 코드", scores, displayName: (i) => playerNames[i] ?? `참가자 ${i + 1}`, onNewGame: () => setPhase("setup") });
  }
  return /* @__PURE__ */ jsx("div", { className: "min-h-screen bg-background text-foreground", children: /* @__PURE__ */ jsxs("div", { className: "mx-auto max-w-6xl px-4 py-6", children: [
    /* @__PURE__ */ jsx("div", { className: "mb-5", children: /* @__PURE__ */ jsx(
      GameTopBar,
      {
        title: "컬러 코드",
        onBack: () => setPhase("setup"),
        onEnd: () => setPhase("result")
      }
    ) }),
    feedback && /* @__PURE__ */ jsx("div", { className: "pointer-events-none fixed inset-x-0 top-6 z-50 flex justify-center", children: /* @__PURE__ */ jsx(
      "div",
      {
        className: `animate-fade-in rounded-2xl px-6 py-3 text-lg font-black shadow-xl ${feedback.ok ? "bg-success text-background" : "bg-destructive text-destructive-foreground"}`,
        children: feedback.message
      }
    ) }),
    fly && /* @__PURE__ */ jsx(
      "div",
      {
        className: "pointer-events-none fixed z-50 grid grid-cols-2 gap-0.5 rounded-lg",
        style: {
          left: 0,
          top: 0,
          width: fly.go ? fly.dw : fly.sw,
          transform: `translate(${fly.go ? fly.dx : fly.sx}px, ${fly.go ? fly.dy : fly.sy}px) rotate(${fly.go ? fly.toRot : fly.fromRot}deg)`,
          transition: `transform ${FLIGHT_MS}ms cubic-bezier(0.22, 1, 0.36, 1), width ${FLIGHT_MS}ms cubic-bezier(0.22, 1, 0.36, 1)`,
          aspectRatio: "1 / 1"
        },
        children: fly.card.flatMap(
          (row, r) => row.map((color, c) => /* @__PURE__ */ jsx(
            "div",
            {
              className: "aspect-square w-full rounded-md",
              style: { backgroundColor: COLOR_HEX[color] }
            },
            `${r}-${c}`
          ))
        )
      }
    ),
    /* @__PURE__ */ jsxs("div", { className: "grid gap-5 lg:grid-cols-[1fr_280px]", children: [
      /* @__PURE__ */ jsxs("div", { className: "rounded-2xl border border-border bg-card p-4 shadow-sm", children: [
        /* @__PURE__ */ jsxs(
          "div",
          {
            className: "grid gap-1",
            style: {
              gridTemplateColumns: showCoords ? `1.5rem repeat(${cols}, minmax(0, 1fr))` : `repeat(${cols}, minmax(0, 1fr))`
            },
            onMouseLeave: () => setHover(null),
            children: [
              showCoords && /* @__PURE__ */ jsxs(Fragment, { children: [
                /* @__PURE__ */ jsx("div", {}),
                Array.from({ length: cols }, (_, c) => /* @__PURE__ */ jsx(
                  "div",
                  {
                    className: "text-center text-[11px] font-bold text-[var(--coord-label)]",
                    children: c + 1
                  },
                  `col-${c}`
                ))
              ] }),
              board.map((row, r) => /* @__PURE__ */ jsxs(Fragment2, { children: [
                showCoords && /* @__PURE__ */ jsx("div", { className: "flex items-center justify-center text-[11px] font-bold text-[var(--coord-label)]", children: String.fromCharCode(65 + r) }),
                row.map((color, c) => {
                  const inHover = !revealed && !!top && r >= top.r && r <= top.r + 1 && c >= top.c && c <= top.c + 1;
                  const inFlash = !!flash && r >= flash.r && r <= flash.r + 1 && c >= flash.c && c <= flash.c + 1;
                  const inMerged = !!merged && r >= merged.r && r <= merged.r + 1 && c >= merged.c && c <= merged.c + 1;
                  const inAnswer = revealed && !!target && r >= target.row && r <= target.row + 1 && c >= target.col && c <= target.col + 1;
                  return /* @__PURE__ */ jsx(
                    "button",
                    {
                      type: "button",
                      "data-cell": `${r}-${c}`,
                      onMouseEnter: () => setHover({ r, c }),
                      onFocus: () => setHover({ r, c }),
                      onClick: () => top && guess(top.r, top.c),
                      "aria-label": `${r + 1}행 ${c + 1}열`,
                      className: "relative aspect-square w-full rounded-lg transition-all duration-200",
                      style: {
                        backgroundColor: COLOR_HEX[color],
                        opacity: revealed && !inAnswer ? 0.25 : 1,
                        outline: inAnswer ? "4px solid var(--primary)" : inMerged ? "4px solid #22c55e" : inFlash ? `4px solid ${flash.ok ? "#22c55e" : "#ef4444"}` : inHover ? "3px solid #0f172a" : "none",
                        outlineOffset: "-2px",
                        boxShadow: inAnswer ? "0 0 22px var(--primary)" : inMerged ? "0 0 28px #22c55e" : void 0,
                        transform: inMerged ? "scale(1.04)" : inHover ? "scale(1.06)" : void 0,
                        animation: inMerged ? "merge-blink 0.4s ease-in-out 3" : void 0,
                        zIndex: inMerged ? 10 : inHover || inFlash || inAnswer ? 1 : void 0
                      }
                    },
                    `${r}-${c}`
                  );
                })
              ] }, `row-${r}`))
            ]
          }
        ),
        /* @__PURE__ */ jsx("p", { className: "mt-3 text-center text-xs font-semibold text-muted-foreground", children: revealed ? "정답 위치가 표시되었습니다. ‘다음 카드’를 눌러 계속하세요." : "마우스를 올리면 2×2 영역이 표시됩니다. 정답 위치를 클릭하세요." })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "space-y-4", children: [
        mode === "time" && /* @__PURE__ */ jsxs("div", { className: "rounded-2xl border border-border bg-card p-4 text-center shadow-sm", children: [
          /* @__PURE__ */ jsx("p", { className: "text-xs font-bold text-muted-foreground", children: "남은 시간" }),
          /* @__PURE__ */ jsx("p", { className: "mt-1 text-3xl font-black tabular-nums text-primary", children: timeText })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "rounded-2xl border border-border bg-card p-4 shadow-sm", children: [
          /* @__PURE__ */ jsx(Scoreboard, { scores, displayName: (i) => playerNames[i] ?? `참가자 ${i + 1}`, current: turn, progress: progressLabel(round, totalRounds, "라운드") }),
          /* @__PURE__ */ jsxs("p", { className: "mt-3 text-center text-xs font-bold text-muted-foreground", children: [
            "현재 차례: ",
            /* @__PURE__ */ jsx("span", { className: "text-primary", children: playerNames[turn] })
          ] })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "rounded-2xl border border-border bg-card p-4 shadow-sm", children: [
          /* @__PURE__ */ jsx("p", { className: "text-sm font-extrabold", children: "목표 카드" }),
          /* @__PURE__ */ jsx("div", { className: "mt-3 flex justify-center", children: /* @__PURE__ */ jsx(
            "div",
            {
              ref: cardRef,
              className: "grid aspect-square w-32 grid-cols-2 gap-0.5 rounded-lg transition-transform duration-300",
              style: { transform: `rotate(${spin * 90}deg)` },
              children: target?.card.flatMap(
                (row, r) => row.map((color, c) => /* @__PURE__ */ jsx(
                  "div",
                  {
                    className: "aspect-square w-full rounded-md",
                    style: { backgroundColor: COLOR_HEX[color] }
                  },
                  `${r}-${c}`
                ))
              )
            }
          ) }),
          /* @__PURE__ */ jsxs("div", { className: "mt-4 grid gap-2", children: [
            rotateOn && /* @__PURE__ */ jsxs(
              "button",
              {
                type: "button",
                onClick: () => setSpin((s) => s + 1),
                className: "inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-border bg-background px-3 py-2 text-sm font-bold shadow-sm transition-all hover:scale-105 hover:shadow-lg",
                children: [
                  /* @__PURE__ */ jsx(RotateCw, { className: "h-4 w-4" }),
                  " 회전"
                ]
              }
            ),
            /* @__PURE__ */ jsxs(
              "button",
              {
                type: "button",
                onClick: skip,
                className: "inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-border bg-background px-3 py-2 text-sm font-bold shadow-sm transition-all hover:scale-105 hover:shadow-lg",
                children: [
                  /* @__PURE__ */ jsx(SkipForward, { className: "h-4 w-4" }),
                  " 다음 카드"
                ]
              }
            ),
            /* @__PURE__ */ jsxs(
              "button",
              {
                type: "button",
                onClick: reveal,
                className: "inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-border bg-background px-3 py-2 text-sm font-bold shadow-sm transition-all hover:scale-105 hover:shadow-lg",
                children: [
                  /* @__PURE__ */ jsx(Eye, { className: "h-4 w-4" }),
                  " 정답 보기"
                ]
              }
            )
          ] })
        ] })
      ] })
    ] })
  ] }) });
}
