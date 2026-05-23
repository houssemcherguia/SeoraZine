"use client";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useGameStore } from "@/store/gameStore";
import { useI18n } from "@/components/I18nProvider";
import { Shield, X } from "lucide-react";

export function CookieBanner() {
  const { cookieConsent, setCookieConsent } = useGameStore();
  const { t, dir } = useI18n();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (cookieConsent === null) {
      const timer = setTimeout(() => setVisible(true), 1800);
      return () => clearTimeout(timer);
    }
  }, [cookieConsent]);

  const accept  = () => { setCookieConsent(true);  setVisible(false); };
  const decline = () => { setCookieConsent(false); setVisible(false); };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          dir={dir}
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0,   opacity: 1 }}
          exit={{ y: 100,    opacity: 0 }}
          className="fixed bottom-4 left-4 right-4 z-[100] max-w-lg mx-auto"
        >
          <div className="gradient-border bg-gray-900/95 backdrop-blur-lg rounded-xl p-4 shadow-2xl">
            <div className={`flex items-start gap-3 ${dir === "rtl" ? "flex-row-reverse" : ""}`}>
              <Shield className="w-5 h-5 flex-shrink-0 mt-0.5" style={{ color: "#00d4ff" }} />
              <div className={`flex-1 text-sm text-white/80 ${dir === "rtl" ? "text-right" : "text-left"}`}>
                <strong className="text-white">{t("cookie_title")} · </strong>
                {t("cookie_desc")}
              </div>
              <button onClick={decline} className="text-white/40 hover:text-white/80 flex-shrink-0">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className={`flex gap-2 mt-3 ${dir === "rtl" ? "flex-row-reverse" : ""}`}>
              <button
                onClick={accept}
                className="flex-1 py-2 rounded-lg font-game text-xs font-bold bg-blue-600 hover:bg-blue-500 transition-colors"
              >
                {t("cookie_accept")}
              </button>
              <button
                onClick={decline}
                className="flex-1 py-2 rounded-lg font-game text-xs font-bold bg-white/10 hover:bg-white/20 transition-colors"
              >
                {t("cookie_decline")}
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
