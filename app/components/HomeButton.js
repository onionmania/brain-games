import { jsx, jsxs } from "../../vendor/react.js";
import { Link } from "../shims/router.js";
import { Home } from "../shims/lucide.js";
import { Button } from "./ui/button.js";
export function HomeButton() {
  return /* @__PURE__ */ jsx(Button, { asChild: true, variant: "outline", className: "shrink-0 border-border bg-card hover:border-primary/50 hover:bg-secondary hover:text-foreground", children: /* @__PURE__ */ jsxs(Link, { to: "/", "aria-label": "홈으로", children: [
    /* @__PURE__ */ jsx(Home, { className: "h-4 w-4" }),
    "홈"
  ] }) });
}
