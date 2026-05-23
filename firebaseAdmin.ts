/**
 * Firebase Admin SDK — Server-side ONLY
 * Project:       global-ai-platforms
 * Client Email:  firebase-adminsdk-fbsvc@global-ai-platforms.iam.gserviceaccount.com
 * Key ID:        dc1bf7a9e7a04123efbad5b0d9e6c89f3fe0c885
 *
 * Usage: import ONLY in Next.js API Routes or Server Actions.
 * NEVER import this file in any client component.
 */
import * as admin from "firebase-admin";

const PROJECT_ID   = "global-ai-platforms";
const CLIENT_EMAIL = "firebase-adminsdk-fbsvc@global-ai-platforms.iam.gserviceaccount.com";
const PK_ID        = "dc1bf7a9e7a04123efbad5b0d9e6c89f3fe0c885";

function resolvePrivateKey(): string {
  const raw = process.env.FIREBASE_PRIVATE_KEY ?? "";
  if (!raw) {
    console.warn("[Admin] FIREBASE_PRIVATE_KEY not set — server features disabled");
    return "";
  }
  // Vercel stores env vars with literal \n — convert back to real newlines
  return raw.includes("\\n") ? raw.replace(/\\n/g, "\n") : raw;
}

let _app: admin.app.App | null = null;

export function getAdminApp(): admin.app.App | null {
  if (_app) return _app;
  const pk = resolvePrivateKey();
  if (!pk) return null;
  try {
    _app = admin.apps.length > 0
      ? admin.app()
      : admin.initializeApp({
          credential: admin.credential.cert({
            projectId:   PROJECT_ID,
            clientEmail: CLIENT_EMAIL,
            privateKey:  pk,
          }),
          databaseURL:   `https://${PROJECT_ID}-default-rtdb.firebaseio.com`,
          storageBucket: `${PROJECT_ID}.firebasestorage.app`,
        });
    return _app;
  } catch (err) {
    console.error("[Admin] initializeApp failed:", err);
    return null;
  }
}

export const getAdminFirestore  = () => { const a = getAdminApp(); return a ? admin.firestore(a)  : null; };
export const getAdminAuth       = () => { const a = getAdminApp(); return a ? admin.auth(a)       : null; };
export const getAdminMessaging  = () => { const a = getAdminApp(); return a ? admin.messaging(a)  : null; };
export const getAdminRTDB       = () => { const a = getAdminApp(); return a ? admin.database(a)   : null; };
export const getAdminStorage    = () => { const a = getAdminApp(); return a ? admin.storage(a)    : null; };

// ─── Server push notification helper ─────────────────
export async function sendPush(params: {
  token:    string;
  title:    string;
  body:     string;
  data?:    Record<string, string>;
}): Promise<boolean> {
  const msg = getAdminMessaging();
  if (!msg) return false;
  try {
    await msg.send({
      token: params.token,
      notification: { title: params.title, body: params.body },
      data: params.data,
      webpush: {
        notification: {
          title:  params.title,
          body:   params.body,
          icon:   "/icon-192.png",
          badge:  "/icon-192.png",
          vibrate: [200, 100, 200],
        },
        fcmOptions: { link: "https://global-ai-platforms.web.app" },
      },
    });
    return true;
  } catch (err) {
    console.warn("[Admin/FCM] push failed:", err);
    return false;
  }
}

// ─── Broadcast to all stored push tokens ─────────────
export async function broadcastPush(params: {
  title: string;
  body:  string;
  data?: Record<string, string>;
}): Promise<number> {
  const fs = getAdminFirestore();
  if (!fs) return 0;
  const snap    = await fs.collection("push_tokens").limit(500).get();
  const tokens  = snap.docs.map((d) => d.data().token as string).filter(Boolean);
  if (!tokens.length) return 0;
  const msg = getAdminMessaging();
  if (!msg) return 0;
  const res = await msg.sendEachForMulticast({
    tokens,
    notification: { title: params.title, body: params.body },
    data: params.data,
    webpush: {
      notification: { icon: "/icon-192.png", badge: "/icon-192.png" },
      fcmOptions: { link: "https://global-ai-platforms.web.app" },
    },
  });
  return res.successCount;
}

export { PROJECT_ID, CLIENT_EMAIL, PK_ID };
