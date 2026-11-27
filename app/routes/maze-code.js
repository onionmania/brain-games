import { Fragment, jsx, jsxs } from "../../vendor/react.js";
import { CountPicker } from "../components/SetupUI.js";
import { ProgressChip } from "../components/Scoreboard.js";
import { createFileRoute } from "../shims/router.js";
import { useCallback, useEffect, useMemo, useRef, useState } from "../../vendor/react.js";
import { Play, Eye, SkipForward, HelpCircle, X } from "../shims/lucide.js";
import { ResultScreen } from "../components/ResultScreen.js";
import { GameTopBar, progressLabel } from "../components/GameTopBar.js";
import { HowToPlay } from "../components/HowToPlay.js";
import { Counter as Slider, nameGridCls } from "../components/PlayerSetup.js";
import { MazeView3D } from "../components/MazeView3D.js";
import {
  DIR_ARROW,
  HINT_COLORS,
  DIR_LABEL,
  LEVEL_SIZE,
  cellLabel,
  generateMaze,
  pickViewpoint,
  rowLabel
} from "../lib/maze-code.js";
export const Route = createFileRoute("/maze-code")({
  head: () => ({
    meta: [
      { title: "미로 코드 — 두뇌 활동 게임" },
      {
        name: "description",
        content: "3D 1인칭 화면과 2D 미로 지도를 비교해 현재 위치와 바라보는 방향을 찾아내는 공간 추리 게임."
      },
      { property: "og:title", content: "미로 코드 — 두뇌 활동 게임" },
      {
        property: "og:description",
        content: "3D 화면 속 장면이 지도 어디인지 좌표와 방향으로 맞혀 보세요."
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" }
    ]
  }),
  component: MazeCodeGame
});
const QUESTIONS_PER_MAP = 5;
const LEVELS = [
  { v: "l1", label: "입문", desc: "5 × 5" },
  { v: "l2", label: "쉬움", desc: "11 × 11" },
  { v: "l3", label: "보통", desc: "17 × 17" },
  { v: "l4", label: "어려움", desc: "23 × 23" }
];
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
function MazeCodeGame() {
  const beep = useBeep();
  const [phase, setPhase] = useState("setup");
  const [numPlayers, setNumPlayers] = useState(1);
  const [playerNames, setPlayerNames] = useState(["", ""]);
  const [numRounds, setNumRounds] = useState(10);
  const [level, setLevel] = useState("l2");
  const [hints, setHints] = useState({ coloredWalls: false, floorTiles: false });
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
  const [maze, setMaze] = useState(null);
  const [scores, setScores] = useState([]);
  const [selected, setSelected] = useState(0);
  const [pending, setPending] = useState(null);
  const [wrongMarks, setWrongMarks] = useState([]);
  const [revealed, setRevealed] = useState(false);
  const [flash, setFlash] = useState(null);
  const timer = useRef(null);
  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);
  const newMaze = useCallback(() => generateMaze(LEVEL_SIZE[level], hints), [level, hints]);
  const used = useRef(/* @__PURE__ */ new Set());
  const startGame = () => {
    used.current = /* @__PURE__ */ new Set();
    setMaze(newMaze());
    setScores(Array.from({ length: numPlayers }, () => 0));
    setSelected(0);
    setRound(1);
    setPending(null);
    setWrongMarks([]);
    setRevealed(false);
    setFlash(null);
    setPhase("playing");
  };
  const nextRound = useCallback(() => {
    setPending(null);
    setWrongMarks([]);
    setRevealed(false);
    setFlash(null);
    if (numRounds !== Infinity && round >= numRounds) {
      setPhase("finished");
      return;
    }
    const next = round + 1;
    setRound(next);
    setMaze((m) => {
      if (!m || (next - 1) % QUESTIONS_PER_MAP === 0) {
        used.current = /* @__PURE__ */ new Set();
        return newMaze();
      }
      used.current.add(`${m.start.x},${m.start.y},${m.dir}`);
      const vp = pickViewpoint(m, used.current);
      if (!vp) {
        used.current = /* @__PURE__ */ new Set();
        return newMaze();
      }
      return { ...m, start: vp.start, dir: vp.dir };
    });
  }, [numRounds, round, newMaze]);
  const submit = (x, y, dir) => {
    if (!maze || revealed) return;
    setPending(null);
    const correct = x === maze.start.x && y === maze.start.y && dir === maze.dir;
    if (correct) {
      beep("ok");
      setRevealed(true);
      setScores((s) => s.map((v, i) => i === selected ? v + 1 : v));
      setFlash({ title: "정답!", sub: `${displayName(selected)} +1점 · ${cellLabel(x, y)} ${DIR_LABEL[dir]}`, kind: "ok" });
      timer.current = setTimeout(nextRound, 1900);
    } else {
      beep("bad");
      setScores((s) => s.map((v, i) => i === selected ? v - 1 : v));
      setWrongMarks((w) => [...w, { x, y, dir }]);
      setFlash({ title: "오답", sub: `${displayName(selected)} −1점 · 다른 참가자가 다시 도전하세요`, kind: "bad" });
      timer.current = setTimeout(() => setFlash(null), 1500);
    }
  };
  const reveal = () => {
    if (!maze) return;
    setPending(null);
    setRevealed(true);
    setFlash({ title: "정답 공개", sub: `${cellLabel(maze.start.x, maze.start.y)} · ${DIR_LABEL[maze.dir]}`, kind: "bad" });
  };
  if (phase === "setup") {
    const toggle = (k) => setHints((h) => ({ ...h, [k]: !h[k] }));
    const HINT_META = [
      { k: "coloredWalls", label: "색상 벽", desc: "일부 벽이 색으로 칠해집니다", icon: "🧱" },
      { k: "floorTiles", label: "바닥 타일", desc: "바닥에 색 타일이 깔립니다", icon: "🟦" }
    ];
    return /* @__PURE__ */ jsx("div", { className: "min-h-screen bg-background", children: /* @__PURE__ */ jsxs("div", { className: "mx-auto max-w-3xl px-4 py-6 md:py-10", children: [
      /* @__PURE__ */ jsx(GameTopBar, { title: "미로 코드 — 게임 설정" }),
      /* @__PURE__ */ jsxs("div", { className: "setup-boxed mt-8 space-y-4", children: [
        /* @__PURE__ */ jsx(HowToPlay, { children: "오른쪽 3D 화면은 미로 안 어느 한 지점에서 한 방향을 바라본 모습입니다. 왼쪽 2D 지도에서 그 위치의 칸을 클릭한 뒤, 바라보는 방향 화살표를 눌러 좌표와 방향을 함께 맞혀 보세요." }),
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
          /* @__PURE__ */ jsx(CountPicker, { label: "라운드 수", unit: "라운드", value: numRounds, onChange: setNumRounds }),
          /* @__PURE__ */ jsx("p", { className: "mt-2 text-xs text-muted-foreground", children: "지도 1장당 5문제가 출제됩니다." })
        ] }),
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("label", { className: "mb-2 block text-sm font-semibold", children: "미로 크기" }),
          /* @__PURE__ */ jsx("div", { className: "grid grid-cols-2 gap-2 md:grid-cols-4", children: LEVELS.map((l) => /* @__PURE__ */ jsxs(
            "button",
            {
              onClick: () => setLevel(l.v),
              className: "cursor-pointer rounded-xl border-2 px-3 py-3 text-sm font-bold transition-all hover:-translate-y-0.5 hover:shadow-md " + (level === l.v ? "border-primary bg-primary/10 ring-2 ring-primary/40" : "border-border bg-background/40"),
              children: [
                /* @__PURE__ */ jsx("div", { children: l.label }),
                /* @__PURE__ */ jsx("div", { className: "mt-0.5 text-[11px] font-medium text-muted-foreground", children: l.desc })
              ]
            },
            l.v
          )) })
        ] }),
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsxs("div", { className: "mb-2 flex items-center gap-1.5", children: [
            /* @__PURE__ */ jsx("label", { className: "text-sm font-semibold", children: "미로 내부 힌트" }),
            /* @__PURE__ */ jsxs("span", { className: "group relative inline-flex cursor-help items-center", children: [
              /* @__PURE__ */ jsx(HelpCircle, { className: "h-3.5 w-3.5 text-muted-foreground" }),
              /* @__PURE__ */ jsx("span", { className: "pointer-events-none absolute bottom-full left-1/2 z-10 mb-2 hidden w-60 -translate-x-1/2 rounded-lg border border-border bg-card px-3 py-2 text-[11px] font-medium leading-snug text-foreground shadow-lg group-hover:block", children: "선택한 힌트는 2D 지도와 3D 화면에 똑같이 표시되어 위치를 찾는 단서가 됩니다." })
            ] })
          ] }),
          /* @__PURE__ */ jsx("div", { className: "grid gap-2 sm:grid-cols-2", children: HINT_META.map((h) => /* @__PURE__ */ jsxs(
            "button",
            {
              onClick: () => toggle(h.k),
              "aria-pressed": hints[h.k],
              className: "relative cursor-pointer rounded-xl border-2 px-3 py-3 text-center transition-all hover:-translate-y-0.5 hover:shadow-md " + (hints[h.k] ? "border-primary bg-primary/10 ring-2 ring-primary/40" : "border-border bg-background/40"),
              children: [
                /* @__PURE__ */ jsx(
                  "span",
                  {
                    className: "absolute right-2 top-2 flex h-5 w-5 items-center justify-center rounded-md border text-[11px] font-black " + (hints[h.k] ? "border-primary bg-primary text-primary-foreground" : "border-border"),
                    children: hints[h.k] ? "✓" : ""
                  }
                ),
                /* @__PURE__ */ jsxs("div", { className: "text-sm font-bold", children: [
                  h.icon,
                  " ",
                  h.label
                ] }),
                /* @__PURE__ */ jsx("div", { className: "mt-1 text-[11px] font-medium text-muted-foreground", children: h.desc })
              ]
            },
            h.k
          )) })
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
    return /* @__PURE__ */ jsx(ResultScreen, { title: "미로 코드", scores, displayName, onNewGame: () => setPhase("setup") });
  }
  if (!maze) return null;
  return /* @__PURE__ */ jsxs("div", { className: "min-h-screen bg-background", children: [
    /* @__PURE__ */ jsxs("div", { className: "mx-auto max-w-[1600px] px-3 py-4 md:px-6 md:py-6", children: [
      /* @__PURE__ */ jsx(
        GameTopBar,
        {
          title: "미로 코드",
          onBack: () => setPhase("setup"),
          onEnd: () => setPhase("finished")
        }
      ),
      /* @__PURE__ */ jsxs("div", { className: "mt-4 flex flex-wrap items-center gap-2", children: [
        /* @__PURE__ */ jsxs(ProgressChip, { children: [
          progressLabel(round, numRounds, "라운드"),
          " · ",
          LEVEL_SIZE[level],
          "×",
          LEVEL_SIZE[level]
        ] }),
        /* @__PURE__ */ jsx("span", { className: "mx-1 text-sm font-semibold text-muted-foreground", children: "답변할 참가자" }),
        Array.from({ length: numPlayers }).map((_, i) => /* @__PURE__ */ jsxs(
          "button",
          {
            onClick: () => setSelected(i),
            className: "cursor-pointer rounded-xl border-2 px-4 py-2 text-base font-extrabold transition-all hover:-translate-y-0.5 " + (selected === i ? "border-primary bg-primary/15 ring-2 ring-primary/40" : "border-border bg-card"),
            children: [
              displayName(i),
              /* @__PURE__ */ jsxs("span", { className: "ml-2 text-sm " + (scores[i] < 0 ? "text-destructive" : "text-primary"), children: [
                scores[i],
                "점"
              ] })
            ]
          },
          i
        )),
        /* @__PURE__ */ jsxs("div", { className: "ml-auto flex gap-2", children: [
          /* @__PURE__ */ jsxs(
            "button",
            {
              onClick: reveal,
              className: "inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-border bg-card px-3 py-2 text-sm font-bold transition-all hover:-translate-y-0.5 hover:bg-secondary",
              children: [
                /* @__PURE__ */ jsx(Eye, { className: "h-4 w-4" }),
                " 정답 공개"
              ]
            }
          ),
          /* @__PURE__ */ jsxs(
            "button",
            {
              onClick: nextRound,
              className: "inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-border bg-card px-3 py-2 text-sm font-bold transition-all hover:-translate-y-0.5 hover:bg-secondary",
              children: [
                /* @__PURE__ */ jsx(SkipForward, { className: "h-4 w-4" }),
                " 다음 라운드"
              ]
            }
          )
        ] })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "mt-4 grid gap-4 lg:grid-cols-2", children: [
        /* @__PURE__ */ jsxs("div", { className: "rounded-3xl border border-border bg-card p-3 shadow-[var(--shadow-card)] md:p-4", children: [
          /* @__PURE__ */ jsx("div", { className: "mb-2 px-1 text-sm font-bold text-muted-foreground", children: "2D 미로 지도 — 칸을 눌러 답하기" }),
          /* @__PURE__ */ jsx(
            MazeMap2D,
            {
              maze,
              pending,
              onPick: (x, y) => setPending((p) => p && p.x === x && p.y === y ? null : { x, y }),
              onAnswer: submit,
              onCancel: () => setPending(null),
              wrongMarks,
              revealed
            }
          )
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "rounded-3xl border border-border bg-card p-3 shadow-[var(--shadow-card)] md:p-4", children: [
          /* @__PURE__ */ jsx("div", { className: "mb-2 px-1 text-sm font-bold text-muted-foreground", children: "3D 1인칭 화면 — 정면 고정" }),
          /* @__PURE__ */ jsx("div", { className: "relative aspect-square w-full overflow-hidden rounded-2xl border border-border bg-[#e8ecf4] lg:aspect-auto lg:h-[calc(100%-2rem)] lg:min-h-[420px]", children: /* @__PURE__ */ jsx(MazeView3D, { maze }) })
        ] })
      ] })
    ] }),
    flash && /* @__PURE__ */ jsx("div", { className: "pointer-events-none fixed inset-0 z-50 flex items-center justify-center", children: /* @__PURE__ */ jsxs(
      "div",
      {
        className: "rounded-3xl border-4 px-10 py-7 text-center shadow-2xl backdrop-blur " + (flash.kind === "ok" ? "border-success bg-success/20" : "border-destructive bg-destructive/20"),
        children: [
          /* @__PURE__ */ jsx("div", { className: "text-5xl font-black " + (flash.kind === "ok" ? "text-success" : "text-destructive"), children: flash.title }),
          /* @__PURE__ */ jsx("div", { className: "mt-2 text-base font-semibold text-foreground", children: flash.sub })
        ]
      }
    ) })
  ] });
}
function MazeMap2D({
  maze,
  pending,
  onPick,
  onAnswer,
  onCancel,
  wrongMarks,
  revealed
}) {
  const { size, cells } = maze;
  const span = size + 1;
  const pct = (v) => `${v / span * 100}%`;
  const wrongSet = useMemo(() => new Set(wrongMarks.map((w) => `${w.x},${w.y}`)), [wrongMarks]);
  return /* @__PURE__ */ jsxs("div", { className: "relative w-full", children: [
    /* @__PURE__ */ jsxs("svg", { viewBox: `0 0 ${span} ${span}`, className: "w-full select-none", role: "img", "aria-label": "미로 2D 지도", children: [
      /* @__PURE__ */ jsxs("defs", { children: [
        /* @__PURE__ */ jsxs("filter", { id: "mz-noise", x: "0", y: "0", width: "100%", height: "100%", children: [
          /* @__PURE__ */ jsx("feTurbulence", { type: "fractalNoise", baseFrequency: "1.6", numOctaves: 3, seed: 7, result: "n" }),
          /* @__PURE__ */ jsx("feColorMatrix", { in: "n", type: "saturate", values: "0", result: "g" }),
          /* @__PURE__ */ jsx("feComponentTransfer", { in: "g", result: "a", children: /* @__PURE__ */ jsx("feFuncA", { type: "linear", slope: "0.35", intercept: "0" }) }),
          /* @__PURE__ */ jsx("feComposite", { in: "a", in2: "SourceGraphic", operator: "atop" })
        ] }),
        /* @__PURE__ */ jsxs("pattern", { id: "mz-stone", width: 1, height: 1, patternUnits: "userSpaceOnUse", children: [
          /* @__PURE__ */ jsx("rect", { width: 1, height: 1, fill: "#2f3138" }),
          /* @__PURE__ */ jsx("rect", { width: 1, height: 1, fill: "#1b1c20", filter: "url(#mz-noise)", opacity: 0.75 }),
          /* @__PURE__ */ jsx("rect", { width: 1, height: 1, fill: "none", stroke: "#43464e", strokeWidth: 0.03 })
        ] })
      ] }),
      Array.from({ length: size - 2 }, (_, k) => k + 1).map((i) => /* @__PURE__ */ jsx(
        "text",
        {
          x: 1 + i + 0.5,
          y: 0.72,
          textAnchor: "middle",
          className: "fill-muted-foreground",
          style: { fontSize: 0.5, fontWeight: 700 },
          children: i
        },
        `c${i}`
      )),
      Array.from({ length: size - 2 }, (_, k) => k + 1).map((i) => /* @__PURE__ */ jsx(
        "text",
        {
          x: 0.5,
          y: 1 + i + 0.68,
          textAnchor: "middle",
          className: "fill-muted-foreground",
          style: { fontSize: 0.5, fontWeight: 700 },
          children: rowLabel(i - 1)
        },
        `r${i}`
      )),
      cells.map(
        (row, y) => row.map((c, x) => {
          const gx = 1 + x;
          const gy = 1 + y;
          const isPending = pending?.x === x && pending?.y === y;
          const isAnswer = revealed && maze.start.x === x && maze.start.y === y;
          const isWrong = wrongSet.has(`${x},${y}`);
          return /* @__PURE__ */ jsxs("g", { children: [
            /* @__PURE__ */ jsx(
              "rect",
              {
                x: gx,
                y: gy,
                width: 1,
                height: 1,
                fill: c.wall ? c.wallColor ?? "url(#mz-stone)" : "#ffffff",
                stroke: c.wall ? "#15161a" : "#c9ced8",
                strokeWidth: 0.02
              }
            ),
            !c.wall && c.floorColor && /* @__PURE__ */ jsx(FloorHint, { x: gx, y: gy, color: c.floorColor }),
            !c.wall && /* @__PURE__ */ jsx(
              "rect",
              {
                x: gx,
                y: gy,
                width: 1,
                height: 1,
                fill: "transparent",
                className: "cursor-pointer",
                onClick: () => onPick(x, y)
              }
            ),
            isWrong && /* @__PURE__ */ jsx("text", { x: gx + 0.5, y: gy + 0.78, textAnchor: "middle", style: { fontSize: 0.8, fontWeight: 900 }, fill: "var(--destructive)", children: "✕" }),
            isPending && /* @__PURE__ */ jsx("rect", { x: gx, y: gy, width: 1, height: 1, fill: "var(--primary)", opacity: 0.35 }),
            isAnswer && /* @__PURE__ */ jsxs(Fragment, { children: [
              /* @__PURE__ */ jsx("rect", { x: gx, y: gy, width: 1, height: 1, fill: "var(--success)", opacity: 0.55 }),
              /* @__PURE__ */ jsx("text", { x: gx + 0.5, y: gy + 0.8, textAnchor: "middle", style: { fontSize: 0.85, fontWeight: 900 }, fill: "var(--success)", children: DIR_ARROW[maze.dir] })
            ] })
          ] }, `${x}-${y}`);
        })
      )
    ] }),
    pending && /* @__PURE__ */ jsx(
      "div",
      {
        className: "absolute z-20",
        style: {
          left: pct(1 + pending.x + 0.5),
          top: pct(1 + pending.y + 0.5),
          // keep the popover inside the map: flip toward the centre near edges
          transform: `translate(${pending.x > size - 4 ? "-100%" : pending.x < 3 ? "0%" : "-50%"}, ${pending.y > size - 4 ? "-100%" : pending.y < 3 ? "0%" : "-50%"})`
        },
        children: /* @__PURE__ */ jsxs("div", { className: "relative w-max min-w-[9.5rem] whitespace-nowrap rounded-2xl border-2 border-primary bg-card/95 p-2 shadow-xl backdrop-blur", children: [
          /* @__PURE__ */ jsx("div", { className: "mb-1 text-center text-xs font-extrabold text-primary", children: cellLabel(pending.x, pending.y) }),
          /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-3 grid-rows-3 gap-1", children: [
            /* @__PURE__ */ jsx("span", {}),
            /* @__PURE__ */ jsx(DirBtn, { dir: 0, onClick: () => onAnswer(pending.x, pending.y, 0) }),
            /* @__PURE__ */ jsx("span", {}),
            /* @__PURE__ */ jsx(DirBtn, { dir: 3, onClick: () => onAnswer(pending.x, pending.y, 3) }),
            /* @__PURE__ */ jsx(
              "button",
              {
                onClick: onCancel,
                "aria-label": "취소",
                className: "flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-border bg-background/60 text-muted-foreground transition-all hover:bg-secondary",
                children: /* @__PURE__ */ jsx(X, { className: "h-4 w-4" })
              }
            ),
            /* @__PURE__ */ jsx(DirBtn, { dir: 1, onClick: () => onAnswer(pending.x, pending.y, 1) }),
            /* @__PURE__ */ jsx("span", {}),
            /* @__PURE__ */ jsx(DirBtn, { dir: 2, onClick: () => onAnswer(pending.x, pending.y, 2) }),
            /* @__PURE__ */ jsx("span", {})
          ] })
        ] })
      }
    )
  ] });
}
function DirBtn({ dir, onClick }) {
  return /* @__PURE__ */ jsx(
    "button",
    {
      onClick,
      "aria-label": DIR_LABEL[dir],
      title: DIR_LABEL[dir],
      className: "flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border-2 border-primary/60 bg-primary/10 text-lg font-black text-primary transition-all hover:scale-110 hover:bg-primary hover:text-primary-foreground",
      children: DIR_ARROW[dir]
    }
  );
}
function FloorHint({ x, y, color }) {
  const idx = Math.max(0, HINT_COLORS.findIndex((h) => h.hex === color));
  const cx = x + 0.5;
  const cy = y + 0.5;
  const r = 0.28;
  const common = { fill: color, stroke: "#111827", strokeWidth: 0.03 };
  switch (idx % 6) {
    case 0:
      return /* @__PURE__ */ jsx("circle", { cx, cy, r, ...common });
    case 1:
      return /* @__PURE__ */ jsx("rect", { x: cx - r, y: cy - r, width: r * 2, height: r * 2, ...common });
    case 2:
      return /* @__PURE__ */ jsx("polygon", { points: `${cx},${cy - r} ${cx + r},${cy + r} ${cx - r},${cy + r}`, ...common });
    case 3:
      return /* @__PURE__ */ jsx("polygon", { points: `${cx},${cy - r} ${cx + r},${cy} ${cx},${cy + r} ${cx - r},${cy}`, ...common });
    case 4: {
      const pts = Array.from({ length: 10 }, (_, i) => {
        const a = Math.PI / 5 * i - Math.PI / 2;
        const rr = i % 2 === 0 ? r : r * 0.45;
        return `${cx + Math.cos(a) * rr},${cy + Math.sin(a) * rr}`;
      }).join(" ");
      return /* @__PURE__ */ jsx("polygon", { points: pts, ...common });
    }
    default:
      return /* @__PURE__ */ jsx("text", { x: cx, y: cy + 0.22, textAnchor: "middle", style: { fontSize: 0.62, fontWeight: 900 }, fill: color, stroke: "#111827", strokeWidth: 0.02, children: "★" });
  }
}
