// 꽃밥워크: 앱 껍데기만 보관해요. 데이터는 항상 Firebase에서 받아와요.
const C = "goodbab-work-v0.6";
const SHELL = ["./", "./index.html", "./app.css", "./app.js", "./config.js", "./manifest.json", "./icon-192.png"];
self.addEventListener("install", (e) => { e.waitUntil(caches.open(C).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener("activate", (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== C).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  // 새 버전이 올라오면 바로 반영되도록 네트워크 우선, 끊겼을 때만 저장본 사용
  e.respondWith(fetch(e.request).then((n) => { const cp = n.clone(); caches.open(C).then((c) => c.put(e.request, cp)); return n; }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
// 알림창을 누르면 앱을 열고 그 프로젝트로
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || "./";
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((cs) => {
    for (const c of cs) { if ("focus" in c) { c.navigate(url).catch(() => {}); return c.focus(); } }
    return self.clients.openWindow(url);
  }));
});
