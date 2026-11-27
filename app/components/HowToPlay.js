import { jsx, jsxs } from "../../vendor/react.js";
import { Sparkles } from "../shims/lucide.js";
export function HowToPlay({ children }) {
  return /* @__PURE__ */ jsxs("div", { className: "rounded-xl border border-accent/40 bg-accent/10 p-4 text-sm leading-relaxed text-foreground", children: [
    /* @__PURE__ */ jsxs("div", { className: "mb-1.5 flex items-center gap-1.5 font-bold text-accent", children: [
      /* @__PURE__ */ jsx(Sparkles, { className: "h-4 w-4" }),
      " 게임 방법"
    ] }),
    /* @__PURE__ */ jsx("div", { className: "text-foreground/90", children })
  ] });
}
