/* CarCare Digital — Web Push service worker (single SW for the origin). */

self.addEventListener("install", (event) => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

function safePayload(raw) {
  try {
    if (!raw) {
      return {
        title: "CarCare Digital",
        body: "You have a new notification.",
        url: "/app",
        icon: "/icons/icon-192.png",
        badge: "/icons/badge-72.png",
      };
    }
    const data = typeof raw === "string" ? JSON.parse(raw) : raw;
    return {
      title: String(data.title || "CarCare Digital").slice(0, 200),
      body: String(data.body || "").slice(0, 1000),
      url: typeof data.url === "string" && data.url.startsWith("/")
        ? data.url
        : "/app",
      icon: data.icon || "/icons/icon-192.png",
      badge: data.badge || "/icons/badge-72.png",
      notificationId: data.notificationId || null,
      tag: data.tag || data.type || "carcare",
    };
  } catch {
    return {
      title: "CarCare Digital",
      body: "You have a new notification.",
      url: "/app",
      icon: "/icons/icon-192.png",
      badge: "/icons/badge-72.png",
      tag: "carcare",
    };
  }
}

self.addEventListener("push", (event) => {
  const payload = safePayload(event.data ? event.data.text() : null);
  event.waitUntil(
    self.registration.showNotification(payload.title, {
      body: payload.body,
      icon: payload.icon,
      badge: payload.badge,
      tag: payload.tag,
      data: {
        url: payload.url,
        notificationId: payload.notificationId,
      },
      renotify: false,
    }),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const targetUrl =
    (event.notification.data && event.notification.data.url) || "/app";

  event.waitUntil(
    (async () => {
      const allClients = await self.clients.matchAll({
        type: "window",
        includeUncontrolled: true,
      });
      for (const client of allClients) {
        if ("focus" in client) {
          await client.focus();
          if ("navigate" in client) {
            try {
              await client.navigate(targetUrl);
            } catch {
              /* navigate may fail on older browsers */
            }
          }
          return;
        }
      }
      if (self.clients.openWindow) {
        await self.clients.openWindow(targetUrl);
      }
    })(),
  );
});
