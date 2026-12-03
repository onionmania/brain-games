import { FLAGS_BY_REGION } from "./dobble-flags.js";
export const GARLAND_DIFFICULTIES = [
  { id: "intro", label: "입문", desc: "10개 중 4개 찾기", options: 10, show: 4 },
  { id: "easy", label: "쉬움", desc: "15개 중 6개 찾기", options: 15, show: 6 },
  { id: "normal", label: "보통", desc: "20개 중 8개 찾기", options: 20, show: 8 },
  { id: "hard", label: "어려움", desc: "25개 중 10개 찾기 (방송 규칙)", options: 25, show: 10 }
];
export function marksFor(show) {
  return Math.max(1, Math.ceil(show / 2));
}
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
export function makeRound(region, show, options, exclude = /* @__PURE__ */ new Set(), rng = Math.random) {
  const pool = poolFor(region);
  const total = Math.min(options, pool.length);
  const want = Math.min(show, total);
  const used = /* @__PURE__ */ new Set();
  const picked = [];
  const take = (list, limit) => {
    for (const k of list) {
      if (picked.length >= limit) break;
      if (picked.includes(k)) continue;
      const gs = groupsOf(k);
      if (gs.some((g) => used.has(g))) continue;
      picked.push(k);
      gs.forEach((g) => used.add(g));
    }
  };
  const shuffled = shuffle(pool, rng);
  const fresh = shuffled.filter((k) => !exclude.has(k));
  const stale = shuffled.filter((k) => exclude.has(k));
  take([...fresh, ...stale], want);
  const targets = [...picked];
  take([...shuffle(pool, rng)], total);
  for (const k of shuffle(pool, rng)) {
    if (picked.length >= total) break;
    if (!picked.includes(k)) picked.push(k);
  }
  return { targets, options: shuffle(picked, rng) };
}
export function scoreMarks(targets, marked) {
  const t = new Set(targets);
  return marked.filter((m) => t.has(m)).length;
}
