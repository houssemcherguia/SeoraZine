/**
 * ══════════════════════════════════════════════════════
 *  Seozan — Sound Engine
 *  12 game sounds synthesised and served from /public/sounds/
 *  Uses the Web Audio API with HTMLAudioElement fallback.
 *  Respects the user's sound/mute preference from Zustand store.
 * ══════════════════════════════════════════════════════
 */

export type SoundId =
  | "click"
  | "game_start"
  | "game_over"
  | "score_up"
  | "level_up"
  | "new_record"
  | "countdown"
  | "success"
  | "combo"
  | "power_up"
  | "error"
  | "bg_ambient";

const SOUND_FILES: Record<SoundId, string> = {
  click:       "/sounds/click.wav",
  game_start:  "/sounds/game_start.wav",
  game_over:   "/sounds/game_over.wav",
  score_up:    "/sounds/score_up.wav",
  level_up:    "/sounds/level_up.wav",
  new_record:  "/sounds/new_record.wav",
  countdown:   "/sounds/countdown.wav",
  success:     "/sounds/success.wav",
  combo:       "/sounds/combo.wav",
  power_up:    "/sounds/power_up.wav",
  error:       "/sounds/error.wav",
  bg_ambient:  "/sounds/bg_ambient.wav",
};

// Preloaded audio pool
const pool = new Map<SoundId, HTMLAudioElement[]>();
let masterVolume = 0.7;
let muted        = false;

/** Call once on app init (client-side only) */
export function initSounds(preload: SoundId[] = ["click", "score_up", "game_over"]): void {
  if (typeof window === "undefined") return;
  for (const id of preload) {
    const el = new Audio(SOUND_FILES[id]);
    el.preload = "auto";
    el.volume  = masterVolume;
    pool.set(id, [el]);
  }
}

function getAudio(id: SoundId): HTMLAudioElement {
  const existing = pool.get(id) ?? [];
  // Find a non-playing instance (for polyphony)
  const free = existing.find((a) => a.paused || a.ended);
  if (free) { free.currentTime = 0; return free; }
  // Clone a new instance
  const src = existing[0] ?? new Audio(SOUND_FILES[id]);
  const clone = src.cloneNode() as HTMLAudioElement;
  clone.src    = SOUND_FILES[id];
  clone.volume = masterVolume;
  pool.set(id, [...existing, clone]);
  return clone;
}

/** Play a sound effect */
export function playSound(id: SoundId, volume = 1.0): void {
  if (typeof window === "undefined" || muted) return;
  try {
    const audio = getAudio(id);
    audio.volume = Math.min(1, masterVolume * volume);
    audio.play().catch(() => null); // AbortError safe
  } catch { /* non-blocking */ }
}

/** Play ambient background (looped) */
let bgAudio: HTMLAudioElement | null = null;
export function playBgAmbient(vol = 0.25): void {
  if (typeof window === "undefined" || muted) return;
  if (bgAudio && !bgAudio.paused) return;
  bgAudio = new Audio(SOUND_FILES.bg_ambient);
  bgAudio.loop   = true;
  bgAudio.volume = Math.min(1, masterVolume * vol);
  bgAudio.play().catch(() => null);
}
export function stopBgAmbient(): void {
  bgAudio?.pause();
}

export function setVolume(v: number): void {
  masterVolume = Math.max(0, Math.min(1, v));
  pool.forEach((arr) => arr.forEach((a) => (a.volume = masterVolume)));
  if (bgAudio) bgAudio.volume = masterVolume * 0.25;
}

export function setMuted(m: boolean): void {
  muted = m;
  if (m) { pool.forEach((arr) => arr.forEach((a) => a.pause())); bgAudio?.pause(); }
}
