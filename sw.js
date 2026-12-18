/* Service worker de la app: solo para instalarla y recibir notificaciones (la app no funciona sin conexión).
   Las notificaciones las envía el workflow «App del iPhone» (src/app_publicar.py). */
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("push", e => {
  let d = {};
  try { d = e.data ? e.data.json() : {} } catch (_) { d = { title: "Cartera", body: e.data && e.data.text() } }
  e.waitUntil(self.registration.showNotification(d.title || "Cartera", {
    body: d.body || "", tag: d.tag, icon: "icons/icon-192.png", badge: "icons/icon-192.png", data: { url: d.url || "" }
  }));
});
self.addEventListener("notificationclick", e => {
  e.notification.close();
  const url = new URL("./" + (e.notification.data?.url || ""), self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(cs => {
    for (const c of cs) if ("focus" in c) { c.navigate(url); return c.focus() }
    return self.clients.openWindow(url);
  }));
});
