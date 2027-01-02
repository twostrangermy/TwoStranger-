self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));
self.addEventListener("fetch", () => {});

const windows = () => self.clients.matchAll({ type: "window", includeUncontrolled: true });

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = event.notification.data || "/notifications";
  event.waitUntil(windows().then((list) => {
    const open = url === "/chat" && list.find((c) => new URL(c.url).pathname === "/chat");
    return open ? open.focus() : self.clients.openWindow(url);
  }));
});

self.addEventListener("push", (event) => {
  const data = event.data ? event.data.json() : {};
  event.waitUntil(windows().then((list) => {
    // No alert for a chat the person is already looking at.
    if (data.url === "/chat" && list.some((c) => c.visibilityState === "visible" && new URL(c.url).pathname === "/chat")) return;
    return self.registration.showNotification(data.title || "TwoStranger.my", { body: data.body || "You have a new notification.", icon: "/icon.png", badge: "/badge.png", image: data.image, tag: data.tag || "ts", renotify: true, data: data.url || "/notifications" });
  }));
});
