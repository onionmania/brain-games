import { jsx, jsxs } from "../../vendor/react.js";
import { Progress } from "./ui/progress.js";
export function CrossmathStats({ solved, failed, hints }) {
  const attempts = solved + failed;
  const accuracy = attempts ? Math.round(solved / attempts * 100) : 0;
  return /* @__PURE__ */ jsxs("section", { className: "space-y-2 border-y border-border py-4", "aria-label": "내 기록", children: [
    /* @__PURE__ */ jsx("h3", { className: "text-sm font-bold uppercase tracking-wider text-muted-foreground", children: "내 기록" }),
    /* @__PURE__ */ jsxs("div", { className: "relative", children: [
      /* @__PURE__ */ jsx(Progress, { value: accuracy, "aria-label": "정답률", className: "h-7 rounded-full" }),
      /* @__PURE__ */ jsxs(
        "p",
        {
          className: "absolute inset-0 flex items-center justify-center text-sm font-bold text-white",
          style: { textShadow: "0 1px 2px rgb(0 0 0 / 0.55)" },
          children: [
            "정답률: ",
            accuracy,
            "%"
          ]
        }
      )
    ] }),
    /* @__PURE__ */ jsxs("p", { className: "text-sm font-medium tabular-nums text-muted-foreground", children: [
      "💡 힌트 사용: ",
      hints,
      "개"
    ] })
  ] });
}
