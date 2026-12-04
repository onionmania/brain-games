import { Fragment, jsx, jsxs } from "../../vendor/react.js";
import { Minus, Plus } from "../shims/lucide.js";
const MEDALS = ["🥇", "🥈", "🥉"];
export function ProgressChip({ children, className = "" }) {
  return /* @__PURE__ */ jsx("span", { className: `inline-flex shrink-0 items-center rounded-full border border-border bg-background/60 px-2.5 py-1 text-xs font-bold tabular-nums text-foreground ${className}`, children });
}
export function Scoreboard({
  scores,
  displayName,
  current = null,
  title = "순위표",
  progress,
  onSelect,
  onAdjust,
  dotColor
}) {
  const ranked = scores.map((score, player) => ({ player, score })).sort((a, b) => b.score - a.score || a.player - b.player);
  const allTied = ranked.every((r) => r.score === ranked[0]?.score);
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsxs("div", { className: "mb-3 flex items-center justify-between gap-2", children: [
      /* @__PURE__ */ jsx("h3", { className: "text-sm font-bold uppercase tracking-wider text-muted-foreground", children: title }),
      progress != null && progress !== "" && /* @__PURE__ */ jsx(ProgressChip, { children: progress })
    ] }),
    /* @__PURE__ */ jsx("div", { className: "space-y-1.5", children: ranked.map((r) => {
      const rank = ranked.findIndex((x) => x.score === r.score);
      const isCurrent = r.player === current;
      const rowClass = "flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm transition-all " + (isCurrent ? "bg-primary/15 ring-1 ring-primary/40" : "bg-secondary/40") + (onSelect ? " cursor-pointer hover:bg-secondary/60" : "");
      const body = /* @__PURE__ */ jsxs(Fragment, { children: [
        /* @__PURE__ */ jsx("span", { className: "inline-flex h-7 w-8 shrink-0 items-center justify-center text-base font-black tabular-nums", children: allTied ? /* @__PURE__ */ jsx("span", { className: "text-xs text-muted-foreground", children: "–" }) : MEDALS[rank] ?? /* @__PURE__ */ jsxs("span", { className: "text-xs text-muted-foreground", children: [
          rank + 1,
          "등"
        ] }) }),
        dotColor && /* @__PURE__ */ jsx("span", { className: "h-2.5 w-2.5 shrink-0 rounded-full", style: { background: dotColor(r.player) } }),
        /* @__PURE__ */ jsx("span", { className: "min-w-0 flex-1 truncate font-semibold", children: displayName(r.player) }),
        /* @__PURE__ */ jsxs("span", { className: "shrink-0 text-right font-bold tabular-nums text-primary", children: [
          r.score,
          "점"
        ] })
      ] });
      if (onSelect && onAdjust) {
        const btn = "inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-md border border-border bg-background/60 transition-all hover:scale-105";
        return /* @__PURE__ */ jsxs("div", { className: rowClass.replace(" cursor-pointer hover:bg-secondary/60", ""), children: [
          /* @__PURE__ */ jsxs("button", { type: "button", "aria-pressed": isCurrent, onClick: () => onSelect(r.player), className: "flex min-w-0 flex-1 cursor-pointer items-center gap-2 text-left", children: [
            /* @__PURE__ */ jsx("span", { className: "inline-flex h-7 w-8 shrink-0 items-center justify-center text-base font-black tabular-nums", children: allTied ? /* @__PURE__ */ jsx("span", { className: "text-xs text-muted-foreground", children: "–" }) : MEDALS[rank] ?? /* @__PURE__ */ jsxs("span", { className: "text-xs text-muted-foreground", children: [
              rank + 1,
              "등"
            ] }) }),
            dotColor && /* @__PURE__ */ jsx("span", { className: "h-2.5 w-2.5 shrink-0 rounded-full", style: { background: dotColor(r.player) } }),
            /* @__PURE__ */ jsx("span", { className: "min-w-0 flex-1 truncate font-semibold", children: displayName(r.player) })
          ] }),
          /* @__PURE__ */ jsx("button", { type: "button", onClick: () => onAdjust(r.player, -1), "aria-label": "점수 감소", className: btn + " hover:bg-destructive/20", children: /* @__PURE__ */ jsx(Minus, { className: "h-3.5 w-3.5" }) }),
          /* @__PURE__ */ jsxs("span", { className: "w-12 shrink-0 text-center font-bold tabular-nums text-primary", children: [
            r.score,
            "점"
          ] }),
          /* @__PURE__ */ jsx("button", { type: "button", onClick: () => onAdjust(r.player, 1), "aria-label": "점수 증가", className: btn + " hover:bg-success/20", children: /* @__PURE__ */ jsx(Plus, { className: "h-3.5 w-3.5" }) })
        ] }, r.player);
      }
      if (onSelect) {
        return /* @__PURE__ */ jsx("button", { type: "button", "aria-pressed": isCurrent, onClick: () => onSelect(r.player), className: rowClass, children: body }, r.player);
      }
      return /* @__PURE__ */ jsxs("div", { className: rowClass, children: [
        body,
        onAdjust && /* @__PURE__ */ jsxs("div", { className: "flex shrink-0 items-center gap-1", children: [
          /* @__PURE__ */ jsx(
            "button",
            {
              type: "button",
              onClick: () => onAdjust(r.player, -1),
              "aria-label": "점수 감소",
              className: "inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md border border-border bg-background/60 transition-all hover:scale-105 hover:bg-destructive/20",
              children: /* @__PURE__ */ jsx(Minus, { className: "h-3.5 w-3.5" })
            }
          ),
          /* @__PURE__ */ jsx(
            "button",
            {
              type: "button",
              onClick: () => onAdjust(r.player, 1),
              "aria-label": "점수 증가",
              className: "inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md border border-border bg-background/60 transition-all hover:scale-105 hover:bg-success/20",
              children: /* @__PURE__ */ jsx(Plus, { className: "h-3.5 w-3.5" })
            }
          )
        ] })
      ] }, r.player);
    }) })
  ] });
}
