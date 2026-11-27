export async function fetchJsonWithRetry(urls, opts = {}) {
  const timeoutMs = opts.timeoutMs ?? 5e3;
  const attempts = opts.attempts ?? 3;
  let lastError = null;
  for (let attempt = 0; attempt < attempts; attempt++) {
    for (const url of urls) {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), timeoutMs);
      try {
        const res = await fetch(url, { signal: ctrl.signal });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return await res.json();
      } catch (e) {
        lastError = e;
      } finally {
        clearTimeout(timer);
      }
    }
  }
  throw lastError instanceof Error ? lastError : new Error("지도 데이터를 불러오지 못했습니다.");
}
