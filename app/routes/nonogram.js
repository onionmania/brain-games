import { Fragment, jsx, jsxs } from "../../vendor/react.js";
import { createFileRoute } from "../shims/router.js";
import { useCallback, useEffect, useMemo, useRef, useState } from "../../vendor/react.js";
import { Lightbulb, RotateCcw, Square, Undo2, X } from "../shims/lucide.js";
import { GameTopBar } from "../components/GameTopBar.js";
import { HowToPlay } from "../components/HowToPlay.js";
import { RevealButton, ToolBtn, fmtTime } from "../components/PuzzleTools.js";
import { StartButton, ToggleRow, optionClass, sectionLabelClass } from "../components/SetupUI.js";
import { playClear } from "../lib/sfx.js";
import { DIFFS, lineClue, makeNono, matchesClues } from "../lib/nonogram.js";
export const Route = createFileRoute("/nonogram")({
  head: () => ({
    meta: [
      { title: "노노그램 — 두뇌 활동 게임" },
      { name: "description", content: "줄마다 적힌 숫자 힌트를 보고 칸을 칠해 숨은 그림을 완성하는 퍼즐. 5×5부터 15×15까지." },
      { property: "og:title", content: "노노그램 — 두뇌 활동 게임" },
      { property: "og:type", content: "website" }
    ]
  }),
  component: NonogramGame
});
const U = 10;
function NonogramGame() {
  const [phase, setPhase] = useState("setup");
  const [diff, setDiff] = useState("beginner");
  const [showMistakes, setShowMistakes] = useState(false);
  const [q, setQ] = useState(null);
  const [cells, setCells] = useState([]);
  const [tool, setTool] = useState(1);
  const [hints, setHints] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [won, setWon] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const [focus, setFocus] = useState(-1);
  const history = useRef([]);
  const used = useRef([]);
  const startAt = useRef(0);
  const drag = useRef(null);
  const cellsRef = useRef([]);
  cellsRef.current = cells;
  const newPuzzle = useCallback(() => {
    const p = makeNono(diff, used.current);
    used.current = [p.id, ...used.current].slice(0, 30);
    setQ(p);
    setCells(Array(p.size * p.size).fill(0));
    setTool(1);
    setHints(0);
    setElapsed(0);
    setWon(false);
    setRevealed(false);
    setFocus(-1);
    history.current = [];
    startAt.current = Date.now();
    setPhase("playing");
  }, [diff]);
  useEffect(() => {
    if (phase !== "playing" || won) return;
    const id = window.setInterval(() => setElapsed(Math.floor((Date.now() - startAt.current) / 1e3)), 500);
    return () => window.clearInterval(id);
  }, [phase, won]);
  const n = q?.size ?? 0;
  const check = (next) => {
    if (!q) return;
    const g = Array.from({ length: n }, (_, r) => Array.from({ length: n }, (_2, c) => next[r * n + c] === 1));
    if (matchesClues(g, q.rows, q.cols)) {
      setWon(true);
      setElapsed(Math.floor((Date.now() - startAt.current) / 1e3));
      playClear();
    }
  };
  const paint = (i) => {
    const d = drag.current;
    if (!d || i < 0) return;
    const cur = cellsRef.current;
    if (cur[i] !== d.from || cur[i] === d.to) return;
    const next = cur.slice();
    next[i] = d.to;
    cellsRef.current = next;
    setCells(next);
  };
  const cellAt = (x, y) => {
    const el = document.elementFromPoint(x, y);
    const hit = el?.closest("[data-i]");
    return hit ? Number(hit.getAttribute("data-i")) : -1;
  };
  const onDown = (e) => {
    if (won) return;
    const i = cellAt(e.clientX, e.clientY);
    if (i < 0) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture?.(e.pointerId);
    const want = e.button === 2 ? 2 : tool;
    const from = cells[i];
    history.current.push(cells.slice());
    drag.current = { from, to: from === want ? 0 : want };
    setFocus(i);
    paint(i);
  };
  const onMove = (e) => {
    const i = cellAt(e.clientX, e.clientY);
    if (i >= 0) setFocus(i);
    if (drag.current) paint(i);
  };
  const onUp = () => {
    if (!drag.current) return;
    drag.current = null;
    check(cellsRef.current);
  };
  const undo = () => {
    const s = history.current.pop();
    if (s && !won) setCells(s);
  };
  const restart = () => {
    history.current.push(cells.slice());
    setCells(Array(n * n).fill(0));
  };
  const hint = () => {
    if (!q || won) return;
    const wrong = [];
    cells.forEach((v, i2) => {
      const should = q.solution[Math.floor(i2 / n)][i2 % n];
      if (should ? v !== 1 : v === 1) wrong.push(i2);
    });
    if (!wrong.length) return;
    const i = wrong[Math.floor(Math.random() * wrong.length)];
    history.current.push(cells.slice());
    const next = cells.slice();
    next[i] = q.solution[Math.floor(i / n)][i % n] ? 1 : 2;
    setCells(next);
    setFocus(i);
    setHints((h) => h + 1);
    check(next);
  };
  const doneRows = useMemo(() => {
    if (!q) return [];
    return q.rows.map((clue, r) => lineClue(cells.slice(r * n, r * n + n).map((v) => v === 1)).join() === clue.join());
  }, [cells, q, n]);
  const doneCols = useMemo(() => {
    if (!q) return [];
    return q.cols.map((clue, c) => lineClue(Array.from({ length: n }, (_, r) => cells[r * n + c] === 1)).join() === clue.join());
  }, [cells, q, n]);
  if (phase === "setup") {
    return /* @__PURE__ */ jsx("div", { className: "min-h-screen bg-background text-foreground", children: /* @__PURE__ */ jsxs("div", { className: "mx-auto max-w-3xl px-4 py-6 md:py-10", children: [
      /* @__PURE__ */ jsx(GameTopBar, { title: "노노그램", setup: true }),
      /* @__PURE__ */ jsxs("div", { className: "mt-8 space-y-4", children: [
        /* @__PURE__ */ jsx(HowToPlay, { children: '줄 옆과 위에 적힌 숫자는 그 줄에서 칠해야 하는 칸이 몇 개씩 이어지는지 알려 줘요. 예를 들어 "3 1"은 3칸을 이어서 칠하고, 한 칸 이상 띄운 뒤 1칸을 칠한다는 뜻이에요. 힌트를 모두 맞추면 숨은 그림이 나타나요! 칠하지 않을 칸에는 X표를 해 두면 헷갈리지 않아요. 손가락으로 쭉 끌면 여러 칸을 한 번에 칠할 수 있어요.' }),
        /* @__PURE__ */ jsxs("div", { className: "rounded-2xl border border-border bg-card p-4 shadow-sm", children: [
          /* @__PURE__ */ jsx("p", { className: sectionLabelClass, children: "난이도 (판 크기)" }),
          /* @__PURE__ */ jsx("div", { className: "grid grid-cols-2 gap-2 sm:grid-cols-4", children: DIFFS.map((d) => /* @__PURE__ */ jsxs("button", { type: "button", onClick: () => setDiff(d.key), className: optionClass(diff === d.key), children: [
            d.label,
            /* @__PURE__ */ jsx("span", { className: "mt-0.5 block text-[11px] font-medium text-muted-foreground", children: d.desc })
          ] }, d.key)) }),
          /* @__PURE__ */ jsx("p", { className: "mt-2 text-xs text-muted-foreground", children: "입문과 보통에는 숨은 그림 문제가 나와요. 모든 문제는 힌트만 보고 끝까지 풀 수 있어요." })
        ] }),
        /* @__PURE__ */ jsx("div", { className: "rounded-2xl border border-border bg-card p-4 shadow-sm", children: /* @__PURE__ */ jsx(ToggleRow, { label: "틀린 칸 바로 알려 주기", desc: "칠하면 안 되는 칸을 칠하면 빨간색으로 보여 줘요.", checked: showMistakes, onChange: setShowMistakes }) }),
        /* @__PURE__ */ jsx(StartButton, { onClick: newPuzzle })
      ] })
    ] }) });
  }
  if (!q) return null;
  const maxR = Math.max(...q.rows.map((r) => r.length));
  const maxC = Math.max(...q.cols.map((c) => c.length));
  const NW = 6.6;
  const NH = 8;
  const left = maxR * NW + 4;
  const top = maxC * NH + 4;
  const W = left + n * U + 1.5;
  const H = top + n * U + 1.5;
  const fR = focus >= 0 && !won ? Math.floor(focus / n) : -1;
  const fC = focus >= 0 && !won ? focus % n : -1;
  const ink = won ? q.color : "currentColor";
  const diffLabel = DIFFS.find((d) => d.key === diff);
  return /* @__PURE__ */ jsx("div", { className: "min-h-screen bg-background text-foreground", children: /* @__PURE__ */ jsxs("div", { className: "mx-auto max-w-6xl px-4 py-6", children: [
    /* @__PURE__ */ jsx("div", { className: "mb-5", children: /* @__PURE__ */ jsx(GameTopBar, { title: "노노그램", onBack: () => setPhase("setup"), subtitle: `${diffLabel?.label} · ${diffLabel?.desc}` }) }),
    /* @__PURE__ */ jsxs("div", { className: "grid items-start gap-5 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]", children: [
      /* @__PURE__ */ jsx("div", { className: "mx-auto w-full max-w-[680px] rounded-2xl border border-border bg-card p-2 shadow-sm sm:p-4", children: /* @__PURE__ */ jsxs(
        "svg",
        {
          viewBox: `-1 -1 ${W + 1} ${H + 1}`,
          className: "block w-full select-none text-foreground",
          style: { touchAction: "none" },
          onPointerDown: onDown,
          onPointerMove: onMove,
          onPointerUp: onUp,
          onPointerCancel: onUp,
          onPointerLeave: () => !drag.current && setFocus(-1),
          onContextMenu: (e) => e.preventDefault(),
          children: [
            Array.from({ length: n }, (_, r) => /* @__PURE__ */ jsx("rect", { x: 0, y: top + r * U, width: left - 1, height: U, fill: r === fR ? "#f59e0b" : "currentColor", fillOpacity: r === fR ? 0.22 : r % 2 ? 0.05 : 0 }, "rb" + r)),
            Array.from({ length: n }, (_, c) => /* @__PURE__ */ jsx("rect", { x: left + c * U, y: 0, width: U, height: top - 1, fill: c === fC ? "#f59e0b" : "currentColor", fillOpacity: c === fC ? 0.22 : c % 2 ? 0.05 : 0 }, "cb" + c)),
            q.rows.map(
              (clue, r) => clue.map((v, k) => /* @__PURE__ */ jsx(
                "text",
                {
                  x: left - 3 - (clue.length - 1 - k) * NW,
                  y: top + r * U + U * 0.72,
                  textAnchor: "end",
                  fontSize: 6.2,
                  fontWeight: 800,
                  fill: "currentColor",
                  fillOpacity: doneRows[r] ? 0.3 : 1,
                  children: v
                },
                `r${r}-${k}`
              ))
            ),
            q.cols.map(
              (clue, c) => clue.map((v, k) => /* @__PURE__ */ jsx(
                "text",
                {
                  x: left + c * U + U / 2,
                  y: top - 3 - (clue.length - 1 - k) * NH,
                  textAnchor: "middle",
                  fontSize: 6.2,
                  fontWeight: 800,
                  fill: "currentColor",
                  fillOpacity: doneCols[c] ? 0.3 : 1,
                  children: v
                },
                `c${c}-${k}`
              ))
            ),
            cells.map((v, i) => {
              const r = Math.floor(i / n);
              const c = i % n;
              const x = left + c * U;
              const y = top + r * U;
              const bad = showMistakes && v === 1 && !q.solution[r][c];
              const hl = !won && (r === fR || c === fC) && v === 0;
              return /* @__PURE__ */ jsxs("g", { children: [
                /* @__PURE__ */ jsx(
                  "rect",
                  {
                    "data-i": i,
                    x,
                    y,
                    width: U,
                    height: U,
                    fill: v === 1 ? bad ? "#ef4444" : ink : hl ? "#f59e0b" : "transparent",
                    fillOpacity: v === 1 ? 1 : hl ? 0.1 : 0,
                    stroke: v === 1 ? bad ? "#ef4444" : ink : "none",
                    strokeWidth: 0.35,
                    style: { cursor: won ? "default" : "pointer", transition: won ? "fill 0.5s, stroke 0.5s" : void 0 }
                  }
                ),
                v === 2 && !won && /* @__PURE__ */ jsx("path", { d: `M${x + 2.8} ${y + 2.8}L${x + U - 2.8} ${y + U - 2.8}M${x + U - 2.8} ${y + 2.8}L${x + 2.8} ${y + U - 2.8}`, stroke: "currentColor", strokeOpacity: 0.45, strokeWidth: 1.1, strokeLinecap: "round", pointerEvents: "none" })
              ] }, i);
            }),
            !won && Array.from({ length: n + 1 }, (_, k) => {
              const thick = k % 5 === 0 || k === n;
              return /* @__PURE__ */ jsxs("g", { pointerEvents: "none", stroke: "currentColor", strokeOpacity: thick ? 0.85 : 0.22, strokeWidth: thick ? 0.9 : 0.4, children: [
                /* @__PURE__ */ jsx("line", { x1: left + k * U, y1: top, x2: left + k * U, y2: top + n * U }),
                /* @__PURE__ */ jsx("line", { x1: left, y1: top + k * U, x2: left + n * U, y2: top + k * U })
              ] }, "g" + k);
            }),
            won && /* @__PURE__ */ jsx("rect", { x: left, y: top, width: n * U, height: n * U, fill: "none", stroke: q.color, strokeWidth: 1, pointerEvents: "none" })
          ]
        }
      ) }),
      /* @__PURE__ */ jsxs("div", { className: "mx-auto w-full max-w-[600px] space-y-4", children: [
        /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between rounded-2xl border border-border bg-card px-4 py-3 shadow-sm", children: [
          /* @__PURE__ */ jsx("span", { className: "text-sm font-bold text-muted-foreground", children: "걸린 시간" }),
          /* @__PURE__ */ jsx("span", { className: "text-2xl font-black tabular-nums", children: fmtTime(elapsed) }),
          /* @__PURE__ */ jsxs("span", { className: "text-sm font-bold text-muted-foreground", children: [
            "힌트 ",
            hints,
            "번"
          ] })
        ] }),
        won ? /* @__PURE__ */ jsxs("div", { className: "space-y-3 rounded-2xl border-2 p-5 text-center shadow-sm", style: { borderColor: q.color, background: `color-mix(in oklab, ${q.color} 12%, transparent)` }, children: [
          /* @__PURE__ */ jsx("p", { className: "text-3xl font-black", style: { color: q.color }, children: revealed ? "정답이에요 👀" : "완성! 🎉" }),
          q.name && /* @__PURE__ */ jsxs("p", { className: "text-xl font-extrabold", children: [
            "숨은 그림은 「",
            q.name,
            "」"
          ] }),
          /* @__PURE__ */ jsx("p", { className: "font-bold", children: revealed ? "다음엔 끝까지 도전해 봐요!" : `${fmtTime(elapsed)} 걸렸어요${hints ? ` · 힌트 ${hints}번` : " · 힌트 없이!"}` }),
          /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-2 gap-2", children: [
            /* @__PURE__ */ jsx("button", { type: "button", onClick: () => setPhase("setup"), className: "cursor-pointer rounded-xl border border-border bg-background px-3 py-3 font-bold shadow-sm transition-all hover:scale-[1.02] hover:shadow-lg", children: "설정 바꾸기" }),
            /* @__PURE__ */ jsx("button", { type: "button", onClick: newPuzzle, className: "cursor-pointer rounded-xl bg-primary px-3 py-3 font-extrabold text-primary-foreground shadow-sm transition-all hover:scale-[1.02] hover:shadow-lg", children: "새 문제" })
          ] })
        ] }) : /* @__PURE__ */ jsxs(Fragment, { children: [
          /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-2 gap-2", children: [
            /* @__PURE__ */ jsxs(
              "button",
              {
                type: "button",
                onClick: () => setTool(1),
                className: "flex cursor-pointer items-center justify-center gap-2 rounded-2xl border-2 py-4 text-lg font-black shadow-sm transition-all hover:-translate-y-0.5 " + (tool === 1 ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background"),
                children: [
                  /* @__PURE__ */ jsx(Square, { className: "h-6 w-6", fill: "currentColor" }),
                  " 칠하기"
                ]
              }
            ),
            /* @__PURE__ */ jsxs(
              "button",
              {
                type: "button",
                onClick: () => setTool(2),
                className: "flex cursor-pointer items-center justify-center gap-2 rounded-2xl border-2 py-4 text-lg font-black shadow-sm transition-all hover:-translate-y-0.5 " + (tool === 2 ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background"),
                children: [
                  /* @__PURE__ */ jsx(X, { className: "h-6 w-6", strokeWidth: 3 }),
                  " X 표시"
                ]
              }
            )
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-3 gap-2", children: [
            /* @__PURE__ */ jsx(ToolBtn, { onClick: undo, icon: /* @__PURE__ */ jsx(Undo2, { className: "h-5 w-5" }), label: "되돌리기" }),
            /* @__PURE__ */ jsx(ToolBtn, { onClick: hint, icon: /* @__PURE__ */ jsx(Lightbulb, { className: "h-5 w-5" }), label: "힌트" }),
            /* @__PURE__ */ jsx(ToolBtn, { onClick: restart, icon: /* @__PURE__ */ jsx(RotateCcw, { className: "h-5 w-5" }), label: "처음부터" })
          ] }),
          /* @__PURE__ */ jsx(
            RevealButton,
            {
              onReveal: () => {
                setCells(q.solution.flat().map((v) => v ? 1 : 0));
                setRevealed(true);
                setWon(true);
              }
            }
          ),
          /* @__PURE__ */ jsx("p", { className: "text-center text-xs text-muted-foreground", children: "다 맞춘 줄의 숫자는 흐려져요. 칠한 칸을 다시 누르면 지워져요. (마우스 오른쪽 단추: X 표시)" })
        ] })
      ] })
    ] })
  ] }) });
}
