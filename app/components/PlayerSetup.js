import { jsx, jsxs } from "../../vendor/react.js";
import { useRef } from "../../vendor/react.js";
import { Minus, Plus } from "../shims/lucide.js";
export function Counter({
  label,
  value,
  min,
  max,
  onChange
}) {
  const drag = useRef(null);
  const onPointerDown = (e) => {
    drag.current = { y: e.clientY, start: value, moved: false };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e) => {
    const d = drag.current;
    if (!d) return;
    const steps = Math.round((d.y - e.clientY) / 22);
    if (steps !== 0) d.moved = true;
    const next = Math.min(max, Math.max(min, d.start + steps));
    if (next !== value) onChange(next);
  };
  const onPointerUp = (e) => {
    drag.current = null;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
    }
  };
  return /* @__PURE__ */ jsxs("div", { children: [
    label && /* @__PURE__ */ jsx("label", { className: "mb-2 block text-sm font-semibold", children: label }),
    /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-3", children: [
      /* @__PURE__ */ jsx(
        "button",
        {
          onClick: () => onChange(Math.max(min, value - 1)),
          disabled: value <= min,
          "aria-label": "감소",
          className: "inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-border bg-card transition-all hover:scale-105 hover:bg-secondary disabled:cursor-not-allowed disabled:opacity-40",
          children: /* @__PURE__ */ jsx(Minus, { className: "h-4 w-4" })
        }
      ),
      /* @__PURE__ */ jsx(
        "div",
        {
          role: "slider",
          "aria-label": label ?? "값",
          "aria-valuenow": value,
          "aria-valuemin": min,
          "aria-valuemax": max,
          tabIndex: 0,
          onKeyDown: (e) => {
            if (e.key === "ArrowUp" || e.key === "ArrowRight") onChange(Math.min(max, value + 1));
            if (e.key === "ArrowDown" || e.key === "ArrowLeft") onChange(Math.max(min, value - 1));
          },
          onPointerDown,
          onPointerMove,
          onPointerUp,
          onPointerCancel: onPointerUp,
          style: { touchAction: "none" },
          title: "위아래로 드래그해서 조절",
          className: "inline-flex h-11 flex-1 cursor-ns-resize select-none items-center justify-center rounded-xl border border-border bg-background/60 text-2xl font-extrabold outline-none transition-colors focus:border-primary/60",
          children: value
        }
      ),
      /* @__PURE__ */ jsx(
        "button",
        {
          onClick: () => onChange(Math.min(max, value + 1)),
          disabled: value >= max,
          "aria-label": "증가",
          className: "inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-border bg-card transition-all hover:scale-105 hover:bg-secondary disabled:cursor-not-allowed disabled:opacity-40",
          children: /* @__PURE__ */ jsx(Plus, { className: "h-4 w-4" })
        }
      )
    ] })
  ] });
}
export function nameGridCls(n) {
  const cols = n <= 3 ? "grid-cols-3" : n === 4 ? "grid-cols-4" : n === 5 ? "grid-cols-5" : n <= 6 ? "grid-cols-6" : "grid-cols-4";
  return `mt-3 grid ${cols} gap-2`;
}
export function PlayerNameInputs({
  count,
  names,
  onChange
}) {
  return /* @__PURE__ */ jsx("div", { className: nameGridCls(count), children: Array.from({ length: count }).map((_, i) => /* @__PURE__ */ jsx(
    "input",
    {
      type: "text",
      inputMode: "text",
      autoComplete: "off",
      value: names[i] ?? "",
      onChange: (e) => {
        const next = [...names];
        next[i] = e.target.value;
        onChange(next);
      },
      placeholder: `참가자 ${i + 1}`,
      maxLength: 20,
      className: "min-w-0 rounded-xl border border-border bg-background/60 py-2.5 outline-none transition-colors focus:border-primary/60 " + (count >= 5 ? "px-2 text-xs" : "px-3 text-sm")
    },
    i
  )) });
}
