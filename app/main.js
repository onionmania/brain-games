import { jsx, jsxs } from "../vendor/react.js";
import { Component, Suspense, lazy, useEffect } from "../vendor/react.js";
import { createRoot } from "../vendor/react.js";
import { ThemeProvider } from "./hooks/use-theme.js";
import { navigate, usePath } from "./shims/router.js";
const ROUTES = {
  "/": () => import("./routes/index.js"),
  "/tangram": () => import("./routes/tangram.js"),
  "/memory-pieces": () => import("./routes/memory-pieces.js"),
  "/flag-garland": () => import("./routes/flag-garland.js"),
  "/marble-puzzle": () => import("./routes/marble-puzzle.js"),
  "/gyul-hap": () => import("./routes/gyul-hap.js"),
  "/memory-math": () => import("./routes/memory-math.js"),
  "/scale": () => import("./routes/scale.js"),
  "/mystery-sign": () => import("./routes/mystery-sign.js"),
  "/globe-explorer": () => import("./routes/globe-explorer.js"),
  "/dobble": () => import("./routes/dobble.js"),
  "/picture-match": () => import("./routes/picture-match.js"),
  "/crossmath": () => import("./routes/crossmath.js"),
  "/korea-explorer": () => import("./routes/korea-explorer.js"),
  "/maze-code": () => import("./routes/maze-code.js"),
  "/prime-hunt": () => import("./routes/prime-hunt.js"),
  "/color-code": () => import("./routes/color-code.js"),
  "/number-names": () => import("./routes/number-names.js"),
  "/mix-match": () => import("./routes/mix-match.js"),
  "/cube-count": () => import("./routes/cube-count.js"),
  "/secret-code": () => import("./routes/secret-code.js"),
  "/apple-box": () => import("./routes/apple-box.js"),
  "/block-roll": () => import("./routes/block-roll.js"),
  "/hidden-word": () => import("./routes/hidden-word.js"),
  "/shape-count": () => import("./routes/shape-count.js"),
  "/sudoku": () => import("./routes/sudoku.js"),
  "/nonogram": () => import("./routes/nonogram.js"),
  "/parking": () => import("./routes/parking.js"),
  "/color-plate": () => import("./routes/color-plate.js")
};
const titles = {};
const screens = {};
function screenFor(path) {
  if (!screens[path]) {
    screens[path] = lazy(async () => {
      const mod = await ROUTES[path]();
      const options = mod.Route.options;
      titles[path] = options.head?.().meta?.find((m) => m.title)?.title ?? "두뇌 활동 게임";
      document.title = titles[path];
      return { default: options.component };
    });
  }
  return screens[path];
}
function Message({ title, detail, children }) {
  return /* @__PURE__ */ jsx("div", { className: "flex min-h-screen items-center justify-center bg-background px-4", children: /* @__PURE__ */ jsxs("div", { className: "max-w-md text-center", children: [
    /* @__PURE__ */ jsx("h1", { className: "text-xl font-semibold tracking-tight text-foreground", children: title }),
    detail && /* @__PURE__ */ jsx("p", { className: "mt-2 break-words text-sm text-muted-foreground", children: detail }),
    /* @__PURE__ */ jsx("div", { className: "mt-6 flex flex-wrap justify-center gap-2", children })
  ] }) });
}
const homeBtn = "inline-flex cursor-pointer items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90";
class ErrorBoundary extends Component {
  state = { error: null };
  static getDerivedStateFromError(error) {
    return { error };
  }
  componentDidUpdate(prev) {
    if (prev.resetKey !== this.props.resetKey && this.state.error) this.setState({ error: null });
  }
  componentDidCatch(error) {
    console.error(error);
  }
  render() {
    if (!this.state.error) return this.props.children;
    return /* @__PURE__ */ jsx(Message, { title: "화면을 불러오지 못했어요", detail: this.state.error.message, children: /* @__PURE__ */ jsx("button", { className: homeBtn, onClick: () => {
      this.setState({ error: null });
      navigate("/");
    }, children: "홈으로" }) });
  }
}
function App() {
  const path = usePath();
  useEffect(() => {
    window.scrollTo(0, 0);
    if (titles[path]) document.title = titles[path];
  }, [path]);
  if (!ROUTES[path]) {
    return /* @__PURE__ */ jsx(Message, { title: "없는 화면이에요", detail: "주소를 다시 확인해 주세요.", children: /* @__PURE__ */ jsx("button", { className: homeBtn, onClick: () => navigate("/"), children: "홈으로" }) });
  }
  const Screen = screenFor(path);
  return /* @__PURE__ */ jsx(ErrorBoundary, { resetKey: path, children: /* @__PURE__ */ jsx(Suspense, { fallback: /* @__PURE__ */ jsx("div", { className: "flex min-h-screen items-center justify-center bg-background text-sm text-muted-foreground", children: "불러오는 중…" }), children: /* @__PURE__ */ jsx(Screen, {}, path) }) });
}
createRoot(document.getElementById("root")).render(
  /* @__PURE__ */ jsx(ThemeProvider, { children: /* @__PURE__ */ jsx(App, {}) })
);
