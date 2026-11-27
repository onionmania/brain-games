import { Fragment, jsx } from "../../../vendor/react.js";
import {
  cloneElement,
  createContext,
  forwardRef,
  isValidElement,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState
} from "../../../vendor/react.js";
import { createPortal } from "../../../vendor/react.js";
import { cn } from "../../lib/utils.js";
const HoverCtx = createContext(null);
function HoverCard({ openDelay = 700, closeDelay = 300, children }) {
  const [open, setOpen] = useState(false);
  const timer = useRef(void 0);
  const triggerRef = useRef(null);
  const later = (value, delay) => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setOpen(value), delay);
  };
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const ctx = {
    open,
    show: () => later(true, openDelay),
    hide: () => later(false, closeDelay),
    toggle: () => {
      window.clearTimeout(timer.current);
      setOpen((v) => !v);
    },
    triggerRef
  };
  return /* @__PURE__ */ jsx(HoverCtx.Provider, { value: ctx, children });
}
function HoverCardTrigger({ children }) {
  const ctx = useContext(HoverCtx);
  if (!isValidElement(children)) return /* @__PURE__ */ jsx(Fragment, { children });
  const child = children;
  return cloneElement(child, {
    ref: (el) => {
      ctx.triggerRef.current = el;
    },
    "data-state": ctx.open ? "open" : "closed",
    onPointerEnter: (e) => {
      child.props.onPointerEnter?.(e);
      if (e.pointerType !== "touch") ctx.show();
    },
    onPointerLeave: (e) => {
      child.props.onPointerLeave?.(e);
      if (e.pointerType !== "touch") ctx.hide();
    },
    onFocus: (e) => {
      child.props.onFocus?.(e);
      ctx.show();
    },
    onBlur: (e) => {
      child.props.onBlur?.(e);
      ctx.hide();
    },
    onClick: (e) => {
      child.props.onClick?.(e);
      ctx.toggle();
    }
  });
}
const HoverCardContent = forwardRef(
  ({ className, side = "bottom", align: _align, sideOffset = 4, style, ...props }, _ref) => {
    const ctx = useContext(HoverCtx);
    const boxRef = useRef(null);
    const [pos, setPos] = useState(null);
    useLayoutEffect(() => {
      if (!ctx.open) {
        setPos(null);
        return;
      }
      const place = () => {
        const trigger = ctx.triggerRef.current;
        const box = boxRef.current;
        if (!trigger || !box) return;
        const t = trigger.getBoundingClientRect();
        const b = box.getBoundingClientRect();
        let actual = side;
        if (side === "top" && t.top - b.height - sideOffset < 4) actual = "bottom";
        if (side === "bottom" && t.bottom + b.height + sideOffset > window.innerHeight - 4) actual = "top";
        const top = actual === "top" ? t.top - b.height - sideOffset : t.bottom + sideOffset;
        const left = Math.min(Math.max(4, t.left + t.width / 2 - b.width / 2), window.innerWidth - b.width - 4);
        setPos({ left, top, side: actual });
      };
      place();
      window.addEventListener("scroll", place, true);
      window.addEventListener("resize", place);
      return () => {
        window.removeEventListener("scroll", place, true);
        window.removeEventListener("resize", place);
      };
    }, [ctx.open, side, sideOffset]);
    useEffect(() => {
      if (!ctx.open) return;
      const onDown = (e) => {
        const target = e.target;
        if (boxRef.current?.contains(target) || ctx.triggerRef.current?.contains(target)) return;
        ctx.hide();
      };
      document.addEventListener("pointerdown", onDown);
      return () => document.removeEventListener("pointerdown", onDown);
    }, [ctx.open]);
    if (!ctx.open) return null;
    return createPortal(
      /* @__PURE__ */ jsx(
        "div",
        {
          ref: boxRef,
          "data-state": "open",
          "data-side": pos?.side ?? side,
          onPointerEnter: ctx.show,
          onPointerLeave: ctx.hide,
          style: { position: "fixed", left: pos?.left ?? 0, top: pos?.top ?? 0, visibility: pos ? "visible" : "hidden", ...style },
          className: cn(
            "z-50 w-64 rounded-md border bg-popover p-4 text-popover-foreground shadow-md outline-none animate-in fade-in-0 zoom-in-95",
            className
          ),
          ...props
        }
      ),
      document.body
    );
  }
);
HoverCardContent.displayName = "HoverCardContent";
export { HoverCard, HoverCardTrigger, HoverCardContent };
