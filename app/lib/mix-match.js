export const SEG_KEYS = ["a", "b", "c", "d", "e", "f", "g"];
export const SEG_POINTS = {
  a: "16,6 44,6 49,11 44,16 16,16 11,11",
  b: "44,16 49,11 54,16 54,44 49,49 44,44",
  c: "44,56 49,51 54,56 54,84 49,89 44,84",
  d: "16,84 44,84 49,89 44,94 16,94 11,89",
  e: "6,56 11,51 16,56 16,84 11,89 6,84",
  f: "6,16 11,11 16,16 16,44 11,49 6,44",
  g: "16,45 44,45 49,50 44,55 16,55 11,50"
};
export const DIGIT_SEGMENTS = {
  0: ["a", "b", "c", "d", "e", "f"],
  1: ["b", "c"],
  2: ["a", "b", "g", "e", "d"],
  3: ["a", "b", "g", "c", "d"],
  4: ["f", "g", "b", "c"],
  5: ["a", "f", "g", "c", "d"],
  6: ["a", "f", "g", "e", "c", "d"],
  7: ["a", "b", "c"],
  8: ["a", "b", "c", "d", "e", "f", "g"],
  9: ["a", "b", "c", "d", "f", "g"]
};
export const DIFFICULTIES = [
  { v: 1, label: "입문 · 1자리 · 2조각" },
  { v: 2, label: "쉬움 · 2자리 · 2조각" },
  { v: 3, label: "보통 · 3자리 · 3조각" },
  { v: 4, label: "어려움 · 4자리 · 3조각" }
];
function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
export function splitDigit(digit, split) {
  const segs = shuffle(DIGIT_SEGMENTS[digit] ?? []);
  const groups = Array.from({ length: split }, () => []);
  const order = shuffle(Array.from({ length: split }, (_, i) => i));
  segs.forEach((s, i) => groups[order[i % split]].push(s));
  return groups;
}
export function makeQuestion(digitsCount, split, excludeZero = false) {
  const digits = [];
  for (let i = 0; i < digitsCount; i++) {
    const d = i === 0 && digitsCount > 1 ? 1 + Math.floor(Math.random() * 9) : Math.floor(Math.random() * 10);
    digits.push(d);
  }
  if (excludeZero && digits.includes(0)) return makeQuestion(digitsCount, split, true);
  const value = Number(digits.join(""));
  return { value, digits, groups: digits.map((d) => splitDigit(d, split)) };
}
export function digitSum(n) {
  return String(n).split("").reduce((s, c) => s + Number(c), 0);
}
export function digitProduct(n) {
  return String(n).split("").reduce((p, c) => p * Number(c), 1);
}
export function answerOf(q, mode) {
  if (mode === "digitsum") return digitSum(q.value);
  if (mode === "digitproduct") return digitProduct(q.value);
  return q.value;
}
