import { jsx, jsxs } from "../../../vendor/react.js";
import { createContext, forwardRef, useContext, useState } from "../../../vendor/react.js";
import { ChevronDown } from "../../shims/lucide.js";
import { cn } from "../../lib/utils.js";
const AccordionCtx = createContext({ open: null, toggle: () => {
} });
const ItemCtx = createContext("");
function Accordion({ type: _type, collapsible = true, defaultValue, children, ...props }) {
  const [open, setOpen] = useState(defaultValue ?? null);
  const toggle = (v) => setOpen((cur) => cur === v ? collapsible ? null : cur : v);
  return /* @__PURE__ */ jsx(AccordionCtx.Provider, { value: { open, toggle }, children: /* @__PURE__ */ jsx("div", { ...props, children }) });
}
const AccordionItem = forwardRef(
  ({ className, value, ...props }, ref) => {
    const { open } = useContext(AccordionCtx);
    return /* @__PURE__ */ jsx(ItemCtx.Provider, { value, children: /* @__PURE__ */ jsx("div", { ref, "data-state": open === value ? "open" : "closed", className: cn("border-b", className), ...props }) });
  }
);
AccordionItem.displayName = "AccordionItem";
const AccordionTrigger = forwardRef(
  ({ className, children, ...props }, ref) => {
    const { open, toggle } = useContext(AccordionCtx);
    const value = useContext(ItemCtx);
    const isOpen = open === value;
    return /* @__PURE__ */ jsx("h3", { className: "flex", children: /* @__PURE__ */ jsxs(
      "button",
      {
        ref,
        type: "button",
        "aria-expanded": isOpen,
        "data-state": isOpen ? "open" : "closed",
        onClick: () => toggle(value),
        className: cn(
          "flex flex-1 items-center justify-between py-4 text-sm font-medium cursor-pointer transition-all hover:underline text-left [&[data-state=open]>svg]:rotate-180",
          className
        ),
        ...props,
        children: [
          children,
          /* @__PURE__ */ jsx(ChevronDown, { className: "h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-200" })
        ]
      }
    ) });
  }
);
AccordionTrigger.displayName = "AccordionTrigger";
const AccordionContent = forwardRef(
  ({ className, children, ...props }, ref) => {
    const { open } = useContext(AccordionCtx);
    const value = useContext(ItemCtx);
    if (open !== value) return null;
    return /* @__PURE__ */ jsx("div", { ref, "data-state": "open", className: "animate-fade-in overflow-hidden text-sm", ...props, children: /* @__PURE__ */ jsx("div", { className: cn("pb-4 pt-0", className), children }) });
  }
);
AccordionContent.displayName = "AccordionContent";
export { Accordion, AccordionItem, AccordionTrigger, AccordionContent };
