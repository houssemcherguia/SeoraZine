"use client";
import { useState } from "react";
import { useGameStore } from "@/store/gameStore";
import { useI18n }      from "@/components/I18nProvider";
import Link from "next/link";
import { ArrowLeft, Volume2, Music, Zap, User, Trash2 } from "lucide-react";
import { toast } from "sonner";
import type { Locale } from "@/lib/i18n";

export default function SettingsPage() {
  const { settings, updateSettings, highScores, playerName, setPlayerName, resetAllHighScores } = useGameStore();
  const { t, locale, setLocale, dir } = useI18n();
  const totalBest  = Object.values(highScores).reduce((a, b) => a + b, 0);
  const [nameInput, setNameInput] = useState(playerName);

  const handleNameSave = () => {
    const clean = nameInput.trim().slice(0, 16);
    if (clean.length < 2) { toast.error("Name must be at least 2 characters"); return; }
    setPlayerName(clean);
    toast.success("Name updated!");
  };

  const handleReset = () => {
    if (confirm("Reset all high scores?")) {
      resetAllHighScores();
      toast.success("Scores cleared.");
    }
  };

  return (
    <div className="min-h-screen cyber-bg py-8 px-4" dir={dir}>
      <div className="max-w-md mx-auto">
        <div className={`flex items-center gap-4 mb-8 ${dir === "rtl" ? "flex-row-reverse" : ""}`}>
          <Link href="/" className="p-2 rounded-lg bg-white/10 hover:bg-white/20 transition-colors">
            <ArrowLeft className={`w-5 h-5 ${dir === "rtl" ? "rotate-180" : ""}`} />
          </Link>
          <h1 className="text-2xl font-game font-bold glow-blue">{t("settings_title")}</h1>
        </div>

        <div className="space-y-3">
          {/* Player Name */}
          <div className="p-4 rounded-xl border border-white/10 bg-white/5">
            <div className={`flex items-center gap-2 mb-3 ${dir === "rtl" ? "flex-row-reverse" : ""}`}>
              <User className="w-4 h-4 text-blue-400" />
              <span className="font-game text-xs text-white/50">PLAYER NAME</span>
            </div>
            <div className={`flex gap-2 ${dir === "rtl" ? "flex-row-reverse" : ""}`}>
              <input
                type="text"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleNameSave()}
                maxLength={16}
                dir={dir}
                className="flex-1 px-3 py-2 rounded-lg bg-black/40 border border-white/20 text-white font-game text-sm focus:border-blue-500 focus:outline-none"
                placeholder="Your name..."
              />
              <button onClick={handleNameSave}
                className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 font-game text-xs font-bold transition-colors">
                SAVE
              </button>
            </div>
          </div>

          {/* Toggles */}
          <SettingRow icon={<Volume2 className="w-5 h-5" />} label={t("settings_sound")}
            value={settings.soundEnabled}
            onToggle={() => updateSettings({ soundEnabled: !settings.soundEnabled })}
            dir={dir}
          />
          <SettingRow icon={<Music className="w-5 h-5" />} label={t("settings_music")}
            value={settings.musicEnabled}
            onToggle={() => updateSettings({ musicEnabled: !settings.musicEnabled })}
            dir={dir}
          />
          <SettingRow icon={<Zap className="w-5 h-5" />} label={t("settings_fps")}
            value={settings.showFPS}
            onToggle={() => updateSettings({ showFPS: !settings.showFPS })}
            dir={dir}
          />

          {/* Quality */}
          <div className="p-4 rounded-xl border border-white/10 bg-white/5">
            <p className="text-white/50 text-xs font-game mb-3">{t("settings_quality").toUpperCase()}</p>
            <div className={`flex gap-2 ${dir === "rtl" ? "flex-row-reverse" : ""}`}>
              {(["low","medium","high"] as const).map((q) => (
                <button key={q} onClick={() => updateSettings({ quality: q })}
                  className={`flex-1 py-2 rounded-lg font-game text-xs font-bold transition-all ${
                    settings.quality === q ? "bg-blue-600 text-white" : "bg-white/5 text-white/40 hover:bg-white/10"
                  }`}
                >
                  {t(`settings_quality_${q === "medium" ? "mid" : q}` as Parameters<typeof t>[0])}
                </button>
              ))}
            </div>
          </div>

          {/* Language */}
          <div className="p-4 rounded-xl border border-white/10 bg-white/5">
            <p className="text-white/50 text-xs font-game mb-3">{t("settings_language").toUpperCase()}</p>
            <div className={`flex gap-2 ${dir === "rtl" ? "flex-row-reverse" : ""}`}>
              {([["en","🇬🇧 EN"],["fr","🇫🇷 FR"],["ar","🇸🇦 AR"]] as [Locale,string][]).map(([l, label]) => (
                <button key={l} onClick={() => setLocale(l)}
                  className={`flex-1 py-2 rounded-lg font-game text-xs font-bold transition-all ${
                    locale === l ? "bg-blue-600 text-white" : "bg-white/5 text-white/40 hover:bg-white/10"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Stats */}
          <div className="p-4 rounded-xl border border-white/10 bg-white/5">
            <p className="text-white/50 text-xs font-game mb-3">{t("settings_stats").toUpperCase()}</p>
            <div className={`grid grid-cols-2 gap-3 ${dir === "rtl" ? "text-right" : "text-left"}`}>
              <div>
                <div className="font-game font-black text-2xl text-yellow-400">{Object.keys(highScores).length}</div>
                <div className="text-xs text-white/40">{t("settings_games_played")}</div>
              </div>
              <div>
                <div className="font-game font-black text-2xl text-blue-400">{totalBest.toLocaleString()}</div>
                <div className="text-xs text-white/40">{t("settings_total_score")}</div>
              </div>
            </div>
          </div>

          {/* Reset */}
          <button onClick={handleReset}
            className={`w-full flex items-center justify-center gap-2 p-4 rounded-xl border border-red-900/40 bg-red-950/20 hover:bg-red-900/30 text-red-400 font-game text-xs font-bold transition-all ${dir === "rtl" ? "flex-row-reverse" : ""}`}
          >
            <Trash2 className="w-4 h-4" /> RESET ALL HIGH SCORES
          </button>
        </div>
      </div>
    </div>
  );
}

function SettingRow({ icon, label, value, onToggle, dir }: {
  icon: React.ReactNode; label: string; value: boolean;
  onToggle: () => void; dir: "rtl" | "ltr";
}) {
  return (
    <div className={`flex items-center justify-between p-4 rounded-xl border border-white/10 bg-white/5 ${dir === "rtl" ? "flex-row-reverse" : ""}`}>
      <div className={`flex items-center gap-3 text-white/70 ${dir === "rtl" ? "flex-row-reverse" : ""}`}>
        {icon}
        <span className="font-game text-sm">{label}</span>
      </div>
      <button onClick={onToggle}
        className={`w-12 h-6 rounded-full transition-all relative ${value ? "bg-blue-600" : "bg-white/10"}`}
      >
        <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all ${value ? (dir === "rtl" ? "right-7" : "left-7") : (dir === "rtl" ? "right-1" : "left-1")}`} />
      </button>
    </div>
  );
}
