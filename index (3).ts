/**
 * Supabase Edge Function — leaderboard
 * GET /functions/v1/leaderboard?gameId=X&limit=15
 * Served globally from Supabase CDN — zero cold start
 * Deploy: supabase functions deploy leaderboard
 */
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin":  "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  const url    = new URL(req.url);
  const gameId = url.searchParams.get("gameId");
  const limit  = Math.min(parseInt(url.searchParams.get("limit") ?? "15"), 100);

  const sb = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
  );

  try {
    if (gameId) {
      // Per-game leaderboard
      const { data, error } = await sb
        .from("scores")
        .select("player_name, score, level, created_at")
        .eq("game_id", gameId)
        .order("score", { ascending: false })
        .limit(limit);

      if (error) throw error;
      const leaderboard = (data ?? []).map((s: Record<string, unknown>, i: number) => ({ rank: i + 1, ...s }));
      return new Response(JSON.stringify({ leaderboard }), {
        headers: { ...corsHeaders, "Content-Type": "application/json", "Cache-Control": "public, max-age=30" },
      });
    }

    // Global leaderboard from view
    const { data, error } = await sb
      .from("top_scores_per_game")
      .select("game_id, player_name, score, rank, created_at")
      .order("score", { ascending: false })
      .limit(limit);

    if (error) throw error;
    return new Response(JSON.stringify({ leaderboard: data ?? [] }), {
      headers: { ...corsHeaders, "Content-Type": "application/json", "Cache-Control": "public, max-age=60" },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
