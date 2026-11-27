import { jsx } from "../../vendor/react.js";
import { useSyncExternalStore } from "../../vendor/react.js";
const readPath = () => {
  const h = window.location.hash.replace(/^#\/?/, "");
  return h ? "/" + h : "/";
};
let current = readPath();
const listeners = /* @__PURE__ */ new Set();
const emit = () => listeners.forEach((fn) => fn());
window.addEventListener("hashchange", () => {
  const next = readPath();
  if (next !== current) {
    current = next;
    emit();
  }
});
export function navigate(to) {
  if (to === current) return;
  current = to;
  try {
    window.location.hash = to === "/" ? "" : to.slice(1);
  } catch {
  }
  emit();
}
export function usePath() {
  return useSyncExternalStore(
    (fn) => {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    () => current
  );
}
export function useNavigate() {
  return ({ to }) => navigate(to);
}
export function Link({ to, children, onClick, ...rest }) {
  return /* @__PURE__ */ jsx(
    "a",
    {
      href: to === "/" ? "#" : "#" + to.slice(1),
      onClick: (e) => {
        onClick?.(e);
        if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
        e.preventDefault();
        navigate(to);
      },
      ...rest,
      children
    }
  );
}
export function createFileRoute(path) {
  return (options) => ({ path, options });
}
