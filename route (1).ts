/**
 * /api/scores — Supabase-primary score submission & leaderboard
 * Backend: Supabase PostgreSQL (replaces Firebase Firestore)
 */
import { NextRequest, NextResponse } from "next/server";
import {
  insertScore,
  getLeaderboard,
  checkRateLimit,
} from "@/lib/server/supabaseAdmin";
import { GAMES_REGISTRY } from "@/types/games";

const VALID_IDS = new Set(GAMES_REGISTRY.map((g) => g.id));

// ─── POST /api/scores — submit a score ───────────────
export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (!checkRateLimit(`score:${ip}`, 5))
    return NextResponse.json({ error: "Rate limit exceeded" }, { status: 429 });

  try {
    const { gameId, score, level, playerName, durationSecs } = await req.json();

    if (!gameId || !VALID_IDS.has(gameId))
      return NextResponse.json({ error: "Invalid gameId" }, { status: 400 });
    if (typeof score !== "number" || score <= 0 || score > 99_999_999)
      return NextResponse.json({ error: "Score out of range" }, { status: 422 });
    if (durationSecs > 0 && score / durationSecs > 20_000)
      return NextResponse.json({ error: "Score rejected" }, { status: 422 });

    const name = String(playerName ?? "Player")
      .replace(/[<>&"'`\\]/g, "").trim().slice(0, 20) || "Player";

    const ok = await insertScore({
      game_id:      gameId,
      player_name:  name,
      score,
      level:        Number(level ?? 1),
      duration_secs: Number(durationSecs ?? 0),
    });

    return NextResponse.json({ success: ok, playerName: name });
  } catch {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

// ─── GET /api/scores?gameId=X&limit=N — leaderboard ──
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const gameId = searchParams.get("gameId");
  const limit  = Math.min(parseInt(searchParams.get("limit") ?? "15"), 50);

  if (!gameId || !VALID_IDS.has(gameId))
    return NextResponse.json({ error: "Invalid gameId" }, { status: 400 });

  const scores = await getLeaderboard(gameId, limit);
  return NextResponse.json({ scores }, {
    headers: { "Cache-Control": "public, s-maxage=30, stale-while-revalidate=60" },
  });
}
