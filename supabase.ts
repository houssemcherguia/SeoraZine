/**
 * Supabase Client — Seozan Backend
 * Project: ggmzonqlohbypgyubmif
 * URL: https://ggmzonqlohbypgyubmif.supabase.co
 *
 * Handles: PostgreSQL Leaderboard · User Profiles
 *          RLS · Edge Functions · Storage
 */
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const SUPABASE_URL  = "https://ggmzonqlohbypgyubmif.supabase.co";
const SUPABASE_ANON = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

// Typed database schema
export interface Database {
  public: {
    Tables: {
      scores: {
        Row: ScoreRow;
        Insert: Omit<ScoreRow, "id" | "created_at">;
        Update: Partial<ScoreRow>;
      };
      players: {
        Row: PlayerRow;
        Insert: Omit<PlayerRow, "id" | "created_at" | "updated_at">;
        Update: Partial<PlayerRow>;
      };
      games: {
        Row: GameRow;
        Insert: Omit<GameRow, "id">;
        Update: Partial<GameRow>;
      };
      achievements: {
        Row: AchievementRow;
        Insert: Omit<AchievementRow, "id" | "earned_at">;
        Update: Partial<AchievementRow>;
      };
    };
    Views: {
      top_scores_per_game: {
        Row: TopScoreView;
      };
    };
    Functions: {
      get_leaderboard: {
        Args: { p_game_id: string; p_limit: number };
        Returns: ScoreRow[];
      };
      upsert_player_score: {
        Args: { p_game_id: string; p_score: number; p_level: number; p_player_name: string };
        Returns: boolean;
      };
    };
  };
}

export interface ScoreRow {
  id:            string;
  game_id:       string;
  player_id:     string | null;
  player_name:   string;
  score:         number;
  level:         number;
  duration_secs: number;
  created_at:    string;
  region:        string | null;
}

export interface PlayerRow {
  id:             string;
  firebase_uid:   string | null;
  display_name:   string;
  lang:           "en" | "fr" | "ar";
  total_score:    number;
  games_played:   number;
  push_token:     string | null;
  created_at:     string;
  updated_at:     string;
}

export interface GameRow {
  id:          string;
  slug:        string;
  title_en:    string;
  title_fr:    string;
  title_ar:    string;
  category:    string;
  is_active:   boolean;
  plays_count: number;
}

export interface AchievementRow {
  id:          string;
  player_id:   string;
  game_id:     string;
  type:        string;
  value:       number;
  earned_at:   string;
}

export interface TopScoreView {
  game_id:     string;
  player_name: string;
  score:       number;
  rank:        number;
  created_at:  string;
}

// ─── Singleton client ────────────────────────────────
let client: SupabaseClient<Database> | null = null;

export function getSupabase(): SupabaseClient<Database> {
  if (!client && SUPABASE_ANON) {
    client = createClient<Database>(SUPABASE_URL, SUPABASE_ANON, {
      auth:     { persistSession: false, autoRefreshToken: false },
      realtime: { params: { eventsPerSecond: 10 } },
      global:   {
        headers: {
          "x-application-name": "seozan",
          "x-client-version":   "1.0.0",
        },
      },
    });
  }
  return client!;
}

// ─── Score operations ────────────────────────────────
export async function submitScore(entry: {
  gameId: string;
  score:  number;
  level:  number;
  playerName: string;
  durationSecs?: number;
}): Promise<{ success: boolean; isNewRecord: boolean }> {
  const sb = getSupabase();
  if (!sb) return { success: false, isNewRecord: false };
  try {
    // Check existing best
    const { data: existing } = await sb
      .from("scores")
      .select("score")
      .eq("game_id", entry.gameId)
      .eq("player_name", sanitizeName(entry.playerName))
      .order("score", { ascending: false })
      .limit(1)
      .single();

    const isNewRecord = !existing || entry.score > existing.score;

    const { error } = await sb.from("scores").insert({
      game_id:       entry.gameId,
      player_name:   sanitizeName(entry.playerName),
      score:         entry.score,
      level:         entry.level,
      duration_secs: entry.durationSecs ?? 0,
      player_id:     null,
      region:        null,
    });
    return { success: !error, isNewRecord };
  } catch {
    return { success: false, isNewRecord: false };
  }
}

export async function fetchLeaderboard(
  gameId: string,
  limit = 15
): Promise<ScoreRow[]> {
  const sb = getSupabase();
  if (!sb) return [];
  const { data, error } = await sb
    .from("scores")
    .select("*")
    .eq("game_id", gameId)
    .order("score", { ascending: false })
    .limit(limit);
  return error ? [] : (data ?? []);
}

export async function fetchGlobalTop(limit = 20): Promise<TopScoreView[]> {
  const sb = getSupabase();
  if (!sb) return [];
  const { data } = await sb
    .from("top_scores_per_game")
    .select("*")
    .order("score", { ascending: false })
    .limit(limit);
  return data ?? [];
}

// Increment game play counter
export async function incrementPlays(gameId: string): Promise<void> {
  const sb = getSupabase();
  if (!sb) return;
  await sb.rpc("increment_plays", { p_game_id: gameId } as never);
}

// ─── Realtime leaderboard subscription ───────────────
export function subscribeLeaderboard(
  gameId: string,
  onUpdate: (scores: ScoreRow[]) => void
): () => void {
  const sb = getSupabase();
  if (!sb) return () => {};
  const channel = sb
    .channel(`leaderboard:${gameId}`)
    .on(
      "postgres_changes",
      { event: "INSERT", schema: "public", table: "scores", filter: `game_id=eq.${gameId}` },
      async () => {
        const scores = await fetchLeaderboard(gameId);
        onUpdate(scores);
      }
    )
    .subscribe();
  return () => { sb.removeChannel(channel); };
}

function sanitizeName(name: string): string {
  return (name ?? "Player")
    .replace(/[<>&"'`\\]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 20) || "Player";
}

export { SUPABASE_URL };
