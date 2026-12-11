// 여행마다 CACHE 이름을 다르게, 내용을 고치면 v 숫자를 올리세요
const CACHE = "tp-26sOsaka-v6";
const SHELL = ["./index.html", "./trip.js", "./manifest.json", "./icon-192.png", "./icon-512.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)));
  self.skipWaiting();
});

self.addEventListener("activate", (e) => {
  // 이 여행의 옛 캐시만 지움 (같은 주소에 올린 다른 여행 캐시는 건드리지 않음)
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k.startsWith("tp-26sOsaka-") && k !== CACHE).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (url.origin === location.origin) {
    // 네트워크 우선: 온라인이면 항상 최신 파일, 오프라인이면 캐시
    e.respondWith(
      fetch(e.request)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(e.request, copy));
          return res;
        })
        .catch(() => caches.match(e.request))
    );
  }
});
