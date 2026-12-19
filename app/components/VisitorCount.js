import { jsx, jsxs } from "../../vendor/react.js";
import { useEffect, useState } from "../../vendor/react.js";
const BASE = "https://onionmania.goatcounter.com/counter/";
async function read(query) {
  try {
    const r = await fetch(`${BASE}${encodeURIComponent("/")}.json${query}`);
    if (!r.ok) return null;
    const j = await r.json();
    return typeof j.count === "string" ? j.count : null;
  } catch {
    return null;
  }
}
export function VisitorCount() {
  const [v, setV] = useState(null);
  useEffect(() => {
    let alive = true;
    const day = (/* @__PURE__ */ new Date()).toLocaleDateString("sv-SE", { timeZone: "Asia/Seoul" });
    void Promise.all([read(`?start=${day}&end=${day}`), read("")]).then(([today, total]) => {
      if (alive && total) setV({ today: today ?? "0", total });
    });
    return () => {
      alive = false;
    };
  }, []);
  if (!v) return null;
  return /* @__PURE__ */ jsxs("p", { className: "mt-1 text-xs font-medium text-muted-foreground", children: [
    "오늘 ",
    /* @__PURE__ */ jsx("b", { className: "text-foreground", children: v.today }),
    " · 전체 ",
    /* @__PURE__ */ jsx("b", { className: "text-foreground", children: v.total })
  ] });
}
