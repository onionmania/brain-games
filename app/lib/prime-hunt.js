export const GRID_SIZES = [
  { v: 5, label: "5 × 5", desc: "라운드당 25개" },
  { v: 7, label: "7 × 7", desc: "라운드당 49개" },
  { v: 10, label: "10 × 10", desc: "라운드당 100개" }
];
export function perRound(size) {
  return size * size;
}
export const FILTER_BASES = [2, 3, 5, 7];
export function isFiltered(n, bases) {
  return bases.some((b) => n % b === 0);
}
export function boardNumbers(size, round, bases = []) {
  const n = perRound(size);
  const skip = (round - 1) * n;
  const out = [];
  let seen = 0;
  let v = 1;
  const guard = skip + n * 200 + 1e5;
  while (out.length < n && v < guard) {
    if (!isFiltered(v, bases)) {
      if (seen >= skip) out.push(v);
      seen++;
    }
    v++;
  }
  return out;
}
export function isPrime(n) {
  if (!Number.isInteger(n) || n < 2) return false;
  if (n % 2 === 0) return n === 2;
  if (n % 3 === 0) return n === 3;
  for (let i = 5; i * i <= n; i += 6) {
    if (n % i === 0 || n % (i + 2) === 0) return false;
  }
  return true;
}
export function primeFactors(n) {
  const out = [];
  let v = n;
  for (let f = 2; f * f <= v; f++) {
    while (v % f === 0) {
      out.push(f);
      v /= f;
    }
  }
  if (v > 1) out.push(v);
  return out;
}
export function factorizationText(n) {
  const f = primeFactors(n);
  if (f.length <= 1) return `${n}`;
  return `${n} = ${f.join(" × ")}`;
}
export function factorizationPowers(n) {
  const f = primeFactors(n);
  if (f.length <= 1) return `${n}`;
  const groups = [];
  for (const p of f) {
    const last = groups[groups.length - 1];
    if (last && last[0] === p) last[1]++;
    else groups.push([p, 1]);
  }
  const sup = ["⁰", "¹", "²", "³", "⁴", "⁵", "⁶", "⁷", "⁸", "⁹"];
  return groups.map(([p, e]) => e === 1 ? `${p}` : `${p}${sup[e] ?? `^${e}`}`).join(" × ");
}
export const TIME_OPTIONS = [60, 120, 180, 300];
