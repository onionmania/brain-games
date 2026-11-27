function digits(n) {
  return Math.abs(n).toString().split("").map((d) => parseInt(d, 10));
}
function countCircles(n) {
  const map = { "0": 1, "6": 1, "8": 2, "9": 1 };
  return digits(n).reduce((s, d) => s + (map[String(d)] ?? 0), 0);
}
function gcd(a, b) {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b) {
    [a, b] = [b, a % b];
  }
  return a || 1;
}
function lcm(a, b) {
  if (a === 0 || b === 0) return 0;
  return Math.abs(a * b) / gcd(a, b);
}
function isPrime(n) {
  if (n < 2) return false;
  if (n < 4) return true;
  if (n % 2 === 0) return false;
  for (let i = 3; i * i <= n; i += 2) if (n % i === 0) return false;
  return true;
}
function primesBetween(a, b) {
  const lo = Math.min(a, b) + 1;
  const hi = Math.max(a, b) - 1;
  let c = 0;
  for (let i = lo; i <= hi; i++) if (isPrime(i)) c++;
  return c;
}
function reverseNum(n) {
  return parseInt(String(Math.abs(n)).split("").reverse().join(""), 10) || 0;
}
function digitalRoot(n) {
  n = Math.abs(n);
  while (n >= 10) n = digits(n).reduce((s, d) => s + d, 0);
  return n;
}
const LED_MAP = {
  "0": 6,
  "1": 2,
  "2": 5,
  "3": 5,
  "4": 4,
  "5": 5,
  "6": 6,
  "7": 3,
  "8": 7,
  "9": 6
};
function ledCount(n) {
  return digits(n).reduce((s, d) => s + (LED_MAP[String(d)] ?? 0), 0);
}
function symmetricDigits(n) {
  const set = /* @__PURE__ */ new Set(["0", "1", "8"]);
  return digits(n).reduce((s, d) => s + (set.has(String(d)) ? 1 : 0), 0);
}
function adjDiffSum(n) {
  const ds = digits(n);
  let s = 0;
  for (let i = 1; i < ds.length; i++) s += Math.abs(ds[i] - ds[i - 1]);
  return s;
}
export const RULES = [
  // ===== Intro =====
  { id: "i_add", level: "intro", description: "두 수를 더한 값", formula: "A + B", fn: (a, b) => a + b, aRange: [1, 20], bRange: [1, 20] },
  { id: "i_absdiff", level: "intro", description: "두 수의 차의 절댓값 |A − B|", formula: "|A − B|", fn: (a, b) => Math.abs(a - b), aRange: [1, 30], bRange: [1, 30] },
  { id: "i_mul", level: "intro", description: "두 수의 곱 A × B", formula: "A × B", fn: (a, b) => a * b, aRange: [1, 12], bRange: [1, 12] },
  { id: "i_div", level: "intro", description: "A ÷ B (A가 B의 배수일 때만 성립)", formula: "A ÷ B", fn: (a, b) => b !== 0 && a % b === 0 ? a / b : null, aRange: [4, 60], bRange: [2, 10] },
  { id: "i_avg", level: "intro", description: "(A + B) ÷ 2 (합이 짝수일 때만 성립)", formula: "(A + B) ÷ 2", fn: (a, b) => (a + b) % 2 === 0 ? (a + b) / 2 : null, aRange: [1, 30], bRange: [1, 30] },
  { id: "i_max", level: "intro", description: "두 수 중 큰 값 max(A, B)", formula: "max(A, B)", fn: (a, b) => Math.max(a, b), aRange: [1, 50], bRange: [1, 50] },
  { id: "i_min", level: "intro", description: "두 수 중 작은 값 min(A, B)", formula: "min(A, B)", fn: (a, b) => Math.min(a, b), aRange: [1, 50], bRange: [1, 50] },
  { id: "i_digitcount", level: "intro", description: "A의 자릿수와 B의 자릿수의 차", formula: "| len(A) − len(B) |", fn: (a, b) => Math.abs(String(a).length - String(b).length), aRange: [1, 9999], bRange: [1, 9999] },
  // ===== Easy =====
  { id: "e_sum2", level: "easy", description: "(두 수의 합) × 2", formula: "(A + B) × 2", fn: (a, b) => (a + b) * 2, aRange: [1, 20], bRange: [1, 20] },
  { id: "e_sum3", level: "easy", description: "(두 수의 합) × 3", formula: "(A + B) × 3", fn: (a, b) => (a + b) * 3, aRange: [1, 15], bRange: [1, 15] },
  { id: "e_mul1", level: "easy", description: "(A × B) + 1", formula: "A × B + 1", fn: (a, b) => a * b + 1, aRange: [1, 12], bRange: [1, 12] },
  { id: "e_mulm1", level: "easy", description: "(A × B) − 1", formula: "A × B − 1", fn: (a, b) => a * b - 1, aRange: [2, 12], bRange: [2, 12] },
  { id: "e_concat", level: "easy", description: "두 수를 이어 붙여 만든 수 (예: 12·34 → 1234)", formula: "concat(A, B)", fn: (a, b) => parseInt(`${a}${b}`, 10), aRange: [1, 99], bRange: [1, 99] },
  { id: "e_alldigits", level: "easy", description: "두 수를 이루는 모든 자릿수의 합", formula: "digitSum(A) + digitSum(B)", fn: (a, b) => digits(a).reduce((s, d) => s + d, 0) + digits(b).reduce((s, d) => s + d, 0), aRange: [10, 99], bRange: [10, 99] },
  { id: "e_lastdigits", level: "easy", description: "A의 마지막 자리 + B의 마지막 자리", formula: "(A mod 10) + (B mod 10)", fn: (a, b) => a % 10 + b % 10, aRange: [10, 99], bRange: [10, 99] },
  // ===== Normal =====
  { id: "n_2ab", level: "normal", description: "2A + B", formula: "2·A + B", fn: (a, b) => 2 * a + b, aRange: [1, 20], bRange: [1, 20] },
  { id: "n_a2b", level: "normal", description: "A + 2B", formula: "A + 2·B", fn: (a, b) => a + 2 * b, aRange: [1, 20], bRange: [1, 20] },
  { id: "n_sumdiff", level: "normal", description: "(A + B) × |A − B|", formula: "(A + B) × |A − B|", fn: (a, b) => (a + b) * Math.abs(a - b), aRange: [3, 15], bRange: [1, 15] },
  { id: "n_gcd", level: "normal", description: "두 수의 최대공약수 (GCD)", formula: "gcd(A, B)", fn: (a, b) => gcd(a, b), aRange: [4, 60], bRange: [4, 60] },
  { id: "n_lcm", level: "normal", description: "두 수의 최소공배수 (LCM)", formula: "lcm(A, B)", fn: (a, b) => lcm(a, b), aRange: [2, 12], bRange: [2, 12], maxResult: 60 },
  { id: "n_primes", level: "normal", description: "두 수 사이(양 끝 제외)에 있는 소수의 개수", formula: "count { prime p : min<p<max }", fn: (a, b) => primesBetween(a, b), aRange: [2, 10], bRange: [12, 22], maxResult: 5 },
  { id: "n_clock", level: "normal", description: "(A + B) mod 12 (0이면 12) — 시계 셈법", formula: "((A + B − 1) mod 12) + 1", fn: (a, b) => {
    const r = (a + b) % 12;
    return r === 0 ? 12 : r;
  }, aRange: [1, 20], bRange: [1, 20] },
  { id: "n_dr_sum", level: "normal", description: "(A + B)의 디지털 루트 (자릿수 합을 반복해 한 자리)", formula: "digitalRoot(A + B)", fn: (a, b) => digitalRoot(a + b), aRange: [10, 99], bRange: [10, 99] },
  { id: "n_dr_mul", level: "normal", description: "(A × B)의 디지털 루트", formula: "digitalRoot(A × B)", fn: (a, b) => digitalRoot(a * b), aRange: [2, 30], bRange: [2, 30] },
  { id: "n_dr_diff", level: "normal", description: "|A − B|의 디지털 루트", formula: "digitalRoot(|A − B|)", fn: (a, b) => digitalRoot(Math.abs(a - b)), aRange: [10, 99], bRange: [10, 99] },
  { id: "n_circles", level: "normal", description: "두 수 자릿수의 닫힌 원의 총 개수 (0·6·9 = 1개, 8 = 2개)", formula: "circles(A) + circles(B)  (0·6·9→1, 8→2)", fn: (a, b) => countCircles(a) + countCircles(b), aRange: [10, 999], bRange: [10, 999] },
  { id: "n_cond_gt", level: "normal", description: "A > B 이면 A − B, 아니면 A + B", formula: "if A > B: A − B, else: A + B", fn: (a, b) => a > b ? a - b : a + b, aRange: [1, 30], bRange: [1, 30], branch: (a, b) => a > b ? "A" : "B" },
  { id: "n_cond_even", level: "normal", description: "(A + B)가 짝수이면 A + B, 홀수이면 |A − B|", formula: "if (A+B) even: A + B, else: |A − B|", fn: (a, b) => (a + b) % 2 === 0 ? a + b : Math.abs(a - b), aRange: [1, 30], bRange: [1, 30], branch: (a, b) => (a + b) % 2 === 0 ? "A" : "B" },
  // ===== Hard =====
  { id: "h_reverse", level: "hard", description: "A의 자릿수를 뒤집은 뒤 B를 더한 값", formula: "reverse(A) + B", fn: (a, b) => a % 10 === 0 ? null : reverseNum(a) + b, aRange: [11, 99], bRange: [1, 30] },
  { id: "h_firstlast", level: "hard", description: "A의 첫째 자리 숫자 × B의 마지막 자리 숫자", formula: "firstDigit(A) × (B mod 10)", fn: (a, b) => digits(a)[0] * (b % 10), aRange: [10, 99], bRange: [10, 99] },
  { id: "h_led", level: "hard", description: "두 수를 7-세그먼트로 표시할 때 필요한 선분의 총 개수", formula: "segments(A) + segments(B)", fn: (a, b) => ledCount(a) + ledCount(b), aRange: [10, 99], bRange: [10, 99] },
  { id: "h_sym", level: "hard", description: "두 수의 자릿수 중 좌우 대칭 숫자(0·1·8) 개수", formula: "count(digits ∈ {0,1,8})", fn: (a, b) => symmetricDigits(a) + symmetricDigits(b), aRange: [10, 50], bRange: [10, 50] },
  { id: "h_adj", level: "hard", description: "각 수의 인접한 자릿수 차의 절댓값 합", formula: "Σ|d(i+1) − d(i)|  for each number", fn: (a, b) => adjDiffSum(a) + adjDiffSum(b), aRange: [10, 50], bRange: [10, 50] },
  { id: "h_cond_lg_even", level: "hard", description: "두 수 중 큰 쪽이 짝수이면 A + B, 홀수이면 |A − B|", formula: "if max(A,B) even: A + B, else: |A − B|", fn: (a, b) => {
    const M = Math.max(a, b);
    return M % 2 === 0 ? a + b : Math.abs(a - b);
  }, aRange: [10, 50], bRange: [10, 50], branch: (a, b) => Math.max(a, b) % 2 === 0 ? "A" : "B" }
];
function ri(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}
export function pickRule(level) {
  const pool = RULES.filter((r) => r.level === level);
  return pool[Math.floor(Math.random() * pool.length)];
}
export function generatePair(rule) {
  for (let t = 0; t < 60; t++) {
    const p = [ri(rule.aRange[0], rule.aRange[1]), ri(rule.bRange[0], rule.bRange[1])];
    if (safe(rule, p[0], p[1]) !== null) return p;
  }
  return [rule.aRange[0], rule.bRange[0]];
}
function safe(rule, a, b) {
  if (a < 0 || a > 99 || b < 0 || b > 99) return null;
  const r = rule.fn(a, b);
  if (r === null || r === void 0) return null;
  if (!Number.isFinite(r) || !Number.isInteger(r)) return null;
  if (r < 0 || r > 9999) return null;
  if (rule.maxResult !== void 0 && r > rule.maxResult) return null;
  return r;
}
function randPair(rule) {
  return [ri(rule.aRange[0], rule.aRange[1]), ri(rule.bRange[0], rule.bRange[1])];
}
export function generateProblem(level, excludeIds = []) {
  const excluded = new Set(excludeIds);
  let pool = RULES.filter((r) => r.level === level && !excluded.has(r.id));
  if (pool.length === 0) pool = RULES.filter((r) => r.level === level);
  for (let attempt = 0; attempt < 300; attempt++) {
    const rule2 = pool[Math.floor(Math.random() * pool.length)];
    const isHard = level === "hard";
    let target2 = null;
    for (let t = 0; t < 120; t++) {
      const p = randPair(rule2);
      if (safe(rule2, p[0], p[1]) === null) continue;
      if (isHard && (p[0] < 10 || p[0] > 50 || p[1] < 10 || p[1] > 50)) continue;
      target2 = p;
      break;
    }
    if (!target2) continue;
    const seedPairs = [];
    if (rule2.branch) {
      for (const br of ["A", "B"]) {
        let picked = null;
        for (let t = 0; t < 120; t++) {
          const p = randPair(rule2);
          if (safe(rule2, p[0], p[1]) === null) continue;
          if (rule2.branch(p[0], p[1]) !== br) continue;
          if (p[0] === target2[0] && p[1] === target2[1]) continue;
          picked = p;
          break;
        }
        if (picked) seedPairs.push(picked);
      }
    } else {
      for (let n = 0; n < 2; n++) {
        let picked = null;
        for (let t = 0; t < 80; t++) {
          const p = randPair(rule2);
          if (safe(rule2, p[0], p[1]) === null) continue;
          if (p[0] === target2[0] && p[1] === target2[1]) continue;
          if (seedPairs.some((sp) => sp[0] === p[0] && sp[1] === p[1])) continue;
          picked = p;
          break;
        }
        if (picked) seedPairs.push(picked);
      }
    }
    if (seedPairs.length < 2) continue;
    const allPairs = [target2, ...seedPairs];
    const truthOutputs = allPairs.map(([a, b]) => safe(rule2, a, b));
    const ambiguous = RULES.some((other) => {
      if (other.id === rule2.id) return false;
      for (let i = 0; i < allPairs.length; i++) {
        const [a, b] = allPairs[i];
        const r = safe(other, a, b);
        if (r === null || r !== truthOutputs[i]) return false;
      }
      return true;
    });
    if (ambiguous) continue;
    const seedHints = seedPairs.map(([a, b]) => ({ a, b, result: rule2.fn(a, b) }));
    return { rule: rule2, target: target2, seedHints };
  }
  const rule = pool[0];
  const target = generatePair(rule);
  return { rule, target, seedHints: [] };
}
export function explainSteps(rule, a, b) {
  const r = rule.fn(a, b);
  const base = rule.formula ? rule.formula.replace(/\bA\b/g, String(a)).replace(/\bB\b/g, String(b)) : rule.description;
  return `${base} = ${r}`;
}
