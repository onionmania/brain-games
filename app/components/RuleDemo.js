import { jsx, jsxs } from "../../vendor/react.js";
import { Component, useEffect, useRef, useState } from "../../vendor/react.js";
import { ChevronLeft, ChevronRight, Maximize2, Pause, Play, X } from "../shims/lucide.js";
const INLINE_MAX_H = 300;
class DemoGuard extends Component {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(err) {
    console.error("[RuleDemo]", err);
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}
function useDemoClock(def, running) {
  const [pos, setPos] = useState({ step: 0, t: 0 });
  const steps = def.steps;
  useEffect(() => {
    if (!running) return;
    let last = performance.now();
    let id = 0;
    const frame = (now) => {
      const dt = Math.max(0, Math.min(100, now - last));
      last = now;
      setPos((p) => {
        let { step, t } = p;
        t += dt;
        if (t >= steps[step].ms) {
          step = (step + 1) % steps.length;
          t = 0;
        }
        return { step, t };
      });
      id = requestAnimationFrame(frame);
    };
    id = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(id);
  }, [running, steps]);
  return [pos, setPos];
}
export function RuleDemo({ def }) {
  return /* @__PURE__ */ jsx(DemoGuard, { children: /* @__PURE__ */ jsx(RuleDemoInner, { def }) });
}
function RuleDemoInner({ def }) {
  const hostRef = useRef(null);
  const [playing, setPlaying] = useState(true);
  const [onScreen, setOnScreen] = useState(true);
  const [pageVisible, setPageVisible] = useState(true);
  const [big, setBig] = useState(false);
  useEffect(() => {
    const el = hostRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([e]) => setOnScreen(e.isIntersecting), { threshold: 0.05 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    const on = () => setPageVisible(document.visibilityState !== "hidden");
    document.addEventListener("visibilitychange", on);
    return () => document.removeEventListener("visibilitychange", on);
  }, []);
  useEffect(() => {
    if (!big) return;
    const onKey = (e) => {
      if (e.key === "Escape") setBig(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [big]);
  const [pos, setPos] = useDemoClock(def, playing && pageVisible && (onScreen || big));
  const n = def.steps.length;
  const go = (step) => setPos({ step: (step + n) % n, t: 0 });
  const aspect = def.aspect ?? 16 / 9;
  const bigW = `min(calc(96vw - 2rem), calc((88dvh - 190px) * ${aspect}))`;
  const stage = (isBig) => /* @__PURE__ */ jsx(
    "div",
    {
      className: "relative mx-auto overflow-hidden rounded-xl border border-border bg-background/70",
      style: {
        aspectRatio: String(aspect),
        width: isBig ? "100%" : `min(100%, ${Math.round(INLINE_MAX_H * aspect)}px)`
      },
      children: def.render({ step: pos.step, t: pos.t, big: isBig })
    }
  );
  const progress = Math.min(1, pos.t / def.steps[pos.step].ms);
  const controls = (isBig) => {
    const btn = "inline-flex cursor-pointer items-center justify-center rounded-full border border-border bg-card text-foreground transition hover:bg-muted active:scale-95 " + (isBig ? "h-12 w-12" : "h-9 w-9");
    const ic = isBig ? "h-6 w-6" : "h-4 w-4";
    return /* @__PURE__ */ jsxs("div", { className: "mt-2 flex items-center gap-2", children: [
      /* @__PURE__ */ jsx("button", { type: "button", className: btn, onClick: () => go(pos.step - 1), "aria-label": "이전 장면", children: /* @__PURE__ */ jsx(ChevronLeft, { className: ic }) }),
      /* @__PURE__ */ jsx("button", { type: "button", className: btn, onClick: () => setPlaying((p) => !p), "aria-label": playing ? "멈춤" : "재생", children: playing ? /* @__PURE__ */ jsx(Pause, { className: ic }) : /* @__PURE__ */ jsx(Play, { className: ic }) }),
      /* @__PURE__ */ jsx("button", { type: "button", className: btn, onClick: () => go(pos.step + 1), "aria-label": "다음 장면", children: /* @__PURE__ */ jsx(ChevronRight, { className: ic }) }),
      /* @__PURE__ */ jsx("div", { className: "flex flex-1 items-center justify-center gap-1.5", children: def.steps.map((_, i) => /* @__PURE__ */ jsx(
        "button",
        {
          type: "button",
          onClick: () => go(i),
          "aria-label": `${i + 1}번째 장면`,
          className: "relative h-2 cursor-pointer overflow-hidden rounded-full bg-muted-foreground/25 transition-all",
          style: { width: i === pos.step ? isBig ? 56 : 36 : isBig ? 14 : 10 },
          children: /* @__PURE__ */ jsx(
            "span",
            {
              className: "absolute inset-y-0 left-0 rounded-full bg-accent",
              style: { width: i < pos.step ? "100%" : i === pos.step ? `${progress * 100}%` : "0%" }
            }
          )
        },
        i
      )) }),
      isBig ? /* @__PURE__ */ jsx("button", { type: "button", className: btn, onClick: () => setBig(false), "aria-label": "닫기", children: /* @__PURE__ */ jsx(X, { className: ic }) }) : /* @__PURE__ */ jsx("button", { type: "button", className: btn, onClick: () => setBig(true), "aria-label": "크게 보기", title: "크게 보기 (TV·전자칠판용)", children: /* @__PURE__ */ jsx(Maximize2, { className: ic }) })
    ] });
  };
  const caption = (isBig) => /* @__PURE__ */ jsxs("div", { className: "mt-2 flex items-start gap-2 " + (isBig ? "min-h-[4.5rem]" : "min-h-[2.75rem]"), children: [
    /* @__PURE__ */ jsxs(
      "span",
      {
        className: "mt-0.5 shrink-0 rounded-full bg-accent font-black text-accent-foreground " + (isBig ? "px-3 py-1 text-lg" : "px-2 py-0.5 text-xs"),
        children: [
          pos.step + 1,
          "/",
          n
        ]
      }
    ),
    /* @__PURE__ */ jsx("p", { className: "animate-in fade-in font-semibold leading-snug text-foreground " + (isBig ? "text-2xl md:text-3xl" : "text-[15px]"), children: def.steps[pos.step].caption }, pos.step)
  ] });
  return /* @__PURE__ */ jsxs("div", { ref: hostRef, children: [
    big ? /* @__PURE__ */ jsx(
      "div",
      {
        className: "flex items-center justify-center rounded-xl border border-dashed border-border text-sm text-muted-foreground",
        style: { aspectRatio: String(aspect), width: `min(100%, ${Math.round(INLINE_MAX_H * aspect)}px)`, margin: "0 auto" },
        children: "크게 보는 중…"
      }
    ) : stage(false),
    caption(false),
    controls(false),
    big && /* @__PURE__ */ jsx(
      "div",
      {
        className: "fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3",
        onClick: (e) => {
          if (e.target === e.currentTarget) setBig(false);
        },
        role: "dialog",
        "aria-modal": "true",
        "aria-label": "게임 방법 크게 보기",
        children: /* @__PURE__ */ jsxs("div", { className: "rounded-2xl border border-border bg-card p-4 shadow-2xl", style: { width: `calc(${bigW} + 2rem)` }, children: [
          stage(true),
          caption(true),
          controls(true)
        ] })
      }
    )
  ] });
}
