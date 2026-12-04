import { jsx, jsxs } from "../../vendor/react.js";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "./ui/accordion.js";
import { Switch } from "./ui/switch.js";
import { opSymbol } from "../lib/crossmath.js";
const optionClass = (active) => "cursor-pointer rounded-xl border-2 px-3 py-3 text-sm font-bold transition-all hover:-translate-y-0.5 hover:shadow-md " + (active ? "border-primary bg-primary/10 ring-2 ring-primary/40" : "border-border bg-background/40");
function ToggleCard({ label, sub, checked, onChange }) {
  return /* @__PURE__ */ jsxs("label", { className: "flex cursor-pointer items-center justify-between gap-3 rounded-2xl border-2 border-border bg-background/40 px-4 py-3", children: [
    /* @__PURE__ */ jsxs("span", { className: "min-w-0", children: [
      /* @__PURE__ */ jsx("span", { className: "block text-sm font-semibold", children: label }),
      /* @__PURE__ */ jsx("span", { className: "block text-xs text-muted-foreground", children: sub })
    ] }),
    /* @__PURE__ */ jsx(Switch, { "aria-label": label, checked, onCheckedChange: onChange })
  ] });
}
export function CrossmathSettings({ value, onChange }) {
  const update = (patch) => onChange({ ...value, ...patch });
  return /* @__PURE__ */ jsx(Accordion, { type: "single", collapsible: true, className: "mt-4 rounded-2xl border border-border px-4", children: /* @__PURE__ */ jsxs(AccordionItem, { value: "advanced", className: "border-b-0", children: [
    /* @__PURE__ */ jsx(AccordionTrigger, { className: "text-sm font-semibold", children: "⚙️ 사용자 정의" }),
    /* @__PURE__ */ jsxs(AccordionContent, { className: "space-y-5 px-1.5 pt-1", children: [
      /* @__PURE__ */ jsxs("fieldset", { children: [
        /* @__PURE__ */ jsx("legend", { className: "mb-2 text-sm font-semibold", children: "숫자 범위" }),
        /* @__PURE__ */ jsx("div", { className: "grid grid-cols-2 gap-2 sm:grid-cols-4", children: [10, 30, 50, 0].map((n) => /* @__PURE__ */ jsx("button", { type: "button", className: optionClass(value.numberRange === n), "aria-pressed": value.numberRange === n, onClick: () => update({ numberRange: n, operandLimit: void 0, maxResult: n || Number.MAX_SAFE_INTEGER }), children: n ? `${n} 이하` : "제한 없음" }, n)) })
      ] }),
      /* @__PURE__ */ jsxs("fieldset", { children: [
        /* @__PURE__ */ jsx("legend", { className: "mb-2 text-sm font-semibold", children: "연산 종류" }),
        /* @__PURE__ */ jsx("div", { className: "grid grid-cols-4 gap-2", children: ["+", "-", "*", "/"].map((op) => {
          const on = value.ops.includes(op);
          return /* @__PURE__ */ jsx("button", { type: "button", "aria-label": `연산 ${opSymbol(op)}`, "aria-pressed": on, className: optionClass(on) + " text-xl", onClick: () => update({ ops: on ? value.ops.filter((v) => v !== op) : [...value.ops, op] }), children: opSymbol(op) }, op);
        }) })
      ] }),
      /* @__PURE__ */ jsxs("fieldset", { children: [
        /* @__PURE__ */ jsx("legend", { className: "mb-2 text-sm font-semibold", children: "동시 추론" }),
        /* @__PURE__ */ jsx("div", { className: "grid grid-cols-4 gap-2", children: [0, 0.25, 0.45, 1].map((n, i) => /* @__PURE__ */ jsx("button", { type: "button", className: optionClass(value.inference === n), "aria-pressed": value.inference === n, onClick: () => update({ inference: n }), children: ["없음", "조금", "보통", "많이"][i] }, n)) })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-2 gap-3", children: [
        /* @__PURE__ */ jsx(ToggleCard, { label: "받아올림/내림", sub: value.carryBorrow ? "있음" : "없음", checked: value.carryBorrow, onChange: (v) => update({ carryBorrow: v }) }),
        /* @__PURE__ */ jsx(ToggleCard, { label: "연산자 숨기기", sub: value.hideOperators ? "기호도 숨김" : "숫자만 숨김", checked: value.hideOperators, onChange: (v) => update({ hideOperators: v }) }),
        /* @__PURE__ */ jsx(ToggleCard, { label: "음수 허용", sub: value.allowNegatives ? "허용함" : "허용 안함", checked: value.allowNegatives, onChange: (v) => update({ allowNegatives: v }) }),
        /* @__PURE__ */ jsx(ToggleCard, { label: "여분의 정답 카드", sub: value.extraTiles ? "빈칸의 1.5배" : "정답만큼만", checked: value.extraTiles, onChange: (v) => update({ extraTiles: v }) })
      ] })
    ] })
  ] }) });
}
