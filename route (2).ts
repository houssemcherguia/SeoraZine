/**
 * /api/health — System health check
 * Primary: Supabase PostgreSQL
 */
import { NextResponse }           from "next/server";
import { supabaseHealthCheck }    from "@/lib/server/supabaseAdmin";

export async function GET() {
  const { ok: dbOk, latencyMs } = await supabaseHealthCheck();
  return NextResponse.json({
    status:   "ok",
    version:  "1.2.1",
    project:  "ggmzonqlohbypgyubmif",
    services: {
      supabase:  dbOk    ? "ok" : "unavailable",
      anthropic: process.env.ANTHROPIC_API_KEY           ? "configured" : "not-configured",
      umami:     process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID ? "configured" : "not-configured",
      ntfy:      process.env.NTFY_SERVER_URL              ? "configured" : "not-configured",
      adsense:   "ca-pub-2160449247044589",
    },
    latencyMs,
    timestamp: new Date().toISOString(),
  });
}
