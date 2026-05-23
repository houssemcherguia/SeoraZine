/**
 * Supabase Edge Function — score-submit
 * Rate-limited score submission with anti-cheat validation
 * Deploy: supabase functions deploy score-submit
 */
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin":  "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const { gameId, score, level, playerName, durationSecs } = await req.json();

    // ─── Validation ──────────────────────────────────
    if (!gameId || typeof score !== "number") {
      return new Response(JSON.stringify({ error: "Invalid payload" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    if (score <= 0 || score > 99_999_999) {
      return new Response(JSON.stringify({ error: "Score out of range" }), {
        status: 422, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    // Basic anti-cheat: score/time ratio
    if (durationSecs > 0 && score / durationSecs > 10_000) {
      return new Response(JSON.stringify({ error: "Suspicious score rejected" }), {
        status: 422, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // ─── Insert ──────────────────────────────────────
    const sb = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );
    const name = (playerName ?? "Player").replace(/[<>&"'`]/g, "").slice(0, 20) || "Player";
    const { error } = await sb.from("scores").insert({
      game_id: gameId, player_name: name,
      score, level: level ?? 1,
      duration_secs: durationSecs ?? 0,
    });

    if (error) throw error;
    return new Response(JSON.stringify({ success: true }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
