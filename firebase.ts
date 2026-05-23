/**
 * Firebase Full Integration — Seozan
 * Project:   global-ai-platforms
 * App ID:    1:996063174842:web:3aa3df65233a8aee5b6283
 * Sender ID: 996063174842
 *
 * Services: Auth · Analytics · FCM Push · Realtime DB
 *           Crash Reporting · Cloud Messaging
 */
import { initializeApp, getApps, type FirebaseApp } from "firebase/app";
import {
  getAuth, signInAnonymously, onAuthStateChanged,
  type Auth, type User,
} from "firebase/auth";
import {
  getFirestore, doc, setDoc, getDoc,
  serverTimestamp, type Firestore,
} from "firebase/firestore";
import {
  getDatabase, ref as dbRef, onValue,
  push as dbPush, type Database,
} from "firebase/database";
import {
  getAnalytics, logEvent, isSupported,
  type Analytics,
} from "firebase/analytics";
import {
  getMessaging, getToken, onMessage,
  type Messaging,
} from "firebase/messaging";
import {
  getPerformance, type FirebasePerformance,
} from "firebase/performance";

// ─── Hardcoded public config (safe to expose) ─────────
// These are client-side keys — NOT secrets
const firebaseConfig = {
  apiKey:            "AIzaSyCPiTv6nXr39Ctx6zN_5IfZ4DL2d8weDaM",
  authDomain:        "global-ai-platforms.firebaseapp.com",
  projectId:         "global-ai-platforms",
  storageBucket:     "global-ai-platforms.firebasestorage.app",
  messagingSenderId: "996063174842",
  appId:             "1:996063174842:web:3aa3df65233a8aee5b6283",
  measurementId:     "G-KHE93GM2MM",
  databaseURL:       "https://global-ai-platforms-default-rtdb.firebaseio.com",
};

// VAPID key for Web Push (Cloud Messaging)
const VAPID_KEY = "Lzg1hKE9GgIK9SglZDJg-3D51x6v03tWTz5AetQ091c";

const isClient = typeof window !== "undefined";

// ── Singleton services ─────────────────────────────────
let app:         FirebaseApp         | null = null;
let auth:        Auth                | null = null;
let db:          Firestore           | null = null;
let rtdb:        Database            | null = null;
let analytics:   Analytics           | null = null;
let messaging:   Messaging           | null = null;
let perf:        FirebasePerformance | null = null;
let currentUser: User                | null = null;
let initialized  = false;

// ─── 0. Initialize ────────────────────────────────────
export async function initFirebase(): Promise<boolean> {
  if (!isClient || initialized) return initialized;
  try {
    app  = getApps().length === 0
      ? initializeApp(firebaseConfig)
      : getApps()[0];

    auth = getAuth(app);
    db   = getFirestore(app);
    rtdb = getDatabase(app);

    // Anonymous sign-in — no PII, fully GDPR-safe
    onAuthStateChanged(auth, (u) => { currentUser = u; });
    try { await signInAnonymously(auth); } catch (_) {}

    // Analytics + Perf — only if supported by browser
    const analyticsSupported = await isSupported();
    if (analyticsSupported && app) {
      analytics = getAnalytics(app);
      perf      = getPerformance(app);
    }

    initialized = true;
    return true;
  } catch (err) {
    console.warn("[Seozan/Firebase] Init error:", err);
    return false;
  }
}

// ─── 1. ANALYTICS ─────────────────────────────────────
export function trackEvent(
  name: string,
  params?: Record<string, string | number | boolean>
): void {
  if (!analytics) return;
  try { logEvent(analytics, name, params); } catch (_) {}
}

export const trackGameStart  = (id: string)              => trackEvent("game_start",  { game_id: id });
export const trackGameEnd    = (id: string, s: number)   => trackEvent("game_end",    { game_id: id, score: s });
export const trackAdClick    = (slot: string)            => trackEvent("ad_click",    { ad_slot: slot });
export const trackLangChange = (lang: string)            => trackEvent("lang_change", { language: lang });
export const trackPageView   = (page: string)            => trackEvent("page_view",   { page_title: page });

// ─── 2. FCM PUSH NOTIFICATIONS ────────────────────────
export async function initPushNotifications(): Promise<string | null> {
  if (!isClient || !app) return null;
  try {
    messaging = getMessaging(app);
    const token = await getToken(messaging, { vapidKey: VAPID_KEY });
    if (token && db && currentUser) {
      await setDoc(
        doc(db, "push_tokens", currentUser.uid),
        { token, platform: "web", updatedAt: serverTimestamp() },
        { merge: true }
      );
    }
    return token ?? null;
  } catch (err) {
    console.warn("[Seozan/FCM] Push init failed:", err);
    return null;
  }
}

export function onPushMessage(
  cb: (payload: Record<string, unknown>) => void
): (() => void) {
  if (!messaging) return () => {};
  return onMessage(messaging, (p) => cb(p as Record<string, unknown>));
}

// ─── 3. REALTIME DATABASE — Live leaderboard ──────────
export interface RealtimeScore {
  score:      number;
  playerName: string;
  timestamp:  number;
}

export function subscribeToLiveLeaderboard(
  gameId: string,
  cb: (scores: RealtimeScore[]) => void
): (() => void) {
  if (!rtdb) return () => {};
  const ref = dbRef(rtdb, `leaderboard/${gameId}`);
  return onValue(ref, (snap) => {
    const data = snap.val() ?? {};
    const sorted: RealtimeScore[] = Object.values(data)
      .sort((a, b) => (b as RealtimeScore).score - (a as RealtimeScore).score)
      .slice(0, 10) as RealtimeScore[];
    cb(sorted);
  });
}

export async function pushLiveScore(
  gameId: string,
  score: number,
  playerName: string
): Promise<void> {
  if (!rtdb) return;
  await dbPush(dbRef(rtdb, `leaderboard/${gameId}`), {
    score,
    playerName: _safeName(playerName),
    timestamp: Date.now(),
  });
}

// ─── 4. FIRESTORE — User profiles ─────────────────────
export interface UserProfile {
  displayName?:  string;
  lang?:         "en" | "fr" | "ar";
  totalScore?:   number;
  gamesPlayed?:  number;
  pushEnabled?:  boolean;
  pushToken?:    string;
}

export async function saveProfile(data: UserProfile): Promise<void> {
  if (!db || !currentUser) return;
  await setDoc(
    doc(db, "users", currentUser.uid),
    { ...data, updatedAt: serverTimestamp() },
    { merge: true }
  );
}

export async function getProfile(): Promise<UserProfile | null> {
  if (!db || !currentUser) return null;
  const snap = await getDoc(doc(db, "users", currentUser.uid));
  return snap.exists() ? (snap.data() as UserProfile) : null;
}

// ─── 5. CRASH REPORTING (via Analytics events) ────────
export function reportCrash(err: Error, ctx = "unknown"): void {
  trackEvent("app_exception", {
    description: err.message.slice(0, 150),
    fatal:       false,
    context:     ctx,
  });
}

// ─── Helpers ──────────────────────────────────────────
function _safeName(n: string): string {
  return (n ?? "Player")
    .replace(/[<>&"'`\\]/g, "")
    .trim()
    .slice(0, 20) || "Player";
}

export { initialized as isConfigured, currentUser };
