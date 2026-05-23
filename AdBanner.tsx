"use client";
import { useEffect, useRef, useState } from "react";
import { useGameStore } from "@/store/gameStore";
import { useI18n } from "@/components/I18nProvider";
import { trackAdClick } from "@/lib/firebase";

const PUBLISHER_ID = "ca-pub-2160449247044589";

type AdFormat  = "auto" | "rectangle" | "vertical" | "horizontal" | "fluid";
type AdPosition = "banner-top" | "banner-bottom" | "sidebar" | "interstitial" | "between-games";

interface AdBannerProps {
  slotId:   string;
  format?:  AdFormat;
  position: AdPosition;
  className?: string;
}

// Real AdSense slot IDs — ca-pub-2160449247044589
const DEFAULT_SLOTS: Record<AdPosition, string> = {
  "banner-top":       "6155861457",
  "banner-bottom":    "7174525461",
  "sidebar":          "1473373152",
  "interstitial":     "",
  "between-games":    "3043708766",
};

export function AdBanner({ slotId, format = "auto", position, className = "" }: AdBannerProps) {
  const ref                         = useRef<HTMLDivElement>(null);
  const { cookieConsent, settings } = useGameStore();
  const { t, dir }                  = useI18n();
  const [loaded, setLoaded]         = useState(false);
  const [error, setError]           = useState(false);
  const adEnabled = process.env.NEXT_PUBLIC_ENABLE_ADSENSE === "true";

  useEffect(() => {
    // Only load ads after explicit cookie consent
    if (!cookieConsent || !adEnabled || typeof window === "undefined") return;
    if (error || loaded) return;

    try {
      // Inject AdSense script once
      if (!document.getElementById("adsense-script")) {
        const script       = document.createElement("script");
        script.id          = "adsense-script";
        script.async       = true;
        script.src         = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${PUBLISHER_ID}`;
        script.crossOrigin = "anonymous";
        script.onerror     = () => setError(true);
        document.head.appendChild(script);
      }

      // Push ad unit
      const timer = setTimeout(() => {
        try {
          ((window as unknown as Record<string, unknown>).adsbygoogle as unknown[] | undefined
            ?? (((window as unknown as Record<string, unknown>).adsbygoogle as unknown[]) = [])
          ).push({});
          setLoaded(true);
        } catch (e) {
          setError(true);
        }
      }, 300);
      return () => clearTimeout(timer);
    } catch (e) {
      setError(true);
    }
  }, [cookieConsent, adEnabled, error, loaded]);

  // Do not render if consent not given or ads disabled
  if (!cookieConsent || !adEnabled || error) return null;

  const sizeMap: Record<AdFormat, { w: string; h: string }> = {
    auto:       { w: "100%",  h: "90px"  },
    rectangle:  { w: "300px", h: "250px" },
    vertical:   { w: "160px", h: "600px" },
    horizontal: { w: "728px", h: "90px"  },
    fluid:      { w: "100%",  h: "auto"  },
  };
  const size = sizeMap[format];

  return (
    <div
      ref={ref}
      dir={dir}
      className={`relative flex flex-col items-center ${className}`}
      onClick={() => trackAdClick(slotId)}
    >
      {/* "Advertisement" label — required by AdSense policy */}
      <span className="text-[9px] text-white/20 font-ui mb-0.5 tracking-widest uppercase">
        {t("ad_label")}
      </span>
      <div
        style={{ width: size.w, minHeight: size.h }}
        className="bg-white/3 rounded-lg overflow-hidden"
      >
        <ins
          className="adsbygoogle"
          style={{ display: "block", width: size.w, height: size.h }}
          data-ad-client={PUBLISHER_ID}
          data-ad-slot={slotId}
          data-ad-format={format}
          data-full-width-responsive="true"
        />
      </div>
    </div>
  );
}

// ─── Game-Over interstitial ad ────────────────────────
export function GameOverAd() {
  const { cookieConsent } = useGameStore();
  if (!cookieConsent) return null;
  return (
    <AdBanner
      slotId={DEFAULT_SLOTS["between-games"]}
      format="rectangle"
      position="between-games"
      className="mt-4"
    />
  );
}

// ─── Hub page banner ──────────────────────────────────
export function HubBannerAd({ position = "banner-bottom" }: { position?: AdPosition }) {
  return (
    <div className="w-full flex justify-center py-2">
      <AdBanner
        slotId={DEFAULT_SLOTS[position]}
        format="horizontal"
        position={position}
        className="max-w-3xl w-full"
      />
    </div>
  );
}
