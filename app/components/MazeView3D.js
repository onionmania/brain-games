import { jsx } from "../../vendor/react.js";
import { useEffect, useRef } from "../../vendor/react.js";
export function MazeView3D({ maze }) {
  const hostRef = useRef(null);
  useEffect(() => {
    let disposed = false;
    let cleanup = () => {
    };
    (async () => {
      const THREE = await import("three");
      const { LineSegments2 } = await import("three/examples/jsm/lines/LineSegments2.js");
      const { LineSegmentsGeometry } = await import("three/examples/jsm/lines/LineSegmentsGeometry.js");
      const { LineMaterial } = await import("three/examples/jsm/lines/LineMaterial.js");
      const host = hostRef.current;
      if (!host || disposed) return;
      const scene = new THREE.Scene();
      scene.background = new THREE.Color("#ffffff");
      const camera = new THREE.PerspectiveCamera(72, 1, 0.05, 120);
      const renderer = new THREE.WebGLRenderer({ antialias: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.domElement.style.width = "100%";
      renderer.domElement.style.height = "100%";
      renderer.domElement.style.display = "block";
      host.appendChild(renderer.domElement);
      const { size, cells } = maze;
      const isWall = (x, y) => x < 0 || y < 0 || x >= size || y >= size || cells[y][x].wall;
      const matCache = /* @__PURE__ */ new Map();
      const mat = (hex) => {
        let m = matCache.get(hex);
        if (!m) {
          m = new THREE.MeshBasicMaterial({ color: hex, side: THREE.DoubleSide });
          matCache.set(hex, m);
        }
        return m;
      };
      const WALL = "#dfe3ea";
      const FLOOR = "#ffffff";
      const CEIL = "#ffffff";
      const gcv = document.createElement("canvas");
      gcv.width = 4;
      gcv.height = 128;
      const gctx = gcv.getContext("2d");
      const grad = gctx.createLinearGradient(0, 0, 0, 128);
      grad.addColorStop(0, "#121212");
      grad.addColorStop(1, "#2c2c2c");
      gctx.fillStyle = grad;
      gctx.fillRect(0, 0, 4, 128);
      const charcoalTex = new THREE.CanvasTexture(gcv);
      const charcoalMat = new THREE.MeshBasicMaterial({
        map: charcoalTex,
        side: THREE.DoubleSide
      });
      const faceGeo = new THREE.PlaneGeometry(1, 1);
      const HINT_HEX = ["#ef4444", "#3b82f6", "#22c55e", "#eab308", "#a855f7", "#f97316"];
      const hintGeo = new THREE.PlaneGeometry(0.56, 0.56);
      const hintCache = /* @__PURE__ */ new Map();
      const hintTextures = [];
      const hintMat = (hex) => {
        let m = hintCache.get(hex);
        if (m) return m;
        const idx = Math.max(0, HINT_HEX.indexOf(hex)) % 6;
        const cv2 = document.createElement("canvas");
        cv2.width = cv2.height = 256;
        const g = cv2.getContext("2d");
        const C = 128;
        const R = 96;
        g.fillStyle = hex;
        g.strokeStyle = "#111827";
        g.lineWidth = 10;
        g.beginPath();
        if (idx === 0) {
          g.arc(C, C, R, 0, Math.PI * 2);
        } else if (idx === 1) {
          g.rect(C - R, C - R, R * 2, R * 2);
        } else if (idx === 2) {
          g.moveTo(C, C - R);
          g.lineTo(C + R, C + R);
          g.lineTo(C - R, C + R);
          g.closePath();
        } else if (idx === 3) {
          g.moveTo(C, C - R);
          g.lineTo(C + R, C);
          g.lineTo(C, C + R);
          g.lineTo(C - R, C);
          g.closePath();
        } else {
          const spikes = idx === 4 ? 5 : 6;
          for (let i = 0; i < spikes * 2; i++) {
            const a = Math.PI / spikes * i - Math.PI / 2;
            const rr = i % 2 === 0 ? R : R * 0.45;
            const fx = C + Math.cos(a) * rr;
            const fy = C + Math.sin(a) * rr;
            i === 0 ? g.moveTo(fx, fy) : g.lineTo(fx, fy);
          }
          g.closePath();
        }
        g.fill();
        g.stroke();
        const tex = new THREE.CanvasTexture(cv2);
        tex.anisotropy = 8;
        hintTextures.push(tex);
        m = new THREE.MeshBasicMaterial({ map: tex, transparent: true });
        hintCache.set(hex, m);
        return m;
      };
      const look = {
        0: [0, -1],
        1: [1, 0],
        2: [0, 1],
        3: [-1, 0]
      };
      const [lx, lz] = look[maze.dir];
      const sx = maze.start.x;
      const sy = maze.start.y;
      let backDepth = 1;
      while (!isWall(sx + lx * backDepth, sy + lz * backDepth)) backDepth++;
      const linePts = [];
      const snap = (v) => Math.round(v * 512) / 512;
      const addLine = (a, b) => linePts.push(snap(a[0]), snap(a[1]), snap(a[2]), snap(b[0]), snap(b[1]), snap(b[2]));
      for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
          const c = cells[y][x];
          const cx = x + 0.5;
          const cz = y + 0.5;
          if (c.wall) {
            const faces = [
              [0, -1],
              [1, 0],
              [0, 1],
              [-1, 0]
            ];
            const fwd = (x - sx) * lx + (y - sy) * lz;
            for (const [dx, dz] of faces) {
              if (isWall(x + dx, y + dz)) continue;
              const ox = cx + dx * 0.5;
              const oz = cz + dz * 0.5;
              const facesCamera = dx === -lx && dz === -lz;
              const isCharcoal = facesCamera && fwd > 0 && fwd < backDepth;
              const f = new THREE.Mesh(
                faceGeo,
                isCharcoal ? charcoalMat : mat(c.wallColor ?? WALL)
              );
              f.position.set(ox, 0.5, oz);
              if (dx !== 0) f.rotation.y = Math.PI / 2;
              scene.add(f);
              const px2 = dz === 0 ? 0 : 0.5;
              const pz2 = dz === 0 ? 0.5 : 0;
              const lox = ox + dx * 6e-3;
              const loz = oz + dz * 6e-3;
              addLine([lox - px2, 4e-3, loz - pz2], [lox + px2, 4e-3, loz + pz2]);
              addLine([lox - px2, 0.994, loz - pz2], [lox + px2, 0.994, loz + pz2]);
              addLine([lox - px2, 4e-3, loz - pz2], [lox - px2, 0.994, loz - pz2]);
              addLine([lox + px2, 4e-3, loz + pz2], [lox + px2, 0.994, loz + pz2]);
            }
          } else {
            const fl = new THREE.Mesh(faceGeo, mat(FLOOR));
            fl.rotation.x = -Math.PI / 2;
            fl.position.set(cx, 0, cz);
            scene.add(fl);
            if (c.floorColor) {
              const hm = new THREE.Mesh(hintGeo, hintMat(c.floorColor));
              hm.rotation.x = -Math.PI / 2;
              hm.position.set(cx, 8e-3, cz);
              scene.add(hm);
            }
            const ce = new THREE.Mesh(faceGeo, mat(CEIL));
            ce.rotation.x = Math.PI / 2;
            ce.position.set(cx, 1, cz);
            scene.add(ce);
            addLine([x, 4e-3, y], [x + 1, 4e-3, y]);
            addLine([x, 4e-3, y + 1], [x + 1, 4e-3, y + 1]);
            addLine([x, 4e-3, y], [x, 4e-3, y + 1]);
            addLine([x + 1, 4e-3, y], [x + 1, 4e-3, y + 1]);
          }
        }
      }
      const gridGeo = new LineSegmentsGeometry();
      gridGeo.setPositions(linePts);
      const gridMat = new LineMaterial({
        color: 2042167,
        linewidth: 2,
        // pixels — identical stroke for every edge at any depth
        worldUnits: false,
        alphaToCoverage: false,
        dashed: false
      });
      gridMat.resolution.set(1, 1);
      const lines = new LineSegments2(gridGeo, gridMat);
      lines.computeLineDistances();
      lines.renderOrder = 999;
      scene.add(lines);
      const px = sx + 0.5;
      const pz = sy + 0.5;
      const cv = document.createElement("canvas");
      cv.width = cv.height = 256;
      const g2d = cv.getContext("2d");
      g2d.fillStyle = "rgba(250, 204, 21, 0.92)";
      g2d.beginPath();
      g2d.arc(128, 128, 108, 0, Math.PI * 2);
      g2d.fill();
      g2d.fillStyle = "#111827";
      g2d.font = "bold 170px system-ui, sans-serif";
      g2d.textAlign = "center";
      g2d.textBaseline = "middle";
      g2d.fillText("?", 128, 140);
      const markTex = new THREE.CanvasTexture(cv);
      const markMat = new THREE.MeshBasicMaterial({ map: markTex, transparent: true });
      const markGeo = new THREE.PlaneGeometry(0.62, 0.62);
      const mark = new THREE.Mesh(markGeo, markMat);
      mark.rotation.x = -Math.PI / 2;
      mark.position.set(px, 0.012, pz);
      scene.add(mark);
      camera.position.set(px - lx * 0.34, 0.55, pz - lz * 0.34);
      camera.lookAt(px + lx * 2, 0.42, pz + lz * 2);
      const resize = () => {
        const w = Math.round(host.clientWidth || 1);
        const h = Math.round(host.clientHeight || 1);
        renderer.setSize(w, h, false);
        const dpr = renderer.getPixelRatio();
        gridMat.resolution.set(w * dpr, h * dpr);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.render(scene, camera);
      };
      resize();
      const ro = new ResizeObserver(resize);
      ro.observe(host);
      cleanup = () => {
        ro.disconnect();
        renderer.dispose();
        faceGeo.dispose();
        gridGeo.dispose();
        gridMat.dispose();
        markGeo.dispose();
        markMat.dispose();
        markTex.dispose();
        hintGeo.dispose();
        hintCache.forEach((m) => m.dispose());
        hintTextures.forEach((t) => t.dispose());
        charcoalMat.dispose();
        charcoalTex.dispose();
        matCache.forEach((m) => m.dispose());
        if (renderer.domElement.parentNode === host) host.removeChild(renderer.domElement);
      };
    })().catch((e) => {
      console.error(e);
      const host = hostRef.current;
      if (!host || disposed) return;
      const note = document.createElement("div");
      note.className = "absolute inset-0 flex items-center justify-center p-6 text-center text-sm font-semibold text-destructive";
      note.textContent = "3D 화면을 불러오지 못했습니다. 인터넷 연결을 확인해 주세요.";
      host.appendChild(note);
      cleanup = () => note.remove();
    });
    return () => {
      disposed = true;
      cleanup();
    };
  }, [maze]);
  return /* @__PURE__ */ jsx("div", { ref: hostRef, className: "absolute inset-0" });
}
