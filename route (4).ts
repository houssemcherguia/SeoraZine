/**
 * /api/leaderboard — Global leaderboard via Supabase
 * Reads from top_scores_per_game VIEW (deduplicated, ranked)
 */
import { NextRequest, NextResponse } from "next/server";
import { getGlobalLeaderboard, getLeaderboard } from "@/lib/server/supabaseAdmin";
import { GAMES_REGISTRY } from "@/types/games";

const VALID_IDS = new Set(GAMES_REGISTRY.map((g) => g.id));

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const gameId = searchParams.get("gameId");
  const limit  = Math.min(parseInt(searchParams.get("limit") ?? "20"), 100);

  // Per-game leaderboard
  if (gameId) {
    if (!VALID_IDS.has(gameId))
      return NextResponse.json({ error: "Invalid gameId" }, { status: 400 });
    const scores = await getLeaderboard(gameId, limit);
    return NextResponse.json({ leaderboard: scores.map((s, i) => ({ rank: i + 1, ...s })) }, {
      headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=120" },
    });
  }

  // Global leaderboard
  const leaderboard = await getGlobalLeaderboard(limit);
  return NextResponse.json({ leaderboard }, {
    headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=120" },
  });
}
