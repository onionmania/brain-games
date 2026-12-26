import { jsx, jsxs } from "../../vendor/react.js";
import { useState } from "../../vendor/react.js";
import { HelpCircle, Play } from "../shims/lucide.js";
import { NumberPopup } from "./NumberPad.js";
export const optionClass = (active) => "cursor-pointer break-keep rounded-xl border-2 px-2 py-3 text-sm font-bold transition-all hover:-translate-y-0.5 hover:shadow-md sm:px-3 " + (active ? "border-primary bg-primary/10 ring-2 ring-primary/40" : "border-border bg-background/40");
export const sectionLabelClass = "mb-2 block text-sm font-semibold";
export const PLAYER_HINT = "참가자는 최대 8명까지 참여 가능합니다.";
export function Toggle({ checked, onChange, label, disabled }) {
  return /* @__PURE__ */ jsx(
    "button",
    {
      type: "button",
      role: "switch",
      "aria-checked": checked,
      "aria-label": label,
      disabled,
      onClick: () => onChange(!checked),
      className: "relative flex h-7 w-14 shrink-0 cursor-pointer items-center rounded-full border px-0.5 transition-all disabled:cursor-not-allowed " + (checked ? "justify-end border-primary bg-primary/30" : "justify-start border-border bg-secondary"),
      children: /* @__PURE__ */ jsx("span", { className: "block h-6 w-6 rounded-full shadow transition-all " + (checked ? "bg-primary" : "bg-muted-foreground/60") })
    }
  );
}
export function ToggleRow({
  label,
  desc,
  checked,
  onChange,
  disabled,
  onHelp
}) {
  return /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between gap-3 rounded-xl border border-border bg-background/40 p-3 " + (disabled ? "opacity-50" : ""), children: [
    /* @__PURE__ */ jsxs("div", { className: "min-w-0", children: [
      /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-1.5 text-sm font-semibold", children: [
        label,
        onHelp && /* @__PURE__ */ jsx("button", { type: "button", onClick: onHelp, "aria-label": `${label} 설명`, className: "inline-flex cursor-pointer text-muted-foreground hover:text-primary", children: /* @__PURE__ */ jsx(HelpCircle, { className: "h-4 w-4" }) })
      ] }),
      desc && /* @__PURE__ */ jsx("p", { className: "mt-0.5 text-xs text-muted-foreground", children: desc })
    ] }),
    /* @__PURE__ */ jsx(Toggle, { label, checked, onChange, disabled })
  ] });
}
export function StartButton({ onClick, disabled, children = "게임 시작" }) {
  return /* @__PURE__ */ jsxs(
    "button",
    {
      type: "button",
      onClick,
      disabled,
      className: "mt-4 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-primary px-6 py-4 text-lg font-extrabold text-primary-foreground transition-all duration-200 hover:-translate-y-0.5 hover:scale-[1.02] hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0 disabled:hover:scale-100",
      children: [
        /* @__PURE__ */ jsx(Play, { className: "h-5 w-5" }),
        " ",
        children
      ]
    }
  );
}
const COUNT_PRESETS = [5, 10];
export function CountPicker({
  label = "문제 수",
  unit = "문제",
  value,
  onChange,
  infinite = Infinity,
  max = 99,
  min = 1,
  presets = COUNT_PRESETS,
  showInfinite = true,
  presetLabel
}) {
  const isPreset = (v) => presets.includes(v) || showInfinite && v === infinite;
  const [custom, setCustom] = useState(() => !isPreset(value));
  const [padOpen, setPadOpen] = useState(false);
  const choosePreset = (v) => {
    setCustom(false);
    onChange(v);
  };
  const chooseCustom = (raw) => {
    setPadOpen(false);
    setCustom(true);
    onChange(Math.min(max, Math.max(min, Number(raw))));
  };
  return /* @__PURE__ */ jsxs("div", { children: [
    label !== null && /* @__PURE__ */ jsx("label", { className: sectionLabelClass, children: label }),
    /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-4 gap-2", role: "group", "aria-label": label ?? "시간 제한", children: [
      presets.map((v) => /* @__PURE__ */ jsx("button", { type: "button", "aria-pressed": !custom && value === v, onClick: () => choosePreset(v), className: optionClass(!custom && value === v), children: presetLabel ? presetLabel(v) : `${v}${unit}` }, v)),
      showInfinite && /* @__PURE__ */ jsx("button", { type: "button", "aria-pressed": !custom && value === infinite, onClick: () => choosePreset(infinite), className: optionClass(!custom && value === infinite), children: "무한대" }),
      /* @__PURE__ */ jsx("button", { type: "button", "aria-pressed": custom, onClick: () => setPadOpen(true), className: optionClass(custom), children: custom ? `${value}${unit}` : "직접 입력" }),
      padOpen && /* @__PURE__ */ jsx(
        NumberPopup,
        {
          title: `${label ?? "시간 제한"} 직접 입력`,
          placeholder: `${min}~${max}`,
          maxLength: String(max).length,
          onClose: () => setPadOpen(false),
          onDone: chooseCustom
        }
      )
    ] })
  ] });
}
export function TimeLimitPicker({ value, onChange }) {
  return /* @__PURE__ */ jsx("div", { className: "mt-3", children: /* @__PURE__ */ jsx(
    CountPicker,
    {
      label: null,
      unit: "초",
      value,
      onChange,
      presets: [10, 30, 60],
      showInfinite: false,
      presetLabel: (v) => `${v}초`,
      min: 3,
      max: 600
    }
  ) });
}
