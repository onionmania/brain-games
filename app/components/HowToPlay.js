import { Fragment, jsx, jsxs } from "../../vendor/react.js";
import { Sparkles } from "../shims/lucide.js";
import { RuleDemo } from "./RuleDemo.js";
export function HowToPlay({ children, demo }) {
  return /* @__PURE__ */ jsxs("div", { className: "rounded-xl border border-accent/40 bg-accent/10 p-4 text-sm leading-relaxed text-foreground", children: [
    /* @__PURE__ */ jsxs("div", { className: "mb-1.5 flex items-center gap-1.5 font-bold text-accent", children: [
      /* @__PURE__ */ jsx(Sparkles, { className: "h-4 w-4" }),
      " 게임 방법"
    ] }),
    demo ? /* @__PURE__ */ jsxs(Fragment, { children: [
      /* @__PURE__ */ jsx(RuleDemo, { def: demo }),
      /* @__PURE__ */ jsxs("details", { className: "group mt-3 rounded-lg border border-border/70 bg-background/40 px-3 py-2", children: [
        /* @__PURE__ */ jsx("summary", { className: "cursor-pointer select-none text-xs font-bold text-muted-foreground", children: "글로 읽기" }),
        /* @__PURE__ */ jsx("div", { className: "mt-1.5 text-foreground/90", children })
      ] })
    ] }) : /* @__PURE__ */ jsx("div", { className: "text-foreground/90", children })
  ] });
}
