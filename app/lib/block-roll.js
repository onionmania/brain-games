export const DIRS = ["xp", "xm", "yp", "ym"];
export const DIR_DELTA = { xp: [1, 0], xm: [-1, 0], yp: [0, 1], ym: [0, -1] };
export function parseLevel(level) {
  const h = level.rows.length;
  const w = Math.max(...level.rows.map((r) => r.length));
  let start = { x: -1, y: -1 };
  let goal = { x: -1, y: -1 };
  const tiles = [];
  for (let y = 0; y < h; y++) {
    const row = [];
    for (let x = 0; x < w; x++) {
      const c = level.rows[y][x] ?? ".";
      if (c === "S") {
        start = { x, y };
        row.push("o");
      } else if (c === "G") {
        goal = { x, y };
        row.push("G");
      } else if (c === "o") row.push("o");
      else if (c === "f") row.push("f");
      else row.push(null);
    }
    tiles.push(row);
  }
  return { w, h, tiles, start, goal };
}
export function cells(s) {
  if (s.o === 0) return [[s.x, s.y]];
  if (s.o === 1) return [[s.x, s.y], [s.x + 1, s.y]];
  return [[s.x, s.y], [s.x, s.y + 1]];
}
export function roll(s, d) {
  const { x, y, o } = s;
  if (o === 0) {
    if (d === "xp") return { x: x + 1, y, o: 1 };
    if (d === "xm") return { x: x - 2, y, o: 1 };
    if (d === "yp") return { x, y: y + 1, o: 2 };
    return { x, y: y - 2, o: 2 };
  }
  if (o === 1) {
    if (d === "xp") return { x: x + 2, y, o: 0 };
    if (d === "xm") return { x: x - 1, y, o: 0 };
    if (d === "yp") return { x, y: y + 1, o: 1 };
    return { x, y: y - 1, o: 1 };
  }
  if (d === "xp") return { x: x + 1, y, o: 2 };
  if (d === "xm") return { x: x - 1, y, o: 2 };
  if (d === "yp") return { x, y: y + 2, o: 0 };
  return { x, y: y - 1, o: 0 };
}
const tileAt = (b, x, y) => x < 0 || y < 0 || x >= b.w || y >= b.h ? null : b.tiles[y][x];
export function judge(b, s) {
  for (const [cx, cy] of cells(s)) if (!tileAt(b, cx, cy)) return "fall";
  if (s.o === 0) {
    const t = tileAt(b, s.x, s.y);
    if (t === "f") return "break";
    if (t === "G") return "win";
  }
  return "ok";
}
export const startState = (b) => ({ x: b.start.x, y: b.start.y, o: 0 });
const key = (s) => (s.y * 64 + s.x + 8) * 3 + s.o;
export function solve(b, from = startState(b)) {
  const seen = /* @__PURE__ */ new Map();
  const k0 = key(from);
  seen.set(k0, { prev: -1, d: null, s: from });
  const queue = [from];
  for (let qi = 0; qi < queue.length; qi++) {
    const cur = queue[qi];
    const ck = key(cur);
    for (const d of DIRS) {
      const nx = roll(cur, d);
      const r = judge(b, nx);
      if (r === "fall" || r === "break") continue;
      const nk = key(nx);
      if (seen.has(nk)) continue;
      seen.set(nk, { prev: ck, d, s: nx });
      if (r === "win") {
        const path = [];
        let k = nk;
        while (seen.get(k).prev !== -1) {
          path.push(seen.get(k).d);
          k = seen.get(k).prev;
        }
        return path.reverse();
      }
      queue.push(nx);
    }
  }
  return null;
}
export const LEVELS = [
  {
    name: "첫걸음",
    rows: [
      "ooo.......",
      "oSooooo...",
      "ooooooooo.",
      "....oooGoo",
      "....ooooo."
    ]
  },
  {
    name: "지그재그",
    rows: [
      "ooo.....",
      "oSo.....",
      "ooo.....",
      ".ooooo..",
      ".oooooo.",
      ".....ooo",
      ".....oGo",
      ".....ooo"
    ]
  },
  {
    name: "돌아가기",
    rows: [
      "oooo....oooo",
      "oSoo....ooGo",
      "oooo....oooo",
      "..oooooooo..",
      "..oooooooo.."
    ]
  },
  {
    name: "좁은 길",
    rows: [
      "ooo.......",
      "oSoo......",
      "ooooooo...",
      "..oooooooo",
      "......ooGo",
      ".......ooo"
    ]
  },
  {
    name: "긴 복도",
    rows: [
      "oooooo......",
      "oSoooo......",
      "oooooo......",
      "...ooo..ooo.",
      "...ooooooooo",
      "........oGoo",
      "........ooo."
    ]
  },
  {
    name: "미로 같은 길",
    rows: [
      "oooooooo..",
      "oSooooooo.",
      "oooo.ooooo",
      "..oo.ooooo",
      "..oooooo.o",
      "..oo..ooGo",
      "..oo..oooo"
    ]
  },
  {
    name: "계단",
    rows: [
      "ooo.......",
      "oSoo......",
      "ooooo.....",
      "..ooooo...",
      "....ooooo.",
      "......oooo",
      "........Go"
    ]
  },
  {
    name: "섬 건너기",
    rows: [
      "ooo......ooo",
      "oSo......oGo",
      "ooo..ooo.ooo",
      ".oooooooooo.",
      "..ooo..ooo..",
      "..ooo..ooo.."
    ]
  },
  {
    name: "부서지는 다리",
    rows: [
      "ooo.......",
      "oSoo......",
      "ooooooo...",
      "...fffoooo",
      "...fffooGo",
      "...ooo.ooo"
    ]
  },
  {
    name: "약한 길",
    rows: [
      "ooo........",
      "oSoo.......",
      "ooffffooo..",
      "..oooofooo.",
      "......fooGo",
      "......ooooo"
    ]
  },
  {
    name: "마지막 시험",
    rows: [
      "oooo......ooo",
      "oSoo..oooooGo",
      "oooffffoooooo",
      "..ooooofoo...",
      "..ooo..fooo..",
      "..ooo..ooooo.",
      "..oooooffooo."
    ]
  },
  {
    name: "깨질라",
    rows: [
      "ooo.......oo",
      "oSo.fffff.oo",
      "ooo.fooof.oG",
      ".ooofooofoo.",
      "..oofffffoo.",
      "..oooo..ooo."
    ]
  }
];
