self.addEventListener("fetch", () => {});
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil(self.clients.openWindow(event.notification.data || "/notifications"));
});

self.addEventListener("push", (event) => {
  const data = event.data ? event.data.json() : {};
  event.waitUntil(self.registration.showNotification("TwoStranger.my", { body: data.body || "You have a new notification.", icon: "/icon.png", badge: "/icon.png", tag: "ts", renotify: true, data: "/notifications" }));
});
