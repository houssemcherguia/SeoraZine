/**
 * /api/push — AI-powered push via ntfy (open-source FCM replacement)
 * Uses Claude AI Sonnet 4.6 for notification copy generation
 * Uses Supabase to read push tokens stored in players table
 */
import { NextRequest, NextResponse }      from "next/server";
import { getAllPushTokens, checkRateLimit } from "@/lib/server/supabaseAdmin";
import { notifyPlayer, sendPush }          from "@/lib/ai-push";
import type { PushContext }                from "@/lib/ai-push";

function isAdmin(req: NextRequest): boolean {
  const s = req.headers.get("x-admin-secret");
  return Boolean(process.env.ADMIN_SECRET && s === process.env.ADMIN_SECRET);
}

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (!checkRateLimit(`push:${ip}`, 3))
    return NextResponse.json({ error: "Rate limit exceeded" }, { status: 429 });

  const body = await req.json() as Partial<PushContext> & { broadcast?: boolean };

  // ── Broadcast (admin only) ──────────────────────────
  if (body.broadcast) {
    if (!isAdmin(req))
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const tokens = await getAllPushTokens();
    let sent = 0;
    for (const topic of tokens) {
      const ok = await notifyPlayer({
        event:      body.event ?? "daily_challenge",
        playerName: body.playerName ?? "Player",
        gameId:     body.gameId,
        score:      body.score,
        lang:       body.lang ?? "en",
      });
      if (ok) sent++;
    }
    return NextResponse.json({ success: true, sent });
  }

  // ── Single player push ──────────────────────────────
  if (!body.event || !body.playerName)
    return NextResponse.json({ error: "event and playerName required" }, { status: 400 });

  const ok = await notifyPlayer({
    event:      body.event,
    playerName: body.playerName,
    gameId:     body.gameId,
    score:      body.score,
    lang:       body.lang ?? "en",
  });
  return NextResponse.json({ success: ok });
}
