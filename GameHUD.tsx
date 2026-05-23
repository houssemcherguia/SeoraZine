"use client";
import { motion } from "framer-motion";
import { Heart, Trophy, Zap, Target } from "lucide-react";
import { formatScore } from "@/lib/utils";

interface GameHUDProps {
  score: number;
  lives: number;
  level: number;
  highScore: number;
  combo?: number;
  color: string;
  extra?: React.ReactNode;
}

export function GameHUD({ score, lives, level, highScore, combo, color, extra }: GameHUDProps) {
  return (
    <div className="absolute top-0 left-0 right-0 px-4 py-2 flex items-center justify-between pointer-events-none z-40">
      {/* Score */}
      <div className="flex flex-col items-start">
        <span className="text-white/40 text-[10px] font-game">SCORE</span>
        <motion.span
          key={score}
          initial={{ scale: 1.3 }}
          animate={{ scale: 1 }}
          className="font-game font-black text-xl"
          style={{ color }}
        >
          {formatScore(score)}
        </motion.span>
        <span className="text-white/30 text-[9px] font-game">BEST: {formatScore(highScore)}</span>
      </div>

      {/* Center — Level + Combo */}
      <div className="flex flex-col items-center gap-1">
        <div className="flex items-center gap-1.5 bg-black/50 backdrop-blur-sm rounded-full px-3 py-1">
          <Zap className="w-3 h-3 text-yellow-400" />
          <span className="font-game text-xs text-white">LVL {level}</span>
        </div>
        {combo !== undefined && combo > 1 && (
          <motion.div
            key={combo}
            initial={{ scale: 1.5, y: -5 }}
            animate={{ scale: 1, y: 0 }}
            className="font-game text-xs font-bold text-yellow-400"
          >
            ×{combo} COMBO
          </motion.div>
        )}
      </div>

      {/* Lives */}
      <div className="flex flex-col items-end">
        <div className="flex gap-1">
          {Array.from({ length: 3 }).map((_, i) => (
            <Heart
              key={i}
              className="w-5 h-5"
              fill={i < lives ? "#ef4444" : "none"}
              color={i < lives ? "#ef4444" : "#333"}
            />
          ))}
        </div>
        {extra}
      </div>
    </div>
  );
}
