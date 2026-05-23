"use client";
import { useState, useEffect }    from "react";
import { useGameStore }           from "@/store/gameStore";
import { useI18n }                from "@/components/I18nProvider";
import { GAMES_REGISTRY }         from "@/types/games";
import { fetchLeaderboard, type ScoreRow } from "@/lib/supabase";
import { formatScore }            from "@/lib/utils";
import Link                       from "next/link";
import { motion }                 from "framer-motion";
import { ArrowLeft, Trophy, Globe, HardDrive, Loader2, RefreshCw } from "lucide-react";

type Tab = "local" | "global";

export default function LeaderboardPage() {
  const { highScores }               = useGameStore();
  const { t, dir, locale }           = useI18n();
  const [tab, setTab]                = useState<Tab>("local");
  const [selectedGame, setSelectedGame] = useState("turbo-road");
  const [globalScores, setGlobalScores] = useState<ScoreRow[]>([]);
  const [loading, setLoading]        = useState(false);
  const [supaReady]                  = useState(Boolean(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY));

  const loadGlobal = async () => {
    if (!supaReady) return;
    setLoading(true);
    const scores = await fetchLeaderboard(selectedGame, 15);
    setGlobalScores(scores);
    setLoading(false);
  };

  useEffect(() => {
    if (tab === "global") loadGlobal();
  }, [tab, selectedGame]);

  const localRanking = GAMES_REGISTRY.map((g) => ({
    ...g, score: highScores[g.id] ?? 0,
  })).sort((a, b) => b.score - a.score);

  const medals = ["🥇","🥈","🥉"];

  return (
    <div className="min-h-screen cyber-bg py-8 px-4" dir={dir}>
      <div className="max-w-2xl mx-auto">
        <div className={`flex items-center gap-4 mb-6 ${dir === "rtl" ? "flex-row-reverse" : ""}`}>
          <Link href="/" className="p-2 rounded-lg bg-white/10 hover:bg-white/20 transition-colors">
            <ArrowLeft className={`w-5 h-5 ${dir === "rtl" ? "rotate-180" : ""}`} />
          </Link>
          <h1 className="text-3xl font-game font-bold glow-blue">{t("lb_title")}</h1>
        </div>

        {/* Tabs */}
        <div className={`flex gap-2 mb-6 p-1 rounded-xl bg-white/5 border border-white/10 ${dir === "rtl" ? "flex-row-reverse" : ""}`}>
          <TabBtn active={tab === "local"} onClick={() => setTab("local")}
            icon={<HardDrive className="w-4 h-4" />} label={t("lb_local")} />
          <TabBtn active={tab === "global"} onClick={() => setTab("global")}
            icon={<Globe className="w-4 h-4" />} label={t("lb_global")}
            disabled={!supaReady} hint={!supaReady ? "Supabase not configured" : undefined}
          />
        </div>

        {/* LOCAL */}
        {tab === "local" && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
            <div className="space-y-3">
              {localRanking.map((game, i) => (
                <motion.div key={game.id}
                  initial={{ opacity: 0, x: dir === "rtl" ? 20 : -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.04 }}
                  className="flex items-center gap-4 p-4 rounded-xl border bg-white/5 hover:bg-white/8 transition-all"
                  style={{ borderColor: game.score > 0 ? game.color + "40" : "rgba(255,255,255,0.08)",
                           flexDirection: dir === "rtl" ? "row-reverse" : "row" }}
                >
                  <span className="w-8 text-center font-game font-bold text-lg">
                    {medals[i] ?? <span className="text-white/30">#{i + 1}</span>}
                  </span>
                  <span className="text-2xl">{game.icon}</span>
                  <div className={`flex-1 min-w-0 ${dir === "rtl" ? "text-right" : "text-left"}`}>
                    <div className="font-game font-bold text-sm truncate">{game.title}</div>
                    <div className="text-xs text-white/40 capitalize">{game.category}</div>
                  </div>
                  <div className={`flex-shrink-0 ${dir === "rtl" ? "text-left" : "text-right"}`}>
                    <div className="font-game font-bold text-xl" style={{ color: game.score > 0 ? game.color : "#333" }}>
                      {game.score > 0 ? formatScore(game.score) : "—"}
                    </div>
                    <div className="text-xs text-white/30">{t("lb_best_score")}</div>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}

        {/* GLOBAL */}
        {tab === "global" && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
            {/* Game picker */}
            <div className={`flex gap-2 flex-wrap mb-4 ${dir === "rtl" ? "flex-row-reverse" : ""}`}>
              {GAMES_REGISTRY.map((g) => (
                <button key={g.id} onClick={() => setSelectedGame(g.id)}
                  className={`px-3 py-1.5 rounded-full font-game text-xs font-bold border transition-all ${
                    selectedGame === g.id ? "text-white border-transparent" : "bg-white/5 border-white/10 text-white/50 hover:text-white"
                  }`}
                  style={selectedGame === g.id ? { background: g.color } : {}}
                >
                  {g.icon} {g.title}
                </button>
              ))}
            </div>

            <div className={`flex items-center justify-between mb-3 ${dir === "rtl" ? "flex-row-reverse" : ""}`}>
              <span className="font-game text-xs text-white/40">{t("lb_worldwide")}</span>
              <button onClick={loadGlobal} disabled={loading}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 transition-colors text-xs font-game ${dir === "rtl" ? "flex-row-reverse" : ""}`}
              >
                <RefreshCw className={`w-3 h-3 ${loading ? "animate-spin" : ""}`} />
                {t("lb_refresh")}
              </button>
            </div>

            {loading ? (
              <div className="flex items-center justify-center py-16 text-white/40">
                <Loader2 className="w-6 h-6 animate-spin me-3" />
                <span className="font-game text-sm">{t("lb_loading")}</span>
              </div>
            ) : globalScores.length === 0 ? (
              <div className="text-center py-16 text-white/30">
                <Trophy className="w-12 h-12 mx-auto mb-3 opacity-20" />
                <p className="font-game text-sm">{t("lb_no_scores")}</p>
              </div>
            ) : (
              <div className="space-y-2">
                {globalScores.map((entry, i) => (
                  <div key={entry.id}
                    className="flex items-center gap-3 p-3 rounded-xl border border-white/8 bg-white/5"
                    style={{ flexDirection: dir === "rtl" ? "row-reverse" : "row" }}
                  >
                    <span className="w-7 font-game text-sm text-center text-white/40">#{i + 1}</span>
                    <span className="flex-1 font-game text-sm text-white/80 truncate">{entry.player_name}</span>
                    <span className="font-game font-bold text-lg text-blue-400">{formatScore(entry.score)}</span>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </div>
    </div>
  );
}

function TabBtn({ active, onClick, icon, label, disabled, hint }: {
  active: boolean; onClick: () => void; icon: React.ReactNode;
  label: string; disabled?: boolean; hint?: string;
}) {
  return (
    <button onClick={onClick} disabled={disabled} title={hint}
      className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg font-game text-xs font-bold transition-all ${
        active ? "bg-blue-600 text-white" : "text-white/40 hover:text-white disabled:opacity-25 disabled:cursor-not-allowed"
      }`}
    >
      {icon} {label}
    </button>
  );
}
