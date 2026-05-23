/**
 * ══════════════════════════════════════════════════════════════════
 *  Seozan — Supabase Admin Client (Service Role)
 *  PRIMARY backend — replaces Firebase Admin SDK
 *  Project: ggmzonqlohbypgyubmif
 *
 *  ⚠  SERVER-ONLY — never import in client components or pages
 *     This file uses SUPABASE_SERVICE_ROLE_KEY which bypasses RLS.
 * ══════════════════════════════════════════════════════════════════
 */
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/supabase";

const SUPABASE_URL          = "https://ggmzonqlohbypgyubmif.supabase.co";
const SUPABASE_SERVICE_ROLE = process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";

let _admin: SupabaseClient<Database> | null = null;

export function getAdminSupabase(): SupabaseClient<Database> | null {
  if (!SUPABASE_SERVICE_ROLE) {
    console.warn("[SupabaseAdmin] SUPABASE_SERVICE_ROLE_KEY not set — admin features disabled.");
    return null;
  }
  if (!_admin) {
    _admin = createClient<Database>(SUPABASE_URL, SUPABASE_SERVICE_ROLE, {
      auth:   { autoRefreshToken: false, persistSession: false },
      global: { headers: { "x-application-name": "seozan-server", "x-client-version": "1.2.1" } },
    });
  }
  return _admin;
}

// ─── Scores ──────────────────────────────────────────
export interface ScoreInsert {
  game_id:      string;
  player_name:  string;
  score:        number;
  level:        number;
  duration_secs?: number;
  ip_hash?:     string;
}

export async function insertScore(data: ScoreInsert): Promise<boolean> {
  const sb = getAdminSupabase();
  if (!sb) return false;
  const { error } = await sb.from("scores").insert({
    game_id:       data.game_id,
    player_name:   data.player_name,
    score:         data.score,
    level:         data.level,
    duration_secs: data.duration_secs ?? 0,
    player_id:     null,
    region:        null,
  });
  if (error) { console.error("[SupabaseAdmin] insertScore:", error.message); return false; }
  // Increment play counter (fire-and-forget)
  sb.rpc("increment_plays", { p_game_id: data.game_id } as never).then(() => null);
  return true;
}

export async function getLeaderboard(
  gameId: string,
  limit  = 15
): Promise<Array<{ player_name: string; score: number; level: number; created_at: string }>> {
  const sb = getAdminSupabase();
  if (!sb) return [];
  const { data, error } = await sb
    .from("scores")
    .select("player_name, score, level, created_at")
    .eq("game_id", gameId)
    .order("score", { ascending: false })
    .limit(limit);
  if (error) { console.error("[SupabaseAdmin] getLeaderboard:", error.message); return []; }
  return data ?? [];
}

export async function getGlobalLeaderboard(limit = 20): Promise<Array<{
  game_id: string; player_name: string; score: number; rank: number; created_at: string;
}>> {
  const sb = getAdminSupabase();
  if (!sb) return [];
  const { data, error } = await sb
    .from("top_scores_per_game")
    .select("game_id, player_name, score, rank, created_at")
    .order("score", { ascending: false })
    .limit(limit);
  if (error) { console.error("[SupabaseAdmin] getGlobalLeaderboard:", error.message); return []; }
  return data ?? [];
}

// ─── Push tokens ──────────────────────────────────────
export async function savePushToken(playerId: string, token: string): Promise<void> {
  const sb = getAdminSupabase();
  if (!sb) return;
  await sb.from("players").update({ push_token: token }).eq("id", playerId);
}

export async function getAllPushTokens(): Promise<string[]> {
  const sb = getAdminSupabase();
  if (!sb) return [];
  const { data } = await sb
    .from("players")
    .select("push_token")
    .not("push_token", "is", null);
  return (data ?? []).map((r: { push_token: string | null }) => r.push_token).filter(Boolean) as string[];
}

// ─── Health check ──────────────────────────────────────
export async function supabaseHealthCheck(): Promise<{ ok: boolean; latencyMs: number }> {
  const sb = getAdminSupabase();
  if (!sb) return { ok: false, latencyMs: 0 };
  const t0 = Date.now();
  try {
    const { error } = await sb.from("games").select("slug").limit(1).single();
    return { ok: !error, latencyMs: Date.now() - t0 };
  } catch {
    return { ok: false, latencyMs: Date.now() - t0 };
  }
}

// ─── Rate limiting (in-DB) ────────────────────────────
const _mem = new Map<string, number[]>();
export function checkRateLimit(key: string, maxPerMinute = 5): boolean {
  const now  = Date.now();
  const hits = (_mem.get(key) ?? []).filter((t) => now - t < 60_000);
  if (hits.length >= maxPerMinute) return false;
  _mem.set(key, [...hits, now]);
  return true;
}
