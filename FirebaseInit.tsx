"use client";
import { useEffect } from "react";
import { initFirebase, initPushNotifications } from "@/lib/firebase";
import { useGameStore } from "@/store/gameStore";

export function FirebaseInit() {
  const { cookieConsent, setPushToken } = useGameStore();

  useEffect(() => {
    initFirebase().then((ok) => {
      if (!ok) return;
      // Only request push after consent
      if (cookieConsent && "Notification" in window) {
        Notification.requestPermission().then((perm) => {
          if (perm === "granted") {
            initPushNotifications().then((token) => {
              if (token) setPushToken(token);
            });
          }
        });
      }
    });
  }, [cookieConsent, setPushToken]);

  return null;
}
