let loading = null;
export function loadLexicon() {
  if (!loading) {
    loading = (async () => {
      const [meta, bin] = await Promise.all([
        fetch("./hidden-word/words.json").then((r) => {
          if (!r.ok) throw new Error("사전을 불러오지 못했어요");
          return r.json();
        }),
        fetch("./hidden-word/vec.bin").then((r) => {
          if (!r.ok) throw new Error("사전을 불러오지 못했어요");
          return r.arrayBuffer();
        })
      ]);
      return unpack(meta, new Uint8Array(bin));
    })();
    loading.catch(() => {
      loading = null;
    });
  }
  return loading;
}
export function unpack(meta, packed) {
  const { n, dim } = meta;
  const vec = new Int8Array(n * dim);
  for (let i = 0; i < packed.length; i++) {
    const b = packed[i];
    vec[2 * i] = ((b >> 4) - 8) * 2 + 1;
    vec[2 * i + 1] = ((b & 15) - 8) * 2 + 1;
  }
  const norm = new Float32Array(n);
  for (let r = 0; r < n; r++) {
    let s = 0;
    const o = r * dim;
    for (let k = 0; k < dim; k++) s += vec[o + k] * vec[o + k];
    norm[r] = Math.sqrt(s);
  }
  const index = /* @__PURE__ */ new Map();
  meta.words.forEach((w, i) => {
    if (!index.has(w)) index.set(w, i);
  });
  return { words: meta.words, index, hidden: meta.hidden, ref: meta.ref, dim, vec, norm };
}
export const clean = (s) => s.replace(/\s+/g, "").trim();
const LOG_X = [0, 1, 2, 3, 3.5, 4, 4.6];
const PCT_Y = [99.9, 95, 85, 70, 58, 40, 0];
export function pctFromRank(rank) {
  const x = Math.log10(Math.max(1, rank));
  if (x <= LOG_X[0]) return PCT_Y[0];
  for (let i = 1; i < LOG_X.length; i++) {
    if (x <= LOG_X[i]) {
      const t = (x - LOG_X[i - 1]) / (LOG_X[i] - LOG_X[i - 1]);
      return PCT_Y[i - 1] + (PCT_Y[i] - PCT_Y[i - 1]) * t;
    }
  }
  return 0;
}
export function rankFor(lex, target) {
  const { vec, norm, dim, words } = lex;
  const n = words.length;
  const sims = new Float32Array(n);
  const to = target * dim;
  for (let r = 0; r < n; r++) {
    let s = 0;
    const o = r * dim;
    for (let k2 = 0; k2 < dim; k2++) s += vec[o + k2] * vec[to + k2];
    sims[r] = s / (norm[r] * norm[target]);
  }
  const order = new Int32Array(n);
  for (let i = 0; i < n; i++) order[i] = i;
  order.sort((a, b) => sims[b] - sims[a]);
  const rank = new Int32Array(n);
  let k = 0;
  for (const i of order) rank[i] = i === target ? 0 : ++k;
  return { target, rank, order };
}
export function hintProblem(hidden, hint) {
  const h = clean(hint);
  if (!h) return "단어를 입력해 주세요";
  if (!/^[가-힣]+$/.test(h)) return "한글 명사만 쓸 수 있어요";
  if (h === hidden) return "정답 단어는 힌트로 쓸 수 없어요";
  if (h.includes(hidden) || h.length >= 2 && hidden.includes(h)) return "정답 단어가 들어간 힌트는 쓸 수 없어요";
  return null;
}
export function scoreWord(lex, tr, word) {
  const w = clean(word);
  const i = lex.index.get(w);
  if (i === void 0) return { ok: false, reason: `'${w}'은(는) 사전에 없는 단어예요` };
  const rank = tr.rank[i];
  if (rank === 0) return { ok: true, pct: 100, rank: 0 };
  return { ok: true, pct: pctFromRank(rank), rank };
}
export const fmtPct = (p) => p >= 100 ? "100" : p.toFixed(2);
export function drawWords(lex, n, exclude, rng = Math.random) {
  const pool = lex.hidden.map((i) => lex.words[i]).filter((w) => !exclude.has(w));
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, n);
}
export function nearHidden(lex, tr, count) {
  const ok = new Set(lex.hidden);
  const out = [];
  for (const i of tr.order) {
    if (i === tr.target || !ok.has(i)) continue;
    out.push({ word: lex.words[i], pct: pctFromRank(tr.rank[i]) });
    if (out.length >= count) break;
  }
  return out;
}
