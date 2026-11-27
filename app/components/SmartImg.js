import { Fragment, jsx } from "../../vendor/react.js";
import { useEffect, useState } from "../../vendor/react.js";
const flagCodeOf = (src) => /flagcdn\.com\/(?:w\d+\/)?([a-z]{2})\.(?:png|svg)/.exec(src)?.[1] ?? null;
const flagEmojiOf = (code) => String.fromCodePoint(...[...code.toUpperCase()].map((ch) => 127462 + ch.charCodeAt(0) - 65));
export function SmartImg({ src, alt, label, fallback, className, ...rest }) {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [src]);
  if (failed || !src) {
    const code = src ? flagCodeOf(src) : null;
    if (code) {
      return /* @__PURE__ */ jsx("svg", { viewBox: "0 0 40 30", role: "img", "aria-label": alt || label || code, className, children: /* @__PURE__ */ jsx("text", { x: "20", y: "24", fontSize: "26", textAnchor: "middle", className: "flag-emoji", children: flagEmojiOf(code) }) });
    }
    if (fallback !== void 0) return /* @__PURE__ */ jsx(Fragment, { children: fallback });
    const text = label || alt;
    return text ? /* @__PURE__ */ jsx("span", { className: `inline-flex items-center justify-center break-keep p-1 text-center text-[clamp(11px,1.5vw,22px)] font-bold leading-tight text-foreground ${className ?? ""}`, children: text }) : null;
  }
  return /* @__PURE__ */ jsx("img", { src, alt: alt ?? "", className, onError: () => setFailed(true), ...rest });
}
