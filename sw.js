// 설치용 서비스 워커: 인터넷이 되면 항상 새 파일을 받고, 안 되면 저장해 둔 파일로 열어요.
const CACHE = "brain-games-v2";

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET" || !req.url.startsWith("http")) return;
  if (/goatcounter\.com|zgo\.at/.test(req.url)) return; // 접속 통계는 항상 새로 (저장본 금지)
  const same = new URL(req.url).origin === self.location.origin;
  e.respondWith(
    (async () => {
      const cache = await caches.open(CACHE);
      if (same) {
        // 내 파일: 네트워크 우선 (업데이트가 바로 보이도록), 실패하면 저장본
        try {
          const res = await fetch(req, { cache: "no-cache" });
          if (res.ok) cache.put(req, res.clone());
          return res;
        } catch {
          return (await cache.match(req)) || (await cache.match("./index.html")) || Response.error();
        }
      }
      // 글꼴·국기·포켓몬 그림 등: 저장본이 있으면 먼저 보여 주고 뒤에서 갱신
      const hit = await cache.match(req);
      const net = fetch(req)
        .then((res) => {
          if (res.ok || res.type === "opaque") cache.put(req, res.clone());
          return res;
        })
        .catch(() => hit || Response.error());
      return hit || net;
    })(),
  );
});
