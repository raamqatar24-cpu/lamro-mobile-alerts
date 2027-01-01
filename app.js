
"use strict";

const PUBLIC_KEY = "BC3ViY-O5OddOJessGERWKxIvacnaZDPhr11u5eCj2Roludb2THg-_fIVg2wPkciWWoD-qEfBH7ACYe_SBeVNxQ";

const categories = [
    "Entry signal",
    "Exit signal",
    "Hold signal",
    "No Trade alert",
    "Watchlist breakout",
    "Target achieved",
    "Stop loss triggered",
    "Market sentiment change",
    "API disconnection",
    "Emergency shutdown",
    "Daily market summary"
];

const status = document.getElementById("status");
const security = document.getElementById("security");
const enable = document.getElementById("enable");
const disable = document.getElementById("disable");
const exportButton = document.getElementById("export");

let registration = null;
let subscription = null;

for (const category of categories) {
    const li = document.createElement("li");
    li.textContent = category;
    document.getElementById("categories").appendChild(li);
}

function decodeKey(value) {
    const padded = value + "=".repeat((4-value.length%4)%4);
    const decoded = atob(
        padded.replace(/-/g, "+").replace(/_/g, "/")
    );
    return Uint8Array.from(decoded, c => c.charCodeAt(0));
}

function updateControls() {
    enable.disabled = !registration || !!subscription;
    disable.disabled = !subscription;
    exportButton.disabled = !subscription;

    status.textContent = subscription
        ? "Subscribed on this device. Laptop authorization required."
        : "Device not subscribed.";
}

async function initialize() {
    if (
        !window.isSecureContext ||
        location.protocol !== "https:"
    ) {
        security.textContent = "Trusted HTTPS required.";
        status.textContent = "Registration blocked.";
        return;
    }

    security.textContent = "Secure HTTPS connection.";

    if (
        !("serviceWorker" in navigator) ||
        !("PushManager" in window) ||
        !("Notification" in window)
    ) {
        status.textContent = "Web Push is not supported.";
        return;
    }

    try {
        await navigator.serviceWorker.register("./sw.js");
        registration = await navigator.serviceWorker.ready;
        subscription = await registration.pushManager.getSubscription();
        updateControls();
    } catch {
        status.textContent = "Initialization failed.";
    }
}

enable.addEventListener("click", async () => {
    enable.disabled = true;

    try {
        const permission = await Notification.requestPermission();

        if (permission !== "granted") {
            status.textContent = "Notification permission not granted.";
            enable.disabled = false;
            return;
        }

        subscription = await registration.pushManager.subscribe({
            userVisibleOnly: true,
            applicationServerKey: decodeKey(PUBLIC_KEY)
        });

        updateControls();

    } catch {
        status.textContent = "Subscription failed.";
        enable.disabled = false;
    }
});

exportButton.addEventListener("click", () => {
    if (!subscription) return;

    if (!confirm(
        "Export private subscription data for your LAMRO laptop?"
    )) return;

    const blob = new Blob(
        [JSON.stringify(subscription.toJSON(), null, 2)],
        {type: "application/json"}
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "LAMRO_WebPush_Subscription.json";
    link.click();

    setTimeout(() => URL.revokeObjectURL(url), 1000);
    status.textContent = "Export created. Keep it private.";
});

disable.addEventListener("click", async () => {
    if (!subscription) return;

    if (!confirm("Disable notifications on this device?")) return;

    try {
        const removed = await subscription.unsubscribe();

        if (!removed) {
            status.textContent = "Unsubscribe not confirmed.";
            return;
        }

        subscription = null;
        updateControls();
        status.textContent = "Mobile alerts disabled.";

    } catch {
        status.textContent = "Unsubscribe failed.";
    }
});

initialize();
