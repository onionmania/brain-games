import { pctFromRank } from "./hidden-word.js";
export const PROVIDERS = [
  { key: "gemini", label: "구글 제미나이", model: "gemini-embedding-001", keyHint: "AQ. 또는 AIza로 시작해요", site: "aistudio.google.com" },
  { key: "openai", label: "오픈AI 챗GPT", model: "text-embedding-3-small", keyHint: "sk-…로 시작해요", site: "platform.openai.com" }
];
const STORE = "hidden-word-ai";
export function loadSavedKey() {
  try {
    const v = localStorage.getItem(STORE);
    return v ? JSON.parse(v) : null;
  } catch {
    return null;
  }
}
export function saveKey(cfg) {
  try {
    if (cfg) localStorage.setItem(STORE, JSON.stringify(cfg));
    else localStorage.removeItem(STORE);
  } catch {
  }
}
async function fail(res) {
  let msg = "";
  try {
    const j = await res.json();
    msg = j?.error?.message ?? "";
  } catch {
  }
  if (res.status === 400 && /api key/i.test(msg)) throw new Error("API 키가 올바르지 않아요");
  if (res.status === 401 || res.status === 403) throw new Error("API 키가 올바르지 않거나 권한이 없어요");
  if (res.status === 429) throw new Error("사용량 한도를 넘었어요. 무료 키는 1분에 쓸 수 있는 양이 정해져 있어요. 1분쯤 뒤에 다시 하거나, 계속 같으면 키를 새로 만들어 보세요");
  throw new Error(`AI 연결 실패 (${res.status}) ${msg}`.trim());
}
async function embedGemini(key, texts) {
  const model = PROVIDERS[0].model;
  const out = [];
  for (let i = 0; i < texts.length; i += 50) {
    const part = texts.slice(i, i + 50);
    let res;
    for (let tryNo = 0; tryNo < 5; tryNo++) {
      res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:batchEmbedContents`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": key },
        body: JSON.stringify({
          requests: part.map((t) => ({ model: `models/${model}`, content: { parts: [{ text: t }] }, taskType: "SEMANTIC_SIMILARITY" }))
        })
      });
      if (res.status !== 429) break;
      await new Promise((r) => setTimeout(r, 15e3));
    }
    if (!res.ok) await fail(res);
    const j = await res.json();
    out.push(...j.embeddings.map((e) => e.values));
  }
  return out;
}
async function embedOpenAI(key, texts) {
  const res = await fetch("https://api.openai.com/v1/embeddings", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
    body: JSON.stringify({ model: PROVIDERS[1].model, input: texts })
  });
  if (!res.ok) await fail(res);
  const j = await res.json();
  return j.data.sort((a, b) => a.index - b.index).map((d) => d.embedding);
}
const cos = (a, b) => {
  let s = 0, na = 0, nb = 0;
  for (let i = 0; i < a.length; i++) {
    s += a[i] * b[i];
    na += a[i] * a[i];
    nb += b[i] * b[i];
  }
  return s / Math.sqrt(na * nb);
};
export class AiScorer {
  constructor(cfg, refWords, lexiconSize) {
    this.cfg = cfg;
    this.lexiconSize = lexiconSize;
    const step = Math.max(1, Math.floor(refWords.length / 100));
    this.refWords = refWords.filter((_, i) => i % step === 0).slice(0, 100);
  }
  cfg;
  lexiconSize;
  cache = /* @__PURE__ */ new Map();
  refWords;
  async embed(texts) {
    const need = [...new Set(texts.filter((t) => !this.cache.has(t)))];
    if (need.length) {
      let vs;
      try {
        vs = this.cfg.provider === "gemini" ? await embedGemini(this.cfg.key, need) : await embedOpenAI(this.cfg.key, need);
      } catch (e) {
        if (e instanceof TypeError) throw new Error("AI 서버에 연결하지 못했어요 (인터넷 연결을 확인해 주세요)");
        throw e;
      }
      need.forEach((t, i) => this.cache.set(t, vs[i]));
    }
    return texts.map((t) => this.cache.get(t));
  }
  /** 키가 맞는지 한 단어로 확인 */
  async test() {
    await this.embed(["사과"]);
  }
  async prepare(word) {
    const refs = this.refWords.filter((w) => w !== word);
    const [vec, ...rv] = await this.embed([word, ...refs]);
    const refSims = rv.map((v) => cos(vec, v)).sort((a, b) => b - a);
    const mean = refSims.reduce((a, b) => a + b, 0) / refSims.length;
    const sd = Math.sqrt(refSims.reduce((a, b) => a + (b - mean) ** 2, 0) / refSims.length) || 1e-6;
    return { word, vec, refSims, mean, sd };
  }
  async score(t, hint) {
    if (hint === t.word) return { pct: 100, rank: 0 };
    const [v] = await this.embed([hint]);
    const c = cos(t.vec, v);
    const R = t.refSims.length;
    const above = t.refSims.filter((s) => s > c).length;
    let rank;
    if (above > 0) {
      rank = (above + 0.5) / R * this.lexiconSize;
    } else {
      const topRank = this.lexiconSize / (2 * R);
      const extra = (c - t.refSims[0]) / t.sd;
      rank = Math.max(1, topRank / Math.pow(2, extra * 2.5));
    }
    return { pct: Math.min(99.9, pctFromRank(rank)), rank: Math.round(rank) };
  }
}
