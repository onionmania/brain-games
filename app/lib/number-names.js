const BASE = ["n", "m", "b", "tr", "quadr", "quint", "sext", "sept", "oct", "non"];
const UNITS = ["", "un", "duo", "tre", "quattuor", "quinqua", "se", "septe", "octo", "nove"];
const TENS = ["", "deci", "viginti", "triginta", "quadraginta", "quinquaginta", "sexaginta", "septuaginta", "octoginta", "nonaginta"];
const HUNDREDS = ["", "centi", "ducenti", "trecenti", "quadringenti", "quingenti", "sescenti", "septingenti", "octingenti", "nongenti"];
const TENS_LINK = ["", "n", "ms", "ns", "ns", "ns", "n", "n", "mx", ""];
const HUNDREDS_LINK = ["", "nx", "n", "ns", "ns", "ns", "n", "n", "mx", ""];
export const ROLE_INFO = {
  multiplier: { label: "앞자리 수", desc: "ten / one hundred" },
  unit: { label: "일의 자리 접두사", desc: "un, duo, tre …" },
  tens: { label: "십의 자리 어근", desc: "deci, viginti, triginta …" },
  base: { label: "기본 · 백의 자리 어근", desc: "m, b, tr / centi, ducenti …" },
  ending: { label: "어미 · 묶음 연결", desc: "-illion / -illi-" },
  word: { label: "특별한 이름", desc: "one, ten, thousand, googol" }
};
export const REFERENCE_COLUMNS = [
  { role: "unit", label: "일의 자리 접두사", entries: [["un", "1"], ["duo", "2"], ["tre / tres", "3"], ["quattuor", "4"], ["quinqua", "5"], ["se / ses / sex", "6"], ["septe / septen / septem", "7"], ["octo", "8"], ["nove / noven / novem", "9"]] },
  { role: "tens", label: "십의 자리 어근", entries: TENS.slice(1).map((text, i) => [`${text} / ${text.slice(0, -1)}`, String((i + 1) * 10)]) },
  { role: "base", label: "기본", entries: BASE.map((text, i) => [text, String(i)]) },
  { role: "base", label: "백의 자리 어근", entries: HUNDREDS.slice(1).map((text, i) => [`${text} / ${text.slice(0, -1)}`, String((i + 1) * 100)]) }
];
export const REFERENCE_NOTES = [
  { role: "ending", label: "어미 · 묶음 연결", entries: [["-illion", "n번째 이름은 10의 (3n+3)제곱"], ["-illi-", "이름 순번을 세 자리씩 연결 (각 묶음은 1,000진법)"]] },
  { role: "word", label: "특별한 이름", entries: [["one", "1"], ["ten", "10"], ["hundred", "100"], ["thousand", "1,000"], ["googol", "10의 100제곱"], ["googolplex", "10의 googol제곱"], ["googolplexian", "10의 googolplex제곱 · 제안된 비표준 이름"]] }
];
function blockParts(block, blockPower) {
  const meaning = (value) => blockPower === 0 ? `${value}을 뜻함` : `${value} × 1,000의 ${blockPower}제곱`;
  if (block < 10) return [{ text: BASE[block], role: "base", meaning: meaning(block) }];
  const u = block % 10;
  const t = Math.floor(block / 10) % 10;
  const h = Math.floor(block / 100);
  const link = t ? TENS_LINK[t] : HUNDREDS_LINK[h];
  let unit = UNITS[u];
  if (u === 3 && /[sx]/.test(link)) unit += "s";
  if (u === 6) unit += link.includes("s") ? "s" : link.includes("x") ? "x" : "";
  if (u === 7 || u === 9) unit += link.includes("m") ? "m" : link.includes("n") ? "n" : "";
  const parts = [];
  if (u) parts.push({ text: unit, role: "unit", meaning: meaning(u) });
  if (t) parts.push({ text: TENS[t], role: "tens", meaning: meaning(t * 10) });
  if (h) parts.push({ text: HUNDREDS[h], role: "base", meaning: meaning(h * 100) });
  const last = parts.at(-1);
  if (last) last.text = last.text.slice(0, -1);
  return parts;
}
export function illionParts(n) {
  if (!Number.isSafeInteger(n) || n < 1) throw new RangeError("The -illion index must be a positive safe integer");
  const blocks = [];
  for (let remaining = n; remaining > 0; remaining = Math.floor(remaining / 1e3)) blocks.unshift(remaining % 1e3);
  return blocks.flatMap((block, i) => [
    ...blockParts(block, blocks.length - i - 1),
    {
      text: i === blocks.length - 1 ? "illion" : "illi",
      role: "ending",
      meaning: i === blocks.length - 1 ? "큰 수 이름의 어미" : "다음 세 자리 묶음 연결"
    }
  ]);
}
export function illionName(n) {
  return illionParts(n).map((p) => p.text).join("");
}
export function powerName(value) {
  const exp = selectExponent(value);
  const base = { exp, digits: exp <= 1e4 ? "1" + "0".repeat(exp) : `10^${exp}`, illionN: null };
  if (exp <= 2) {
    const text = ["one", "ten", "hundred"][exp];
    return {
      ...base,
      multiplier: null,
      parts: [{ text, role: "word", meaning: `${10 ** exp}을 뜻함` }],
      full: exp === 2 ? "one hundred" : text,
      special: ["10⁰은 1이에요. 0이 아닌 수의 0제곱은 1이에요.", "10¹은 그냥 10이에요.", "100은 hundred. 앞에 one을 붙여 one hundred라고 읽어요."][exp]
    };
  }
  const remainder = (exp - 3) % 3;
  const multiplier = remainder === 0 ? null : remainder === 1 ? "ten" : "one hundred";
  if (exp < 6) return { ...base, multiplier, parts: [{ text: "thousand", role: "word", meaning: "1,000을 뜻함" }], full: `${multiplier ?? "one"} thousand`, special: "thousand는 -illion 규칙에 속하지 않는 특별한 이름이에요." };
  const n = Math.floor((exp - 3) / 3);
  const parts = illionParts(n);
  return { ...base, illionN: n, multiplier, parts, full: `${multiplier ? multiplier + " " : ""}${parts.map((p) => p.text).join("")}`, alias: exp === 100 ? "googol" : void 0 };
}
export const MIN_EXP = 0;
export function selectExponent(value) {
  return Number.isFinite(value) ? Math.max(MIN_EXP, Math.min(Number.MAX_SAFE_INTEGER, Math.round(value))) : MIN_EXP;
}
export function moveExponent(exp, direction, step) {
  return selectExponent(exp + direction * step);
}
export function rulerLabels(position, radius = 8) {
  const center = selectExponent(position);
  return Array.from({ length: radius * 2 + 1 }, (_, i) => center + i - radius).filter((value) => value >= MIN_EXP && Number.isSafeInteger(value));
}
export function groupDigits(s) {
  return s.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}
export const SUPERSCRIPT = (n) => String(n).replace(/\d/g, (d) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[+d]);
