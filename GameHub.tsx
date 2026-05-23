"use client";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { GAMES_REGISTRY, type GameMeta } from "@/types/games";
import { useGameStore } from "@/store/gameStore";
import { useI18n } from "@/components/I18nProvider";
import { HubBannerAd } from "@/components/AdBanner";
import { formatScore } from "@/lib/utils";
import { Trophy, Play, Zap } from "lucide-react";
import { sound } from "@/lib/sound";

export function GameHub() {
  const [filter, setFilter]   = useState("all");
  const [hovered, setHovered] = useState<string | null>(null);
  const { highScores }        = useGameStore();
  const { t, dir, locale }    = useI18n();

  useEffect(() => { sound.init(); }, []);

  const categories = [
    { key: "all",         label: t("hub_filter_all") },
    { key: "racing",      label: t("hub_filter_racing") },
    { key: "educational", label: t("hub_filter_educational") },
    { key: "arcade",      label: t("hub_filter_arcade") },
    { key: "puzzle",      label: t("hub_filter_puzzle") },
    { key: "reflex",      label: t("hub_filter_reflex") },
    { key: "trivia",      label: t("hub_filter_trivia") },
  ];

  const filtered = filter === "all"
    ? GAMES_REGISTRY
    : GAMES_REGISTRY.filter((g) => g.category === filter);

  return (
    <section className="max-w-7xl mx-auto px-4 py-10">
      {/* Hero */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-10"
      >
        <motion.h1
          className={`font-game font-black text-5xl md:text-7xl mb-4 glow-blue ${locale === "ar" ? "font-arabic" : ""}`}
          animate={{ textShadow: ["0 0 10px #00d4ff","0 0 30px #00d4ff,0 0 60px #9b5de5","0 0 10px #00d4ff"] }}
          transition={{ duration: 3, repeat: Infinity }}
        >
          {t("hub_title")}
        </motion.h1>
        <p className="text-white/60 text-lg max-w-xl mx-auto">{t("hub_subtitle")}</p>

        <div className={`flex justify-center gap-8 mt-6 text-sm ${dir === "rtl" ? "flex-row-reverse" : ""}`}>
          {[
            { icon: <Zap className="w-4 h-4 text-yellow-400" />, label: `10 ${t("hub_games")}` },
            { icon: <Play className="w-4 h-4 text-green-400" />, label: t("hub_infinite") },
            { icon: <Trophy className="w-4 h-4 text-yellow-400" />, label: t("hub_free") },
          ].map(({ icon, label }) => (
            <div key={label} className="flex items-center gap-2 text-white/40">
              {icon}
              <span className="font-game text-xs">{label}</span>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Top banner ad */}
      <HubBannerAd position="banner-top" />

      {/* Category filter */}
      <div className={`flex flex-wrap justify-center gap-2 my-8 ${dir === "rtl" ? "flex-row-reverse" : ""}`}>
        {categories.map(({ key, label }) => (
          <button
            key={key}
            onClick={() => setFilter(key)}
            onMouseEnter={() => sound.play("hover")}
            className={`px-4 py-1.5 rounded-full font-game text-xs font-bold border transition-all duration-200 ${
              filter === key
                ? "bg-blue-600 border-blue-500 text-white"
                : "bg-white/5 border-white/10 text-white/50 hover:bg-white/10 hover:text-white"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Game grid */}
      <motion.div layout className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
        <AnimatePresence mode="popLayout">
          {filtered.map((game, i) => (
            <GameCard
              key={game.id}
              game={game}
              index={i}
              highScore={highScores[game.id] ?? 0}
              isHovered={hovered === game.id}
              onHover={(id) => setHovered(id)}
              playLabel={t("game_play")}
              bestLabel={t("game_best")}
            />
          ))}
        </AnimatePresence>
      </motion.div>

      {/* Bottom banner ad */}
      <div className="mt-10">
        <HubBannerAd position="banner-bottom" />
      </div>
    </section>
  );
}

interface GameCardProps {
  game:       GameMeta;
  index:      number;
  highScore:  number;
  isHovered:  boolean;
  onHover:    (id: string | null) => void;
  playLabel:  string;
  bestLabel:  string;
}

function GameCard({ game, index, highScore, isHovered, onHover, playLabel, bestLabel }: GameCardProps) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.8, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.8 }}
      transition={{ delay: index * 0.05 }}
      whileHover={{ scale: 1.05, y: -4 }}
      onHoverStart={() => { onHover(game.id); sound.play("hover"); }}
      onHoverEnd={() => onHover(null)}
    >
      <Link href={`/games/${game.slug}`} onClick={() => sound.play("click")}>
        <div
          className="relative rounded-2xl overflow-hidden border border-white/10 bg-gradient-to-br from-white/5 to-white/0 p-4 flex flex-col items-center text-center cursor-pointer transition-all duration-300 group h-44"
          style={{
            borderColor: isHovered ? game.color + "80" : undefined,
            boxShadow:   isHovered ? `0 0 20px ${game.color}40, 0 0 40px ${game.color}20` : undefined,
          }}
        >
          <div
            className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
            style={{ background: `radial-gradient(circle at center, ${game.color}15, transparent 70%)` }}
          />
          <span
            className="absolute top-2 right-2 text-[9px] font-game font-bold px-1.5 py-0.5 rounded-full"
            style={{ background: game.color + "30", color: game.color }}
          >
            {game.category.toUpperCase()}
          </span>
          <motion.span
            className="text-5xl mb-3 block"
            animate={isHovered ? { y: [-2, 2, -2] } : {}}
            transition={{ duration: 0.6, repeat: Infinity }}
          >
            {game.icon}
          </motion.span>
          <h3 className="font-game font-bold text-xs tracking-wider text-white leading-tight mb-1">
            {game.title.toUpperCase()}
          </h3>
          {highScore > 0 && (
            <div className="flex items-center gap-1 mt-1">
              <Trophy className="w-3 h-3 text-yellow-400" />
              <span className="text-xs font-game font-bold text-yellow-400">
                {formatScore(highScore)}
              </span>
            </div>
          )}
          <motion.div
            className="absolute inset-0 flex items-center justify-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: isHovered ? 1 : 0 }}
          >
            <div
              className="w-14 h-14 rounded-full flex items-center justify-center font-game font-black text-xs backdrop-blur-sm"
              style={{ background: game.color + "cc" }}
            >
              {playLabel}
            </div>
          </motion.div>
        </div>
      </Link>
    </motion.div>
  );
}
