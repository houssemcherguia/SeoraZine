/**
 * Seozan i18n — Full EN / FR / AR with RTL/LTR support
 * No external dependency — pure TypeScript dictionary system
 */

export type Locale = "en" | "fr" | "ar";

export const RTL_LOCALES: Locale[] = ["ar"];
export const isRTL = (locale: Locale): boolean => RTL_LOCALES.includes(locale);

// ─── Master Translation Dictionary ───────────────────
export const TRANSLATIONS = {
  en: {
    // Nav
    nav_home: "Home",
    nav_leaderboard: "Leaderboard",
    nav_settings: "Settings",
    nav_about: "About",
    // Hub
    hub_title: "SEOZAN",
    hub_subtitle: "10 Addictive 3D Mini-Games · Infinite Play · Free",
    hub_games: "GAMES",
    hub_infinite: "INFINITE PLAY",
    hub_free: "FREE",
    hub_filter_all: "ALL",
    hub_filter_racing: "RACING",
    hub_filter_educational: "EDUCATIONAL",
    hub_filter_arcade: "ARCADE",
    hub_filter_puzzle: "PUZZLE",
    hub_filter_reflex: "REFLEX",
    hub_filter_trivia: "TRIVIA",
    // Game common
    game_play: "PLAY",
    game_start: "START",
    game_retry: "PLAY AGAIN",
    game_score: "SCORE",
    game_best: "BEST",
    game_level: "LEVEL",
    game_lives: "LIVES",
    game_combo: "COMBO",
    game_pause: "PAUSE",
    game_resume: "RESUME",
    game_gameover: "GAME OVER",
    game_new_record: "🏆 NEW HIGH SCORE!",
    // Settings
    settings_title: "SETTINGS",
    settings_sound: "Sound Effects",
    settings_music: "Music",
    settings_vibration: "Vibration",
    settings_fps: "Show FPS",
    settings_quality: "3D Quality",
    settings_language: "Language",
    settings_quality_low: "LOW",
    settings_quality_mid: "MEDIUM",
    settings_quality_high: "HIGH",
    settings_stats: "YOUR STATS",
    settings_games_played: "Games Played",
    settings_total_score: "Total Score",
    // Leaderboard
    lb_title: "LEADERBOARD",
    lb_local: "LOCAL",
    lb_global: "GLOBAL",
    lb_best_score: "Best Score",
    lb_no_scores: "No scores yet. Be the first!",
    lb_loading: "Loading global scores...",
    lb_refresh: "REFRESH",
    lb_rank: "Rank",
    lb_player: "Player",
    lb_worldwide: "TOP 15 WORLDWIDE",
    // Cookie
    cookie_title: "We use cookies",
    cookie_desc: "Only to save your game scores locally. No personal data collected. GDPR & COPPA compliant.",
    cookie_accept: "ACCEPT",
    cookie_decline: "DECLINE",
    // AdSense
    ad_label: "Advertisement",
    // PWA
    pwa_install: "Install App",
    pwa_offline: "You are offline",
    // Errors
    error_load: "Failed to load game",
    error_retry: "Retry",
  },

  fr: {
    nav_home: "Accueil",
    nav_leaderboard: "Classement",
    nav_settings: "Paramètres",
    nav_about: "À propos",
    hub_title: "SEOZAN",
    hub_subtitle: "10 Mini-Jeux 3D Addictifs · Jeu Infini · Gratuit",
    hub_games: "JEUX",
    hub_infinite: "JEU INFINI",
    hub_free: "GRATUIT",
    hub_filter_all: "TOUS",
    hub_filter_racing: "COURSE",
    hub_filter_educational: "ÉDUCATIF",
    hub_filter_arcade: "ARCADE",
    hub_filter_puzzle: "PUZZLE",
    hub_filter_reflex: "RÉFLEXE",
    hub_filter_trivia: "QUIZ",
    game_play: "JOUER",
    game_start: "DÉMARRER",
    game_retry: "REJOUER",
    game_score: "SCORE",
    game_best: "MEILLEUR",
    game_level: "NIVEAU",
    game_lives: "VIES",
    game_combo: "COMBO",
    game_pause: "PAUSE",
    game_resume: "REPRENDRE",
    game_gameover: "PARTIE TERMINÉE",
    game_new_record: "🏆 NOUVEAU RECORD!",
    settings_title: "PARAMÈTRES",
    settings_sound: "Effets Sonores",
    settings_music: "Musique",
    settings_vibration: "Vibration",
    settings_fps: "Afficher FPS",
    settings_quality: "Qualité 3D",
    settings_language: "Langue",
    settings_quality_low: "FAIBLE",
    settings_quality_mid: "MOYEN",
    settings_quality_high: "ÉLEVÉ",
    settings_stats: "VOS STATS",
    settings_games_played: "Parties Jouées",
    settings_total_score: "Score Total",
    lb_title: "CLASSEMENT",
    lb_local: "LOCAL",
    lb_global: "MONDIAL",
    lb_best_score: "Meilleur Score",
    lb_no_scores: "Pas encore de scores. Soyez le premier!",
    lb_loading: "Chargement des scores mondiaux...",
    lb_refresh: "ACTUALISER",
    lb_rank: "Rang",
    lb_player: "Joueur",
    lb_worldwide: "TOP 15 MONDIAL",
    cookie_title: "Nous utilisons des cookies",
    cookie_desc: "Uniquement pour sauvegarder vos scores localement. Aucune donnée personnelle collectée. Conforme RGPD & COPPA.",
    cookie_accept: "ACCEPTER",
    cookie_decline: "REFUSER",
    ad_label: "Publicité",
    pwa_install: "Installer l'App",
    pwa_offline: "Vous êtes hors ligne",
    error_load: "Échec du chargement",
    error_retry: "Réessayer",
  },

  ar: {
    nav_home: "الرئيسية",
    nav_leaderboard: "المتصدرون",
    nav_settings: "الإعدادات",
    nav_about: "حول",
    hub_title: "سيوزان",
    hub_subtitle: "١٠ ألعاب ثلاثية الأبعاد مسلية · لعب لا نهائي · مجاني",
    hub_games: "الألعاب",
    hub_infinite: "لعب لا نهائي",
    hub_free: "مجاني",
    hub_filter_all: "الكل",
    hub_filter_racing: "سباق",
    hub_filter_educational: "تعليمي",
    hub_filter_arcade: "أركيد",
    hub_filter_puzzle: "ألغاز",
    hub_filter_reflex: "ردود فعل",
    hub_filter_trivia: "معلومات",
    game_play: "العب",
    game_start: "ابدأ",
    game_retry: "العب مجددًا",
    game_score: "النقاط",
    game_best: "الأفضل",
    game_level: "المستوى",
    game_lives: "الأرواح",
    game_combo: "كومبو",
    game_pause: "إيقاف مؤقت",
    game_resume: "استمرار",
    game_gameover: "انتهت اللعبة",
    game_new_record: "🏆 رقم قياسي جديد!",
    settings_title: "الإعدادات",
    settings_sound: "المؤثرات الصوتية",
    settings_music: "الموسيقى",
    settings_vibration: "الاهتزاز",
    settings_fps: "عرض FPS",
    settings_quality: "جودة ثلاثية الأبعاد",
    settings_language: "اللغة",
    settings_quality_low: "منخفض",
    settings_quality_mid: "متوسط",
    settings_quality_high: "عالٍ",
    settings_stats: "إحصائياتك",
    settings_games_played: "الألعاب المُلعبة",
    settings_total_score: "إجمالي النقاط",
    lb_title: "المتصدرون",
    lb_local: "محلي",
    lb_global: "عالمي",
    lb_best_score: "أفضل نقاط",
    lb_no_scores: "لا توجد نتائج بعد. كن الأول!",
    lb_loading: "تحميل النتائج العالمية...",
    lb_refresh: "تحديث",
    lb_rank: "الترتيب",
    lb_player: "اللاعب",
    lb_worldwide: "أفضل ١٥ عالميًا",
    cookie_title: "نستخدم ملفات تعريف الارتباط",
    cookie_desc: "فقط لحفظ نقاطك محليًا. لا يتم جمع أي بيانات شخصية. متوافق مع GDPR و COPPA.",
    cookie_accept: "قبول",
    cookie_decline: "رفض",
    ad_label: "إعلان",
    pwa_install: "تثبيت التطبيق",
    pwa_offline: "أنت غير متصل بالإنترنت",
    error_load: "فشل تحميل اللعبة",
    error_retry: "إعادة المحاولة",
  },
} as const;

export type TranslationKey = keyof typeof TRANSLATIONS["en"];

// ─── Translation function ─────────────────────────────
export function t(key: TranslationKey, locale: Locale): string {
  return (TRANSLATIONS[locale] as Record<string, string>)[key]
      ?? (TRANSLATIONS["en"] as Record<string, string>)[key]
      ?? key;
}

// ─── HTML dir + lang helpers ──────────────────────────
export function getHtmlDir(locale: Locale): "rtl" | "ltr" {
  return isRTL(locale) ? "rtl" : "ltr";
}

export function getHtmlLang(locale: Locale): string {
  const map: Record<Locale, string> = { en: "en", fr: "fr", ar: "ar" };
  return map[locale];
}

// ─── Number formatting ────────────────────────────────
export function formatNumber(n: number, locale: Locale): string {
  return new Intl.NumberFormat(
    locale === "ar" ? "ar-SA" : locale === "fr" ? "fr-FR" : "en-US"
  ).format(n);
}
