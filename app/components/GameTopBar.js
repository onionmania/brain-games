import { jsx, jsxs } from "../../vendor/react.js";
import { ChevronLeft } from "../shims/lucide.js";
import { HomeButton } from "./HomeButton.js";
import { GameTitleIcon } from "./GameIcons.js";
export function progressLabel(current, total, unit) {
  return Number.isFinite(total) && total > 0 ? `${current} / ${total} ${unit}` : `${current}번째 ${unit}`;
}
export function GameTopBar({
  title,
  onBack,
  right,
  subtitle,
  onEnd,
  setup = false
}) {
  const isSetup = setup || title.endsWith(" — 게임 설정");
  const displayTitle = isSetup ? title.replace(" — 게임 설정", "").replace(" (Crossmath)", "") : title;
  return /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2", children: [
    /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2", children: [
      /* @__PURE__ */ jsx(HomeButton, {}),
      onBack && /* @__PURE__ */ jsxs(
        "button",
        {
          onClick: onBack,
          "aria-label": "설정으로",
          className: "inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-border bg-card px-3 py-2 text-sm font-medium transition-all hover:-translate-y-0.5 hover:border-primary/50 hover:bg-secondary hover:shadow-md",
          children: [
            /* @__PURE__ */ jsx(ChevronLeft, { className: "h-4 w-4" }),
            " ",
            /* @__PURE__ */ jsx("span", { className: "hidden sm:inline", children: "뒤로" })
          ]
        }
      )
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "min-w-0 text-center", children: [
      /* @__PURE__ */ jsxs("h1", { className: "flex items-center justify-center gap-2 text-lg font-bold md:text-2xl", children: [
        isSetup && /* @__PURE__ */ jsx(GameTitleIcon, { title: displayTitle, className: "h-7 w-7 shrink-0 text-foreground md:h-8 md:w-8" }),
        /* @__PURE__ */ jsx("span", { className: "min-w-0 break-keep", children: displayTitle })
      ] }),
      subtitle && /* @__PURE__ */ jsx("div", { className: "mt-0.5 text-xs text-muted-foreground", children: subtitle })
    ] }),
    /* @__PURE__ */ jsxs("div", { className: right || onEnd ? "col-span-3 flex flex-wrap items-center justify-end gap-2 text-right sm:col-span-1" : "w-[72px]", children: [
      right,
      onEnd && /* @__PURE__ */ jsx(
        "button",
        {
          onClick: onEnd,
          className: "inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-destructive/50 bg-destructive/10 px-3 py-2 text-sm font-bold text-destructive transition-all hover:-translate-y-0.5 hover:shadow-md",
          children: "게임 종료"
        }
      )
    ] })
  ] });
}
