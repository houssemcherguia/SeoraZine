"use client";
import Link       from "next/link";
import { motion } from "framer-motion";
import { Trophy, Settings, Home, Gamepad2, Globe } from "lucide-react";
import { useI18n } from "@/components/I18nProvider";
import { useGameStore } from "@/store/gameStore";
import type { Locale } from "@/lib/i18n";

const LANG_FLAGS: Record<Locale, string> = { en: "🇬🇧", fr: "🇫🇷", ar: "🇸🇦" };
const LANG_CYCLE: Locale[] = ["en", "fr", "ar"];

export function Header() {
  const { t, locale, setLocale, dir } = useI18n();
  const { settings } = useGameStore();

  const cycleLocale = () => {
    const idx  = LANG_CYCLE.indexOf(locale);
    const next = LANG_CYCLE[(idx + 1) % LANG_CYCLE.length];
    setLocale(next);
  };

  return (
    <header className="relative z-50 border-b border-white/10 bg-black/40 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">

        {/* Logo — always LTR regardless of page dir */}
        <Link href="/" className="flex items-center gap-3 flex-shrink-0">
          <motion.div
            animate={{ rotateY: [0, 360] }}
            transition={{ duration: 5, repeat: Infinity, ease: "linear" }}
            className="w-9 h-9 rounded-lg bg-gradient-to-br from-blue-500 to-blue-800 flex items-center justify-center"
          >
            <Gamepad2 className="w-5 h-5 text-white" />
          </motion.div>
          <span className="font-game font-black text-xl tracking-widest glow-blue ltr-always">
            SEOZAN
          </span>
        </Link>

        {/* Nav */}
        <nav className={`flex items-center gap-1 ${dir === "rtl" ? "flex-row-reverse" : ""}`}>
          {/* Language toggle */}
          <button
            onClick={cycleLocale}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white/5 hover:bg-white/15 transition-colors text-xs font-game"
            title={t("settings_language")}
          >
            <Globe className="w-3.5 h-3.5 text-white/50" />
            <span>{LANG_FLAGS[locale]} {locale.toUpperCase()}</span>
          </button>

          <Link href="/" className="p-2.5 rounded-lg bg-white/5 hover:bg-white/15 transition-colors" title={t("nav_home")}>
            <Home className="w-5 h-5" />
          </Link>
          <Link href="/leaderboard" className="p-2.5 rounded-lg bg-white/5 hover:bg-white/15 transition-colors" title={t("nav_leaderboard")}>
            <Trophy className="w-5 h-5 text-yellow-400" />
          </Link>
          <Link href="/settings" className="p-2.5 rounded-lg bg-white/5 hover:bg-white/15 transition-colors" title={t("nav_settings")}>
            <Settings className="w-5 h-5" />
          </Link>
        </nav>
      </div>
    </header>
  );
}
