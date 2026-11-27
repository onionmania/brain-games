import { Fragment, jsx, jsxs } from "../../../vendor/react.js";
import { createContext, forwardRef, useContext, useEffect, useRef } from "../../../vendor/react.js";
import { createPortal } from "../../../vendor/react.js";
import { cn } from "../../lib/utils.js";
import { buttonVariants } from "./button.js";
const DialogCtx = createContext({ open: false, setOpen: () => {
} });
function AlertDialog({ open = false, onOpenChange, children }) {
  return /* @__PURE__ */ jsx(DialogCtx.Provider, { value: { open, setOpen: (v) => onOpenChange?.(v) }, children });
}
const AlertDialogContent = forwardRef(
  ({ className, children, ...props }, _ref) => {
    const { open, setOpen } = useContext(DialogCtx);
    const boxRef = useRef(null);
    useEffect(() => {
      if (!open) return;
      const onKey = (e) => {
        if (e.key === "Escape") setOpen(false);
      };
      document.addEventListener("keydown", onKey);
      boxRef.current?.querySelector("button")?.focus();
      return () => document.removeEventListener("keydown", onKey);
    }, [open]);
    if (!open) return null;
    return createPortal(
      /* @__PURE__ */ jsxs(Fragment, { children: [
        /* @__PURE__ */ jsx("div", { "data-state": "open", className: "fixed inset-0 z-50 bg-black/80 animate-in fade-in-0" }),
        /* @__PURE__ */ jsx(
          "div",
          {
            ref: boxRef,
            role: "alertdialog",
            "aria-modal": "true",
            "data-state": "open",
            className: cn(
              "fixed left-[50%] top-[50%] z-50 grid w-full max-w-lg translate-x-[-50%] translate-y-[-50%] gap-4 border bg-background p-6 shadow-lg duration-200 animate-in fade-in-0 zoom-in-95 sm:rounded-lg",
              className
            ),
            ...props,
            children
          }
        )
      ] }),
      document.body
    );
  }
);
AlertDialogContent.displayName = "AlertDialogContent";
const AlertDialogHeader = ({ className, ...props }) => /* @__PURE__ */ jsx("div", { className: cn("flex flex-col space-y-2 text-center sm:text-left", className), ...props });
const AlertDialogFooter = ({ className, ...props }) => /* @__PURE__ */ jsx("div", { className: cn("flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-2", className), ...props });
const AlertDialogTitle = forwardRef(
  ({ className, ...props }, ref) => /* @__PURE__ */ jsx("h2", { ref, className: cn("text-lg font-semibold", className), ...props })
);
AlertDialogTitle.displayName = "AlertDialogTitle";
const AlertDialogDescription = forwardRef(
  ({ className, ...props }, ref) => /* @__PURE__ */ jsx("p", { ref, className: cn("text-sm text-muted-foreground", className), ...props })
);
AlertDialogDescription.displayName = "AlertDialogDescription";
const AlertDialogAction = forwardRef(
  ({ className, onClick, ...props }, ref) => {
    const { setOpen } = useContext(DialogCtx);
    return /* @__PURE__ */ jsx(
      "button",
      {
        ref,
        type: "button",
        className: cn(buttonVariants(), className),
        onClick: (e) => {
          onClick?.(e);
          setOpen(false);
        },
        ...props
      }
    );
  }
);
AlertDialogAction.displayName = "AlertDialogAction";
const AlertDialogCancel = forwardRef(
  ({ className, onClick, ...props }, ref) => {
    const { setOpen } = useContext(DialogCtx);
    return /* @__PURE__ */ jsx(
      "button",
      {
        ref,
        type: "button",
        className: cn(buttonVariants({ variant: "outline" }), "mt-2 sm:mt-0", className),
        onClick: (e) => {
          onClick?.(e);
          setOpen(false);
        },
        ...props
      }
    );
  }
);
AlertDialogCancel.displayName = "AlertDialogCancel";
export {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogAction,
  AlertDialogCancel
};
