/**
 * Supabase Edge Function — ai-notify
 * POST /functions/v1/ai-notify
 * Claude AI Sonnet 4.6 generates push copy → delivers via ntfy
 * Runs at the edge — zero latency overhead on notification trigger
 *
 * Deploy: supabase functions deploy ai-notify
 * Secrets: supabase secrets set ANTHROPIC_API_KEY=xxx NTFY_SERVER_URL=https://ntfy.sh NTFY_TOPIC=seozan-push
 */

const corsHeaders = {
  "Access-Control-Allow-Origin":  "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface NotifyPayload {
  event:       "new_record" | "daily_challenge" | "achievement" | "weekly_recap";
  playerName:  string;
  gameId?:     string;
  score?:      number;
  lang?:       "en" | "fr" | "ar";
}

async function generateCopy(p: NotifyPayload): Promise<{ title: string; body: string }> {
  const langNames: Record<string, string> = { en: "English", fr: "French", ar: "Arabic" };
  const prompt = `Write a push notification for a casual game platform (Seozan).
Event: ${p.event}, Player: ${p.playerName}, Game: ${p.gameId ?? "global"}, Score: ${p.score ?? "n/a"}, Language: ${langNames[p.lang ?? "en"] ?? "English"}.
Rules: title ≤50 chars, body ≤100 chars, max 1 emoji, friendly tone. Arabic: write in Arabic script.
Return ONLY JSON: {"title":"...","body":"..."}`;

  const anthropicKey = Deno.env.get("ANTHROPIC_API_KEY") ?? "";
  if (!anthropicKey) {
    return {
      title: p.event === "new_record" ? "🏆 New Record!" : "🎮 Seozan",
      body:  `${p.playerName}${p.score ? ` scored ${p.score.toLocaleString()}` : " — come play!"}`,
    };
  }

  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method:  "POST",
    headers: {
      "Content-Type":      "application/json",
      "x-api-key":         anthropicKey,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model:      "claude-sonnet-4-20250514",
      max_tokens: 256,
      messages:   [{ role: "user", content: prompt }],
    }),
  });

  if (res.ok) {
    const data = await res.json();
    const text = data.content.filter((b: { type: string }) => b.type === "text")
      .map((b: { text: string }) => b.text).join("").replace(/```json|```/g, "").trim();
    try { return JSON.parse(text); } catch { /* fall through */ }
  }
  return { title: "🎮 Seozan", body: `${p.playerName} — play now!` };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const payload = await req.json() as NotifyPayload;
    if (!payload.event || !payload.playerName)
      return new Response(JSON.stringify({ ok: false, error: "Missing fields" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });

    const copy  = await generateCopy(payload);
    const ntfy  = Deno.env.get("NTFY_SERVER_URL") ?? "https://ntfy.sh";
    const topic = Deno.env.get("NTFY_TOPIC")      ?? "seozan-push";

    const pushRes = await fetch(`${ntfy}/${topic}`, {
      method:  "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        topic,
        title:   copy.title,
        message: copy.body,
        tags:    ["game", payload.event],
      }),
    });

    return new Response(JSON.stringify({ ok: pushRes.ok, copy }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    return new Response(JSON.stringify({ ok: false, error: String(err) }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
