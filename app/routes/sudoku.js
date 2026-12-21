import { Fragment, jsx, jsxs } from "../../vendor/react.js";
import { createFileRoute } from "../shims/router.js";
import { useCallback, useEffect, useMemo, useRef, useState } from "../../vendor/react.js";
import { Eraser, Lightbulb, PenLine, RotateCcw, Undo2 } from "../shims/lucide.js";
import { GameTopBar } from "../components/GameTopBar.js";
import { HowToPlay } from "../components/HowToPlay.js";
import { RevealButton, ToolBtn, fmtTime } from "../components/PuzzleTools.js";
import { StartButton, ToggleRow, optionClass, sectionLabelClass } from "../components/SetupUI.js";
import { playClear, playWrong } from "../lib/sfx.js";
import { BOX, DIFFS, makePuzzle } from "../lib/sudoku.js";
export const Route = createFileRoute("/sudoku")({
  head: () => ({
    meta: [
      { title: "스도쿠 — 두뇌 활동 게임" },
      { name: "description", content: "가로줄, 세로줄, 굵은 상자 안에 숫자가 한 번씩만 들어가도록 빈칸을 채우는 퍼즐. 4×4부터 9×9까지." },
      { property: "og:title", content: "스도쿠 — 두뇌 활동 게임" },
      { property: "og:type", content: "website" }
    ]
  }),
  component: SudokuGame
});
const SIZES = [
  { n: 4, label: "4×4", desc: "1~4, 처음 해 보는 친구" },
  { n: 6, label: "6×6", desc: "1~6, 조금 익숙해지면" },
  { n: 9, label: "9×9", desc: "1~9, 정식 스도쿠" }
];
function SudokuGame() {
  const [phase, setPhase] = useState("setup");
  const [size, setSize] = useState(4);
  const [diff, setDiff] = useState("easy");
  const [showMistakes, setShowMistakes] = useState(true);
  const [given, setGiven] = useState([]);
  const [solution, setSolution] = useState([]);
  const [cells, setCells] = useState([]);
  const [notes, setNotes] = useState([]);
  const [sel, setSel] = useState(-1);
  const [noteMode, setNoteMode] = useState(false);
  const [hints, setHints] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [won, setWon] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const history = useRef([]);
  const startAt = useRef(0);
  const n = size;
  const [bh, bw] = BOX[n];
  const newPuzzle = useCallback(() => {
    const p = makePuzzle(size, diff);
    setGiven(p.puzzle);
    setSolution(p.solution);
    setCells(p.puzzle.slice());
    setNotes(Array(size * size).fill(0));
    setSel(-1);
    setNoteMode(false);
    setHints(0);
    setElapsed(0);
    setWon(false);
    setRevealed(false);
    history.current = [];
    startAt.current = Date.now();
    setPhase("playing");
  }, [size, diff]);
  useEffect(() => {
    if (phase !== "playing" || won) return;
    const id = window.setInterval(() => setElapsed(Math.floor((Date.now() - startAt.current) / 1e3)), 500);
    return () => window.clearInterval(id);
  }, [phase, won]);
  const snapshot = () => history.current.push({ cells: cells.slice(), notes: notes.slice() });
  const finishIfDone = (next) => {
    if (next.every((v, i) => v === solution[i])) {
      setWon(true);
      setSel(-1);
      setElapsed(Math.floor((Date.now() - startAt.current) / 1e3));
      playClear();
    }
  };
  const input = (v) => {
    if (won || sel < 0 || given[sel]) return;
    snapshot();
    if (noteMode && v > 0) {
      if (cells[sel]) return;
      setNotes((ns) => ns.map((m, i) => i === sel ? m ^ 1 << v : m));
      return;
    }
    const next = cells.slice();
    next[sel] = next[sel] === v ? 0 : v;
    setCells(next);
    if (v > 0) {
      const r = Math.floor(sel / n);
      const c = sel % n;
      setNotes(
        (ns) => ns.map((m, i) => {
          if (i === sel) return 0;
          const rr = Math.floor(i / n);
          const cc = i % n;
          const peer = rr === r || cc === c || Math.floor(rr / bh) === Math.floor(r / bh) && Math.floor(cc / bw) === Math.floor(c / bw);
          return peer ? m & ~(1 << v) : m;
        })
      );
      if (showMistakes && next[sel] && next[sel] !== solution[sel]) playWrong();
    }
    finishIfDone(next);
  };
  const undo = () => {
    const s = history.current.pop();
    if (!s || won) return;
    setCells(s.cells);
    setNotes(s.notes);
  };
  const hint = () => {
    if (won) return;
    let i = sel >= 0 && !given[sel] && cells[sel] !== solution[sel] ? sel : -1;
    if (i < 0) {
      const wrong = cells.map((v, k) => v !== solution[k] ? k : -1).filter((k) => k >= 0);
      if (!wrong.length) return;
      i = wrong[Math.floor(Math.random() * wrong.length)];
    }
    snapshot();
    const next = cells.slice();
    next[i] = solution[i];
    setCells(next);
    setNotes((ns) => ns.map((m, k) => k === i ? 0 : m));
    setSel(i);
    setHints((h) => h + 1);
    finishIfDone(next);
  };
  const restart = () => {
    snapshot();
    setCells(given.slice());
    setNotes(Array(n * n).fill(0));
  };
  useEffect(() => {
    if (phase !== "playing") return;
    const onKey = (e) => {
      if (e.target instanceof HTMLInputElement) return;
      const d = parseInt(e.key, 10);
      if (d >= 1 && d <= n) return input(d);
      if (e.key === "Backspace" || e.key === "Delete" || e.key === "0") return input(0);
      if (e.key === "n" || e.key === "N") return setNoteMode((m) => !m);
      const mv = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] };
      if (mv[e.key]) {
        e.preventDefault();
        const cur = sel < 0 ? 0 : sel;
        const r = Math.min(n - 1, Math.max(0, Math.floor(cur / n) + mv[e.key][0]));
        const c = Math.min(n - 1, Math.max(0, cur % n + mv[e.key][1]));
        setSel(r * n + c);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });
  const placedCount = useMemo(() => {
    const cnt = Array(n + 1).fill(0);
    cells.forEach((v, i) => v && v === solution[i] && cnt[v]++);
    return cnt;
  }, [cells, solution, n]);
  if (phase === "setup") {
    return /* @__PURE__ */ jsx("div", { className: "min-h-screen bg-background text-foreground", children: /* @__PURE__ */ jsxs("div", { className: "mx-auto max-w-3xl px-4 py-6 md:py-10", children: [
      /* @__PURE__ */ jsx(GameTopBar, { title: "스도쿠", setup: true }),
      /* @__PURE__ */ jsxs("div", { className: "mt-8 space-y-4", children: [
        /* @__PURE__ */ jsx(HowToPlay, { children: '빈칸에 숫자를 채우세요. 가로줄, 세로줄, 그리고 굵은 선으로 나뉜 상자 안에는 같은 숫자가 한 번씩만 들어가야 해요. 칸을 고른 뒤 아래 숫자 단추(또는 키보드)를 누르면 돼요. 헷갈리는 칸은 "메모"로 작게 적어 둘 수 있어요.' }),
        /* @__PURE__ */ jsxs("div", { className: "rounded-2xl border border-border bg-card p-4 shadow-sm", children: [
          /* @__PURE__ */ jsx("p", { className: sectionLabelClass, children: "판 크기" }),
          /* @__PURE__ */ jsx("div", { className: "grid grid-cols-3 gap-2", children: SIZES.map((s) => /* @__PURE__ */ jsxs("button", { type: "button", onClick: () => setSize(s.n), className: optionClass(size === s.n), children: [
            s.label,
            /* @__PURE__ */ jsx("span", { className: "mt-0.5 block text-[11px] font-medium text-muted-foreground", children: s.desc })
          ] }, s.n)) })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "rounded-2xl border border-border bg-card p-4 shadow-sm", children: [
          /* @__PURE__ */ jsx("p", { className: sectionLabelClass, children: "난이도" }),
          /* @__PURE__ */ jsx("div", { className: "grid grid-cols-2 gap-2 sm:grid-cols-4", children: DIFFS.map((d) => /* @__PURE__ */ jsx("button", { type: "button", onClick: () => setDiff(d.key), className: optionClass(diff === d.key), children: d.label }, d.key)) }),
          /* @__PURE__ */ jsx("p", { className: "mt-2 text-xs text-muted-foreground", children: "어려울수록 처음에 적혀 있는 숫자가 적어요. 모든 문제는 답이 하나뿐이에요." })
        ] }),
        /* @__PURE__ */ jsx("div", { className: "rounded-2xl border border-border bg-card p-4 shadow-sm", children: /* @__PURE__ */ jsx(ToggleRow, { label: "틀린 숫자 바로 알려 주기", desc: "정답과 다른 숫자를 넣으면 빨간색으로 보여 줘요.", checked: showMistakes, onChange: setShowMistakes }) }),
        /* @__PURE__ */ jsx(StartButton, { onClick: newPuzzle })
      ] })
    ] }) });
  }
  const selR = sel >= 0 ? Math.floor(sel / n) : -1;
  const selC = sel >= 0 ? sel % n : -1;
  const selV = sel >= 0 ? cells[sel] : 0;
  const sizeLabel = SIZES.find((s) => s.n === n)?.label;
  const diffLabel = DIFFS.find((d) => d.key === diff)?.label;
  return /* @__PURE__ */ jsx("div", { className: "min-h-screen bg-background text-foreground", children: /* @__PURE__ */ jsxs("div", { className: "mx-auto max-w-6xl px-4 py-6", children: [
    /* @__PURE__ */ jsx("div", { className: "mb-5", children: /* @__PURE__ */ jsx(GameTopBar, { title: "스도쿠", onBack: () => setPhase("setup"), subtitle: `${sizeLabel} · ${diffLabel}` }) }),
    /* @__PURE__ */ jsxs("div", { className: "grid items-start gap-5 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]", children: [
      /* @__PURE__ */ jsx("div", { className: "mx-auto w-full max-w-[600px]", style: { containerType: "inline-size" }, children: /* @__PURE__ */ jsx(
        "div",
        {
          className: "grid overflow-hidden rounded-2xl border-[3px] border-foreground/80 bg-card shadow-sm select-none",
          style: { gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` },
          children: cells.map((v, i) => {
            const r = Math.floor(i / n);
            const c = i % n;
            const fixed = given[i] !== 0;
            const peer = sel >= 0 && (r === selR || c === selC || Math.floor(r / bh) === Math.floor(selR / bh) && Math.floor(c / bw) === Math.floor(selC / bw));
            const same = selV && v === selV;
            const wrong = showMistakes && v && v !== solution[i];
            const bg = i === sel ? "bg-primary/30" : same ? "bg-amber-300/40" : peer ? "bg-primary/10" : "";
            return /* @__PURE__ */ jsx(
              "button",
              {
                type: "button",
                onClick: () => !won && setSel(i),
                "aria-label": `${r + 1}행 ${c + 1}열 ${v || "빈칸"}`,
                className: "relative flex aspect-square cursor-pointer items-center justify-center font-black tabular-nums transition-colors " + bg,
                style: {
                  fontSize: `${100 / n * 0.58}cqw`,
                  borderRight: c === n - 1 ? "none" : (c + 1) % bw === 0 ? "3px solid color-mix(in oklab, currentColor 80%, transparent)" : "1px solid color-mix(in oklab, currentColor 18%, transparent)",
                  borderBottom: r === n - 1 ? "none" : (r + 1) % bh === 0 ? "3px solid color-mix(in oklab, currentColor 80%, transparent)" : "1px solid color-mix(in oklab, currentColor 18%, transparent)"
                },
                children: v ? /* @__PURE__ */ jsx("span", { className: fixed ? "text-foreground" : wrong ? "text-destructive" : won && !revealed ? "text-success" : "text-primary", children: v }) : notes[i] ? /* @__PURE__ */ jsx(
                  "span",
                  {
                    className: "absolute inset-0 grid p-[6%] font-bold leading-none text-muted-foreground",
                    style: { gridTemplateColumns: `repeat(${bw}, 1fr)`, fontSize: `${100 / n * (n === 9 ? 0.2 : 0.22)}cqw` },
                    children: Array.from({ length: n }, (_, k) => /* @__PURE__ */ jsx("span", { className: "flex items-center justify-center", children: notes[i] & 1 << k + 1 ? k + 1 : "" }, k))
                  }
                ) : null
              },
              i
            );
          })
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
        won ? /* @__PURE__ */ jsxs("div", { className: "space-y-3 rounded-2xl border-2 p-5 text-center shadow-sm " + (revealed ? "border-border bg-muted/40" : "border-success/50 bg-success/10"), children: [
          /* @__PURE__ */ jsx("p", { className: "text-3xl font-black " + (revealed ? "text-foreground" : "text-success"), children: revealed ? "정답이에요 👀" : "완성! 🎉" }),
          /* @__PURE__ */ jsx("p", { className: "font-bold", children: revealed ? "파란 숫자가 정답으로 채운 칸이에요. 다음엔 끝까지 도전해 봐요!" : `${fmtTime(elapsed)} 걸렸어요${hints ? ` · 힌트 ${hints}번` : " · 힌트 없이!"}` }),
          /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-2 gap-2", children: [
            /* @__PURE__ */ jsx("button", { type: "button", onClick: () => setPhase("setup"), className: "cursor-pointer rounded-xl border border-border bg-background px-3 py-3 font-bold shadow-sm transition-all hover:scale-[1.02] hover:shadow-lg", children: "설정 바꾸기" }),
            /* @__PURE__ */ jsx("button", { type: "button", onClick: newPuzzle, className: "cursor-pointer rounded-xl bg-primary px-3 py-3 font-extrabold text-primary-foreground shadow-sm transition-all hover:scale-[1.02] hover:shadow-lg", children: "새 문제" })
          ] })
        ] }) : /* @__PURE__ */ jsxs(Fragment, { children: [
          /* @__PURE__ */ jsx("div", { className: "grid gap-2 " + (n === 9 ? "grid-cols-5 sm:grid-cols-9 lg:grid-cols-5" : n === 6 ? "grid-cols-6 lg:grid-cols-3" : "grid-cols-4 lg:grid-cols-2"), children: Array.from({ length: n }, (_, k) => k + 1).map((d) => {
            const full = placedCount[d] >= n;
            return /* @__PURE__ */ jsx(
              "button",
              {
                type: "button",
                onClick: () => input(d),
                disabled: full && !noteMode,
                className: "aspect-square cursor-pointer rounded-xl border-2 text-3xl font-black tabular-nums shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-lg active:scale-95 disabled:cursor-default disabled:opacity-30 disabled:hover:translate-y-0 sm:text-4xl " + (noteMode ? "border-amber-400/70 bg-amber-100/60 text-amber-800 dark:bg-amber-400/10 dark:text-amber-200" : "border-primary/40 bg-primary/10"),
                children: d
              },
              d
            );
          }) }),
          /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-4 gap-2", children: [
            /* @__PURE__ */ jsx(ToolBtn, { onClick: () => input(0), icon: /* @__PURE__ */ jsx(Eraser, { className: "h-5 w-5" }), label: "지우기" }),
            /* @__PURE__ */ jsx(ToolBtn, { onClick: () => setNoteMode((m) => !m), icon: /* @__PURE__ */ jsx(PenLine, { className: "h-5 w-5" }), label: noteMode ? "메모 켬" : "메모", active: noteMode }),
            /* @__PURE__ */ jsx(ToolBtn, { onClick: undo, icon: /* @__PURE__ */ jsx(Undo2, { className: "h-5 w-5" }), label: "되돌리기" }),
            /* @__PURE__ */ jsx(ToolBtn, { onClick: hint, icon: /* @__PURE__ */ jsx(Lightbulb, { className: "h-5 w-5" }), label: "힌트" })
          ] }),
          /* @__PURE__ */ jsxs("button", { type: "button", onClick: restart, className: "inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-border bg-background px-3 py-2.5 text-sm font-bold text-muted-foreground shadow-sm transition-all hover:scale-[1.01] hover:shadow-md", children: [
            /* @__PURE__ */ jsx(RotateCcw, { className: "h-4 w-4" }),
            " 처음 상태로"
          ] }),
          /* @__PURE__ */ jsx(
            RevealButton,
            {
              onReveal: () => {
                setCells(solution.slice());
                setNotes(Array(n * n).fill(0));
                setRevealed(true);
                setWon(true);
                setSel(-1);
              }
            }
          ),
          /* @__PURE__ */ jsx("p", { className: "text-center text-xs text-muted-foreground", children: "칸을 누르고 숫자를 고르세요. 메모를 켜면 작은 숫자로 적어 둘 수 있어요. (키보드: 숫자·화살표·N)" })
        ] })
      ] })
    ] })
  ] }) });
}
