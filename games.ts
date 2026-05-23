export interface GameMeta {
  id: string;
  slug: string;
  title: string;
  description: string;
  category: "racing" | "puzzle" | "educational" | "arcade" | "reflex" | "trivia";
  tags: string[];
  color: string;
  accentColor: string;
  icon: string;
  difficulty: "easy" | "medium" | "hard" | "adaptive";
  minAge: number;
  maxPlayers: 1;
  renderEngine: "r3f" | "webgl";
  thumbnail: string;
}

export interface GameScore {
  gameId: string;
  score: number;
  level: number;
  timestamp: number;
  duration: number;
}

export interface GameSettings {
  soundEnabled: boolean;
  musicEnabled: boolean;
  vibrationEnabled: boolean;
  language: "en" | "fr" | "ar";
  theme: "dark" | "light";
  quality: "low" | "medium" | "high";
  showFPS: boolean;
}

export interface GameState {
  phase: "idle" | "playing" | "paused" | "gameover" | "victory";
  score: number;
  level: number;
  lives: number;
  combo: number;
  highScore: number;
  startTime: number;
  elapsedTime: number;
}

export type GamePhase = GameState["phase"];

export const GAMES_REGISTRY: GameMeta[] = [
  {
    id: "turbo-road",
    slug: "turbo-road",
    title: "Turbo Road",
    description: "Neon 3D endless car racing — dodge traffic at insane speeds",
    category: "racing",
    tags: ["racing", "3D", "reflex", "neon"],
    color: "#fb5607",
    accentColor: "#fee440",
    icon: "🏎️",
    difficulty: "adaptive",
    minAge: 6,
    maxPlayers: 1,
    renderEngine: "r3f",
    thumbnail: "/thumbnails/turbo-road.jpg",
  },
  {
    id: "word-storm",
    slug: "word-storm",
    title: "Word Storm",
    description: "3D falling letters — build words before the storm overwhelms you",
    category: "educational",
    tags: ["words", "3D", "vocabulary", "puzzle"],
    color: "#9b5de5",
    accentColor: "#f15bb5",
    icon: "📝",
    difficulty: "adaptive",
    minAge: 8,
    maxPlayers: 1,
    renderEngine: "r3f",
    thumbnail: "/thumbnails/word-storm.jpg",
  },
  {
    id: "math-blitz",
    slug: "math-blitz",
    title: "Math Blitz",
    description: "3D speed-math arena — solve equations before they explode",
    category: "educational",
    tags: ["math", "3D", "arithmetic", "speed"],
    color: "#00bbf9",
    accentColor: "#fee440",
    icon: "🔢",
    difficulty: "adaptive",
    minAge: 7,
    maxPlayers: 1,
    renderEngine: "r3f",
    thumbnail: "/thumbnails/math-blitz.jpg",
  },
  {
    id: "pixel-snake",
    slug: "pixel-snake",
    title: "Pixel Snake",
    description: "3D snake on a glowing grid — portals, power-ups, infinite levels",
    category: "arcade",
    tags: ["snake", "3D", "classic", "power-ups"],
    color: "#00d4ff",
    accentColor: "#9b5de5",
    icon: "🐍",
    difficulty: "adaptive",
    minAge: 6,
    maxPlayers: 1,
    renderEngine: "r3f",
    thumbnail: "/thumbnails/pixel-snake.jpg",
  },
  {
    id: "bubble-burst",
    slug: "bubble-burst",
    title: "Bubble Burst",
    description: "3D physics bubble shooter — chain reactions, moving targets",
    category: "puzzle",
    tags: ["bubbles", "3D", "physics", "puzzle"],
    color: "#f15bb5",
    accentColor: "#fee440",
    icon: "🫧",
    difficulty: "adaptive",
    minAge: 6,
    maxPlayers: 1,
    renderEngine: "r3f",
    thumbnail: "/thumbnails/bubble-burst.jpg",
  },
  {
    id: "stack-master",
    slug: "stack-master",
    title: "Stack Master",
    description: "3D infinite tower builder — precision stacking in neon space",
    category: "reflex",
    tags: ["stacking", "3D", "precision", "reflex"],
    color: "#fee440",
    accentColor: "#fb5607",
    icon: "🏗️",
    difficulty: "adaptive",
    minAge: 6,
    maxPlayers: 1,
    renderEngine: "r3f",
    thumbnail: "/thumbnails/stack-master.jpg",
  },
  {
    id: "memory-grid",
    slug: "memory-grid",
    title: "Memory Grid",
    description: "3D holographic memory challenge — patterns grow, can you keep up?",
    category: "educational",
    tags: ["memory", "3D", "brain", "patterns"],
    color: "#9b5de5",
    accentColor: "#00d4ff",
    icon: "🧠",
    difficulty: "adaptive",
    minAge: 5,
    maxPlayers: 1,
    renderEngine: "r3f",
    thumbnail: "/thumbnails/memory-grid.jpg",
  },
  {
    id: "gravity-flip",
    slug: "gravity-flip",
    title: "Gravity Flip",
    description: "3D gravity-defying runner — flip physics, survive the corridor",
    category: "reflex",
    tags: ["platformer", "3D", "gravity", "infinite"],
    color: "#fb5607",
    accentColor: "#9b5de5",
    icon: "⚡",
    difficulty: "adaptive",
    minAge: 7,
    maxPlayers: 1,
    renderEngine: "r3f",
    thumbnail: "/thumbnails/gravity-flip.jpg",
  },
  {
    id: "type-speed",
    slug: "type-speed",
    title: "Type Speed Arena",
    description: "3D typing battle — destroy falling words before they crush you",
    category: "educational",
    tags: ["typing", "3D", "speed", "multilingual"],
    color: "#00d4ff",
    accentColor: "#f15bb5",
    icon: "⌨️",
    difficulty: "adaptive",
    minAge: 8,
    maxPlayers: 1,
    renderEngine: "r3f",
    thumbnail: "/thumbnails/type-speed.jpg",
  },
  {
    id: "trivia-quest",
    slug: "trivia-quest",
    title: "Trivia Quest",
    description: "3D holographic quiz arena — 500+ questions, infinite streaks",
    category: "trivia",
    tags: ["trivia", "3D", "knowledge", "quiz"],
    color: "#9b5de5",
    accentColor: "#fee440",
    icon: "🎯",
    difficulty: "adaptive",
    minAge: 8,
    maxPlayers: 1,
    renderEngine: "r3f",
    thumbnail: "/thumbnails/trivia-quest.jpg",
  },
];
