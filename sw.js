
"use strict";

self.addEventListener("install", event => {
    event.waitUntil(self.skipWaiting());
});

self.addEventListener("activate", event => {
    event.waitUntil(self.clients.claim());
});

self.addEventListener("push", event => {
    event.waitUntil((async () => {
        let payload = {};

        try {
            payload = event.data ? event.data.json() : {};
        } catch {
            payload = {};
        }

        if (!payload || typeof payload !== "object") {
            payload = {};
        }

        const allowedModes = ["SIMULATION", "PAPER", "LIVE"];
        const mode = allowedModes.includes(payload.mode)
            ? payload.mode : "UNVERIFIED";

        const message = typeof payload.body === "string"
            ? payload.body.slice(0, 400)
            : "LAMRO notification received.";

        await self.registration.showNotification(
            "LAMRO | " + mode,
            {
                body: message,
                icon: "./icon-192.png",
                badge: "./icon-192.png"
            }
        );
    })());
});

self.addEventListener("notificationclick", event => {
    event.notification.close();

    event.waitUntil(
        self.clients.openWindow(self.registration.scope)
    );
});
