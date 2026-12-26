import { Fragment, jsx, jsxs } from "../../vendor/react.js";
import { useEffect, useRef, useState } from "../../vendor/react.js";
import { createPortal } from "../../vendor/react.js";
const keyClass = "cursor-pointer select-none touch-manipulation rounded-xl border-2 border-border bg-card font-black tabular-nums shadow-sm transition-transform active:scale-95 active:bg-primary/20 disabled:cursor-not-allowed disabled:opacity-40";
export function NumberPad({
  value,
  onChange,
  onSubmit,
  maxLength = 4,
  submitLabel = "확인",
  canSubmit = value !== ""
}) {
  const press = (d) => onChange((value === "0" ? d : value + d).slice(0, maxLength));
  const erase = () => onChange(value.slice(0, -1));
  const handler = useRef(() => {
  });
  handler.current = (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.target?.closest?.("input, textarea")) return;
    if (/^[0-9]$/.test(e.key)) press(e.key);
    else if (e.key === "Backspace") erase();
    else if (e.key === "Enter") {
      if (canSubmit) onSubmit();
    } else return;
    e.preventDefault();
  };
  useEffect(() => {
    const onKey = (e) => handler.current(e);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  return /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-3 gap-2", role: "group", "aria-label": "숫자 키패드", children: [
    ["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((d) => /* @__PURE__ */ jsx("button", { type: "button", onClick: () => press(d), className: keyClass + " h-14 text-2xl", children: d }, d)),
    /* @__PURE__ */ jsx("button", { type: "button", onClick: erase, disabled: value === "", className: keyClass + " h-14 text-base", children: "← 지우기" }),
    /* @__PURE__ */ jsx("button", { type: "button", onClick: () => press("0"), className: keyClass + " h-14 text-2xl", children: "0" }),
    /* @__PURE__ */ jsx(
      "button",
      {
        type: "button",
        onClick: onSubmit,
        disabled: !canSubmit,
        className: "h-14 cursor-pointer touch-manipulation rounded-xl bg-primary text-lg font-extrabold text-primary-foreground shadow-sm transition-transform active:scale-95 disabled:cursor-not-allowed disabled:opacity-40",
        children: submitLabel
      }
    )
  ] });
}
export function NumberDisplay({ value, placeholder }) {
  return /* @__PURE__ */ jsx("output", { "aria-live": "polite", className: "mb-3 flex h-16 items-center justify-center rounded-xl border-2 border-primary/50 bg-background/60 text-3xl font-black tabular-nums", children: value === "" ? /* @__PURE__ */ jsx("span", { className: "text-lg font-bold text-muted-foreground", children: placeholder }) : value });
}
export function NumberPopup({ title, initial = "", placeholder = "숫자를 눌러요", maxLength, submitLabel, allowEmpty, onDone, onClose }) {
  const [draft, setDraft] = useState(initial);
  const canSubmit = allowEmpty || draft !== "";
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  return createPortal(
    /* @__PURE__ */ jsx("div", { className: "fixed inset-0 z-[100] flex items-end justify-center bg-black/40 p-3 sm:items-center", onClick: onClose, children: /* @__PURE__ */ jsxs("div", { role: "dialog", "aria-modal": "true", "aria-label": title, onClick: (e) => e.stopPropagation(), className: "max-h-full w-full max-w-xs overflow-y-auto rounded-3xl border border-border bg-background p-4 text-foreground shadow-2xl", children: [
      /* @__PURE__ */ jsxs("div", { className: "mb-3 flex items-center justify-between gap-2", children: [
        /* @__PURE__ */ jsx("p", { className: "text-sm font-extrabold", children: title }),
        /* @__PURE__ */ jsx("button", { type: "button", onClick: onClose, className: "cursor-pointer rounded-lg border border-border px-3 py-1.5 text-xs font-bold", children: "닫기" })
      ] }),
      /* @__PURE__ */ jsx(NumberDisplay, { value: draft, placeholder }),
      /* @__PURE__ */ jsx(NumberPad, { value: draft, onChange: setDraft, onSubmit: () => onDone(draft), canSubmit, maxLength, submitLabel })
    ] }) }),
    document.body
  );
}
export function NumberField({
  value,
  onChange,
  title,
  className,
  children,
  id,
  disabled,
  keepValue,
  ...popup
}) {
  const [open, setOpen] = useState(false);
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx("button", { type: "button", id, disabled, "aria-haspopup": "dialog", "aria-label": title, onClick: () => setOpen(true), className: "cursor-pointer touch-manipulation " + (className ?? ""), children: children ?? (value === "" ? /* @__PURE__ */ jsx("span", { className: "text-muted-foreground", children: popup.placeholder }) : value) }),
    open && /* @__PURE__ */ jsx(
      NumberPopup,
      {
        ...popup,
        title,
        initial: keepValue ? value : "",
        onClose: () => setOpen(false),
        onDone: (v) => {
          setOpen(false);
          onChange(v);
        }
      }
    )
  ] });
}
