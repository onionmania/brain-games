import { Fragment, jsx, jsxs } from "../../vendor/react.js";
import { createFileRoute } from "../shims/router.js";
import { useCallback, useEffect, useRef, useState } from "../../vendor/react.js";
import { EyeOff, Heart } from "../shims/lucide.js";
import { GameTopBar } from "../components/GameTopBar.js";
import { HowToPlay } from "../components/HowToPlay.js";
import { StartButton, optionClass, sectionLabelClass } from "../components/SetupUI.js";
import { playClear, playCorrect, playWrong } from "../lib/sfx.js";
import { MAX_LEVEL, makeAnswer, makeChoices, makePlate } from "../lib/color-plate.js";
export const Route = createFileRoute("/color-plate")({
  head: () => ({
    meta: [
      { title: "숨은 숫자 — 두뇌 활동 게임" },
      { name: "description", content: "알록달록한 점 속에 숨은 숫자를 찾아요. 단계가 올라갈수록 색이 비슷해져요." },
      { property: "og:title", content: "숨은 숫자 — 두뇌 활동 게임" },
      { property: "og:type", content: "website" }
    ]
  }),
  component: ColorPlateGame
});
const STARTS = [1, 5, 10, 15];
const LIVES = 3;
function makeMask(text) {
  const S = 240;
  const cv = document.createElement("canvas");
  cv.width = S;
  cv.height = S;
  const g = cv.getContext("2d");
  g.fillStyle = "#000";
  g.textAlign = "center";
  g.textBaseline = "middle";
  let size = 170;
  const font = (s) => `900 ${s}px "Arial Black", "Pretendard", system-ui, sans-serif`;
  g.font = font(size);
  while (g.measureText(text).width > S * 0.72 && size > 60) g.font = font(size -= 6);
  g.fillText(text, S / 2, S / 2 + size * 0.04);
  const data = g.getImageData(0, 0, S, S).data;
  return (x, y) => {
    const px = Math.round((x * 0.5 + 0.5) * (S - 1));
    const py = Math.round((y * 0.5 + 0.5) * (S - 1));
    return data[(py * S + px) * 4 + 3] > 110;
  };
}
const hexMix = (a, b, t) => {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return `rgb(${pa.map((v, i) => Math.round(v + (pb[i] - v) * t)).join(",")})`;
};
function PlateCanvas({ plate, reveal }) {
  const ref = useRef(null);
  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const size = cv.clientWidth || 500;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = size * dpr;
    cv.height = size * dpr;
    const g = cv.getContext("2d");
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const R = size / 2;
    const base = plate.dots.map((d, i) => plate.colorOf(d, i));
    const pale = document.documentElement.classList.contains("dark") ? "#3a4150" : "#eceff3";
    const draw = (p) => {
      g.clearRect(0, 0, size, size);
      for (const inside of [false, true]) {
        plate.dots.forEach((d, i) => {
          if (d.inside !== inside) return;
          const k = inside ? 1 + 0.16 * p : 1 - 0.12 * p;
          const cx = R + d.x * R;
          const cy = R + d.y * R - (inside ? 3 * p : 0);
          g.beginPath();
          g.arc(cx, cy, d.r * R * k, 0, Math.PI * 2);
          if (inside && p > 0) {
            g.shadowColor = `rgba(0,0,0,${0.35 * p})`;
            g.shadowBlur = 6 * p;
            g.shadowOffsetY = 3 * p;
          } else {
            g.shadowColor = "transparent";
          }
          g.fillStyle = inside ? base[i] : p > 0 ? hexMix(base[i], pale, 0.88 * p) : base[i];
          g.fill();
        });
      }
      g.shadowColor = "transparent";
    };
    if (!reveal) {
      draw(0);
      return;
    }
    let raf = 0;
    const t0 = performance.now();
    const step = (now) => {
      const t = Math.min(1, (now - t0) / 800);
      draw(1 - (1 - t) ** 3);
      if (t < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [plate, reveal]);
  return /* @__PURE__ */ jsx("canvas", { ref, className: "block aspect-square w-full", "aria-label": "점으로 된 동그라미 그림" });
}
function ColorPlateGame() {
  const [phase, setPhase] = useState("setup");
  const [startLevel, setStartLevel] = useState(1);
  const [level, setLevel] = useState(1);
  const [lives, setLives] = useState(LIVES);
  const [best, setBest] = useState(0);
  const [plate, setPlate] = useState(null);
  const [choices, setChoices] = useState([]);
  const [fb, setFb] = useState(null);
  const [cleared, setCleared] = useState(false);
  const [onWrong, setOnWrong] = useState("retry");
  const [wrongPicks, setWrongPicks] = useState([]);
  const load = useCallback((lv) => {
    const ans = makeAnswer(lv, Math.random);
    setPlate(makePlate(lv, ans, makeMask(ans)));
    setChoices(makeChoices(ans));
    setFb(null);
    setWrongPicks([]);
  }, []);
  const start = () => {
    setLevel(startLevel);
    setLives(LIVES);
    setBest(startLevel - 1);
    setCleared(false);
    load(startLevel);
    setPhase("playing");
  };
  const pick = (v) => {
    if (!plate || fb) return;
    const ok = v === plate.answer;
    if (!ok && v !== null && onWrong === "retry" && lives > 1) {
      playWrong();
      setLives((l) => l - 1);
      setWrongPicks((w) => [...w, v]);
      return;
    }
    setFb({ ok, picked: v });
    if (ok) {
      setBest((b) => Math.max(b, level));
      if (level >= MAX_LEVEL) {
        playClear();
        setCleared(true);
      } else playCorrect();
    } else {
      playWrong();
      setLives((l) => l - 1);
    }
  };
  const next = () => {
    if (cleared || lives <= 0) {
      setPhase("result");
      return;
    }
    const nl = fb?.ok ? level + 1 : level;
    setLevel(nl);
    load(nl);
  };
  useEffect(() => {
    if (!fb?.ok || cleared) return;
    const id = window.setTimeout(next, 2300);
    return () => window.clearTimeout(id);
  });
  if (phase === "setup") {
    return /* @__PURE__ */ jsx("div", { className: "min-h-screen bg-background text-foreground", children: /* @__PURE__ */ jsxs("div", { className: "mx-auto max-w-3xl px-4 py-6 md:py-10", children: [
      /* @__PURE__ */ jsx(GameTopBar, { title: "숨은 숫자", setup: true }),
      /* @__PURE__ */ jsxs("div", { className: "mt-8 space-y-4", children: [
        /* @__PURE__ */ jsxs(HowToPlay, { children: [
          "알록달록한 점으로 된 동그라미 안에 숫자가 숨어 있어요. 어떤 숫자인지 찾아서 고르세요! 맞히면 다음 단계로 올라가요. 단계가 올라갈수록 숫자 색과 바탕 색이 점점 비슷해져서 찾기 어려워져요. 하트 ",
          LIVES,
          "개를 다 잃으면 끝나요. 몇 단계까지 갈 수 있을까요?"
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "rounded-2xl border border-border bg-card p-4 shadow-sm", children: [
          /* @__PURE__ */ jsx("p", { className: sectionLabelClass, children: "시작 단계" }),
          /* @__PURE__ */ jsx("div", { className: "grid grid-cols-4 gap-2", children: STARTS.map((s) => /* @__PURE__ */ jsxs("button", { type: "button", onClick: () => setStartLevel(s), className: optionClass(startLevel === s), children: [
            s,
            "단계",
            /* @__PURE__ */ jsx("span", { className: "mt-0.5 block text-[11px] font-medium text-muted-foreground", children: s === 1 ? "아주 쉬움" : s === 5 ? "쉬움" : s === 10 ? "어려움" : "아주 어려움" })
          ] }, s)) })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "rounded-2xl border border-border bg-card p-4 shadow-sm", children: [
          /* @__PURE__ */ jsx("p", { className: sectionLabelClass, children: "틀렸을 때" }),
          /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-2 gap-2", children: [
            /* @__PURE__ */ jsxs("button", { type: "button", onClick: () => setOnWrong("retry"), className: optionClass(onWrong === "retry"), children: [
              "다시 도전",
              /* @__PURE__ */ jsx("span", { className: "mt-0.5 block text-[11px] font-medium text-muted-foreground", children: "같은 그림에서 다시 찾기" })
            ] }),
            /* @__PURE__ */ jsxs("button", { type: "button", onClick: () => setOnWrong("reveal"), className: optionClass(onWrong === "reveal"), children: [
              "바로 정답 보기",
              /* @__PURE__ */ jsx("span", { className: "mt-0.5 block text-[11px] font-medium text-muted-foreground", children: "정답을 보여 주고 새 그림" })
            ] })
          ] }),
          /* @__PURE__ */ jsx("p", { className: "mt-2 text-xs text-muted-foreground", children: "어느 쪽이든 틀리면 하트가 하나 줄어요." })
        ] }),
        /* @__PURE__ */ jsx("p", { className: "rounded-xl bg-muted/50 px-4 py-3 text-xs leading-relaxed text-muted-foreground", children: "색 구분 놀이예요. 병원에서 하는 색각 검사가 아니에요. 화면 밝기나 기기에 따라 색이 다르게 보일 수 있어요." }),
        /* @__PURE__ */ jsx(StartButton, { onClick: start })
      ] })
    ] }) });
  }
  if (phase === "result") {
    return /* @__PURE__ */ jsx("div", { className: "min-h-screen bg-background text-foreground", children: /* @__PURE__ */ jsxs("div", { className: "mx-auto max-w-xl px-4 py-10", children: [
      /* @__PURE__ */ jsx(GameTopBar, { title: "숨은 숫자", onBack: () => setPhase("setup") }),
      /* @__PURE__ */ jsxs("div", { className: "mt-10 space-y-5 rounded-3xl border border-border bg-card p-8 text-center shadow-sm", children: [
        /* @__PURE__ */ jsx("p", { className: "text-5xl", children: cleared ? "🏆" : best >= 15 ? "🦅" : best >= 10 ? "👀" : "🌈" }),
        /* @__PURE__ */ jsx("p", { className: "text-3xl font-black", children: cleared ? "20단계 모두 성공!" : best > 0 ? `${best}단계까지 성공!` : "다시 도전해 봐요!" }),
        /* @__PURE__ */ jsx("p", { className: "font-bold text-muted-foreground", children: cleared ? "눈이 정말 날카로워요!" : best >= 15 ? "아주 어려운 단계까지 갔어요!" : best >= 10 ? "색을 잘 구분하네요!" : "점점 더 잘할 수 있어요!" }),
        /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-2 gap-2", children: [
          /* @__PURE__ */ jsx("button", { type: "button", onClick: () => setPhase("setup"), className: "cursor-pointer rounded-xl border border-border bg-background px-3 py-3 font-bold shadow-sm transition-all hover:scale-[1.02] hover:shadow-lg", children: "설정으로" }),
          /* @__PURE__ */ jsx("button", { type: "button", onClick: start, className: "cursor-pointer rounded-xl bg-primary px-3 py-3 font-extrabold text-primary-foreground shadow-sm transition-all hover:scale-[1.02] hover:shadow-lg", children: "다시 하기" })
        ] })
      ] })
    ] }) });
  }
  if (!plate) return null;
  const pct = level / MAX_LEVEL * 100;
  return /* @__PURE__ */ jsx("div", { className: "min-h-screen bg-background text-foreground", children: /* @__PURE__ */ jsxs("div", { className: "mx-auto max-w-6xl px-4 py-6", children: [
    /* @__PURE__ */ jsx("div", { className: "mb-5", children: /* @__PURE__ */ jsx(GameTopBar, { title: "숨은 숫자", onBack: () => setPhase("setup"), onEnd: () => setPhase("result") }) }),
    /* @__PURE__ */ jsxs("div", { className: "grid items-center gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]", children: [
      /* @__PURE__ */ jsx("div", { className: "mx-auto w-full max-w-[560px]", children: /* @__PURE__ */ jsx(PlateCanvas, { plate, reveal: !!fb }) }),
      /* @__PURE__ */ jsxs("div", { className: "mx-auto w-full max-w-[520px] space-y-4", children: [
        /* @__PURE__ */ jsxs("div", { className: "rounded-2xl border border-border bg-card p-4 shadow-sm", children: [
          /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between", children: [
            /* @__PURE__ */ jsxs("p", { className: "text-2xl font-black", children: [
              level,
              "단계 ",
              /* @__PURE__ */ jsxs("span", { className: "text-base font-bold text-muted-foreground", children: [
                "/ ",
                MAX_LEVEL
              ] })
            ] }),
            /* @__PURE__ */ jsx("div", { className: "flex gap-1", children: Array.from({ length: LIVES }, (_, i) => /* @__PURE__ */ jsx(Heart, { className: "h-7 w-7 " + (i < lives ? "text-red-500" : "text-muted-foreground/30"), fill: i < lives ? "currentColor" : "none" }, i)) })
          ] }),
          /* @__PURE__ */ jsx("div", { className: "mt-3 h-3 overflow-hidden rounded-full bg-muted", children: /* @__PURE__ */ jsx("div", { className: "h-full rounded-full bg-gradient-to-r from-emerald-400 via-amber-400 to-rose-500 transition-all", style: { width: `${pct}%` } }) })
        ] }),
        !fb ? /* @__PURE__ */ jsxs(Fragment, { children: [
          /* @__PURE__ */ jsx("p", { className: "text-center text-lg font-extrabold " + (wrongPicks.length ? "text-destructive" : ""), children: wrongPicks.length ? "아니에요! 다시 잘 찾아보세요 🔍" : "어떤 숫자가 보이나요?" }),
          /* @__PURE__ */ jsx("div", { className: "grid grid-cols-2 gap-3", children: choices.map((c) => /* @__PURE__ */ jsx(
            "button",
            {
              type: "button",
              onClick: () => pick(c),
              disabled: wrongPicks.includes(c),
              className: "cursor-pointer rounded-2xl border-2 border-primary/40 bg-primary/10 py-6 text-5xl font-black tabular-nums shadow-sm transition-all hover:-translate-y-0.5 hover:bg-primary/20 hover:shadow-lg active:scale-95 disabled:cursor-not-allowed disabled:border-destructive/30 disabled:bg-destructive/10 disabled:text-destructive/40 disabled:line-through disabled:hover:translate-y-0 sm:py-8",
              children: c
            },
            c
          )) }),
          /* @__PURE__ */ jsxs(
            "button",
            {
              type: "button",
              onClick: () => pick(null),
              className: "inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-border bg-background px-3 py-3 font-bold text-muted-foreground shadow-sm transition-all hover:scale-[1.01] hover:shadow-md",
              children: [
                /* @__PURE__ */ jsx(EyeOff, { className: "h-5 w-5" }),
                " 잘 안 보여요 (정답 보기)"
              ]
            }
          )
        ] }) : /* @__PURE__ */ jsxs("div", { className: "space-y-3 rounded-2xl border-2 p-5 text-center shadow-sm " + (fb.ok ? "border-success/50 bg-success/10" : "border-destructive/40 bg-destructive/10"), children: [
          /* @__PURE__ */ jsx("p", { className: "text-3xl font-black " + (fb.ok ? "text-success" : "text-destructive"), children: fb.ok ? cleared ? "20단계 모두 성공! 🏆" : "정답! 🎉" : fb.picked ? "아쉬워요!" : "괜찮아요!" }),
          /* @__PURE__ */ jsxs("p", { className: "text-xl font-extrabold", children: [
            "숨은 숫자는 ",
            /* @__PURE__ */ jsx("span", { className: "text-4xl tabular-nums", children: plate.answer })
          ] }),
          /* @__PURE__ */ jsx("p", { className: "text-sm font-bold text-muted-foreground", children: "바탕을 흐리게 했어요. 그림 속 숫자를 확인해 보세요!" }),
          fb.ok && !cleared && /* @__PURE__ */ jsxs("button", { type: "button", onClick: next, className: "w-full cursor-pointer rounded-xl bg-primary px-3 py-3 text-lg font-extrabold text-primary-foreground shadow-sm transition-all hover:scale-[1.02] hover:shadow-lg", children: [
            "다음 단계 (",
            level + 1,
            "단계) →"
          ] }),
          (!fb.ok || cleared) && /* @__PURE__ */ jsx("button", { type: "button", onClick: next, className: "w-full cursor-pointer rounded-xl bg-primary px-3 py-3 text-lg font-extrabold text-primary-foreground shadow-sm transition-all hover:scale-[1.02] hover:shadow-lg", children: cleared || lives <= 0 ? "결과 보기" : "같은 단계 다시 (새 그림)" })
        ] })
      ] })
    ] })
  ] }) });
}
