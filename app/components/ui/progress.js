import { jsx } from "../../../vendor/react.js";
import { forwardRef } from "../../../vendor/react.js";
import { cn } from "../../lib/utils.js";
const Progress = forwardRef(
  ({ className, value, ...props }, ref) => /* @__PURE__ */ jsx(
    "div",
    {
      ref,
      role: "progressbar",
      "aria-valuemin": 0,
      "aria-valuemax": 100,
      "aria-valuenow": value ?? void 0,
      className: cn("relative h-2 w-full overflow-hidden rounded-full bg-primary/20", className),
      ...props,
      children: /* @__PURE__ */ jsx(
        "div",
        {
          className: "h-full w-full flex-1 bg-primary transition-all",
          style: { transform: `translateX(-${100 - (value || 0)}%)` }
        }
      )
    }
  )
);
Progress.displayName = "Progress";
export { Progress };
