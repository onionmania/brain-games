import { FLAGS_BY_REGION } from "./dobble-flags.js";
export const GARLAND_DIFFICULTIES = [
  { id: "intro", label: "입문", desc: "4×4 · 4개 제시 · 2개 찾기", grid: 4, show: 4, marks: 2 },
  { id: "easy", label: "쉬움", desc: "4×4 · 6개 제시 · 3개 찾기", grid: 4, show: 6, marks: 3 },
  { id: "normal", label: "보통", desc: "5×5 · 8개 제시 · 4개 찾기", grid: 5, show: 8, marks: 4 },
  { id: "hard", label: "어려움", desc: "5×5 · 10개 제시 · 5개 찾기 (방송 규칙)", grid: 5, show: 10, marks: 5 }
];
const LOOKALIKES = [
  ["id", "mc", "pl"],
  ["td", "ro", "ad", "md"],
  ["ie", "ci", "it", "mx"],
  ["nl", "lu", "hr", "ru", "sk", "si", "rs"],
  ["au", "nz", "fj", "tv"],
  ["no", "is", "dk", "se", "fi", "fo"],
  ["us", "lr", "my", "cu", "pr"],
  ["ve", "co", "ec"],
  ["sd", "ye", "eg", "sy", "iq", "ly"],
  ["ml", "gn", "sn", "cm", "bf", "gh", "et", "bo"],
  ["bd", "jp", "pw"],
  ["th", "cr"],
  ["lt", "bg", "hu", "ee", "de", "be", "am"],
  ["gb", "au", "nz"],
  ["sv", "ni", "hn", "gt"],
  ["ae", "kw", "jo", "ps", "sa"],
  ["bh", "qa"]
];
const GROUP_OF = {};
LOOKALIKES.forEach((g, i) => g.forEach((c) => (GROUP_OF[c] ??= []).push(i)));
function groupsOf(key) {
  return GROUP_OF[key.replace("flag:", "")] ?? [];
}
export function shuffle(arr, rng = Math.random) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
export function poolFor(region) {
  return FLAGS_BY_REGION[region];
}
export function makeRound(region, show, grid, marks, exclude = /* @__PURE__ */ new Set(), rng = Math.random) {
  const pool = poolFor(region);
  const cells = Math.min(grid * grid, pool.length);
  const m = Math.min(marks, show, cells);
  const distract = cells - m;
  const showN = Math.min(show, pool.length - distract);
  const used = /* @__PURE__ */ new Set();
  const taken = /* @__PURE__ */ new Set();
  const targets = [];
  const decoys = [];
  const take = (list, out, limit, strict) => {
    for (const k of list) {
      if (out.length >= limit) break;
      if (taken.has(k)) continue;
      const gs = groupsOf(k);
      if (strict && gs.some((g) => used.has(g))) continue;
      out.push(k);
      taken.add(k);
      gs.forEach((g) => used.add(g));
    }
  };
  const shuffled = shuffle(pool, rng);
  const ordered = [...shuffled.filter((k) => !exclude.has(k)), ...shuffled.filter((k) => exclude.has(k))];
  take(ordered, targets, showN, true);
  take(shuffle(pool, rng), decoys, distract, true);
  take(shuffle(pool, rng), targets, showN, false);
  take(shuffle(pool, rng), decoys, distract, false);
  const answers = shuffle(targets, rng).slice(0, m);
  return { targets, answers, options: shuffle([...answers, ...decoys], rng) };
}
export function scoreMarks(answers, marked) {
  const t = new Set(answers);
  return marked.filter((m) => t.has(m)).length;
}
