import { jsxs } from "../../vendor/react.js";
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
