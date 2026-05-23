/**
 * Firebase Cloud Messaging Service Worker
 * Project: global-ai-platforms
 * Handles background push notifications for Seozan
 */
importScripts("https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js");

firebase.initializeApp({
  apiKey:            "AIzaSyCPiTv6nXr39Ctx6zN_5IfZ4DL2d8weDaM",
  authDomain:        "global-ai-platforms.firebaseapp.com",
  projectId:         "global-ai-platforms",
  storageBucket:     "global-ai-platforms.firebasestorage.app",
  messagingSenderId: "996063174842",
  appId:             "1:996063174842:web:3aa3df65233a8aee5b6283",
  measurementId:     "G-KHE93GM2MM",
});

const messaging = firebase.messaging();

// Background message handler
messaging.onBackgroundMessage((payload) => {
  const { title = "Seozan", body = "You have a new notification" } =
    payload.notification ?? {};

  const options = {
    body,
    icon:    "/icon-192.png",
    badge:   "/icon-192.png",
    vibrate: [200, 100, 200, 100, 200],
    data:    payload.data ?? {},
    actions: [
      { action: "play", title: "▶ Play Now" },
      { action: "dismiss", title: "✕ Dismiss" },
    ],
    tag:    "seozan-notification",
    renotify: true,
  };

  self.registration.showNotification(title, options);
});

// Notification click handler
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = event.notification.data?.gameId
    ? `https://global-ai-platforms.web.app/games/${event.notification.data.gameId}`
    : "https://global-ai-platforms.web.app";

  if (event.action !== "dismiss") {
    event.waitUntil(
      clients.matchAll({ type: "window", includeUncontrolled: true }).then((cs) => {
        const existing = cs.find((c) => c.url.includes("global-ai-platforms.web.app"));
        if (existing) return existing.focus();
        return clients.openWindow(url);
      })
    );
  }
});
