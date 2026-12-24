// 꽃밥워크: 앱 껍데기만 보관해요. 데이터는 항상 Firebase에서 받아와요.
// 앱을 닫아도 오는 알림(푸시): config.js에 vapidKey가 있으면 Firebase 메시징을 켜요.
try { importScripts("config.js"); } catch (e) { /* 무시 */ }
const WCFG = self.WORK_CONFIG || {};
if (WCFG.vapidKey && WCFG.firebase) {
  try {
    importScripts("https://www.gstatic.com/firebasejs/10.12.5/firebase-app-compat.js", "https://www.gstatic.com/firebasejs/10.12.5/firebase-messaging-compat.js");
    firebase.initializeApp(WCFG.firebase); firebase.messaging(); // 알림 표시는 Firebase가 알아서 해요
  } catch (e) { /* 무시 */ }
}
const C = "goodbab-work-v0.55";
const SHELL = ["./", "./index.html", "./app.css", "./app.js", "./config.js", "./manifest.json", "./icon-192.png"];
self.addEventListener("install", (e) => { e.waitUntil(caches.open(C).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener("activate", (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith("goodbab-work-") && k !== C).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  // 새 버전이 올라오면 바로 반영되도록 네트워크 우선, 끊겼을 때만 저장본 사용
  e.respondWith(fetch(e.request).then((n) => { const cp = n.clone(); caches.open(C).then((c) => c.put(e.request, cp)); return n; }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
// 알림창을 누르면 앱을 열고 그 프로젝트로
self.addEventListener("notificationclick", (e) => {
  if (e.notification.data && e.notification.data.FCM_MSG) return; // 푸시 알림은 Firebase가 링크를 열어요
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || "./";
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((cs) => {
    for (const c of cs) { if ("focus" in c) { c.navigate(url).catch(() => {}); return c.focus(); } }
    return self.clients.openWindow(url);
  }));
});
