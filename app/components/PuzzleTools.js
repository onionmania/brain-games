import { jsx, jsxs } from "../../vendor/react.js";
import { useEffect, useState } from "../../vendor/react.js";
import { Eye } from "../shims/lucide.js";
export const fmtTime = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
export function ToolBtn({ onClick, icon, label, active }) {
  return /* @__PURE__ */ jsxs(
    "button",
    {
      type: "button",
      onClick,
      className: "flex cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border px-1 py-2.5 text-xs font-bold shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md sm:text-sm " + (active ? "border-amber-400 bg-amber-300/40 text-amber-900 dark:text-amber-100" : "border-border bg-background"),
      children: [
        icon,
        label
      ]
    }
  );
}
export function RevealButton({ onReveal }) {
  const [armed, setArmed] = useState(false);
  useEffect(() => {
    if (!armed) return;
    const id = window.setTimeout(() => setArmed(false), 3e3);
    return () => window.clearTimeout(id);
  }, [armed]);
  return /* @__PURE__ */ jsxs(
    "button",
    {
      type: "button",
      onClick: () => armed ? (setArmed(false), onReveal()) : setArmed(true),
      className: "inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border px-3 py-2.5 text-sm font-bold shadow-sm transition-all hover:scale-[1.01] hover:shadow-md " + (armed ? "border-destructive bg-destructive/10 text-destructive" : "border-border bg-background text-muted-foreground"),
      children: [
        /* @__PURE__ */ jsx(Eye, { className: "h-4 w-4" }),
        " ",
        armed ? "정말 볼까요? 한 번 더 누르세요" : "정답 보기"
      ]
    }
  );
}
