/**
 * /api/notify — Game event notification trigger
 * Called by game logic after new record or achievement
 * Generates AI copy via Claude AI Sonnet 4.6 → delivers via ntfy
 */
import { NextRequest, NextResponse } from "next/server";
import { notifyPlayer }              from "@/lib/ai-push";
import { checkRateLimit }            from "@/lib/server/supabaseAdmin";
import { GAMES_REGISTRY }            from "@/types/games";

const VALID_IDS = new Set(GAMES_REGISTRY.map((g) => g.id));

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (!checkRateLimit(`notify:${ip}`, 5))
    return NextResponse.json({ ok: false }, { status: 429 });

  try {
    const { gameId, score, playerName, lang } = await req.json();
    if (!gameId || !VALID_IDS.has(gameId))
      return NextResponse.json({ ok: false }, { status: 400 });

    const ok = await notifyPlayer({
      event:      "new_record",
      gameId,
      playerName: String(playerName ?? "Player").slice(0, 20),
      score:      Number(score ?? 0),
      lang:       (["en","fr","ar"].includes(lang) ? lang : "en") as "en"|"fr"|"ar",
    });

    return NextResponse.json({ ok });
  } catch {
    return NextResponse.json({ ok: false });
  }
}
