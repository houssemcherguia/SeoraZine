import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { GameState, GameSettings, GameScore } from "@/types/games";

interface HighScores { [gameId: string]: number; }

interface GameStoreState {
  // Settings (includes language)
  settings: GameSettings;
  updateSettings: (partial: Partial<GameSettings>) => void;

  // High scores (local)
  highScores: HighScores;
  submitScore: (score: GameScore) => void;
  getHighScore: (gameId: string) => number;
  resetHighScore: (gameId: string) => void;
  resetAllHighScores: () => void;

  // Active game
  activeGame: string | null;
  setActiveGame: (gameId: string | null) => void;

  // Cookie / GDPR consent
  cookieConsent: boolean | null;
  setCookieConsent: (consent: boolean) => void;

  // Player profile (synced with Supabase)
  playerName: string;
  setPlayerName: (name: string) => void;

  // Session statistics
  totalGamesPlayed: number;
  totalPlaytime: number;
  incrementGamesPlayed: () => void;
  addPlaytime: (seconds: number) => void;

  // Push notification token
  pushToken: string | null;
  setPushToken: (token: string) => void;
}

export const useGameStore = create<GameStoreState>()(
  persist(
    (set, get) => ({
      settings: {
        soundEnabled:     true,
        musicEnabled:     true,
        vibrationEnabled: true,
        language:         "en",
        theme:            "dark",
        quality:          "high",
        showFPS:          false,
      },
      updateSettings: (partial) =>
        set((s) => ({ settings: { ...s.settings, ...partial } })),

      highScores: {},
      submitScore: (score: GameScore) =>
        set((s) => {
          const current = s.highScores[score.gameId] ?? 0;
          if (score.score > current) {
            return { highScores: { ...s.highScores, [score.gameId]: score.score } };
          }
          return s;
        }),
      getHighScore:     (gameId) => get().highScores[gameId] ?? 0,
      resetHighScore:   (gameId) =>
        set((s) => { const { [gameId]: _, ...rest } = s.highScores; return { highScores: rest }; }),
      resetAllHighScores: () => set({ highScores: {} }),

      activeGame:     null,
      setActiveGame:  (gameId) => set({ activeGame: gameId }),

      cookieConsent:    null,
      setCookieConsent: (consent) => set({ cookieConsent: consent }),

      playerName:     "Player",
      setPlayerName:  (name) => set({ playerName: name.slice(0, 16) || "Player" }),

      totalGamesPlayed: 0,
      totalPlaytime:    0,
      incrementGamesPlayed: () =>
        set((s) => ({ totalGamesPlayed: s.totalGamesPlayed + 1 })),
      addPlaytime: (seconds) =>
        set((s) => ({ totalPlaytime: s.totalPlaytime + seconds })),

      pushToken:    null,
      setPushToken: (token) => set({ pushToken: token }),
    }),
    {
      name:    "seozan-v2-storage",
      storage: createJSONStorage(() =>
        typeof window !== "undefined" ? localStorage : ({
          getItem: () => null, setItem: () => {}, removeItem: () => {},
        } as Storage)
      ),
    }
  )
);
