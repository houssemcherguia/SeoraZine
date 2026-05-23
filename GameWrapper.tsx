"use client";
import { useEffect, useRef }    from "react";
import Link                     from "next/link";
import { motion }               from "framer-motion";
import { ArrowLeft, Home }      from "lucide-react";
import type { GameMeta }        from "@/types/games";
import { useGameStore }         from "@/store/gameStore";
import { useI18n }              from "@/components/I18nProvider";
import { incrementPlays }       from "@/lib/supabase";
import { trackGameStart }       from "@/lib/firebase";
import { sound }                from "@/lib/sound";

interface GameWrapperProps {
  game:     GameMeta;
  children: React.ReactNode;
}

export function GameWrapper({ game, children }: GameWrapperProps) {
  const { setActiveGame, incrementGamesPlayed, addPlaytime } = useGameStore();
  const { t, dir } = useI18n();
  const startTime  = useRef(Date.now());

  useEffect(() => {
    setActiveGame(game.id);
    incrementGamesPlayed();
    sound.init();
    trackGameStart(game.id);
    incrementPlays(game.id); // Supabase play counter

    return () => {
      setActiveGame(null);
      const elapsed = Math.round((Date.now() - startTime.current) / 1000);
      addPlaytime(elapsed);
    };
  }, [game.id, setActiveGame, incrementGamesPlayed, addPlaytime]);

  return (
    <div className="w-full h-screen flex flex-col bg-[#0a0a1a] overflow-hidden" dir={dir}>
      {/* Mini top bar */}
      <div className="h-10 flex items-center justify-between px-3 bg-black/60 backdrop-blur-sm border-b border-white/10 flex-shrink-0 z-50">
        <Link
          href="/"
          className={`flex items-center gap-2 text-white/60 hover:text-white transition-colors ${dir === "rtl" ? "flex-row-reverse" : ""}`}
        >
          <ArrowLeft className={`w-4 h-4 ${dir === "rtl" ? "rotate-180" : ""}`} />
          <span className="font-game text-xs tracking-widest">SEOZAN</span>
        </Link>

        <div className="flex items-center gap-2">
          <span className="text-lg">{game.icon}</span>
          <span className="font-game text-xs font-bold" style={{ color: game.color }}>
            {game.title.toUpperCase()}
          </span>
        </div>

        <Link href="/" className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 transition-colors">
          <Home className="w-4 h-4" />
        </Link>
      </div>

      {/* Game canvas area */}
      <div className="flex-1 relative game-canvas-container">
        {children}
      </div>
    </div>
  );
}
