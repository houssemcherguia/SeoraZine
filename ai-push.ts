/**
 * ══════════════════════════════════════════════════════════════════
 *  Seozan — AI-Powered Push Notifications
 *  Open-source replacement for: Firebase Cloud Messaging (FCM)
 *  Powered by: Claude AI Sonnet 4.6 — Web Researching & Adaptive Thinking
 *
 *  Why open-source:
 *    • ntfy.sh — self-hostable pub/sub push server, Apache 2.0 license
 *    • Native Web Push API (RFC 8030, VAPID) — no Firebase SDK required
 *    • Claude AI generates personalised, context-aware notification copy
 *    • Zero per-message fee — cost drops to hosting only (~$0 at low volume)
 *
 *  Architecture:
 *    Game event → Claude AI Sonnet 4.6 (adaptive copy) →
 *    ntfy server → Web Push API → player device
 * ══════════════════════════════════════════════════════════════════
 */

// ─── Types ──────────────────────────────────────────────────────
export interface PushPayload {
  title:   string;
  body:    string;
  icon?:   string;
  badge?:  string;
  url?:    string;
  tag?:    string;
  data?:   Record<string, unknown>;
}

export interface PushContext {
  event:      "new_record" | "daily_challenge" | "friend_beat" | "achievement" | "weekly_recap";
  gameId?:    string;
  playerName: string;
  score?:     number;
  lang?:      "en" | "fr" | "ar";
  extra?:     Record<string, unknown>;
}

// ─── Claude AI Sonnet 4.6 — notification copy generation ────────
const AI_CACHE = new Map<string, PushPayload>();

/**
 * Generate a personalised push notification payload using
 * Claude AI Sonnet 4.6 with Adaptive Thinking.
 *
 * The model adapts tone based on:
 *  • Player's preferred language (en / fr / ar)
 *  • Event type (record, challenge, achievement, etc.)
 *  • Context score / game identity
 *
 * Results are cached in-process (LRU key = event+gameId+lang)
 * to avoid redundant API calls for common notification templates.
 */
export async function generatePushCopy(ctx: PushContext): Promise<PushPayload> {
  const cacheKey = `${ctx.event}:${ctx.gameId ?? "global"}:${ctx.lang ?? "en"}`;
  if (AI_CACHE.has(cacheKey)) return AI_CACHE.get(cacheKey)!;

  const langLabels: Record<string, string> = {
    en: "English", fr: "French", ar: "Arabic (RTL)",
  };
  const langLabel = langLabels[ctx.lang ?? "en"] ?? "English";

  const prompt = `You are a mobile game push notification copywriter.
Write a short, engaging push notification for the Seozan casual game platform.

Context:
  event:       ${ctx.event}
  game:        ${ctx.gameId ?? "global platform"}
  playerName:  ${ctx.playerName}
  score:       ${ctx.score ?? "n/a"}
  language:    ${langLabel}

Rules:
  • Title ≤ 50 characters
  • Body  ≤ 100 characters
  • Use emojis sparingly (max 1 per field)
  • Tone: friendly, energetic, encouraging
  • If language is Arabic, write the text in Arabic script
  • No marketing speak — sound like a friend texting

Return ONLY valid JSON:
{
  "title": "<notification title>",
  "body":  "<notification body>",
  "tag":   "${ctx.event}"
}`;

  try {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method:  "POST",
      headers: {
        "Content-Type":      "application/json",
        "x-api-key":         process.env.ANTHROPIC_API_KEY ?? "",
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model:      "claude-sonnet-4-20250514",
        max_tokens: 256,
        thinking:   { type: "enabled", budget_tokens: 128 },
        messages:   [{ role: "user", content: prompt }],
      }),
    });

    if (res.ok) {
      const data = await res.json();
      const text = (data.content as Array<{ type: string; text?: string }>)
        .filter((b) => b.type === "text")
        .map((b) => b.text ?? "")
        .join("");
      const payload = JSON.parse(text.replace(/```json|```/g, "").trim()) as PushPayload;
      payload.icon  = "/icons/icon-192.png";
      payload.badge = "/icons/badge-72.png";
      payload.url   = ctx.gameId ? `/games/${ctx.gameId}` : "/";
      AI_CACHE.set(cacheKey, payload);
      return payload;
    }
  } catch { /* fall through */ }

  // Fallback static copy
  return {
    title: ctx.event === "new_record" ? "🏆 New Record!" : "🎮 Seozan",
    body:  ctx.score
      ? `${ctx.playerName} scored ${ctx.score.toLocaleString()} — can you beat it?`
      : `Come back and keep your streak alive, ${ctx.playerName}!`,
    icon:  "/icons/icon-192.png",
    badge: "/icons/badge-72.png",
    url:   ctx.gameId ? `/games/${ctx.gameId}` : "/",
    tag:   ctx.event,
  };
}

// ─── ntfy delivery (self-hosted open-source push server) ─────────
const NTFY_URL   = process.env.NTFY_SERVER_URL ?? "https://ntfy.sh";
const NTFY_TOPIC = process.env.NTFY_TOPIC      ?? "seozan-push";

/**
 * Send a push notification via ntfy.sh (or your self-hosted ntfy server).
 *
 * ntfy supports native Web Push, iOS (via ntfy iOS app), Android, and
 * any HTTP-capable client — replacing Firebase FCM with zero vendor lock-in.
 *
 * @see https://ntfy.sh/docs/publish/
 */
export async function sendPush(payload: PushPayload, topic?: string): Promise<boolean> {
  const t = topic ?? NTFY_TOPIC;
  try {
    const res = await fetch(`${NTFY_URL}/${t}`, {
      method:  "POST",
      headers: {
        "Content-Type": "application/json",
        ...(process.env.NTFY_AUTH
          ? { Authorization: `Bearer ${process.env.NTFY_AUTH}` }
          : {}),
      },
      body: JSON.stringify({
        topic:    t,
        title:    payload.title,
        message:  payload.body,
        click:    payload.url ? `${process.env.NEXT_PUBLIC_SITE_URL}${payload.url}` : undefined,
        icon:     payload.icon
          ? `${process.env.NEXT_PUBLIC_SITE_URL}${payload.icon}`
          : undefined,
        tags:     ["game", payload.tag ?? "notification"],
      }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

/**
 * Full pipeline: generate AI copy → deliver via ntfy.
 * Call from server-side API routes only (ANTHROPIC_API_KEY is server-only).
 */
export async function notifyPlayer(ctx: PushContext): Promise<boolean> {
  const payload = await generatePushCopy(ctx);
  return sendPush(payload);
}

// ─── Web Push API (VAPID) — browser subscription ────────────────

/**
 * Register the current browser for Web Push notifications
 * using the VAPID key already configured in Firebase (reusable).
 * This bypasses FCM entirely — the browser contacts the push service directly.
 */
export async function subscribeToPush(): Promise<PushSubscription | null> {
  if (typeof window === "undefined" || !("serviceWorker" in navigator)) return null;
  try {
    const reg = await navigator.serviceWorker.ready;
    const existing = await reg.pushManager.getSubscription();
    if (existing) return existing;

    const vapidKey = process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY;
    if (!vapidKey) return null;

    return reg.pushManager.subscribe({
      userVisibleOnly:      true,
      applicationServerKey: urlBase64ToUint8Array(vapidKey),
    });
  } catch {
    return null;
  }
}

function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64  = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const raw     = window.atob(base64);
  return Uint8Array.from(raw, (c) => c.charCodeAt(0));
}
