import { jsx, jsxs } from "../../vendor/react.js";
import { useCallback, useEffect, useRef, useState } from "../../vendor/react.js";
import { playCorrect, playWrong } from "../lib/sfx.js";
export const FEEDBACK_MS = 1400;
export function FeedbackCard({ flash }) {
  const color = flash.kind === "ok" ? "text-emerald-600" : flash.kind === "bad" ? "text-rose-600" : "text-sky-600";
  return /* @__PURE__ */ jsxs(
    "div",
    {
      role: "status",
      className: "animate-in fade-in zoom-in-95 rounded-3xl border border-white/50 bg-white/90 px-12 py-10 text-center shadow-[0_25px_80px_-10px_rgba(0,0,0,0.55)] md:px-16 md:py-12",
      style: { backdropFilter: "blur(14px) saturate(160%)" },
      children: [
        /* @__PURE__ */ jsx("div", { className: "text-5xl font-black tracking-tight text-slate-900 md:text-6xl", children: flash.title }),
        flash.sub && /* @__PURE__ */ jsx("div", { className: "mt-4 whitespace-pre-line text-2xl font-extrabold leading-[1.5] md:text-3xl " + color, children: flash.sub })
      ]
    }
  );
}
export function FeedbackPopup({ flash, fixed = false }) {
  if (!flash) return null;
  return /* @__PURE__ */ jsx("div", { className: (fixed ? "fixed" : "absolute") + " pointer-events-none inset-0 z-40 flex items-center justify-center px-4", children: /* @__PURE__ */ jsx(FeedbackCard, { flash }) });
}
export function useFeedback() {
  const [flash, setFlash] = useState(null);
  const timer = useRef(null);
  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);
  const show = useCallback((title, sub, kind, ms = FEEDBACK_MS) => {
    if (kind === "ok") playCorrect();
    else if (kind === "bad") playWrong();
    if (timer.current) clearTimeout(timer.current);
    setFlash({ title, sub, kind });
    timer.current = setTimeout(() => setFlash(null), ms);
  }, []);
  const clear = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    setFlash(null);
  }, []);
  return { flash, show, clear };
}
