"use client";
import { motion } from "framer-motion";

export function GameLoader() {
  return (
    <div className="w-full h-screen flex flex-col items-center justify-center cyber-bg">
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
        className="w-16 h-16 rounded-full border-4 border-transparent border-t-neon-blue border-r-neon-purple mb-6"
        style={{ borderTopColor: "#00d4ff", borderRightColor: "#9b5de5" }}
      />
      <p className="font-game text-white/60 tracking-widest text-sm animate-pulse">
        LOADING 3D ENGINE...
      </p>
    </div>
  );
}
