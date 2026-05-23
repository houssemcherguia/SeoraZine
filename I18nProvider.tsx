"use client";
import {
  createContext, useContext, useEffect, useState,
  type ReactNode,
} from "react";
import type { Locale } from "@/lib/i18n";
import { t as translate, isRTL, getHtmlDir, type TranslationKey } from "@/lib/i18n";
import { useGameStore } from "@/store/gameStore";

interface I18nContextValue {
  locale: Locale;
  dir:    "rtl" | "ltr";
  t:      (key: TranslationKey) => string;
  setLocale: (locale: Locale) => void;
}

const I18nContext = createContext<I18nContextValue>({
  locale: "en",
  dir:    "ltr",
  t:      (k) => k,
  setLocale: () => {},
});

export function I18nProvider({ children }: { children: ReactNode }) {
  const { settings, updateSettings } = useGameStore();
  const locale: Locale = settings.language ?? "en";

  const setLocale = (l: Locale) => updateSettings({ language: l });

  const dir = getHtmlDir(locale);

  // Sync html element dir + lang
  useEffect(() => {
    document.documentElement.setAttribute("dir",  dir);
    document.documentElement.setAttribute("lang", locale);
    // RTL-specific font adjustments
    if (locale === "ar") {
      document.documentElement.style.setProperty("--font-game", "'Orbitron', 'Cairo', monospace");
      document.documentElement.style.setProperty("--font-ui",   "'Cairo', 'Inter', sans-serif");
    } else {
      document.documentElement.style.setProperty("--font-game", "'Orbitron', monospace");
      document.documentElement.style.setProperty("--font-ui",   "'Inter', sans-serif");
    }
  }, [locale, dir]);

  const value: I18nContextValue = {
    locale,
    dir,
    t: (key: TranslationKey) => translate(key, locale),
    setLocale,
  };

  return (
    <I18nContext.Provider value={value}>
      <div dir={dir} className={`min-h-screen ${isRTL(locale) ? "font-arabic" : ""}`}>
        {children}
      </div>
    </I18nContext.Provider>
  );
}

export function useI18n() {
  return useContext(I18nContext);
}
