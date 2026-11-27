import { jsx, jsxs } from "../../vendor/react.js";
import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "../../vendor/react.js";
const GLOBE_SRC = "https://cdn.jsdelivr.net/npm/globe.gl@2.46.1/dist/globe.gl.min.js";
const OCEAN = "#5fb8f0";
let libPromise = null;
function loadGlobeLib() {
  const w = window;
  if (w.Globe) return Promise.resolve(w.Globe);
  if (!libPromise) {
    libPromise = new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = GLOBE_SRC;
      s.async = true;
      s.onload = () => w.Globe ? resolve(w.Globe) : reject(new Error("globe.gl 초기화 실패"));
      s.onerror = () => {
        libPromise = null;
        reject(new Error("지구본 라이브러리를 불러오지 못했습니다. 인터넷 연결을 확인해 주세요."));
      };
      document.head.appendChild(s);
    });
  }
  return libPromise;
}
const imageOk = /* @__PURE__ */ new Map();
function canLoadImage(url) {
  let p = imageOk.get(url);
  if (!p) {
    p = new Promise((resolve) => {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => resolve(true);
      img.onerror = () => resolve(false);
      img.src = url;
    });
    imageOk.set(url, p);
  }
  return p;
}
const SPECIAL = /* @__PURE__ */ new Set(["globeImageUrl", "globeMaterial", "children"]);
const Globe = forwardRef(function Globe2(props, ref) {
  const hostRef = useRef(null);
  const instRef = useRef(null);
  const baseColorRef = useRef(null);
  const appliedRef = useRef({});
  const queueRef = useRef([]);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState(null);
  useImperativeHandle(
    ref,
    () => new Proxy(
      {},
      {
        get: (_t, key) => (...args) => {
          const g = instRef.current;
          if (g && typeof g[key] === "function") return g[key](...args);
          queueRef.current.push([key, args]);
          return void 0;
        }
      }
    ),
    []
  );
  useEffect(() => {
    let disposed = false;
    loadGlobeLib().then((GlobeLib) => {
      if (disposed || !hostRef.current) return;
      let g;
      try {
        g = new GlobeLib(hostRef.current);
      } catch {
        g = GlobeLib()(hostRef.current);
      }
      instRef.current = g;
      try {
        baseColorRef.current = g.globeMaterial().color ?? null;
      } catch {
      }
      setReady(true);
    }).catch((e) => !disposed && setError(e instanceof Error ? e.message : String(e)));
    return () => {
      disposed = true;
      const g = instRef.current;
      instRef.current = null;
      try {
        g?.pauseAnimation?.();
        g?._destructor?.();
      } catch {
      }
    };
  }, []);
  useEffect(() => {
    const g = instRef.current;
    if (!ready || !g) return;
    const applied = appliedRef.current;
    for (const key of Object.keys(props)) {
      if (SPECIAL.has(key)) continue;
      const value = props[key];
      if (applied[key] === value && key in applied) continue;
      if (typeof g[key] === "function") {
        try {
          g[key](value);
        } catch (e) {
          console.warn("[globe] 속성 적용 실패:", key, e);
        }
      }
      applied[key] = value;
    }
    const queued = queueRef.current.splice(0);
    for (const [key, args] of queued) {
      try {
        g[key]?.(...args);
      } catch {
      }
    }
  });
  const imageUrl = props.globeImageUrl || void 0;
  const materialColor = props.globeMaterial?.color?.getHexString ? "#" + props.globeMaterial.color.getHexString() : null;
  useEffect(() => {
    const g = instRef.current;
    if (!ready || !g) return;
    let alive = true;
    const paint = (hex) => {
      try {
        g.globeImageUrl(null);
        const m = g.globeMaterial();
        m.map = null;
        if (!m.color && baseColorRef.current) m.color = baseColorRef.current;
        m.color?.set?.(hex);
        m.needsUpdate = true;
      } catch (e) {
        console.warn("[globe] 표면 색 적용 실패", e);
      }
    };
    if (!imageUrl) {
      paint(materialColor ?? OCEAN);
      return;
    }
    const absolute = imageUrl.startsWith("//") ? "https:" + imageUrl : imageUrl;
    canLoadImage(absolute).then((ok) => {
      if (!alive || instRef.current !== g) return;
      if (ok) g.globeImageUrl(absolute);
      else paint(OCEAN);
    });
    return () => {
      alive = false;
    };
  }, [ready, imageUrl, materialColor]);
  return /* @__PURE__ */ jsxs("div", { style: { position: "relative", width: props.width, minHeight: error || !ready ? props.height : void 0 }, children: [
    /* @__PURE__ */ jsx("div", { ref: hostRef }),
    error && /* @__PURE__ */ jsx("div", { className: "absolute inset-0 flex items-center justify-center p-6 text-center text-sm font-semibold text-destructive", children: error }),
    !error && !ready && /* @__PURE__ */ jsx("div", { className: "absolute inset-0 flex items-center justify-center text-sm text-muted-foreground", children: "지구본을 불러오는 중…" })
  ] });
});
export default Globe;
