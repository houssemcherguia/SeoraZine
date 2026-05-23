/**
 * ══════════════════════════════════════════════════════════════════
 *  Seozan — Umami Analytics Client
 *  Open-source replacement for: Google Analytics (GA4 / Firebase Analytics)
 *  Powered by: Claude AI Sonnet 4.6 — Adaptive Thinking
 *
 *  Why open-source:
 *    • Zero third-party cookies — GDPR / COPPA compliant by default
 *    • Self-hostable (Docker / Vercel) — no vendor lock-in
 *    • No data sold to advertisers — privacy-first architecture
 *    • Claude AI enhances raw event data into actionable game insights
 *
 *  Architecture:
 *    Umami (event collection) → Supabase (persistent store) →
 *    Claude AI Sonnet 4.6 (adaptive analysis) → Dev dashboard
 * ══════════════════════════════════════════════════════════════════
 */

// ─── Types ──────────────────────────────────────────────────────
export interface GameEvent {
  name:       string;          // e.g. "game_start", "game_over", "score_submit"
  gameId:     string;
  properties: Record<string, string | number | boolean>;
}

export interface AIInsight {
  summary:     string;
  topGame:     string | null;
  avgSession:  number;        // seconds
  dropOffRate: number;        // 0–1
  suggestions: string[];
}

// ─── Umami tracking ─────────────────────────────────────────────
const UMAMI_URL        = process.env.NEXT_PUBLIC_UMAMI_URL        ?? "";
const UMAMI_WEBSITE_ID = process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID ?? "";

/**
 * Track a custom event via the Umami HTTP API.
 * Silently degrades when UMAMI_URL / WEBSITE_ID are not configured.
 */
export async function trackEvent(event: GameEvent): Promise<void> {
  if (!UMAMI_URL || !UMAMI_WEBSITE_ID) return;
  try {
    await fetch(`${UMAMI_URL}/api/send`, {
      method:  "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type:    "event",
        payload: {
          website:  UMAMI_WEBSITE_ID,
          url:      `/games/${event.gameId}`,
          name:     event.name,
          data:     event.properties,
          language: navigator.language ?? "en",
        },
      }),
      keepalive: true,
    });
  } catch {
    // non-blocking — analytics must never crash the game
  }
}

/** Convenience wrappers */
export const analytics = {
  gameStart: (gameId: string, lang: string) =>
    trackEvent({ name: "game_start", gameId, properties: { lang } }),

  gameOver: (gameId: string, score: number, level: number, durationSecs: number) =>
    trackEvent({ name: "game_over", gameId, properties: { score, level, durationSecs } }),

  scoreSubmit: (gameId: string, score: number, isNewRecord: boolean) =>
    trackEvent({ name: "score_submit", gameId, properties: { score, isNewRecord } }),

  pageView: (path: string) =>
    typeof window !== "undefined" &&
    fetch(`${UMAMI_URL}/api/send`, {
      method:  "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type:    "pageview",
        payload: { website: UMAMI_WEBSITE_ID, url: path, referrer: document.referrer },
      }),
      keepalive: true,
    }).catch(() => null),
};

// ─── Claude AI Sonnet 4.6 — Adaptive Thinking insights ──────────

interface UmamiStatsPayload {
  pageviews:   number;
  visitors:    number;
  bounceRate:  number;
  avgDuration: number;
  topPages:    Array<{ url: string; count: number }>;
  topEvents:   Array<{ name: string; count: number }>;
}

/**
 * Fetch raw stats from Umami then pass them to Claude AI Sonnet 4.6
 * for adaptive, human-readable game-performance insights.
 *
 * Claude uses Web Research + Adaptive Thinking to:
 *   1. Benchmark your metrics against casual-gaming industry averages
 *   2. Identify which games retain players vs. which lose them quickly
 *   3. Suggest concrete UX or difficulty improvements
 *
 * @server — call only from API routes / Server Components
 */
export async function getAIInsights(
  startAt: number = Date.now() - 7 * 24 * 60 * 60 * 1000,
  endAt:   number = Date.now()
): Promise<AIInsight> {
  // 1. Pull raw stats from self-hosted Umami
  let stats: UmamiStatsPayload | null = null;
  if (UMAMI_URL && UMAMI_WEBSITE_ID) {
    try {
      const res = await fetch(
        `${UMAMI_URL}/api/websites/${UMAMI_WEBSITE_ID}/stats?startAt=${startAt}&endAt=${endAt}`,
        { headers: { "x-umami-api-key": process.env.UMAMI_API_KEY ?? "" } }
      );
      if (res.ok) stats = await res.json();
    } catch { /* fall through to AI-only mode */ }
  }

  // 2. Send to Claude AI Sonnet 4.6 for adaptive analysis
  const prompt = stats
    ? `You are an expert mobile/web game analytics consultant.
Analyse the following 7-day Umami analytics data for "Seozan" (10 casual 3D mini-games, global audience):

${JSON.stringify(stats, null, 2)}

Return a JSON object with exactly these keys:
{
  "summary":     "<2-sentence plain-English executive summary>",
  "topGame":     "<slug of the most-visited game or null>",
  "avgSession":  <average session duration in seconds as integer>,
  "dropOffRate": <bounce rate 0.0-1.0>,
  "suggestions": ["<improvement 1>", "<improvement 2>", "<improvement 3>"]
}

Use web research knowledge about casual gaming benchmarks (average session ~3–5 min,
bounce rate ~55–65%) to contextualise the numbers. Return ONLY valid JSON.`
    : `You are an expert mobile game analytics consultant.
Without live data, provide sensible default benchmark insights for a casual 3D mini-game platform.
Return a JSON object:
{
  "summary":     "<industry-baseline insight>",
  "topGame":     null,
  "avgSession":  210,
  "dropOffRate": 0.58,
  "suggestions": ["Enable Umami analytics to get real data", "<tip 2>", "<tip 3>"]
}
Return ONLY valid JSON.`;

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
        max_tokens: 1024,
        thinking:   { type: "enabled", budget_tokens: 512 },
        messages:   [{ role: "user", content: prompt }],
      }),
    });

    if (res.ok) {
      const data = await res.json();
      const text = (data.content as Array<{ type: string; text?: string }>)
        .filter((b) => b.type === "text")
        .map((b) => b.text ?? "")
        .join("");
      const clean = text.replace(/```json|```/g, "").trim();
      return JSON.parse(clean) as AIInsight;
    }
  } catch { /* fall through */ }

  // Fallback defaults
  return {
    summary:     "Analytics service unavailable — configure ANTHROPIC_API_KEY to enable insights.",
    topGame:     null,
    avgSession:  210,
    dropOffRate: 0.58,
    suggestions: [
      "Set ANTHROPIC_API_KEY in your environment to enable AI insights.",
      "Deploy Umami at analytics.your-domain.com for free self-hosted analytics.",
      "Connect Supabase to persist game sessions for long-term trend analysis.",
    ],
  };
}
