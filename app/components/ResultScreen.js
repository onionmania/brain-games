import { Fragment, jsx, jsxs } from "../../vendor/react.js";
import { RotateCcw } from "../shims/lucide.js";
import { GameTopBar } from "./GameTopBar.js";
const MEDALS = ["🥇", "🥈", "🥉"];
export function ResultScreen({
  title,
  scores,
  displayName,
  onNewGame,
  detail,
  hideRanking = false,
  children
}) {
  const ranked = scores.map((score, player) => ({ player, score })).sort((a, b) => b.score - a.score || a.player - b.player);
  const top = ranked[0]?.score ?? 0;
  const winners = ranked.filter((r) => r.score === top);
  const solo = ranked.length <= 1;
  const allTied = !solo && winners.length === ranked.length;
  const banner = solo ? { icon: "🎉", text: `최종 점수: ${top}점` } : allTied ? { icon: "🤝", text: `무승부 (${top}점)` } : winners.length > 1 ? { icon: "🥇", text: `공동 우승: ${winners.map((w) => displayName(w.player)).join(", ")} (${top}점)` } : { icon: "🥇", text: `우승: ${displayName(winners[0].player)} (${top}점)` };
  return /* @__PURE__ */ jsx("div", { className: "min-h-screen bg-background", children: /* @__PURE__ */ jsxs("div", { className: "mx-auto max-w-2xl px-4 py-10", children: [
    /* @__PURE__ */ jsx(GameTopBar, { title }),
    !hideRanking && /* @__PURE__ */ jsxs(Fragment, { children: [
      /* @__PURE__ */ jsxs("div", { className: "mt-8 rounded-3xl border border-success/30 bg-success/10 p-8 text-center", children: [
        /* @__PURE__ */ jsx("div", { className: "mx-auto text-5xl", children: banner.icon }),
        /* @__PURE__ */ jsx("h2", { className: "mt-3 break-keep text-2xl font-extrabold text-success", children: banner.text })
      ] }),
      !solo && /* @__PURE__ */ jsx("div", { className: "mt-6 space-y-2", children: ranked.map((r) => {
        const rank = ranked.findIndex((x) => x.score === r.score);
        return /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between gap-3 rounded-xl border border-border bg-card px-4 py-3", children: [
          /* @__PURE__ */ jsxs("span", { className: "shrink-0 font-semibold", children: [
            /* @__PURE__ */ jsx("span", { className: "mr-1 text-lg", children: MEDALS[rank] ?? `${rank + 1}등` }),
            displayName(r.player)
          ] }),
          detail && /* @__PURE__ */ jsx("span", { className: "flex-1 text-right text-sm font-bold tabular-nums text-foreground", children: detail(r.player) }),
          /* @__PURE__ */ jsxs("span", { className: `text-right font-bold tabular-nums text-primary ${detail ? "w-24" : ""}`, children: [
            detail ? "총 " : "",
            r.score,
            "점"
          ] })
        ] }, r.player);
      }) }),
      solo && detail && /* @__PURE__ */ jsx("div", { className: "mt-6 rounded-xl border border-border bg-card px-4 py-3 text-center text-sm font-bold tabular-nums", children: detail(0) })
    ] }),
    children,
    /* @__PURE__ */ jsxs(
      "button",
      {
        onClick: onNewGame,
        className: "mt-6 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-primary px-6 py-3.5 font-bold text-primary-foreground transition-all hover:-translate-y-0.5 hover:scale-[1.02] hover:shadow-lg",
        children: [
          /* @__PURE__ */ jsx(RotateCcw, { className: "h-4 w-4" }),
          " 새 게임"
        ]
      }
    )
  ] }) });
}
