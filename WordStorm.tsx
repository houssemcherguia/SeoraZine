"use client";
import { useRef, useState, useEffect, useCallback } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { PerspectiveCamera, Stars, Text, Float } from "@react-three/drei";
import * as THREE from "three";
import { motion, AnimatePresence } from "framer-motion";
import { useGameStore } from "@/store/gameStore";
import { GameHUD } from "@/components/GameHUD";
import { shuffle, randomInt } from "@/lib/utils";

// ─── Word Banks ───────────────────────────────────────
const WORD_BANKS = {
  easy: ["CAT","DOG","SUN","RUN","FLY","SKY","JOY","RED","HOT","BIG","MAP","ART","EGG","OWL","CUP"],
  medium: ["CLOUD","TIGER","GRAPE","STORM","FLAME","PEARL","RIVER","MAGIC","BRAVE","FROST","GLADE","PRISM"],
  hard: ["QUANTUM","ECLIPSE","PHANTOM","CRYSTAL","BLAZING","TRIUMPH","VOLCANO","MYSTERY","SERPENT","RAINBOW"],
};

interface FallingLetter {
  id: number;
  char: string;
  x: number;
  y: number;
  speed: number;
  color: string;
  wordId: number;
  index: number;
  collected: boolean;
}

interface ActiveWord {
  id: number;
  word: string;
  letters: FallingLetter[];
  spawned: boolean;
}

const COLORS = ["#00d4ff","#9b5de5","#f15bb5","#fb5607","#fee440","#00ff88"];
const LANE_COUNT = 7;
const LANE_SPACING = 2.2;

// ─── 3D Falling Letter ────────────────────────────────
function LetterBlock({ letter, collected }: { letter: FallingLetter; collected: boolean }) {
  const ref = useRef<THREE.Group>(null!);
  const opacity = useRef(1);

  useFrame((_, delta) => {
    if (!ref.current) return;
    ref.current.position.y = letter.y;
    if (collected) {
      opacity.current = Math.max(0, opacity.current - delta * 4);
      ref.current.scale.setScalar(1 + (1 - opacity.current) * 0.5);
    }
  });

  if (letter.y < -10) return null;

  return (
    <group ref={ref} position={[letter.x, letter.y, 0]}>
      <mesh castShadow>
        <boxGeometry args={[1.5, 1.5, 0.4]} />
        <meshStandardMaterial
          color={collected ? "#ffffff" : letter.color}
          emissive={collected ? "#ffffff" : letter.color}
          emissiveIntensity={collected ? 2 : 0.5}
          metalness={0.6}
          roughness={0.2}
          transparent
          opacity={collected ? opacity.current * 0.5 : 1}
        />
      </mesh>
      <Text
        position={[0, 0, 0.25]}
        fontSize={0.8}
        color="#ffffff"
        anchorX="center"
        anchorY="middle"
        font="/fonts/Orbitron-Bold.ttf"
      >
        {letter.char}
      </Text>
      {!collected && <pointLight color={letter.color} intensity={1.5} distance={4} />}
    </group>
  );
}

// ─── Floor Grid ───────────────────────────────────────
function FloorScene() {
  return (
    <>
      <Stars radius={80} count={2000} factor={3} />
      {/* Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -9, 0]} receiveShadow>
        <planeGeometry args={[30, 20]} />
        <meshStandardMaterial color="#05051a" />
      </mesh>
      {/* Neon floor lines */}
      {Array.from({ length: LANE_COUNT }).map((_, i) => {
        const x = (i - (LANE_COUNT - 1) / 2) * LANE_SPACING;
        return (
          <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[x, -8.98, 0]}>
            <planeGeometry args={[0.06, 20]} />
            <meshStandardMaterial color={COLORS[i % COLORS.length]} emissive={COLORS[i % COLORS.length]} emissiveIntensity={0.5} />
          </mesh>
        );
      })}
      {/* Danger zone */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -8.95, 0]}>
        <planeGeometry args={[30, 0.12]} />
        <meshStandardMaterial color="#ff0033" emissive="#ff0033" emissiveIntensity={1} />
      </mesh>
      <ambientLight intensity={0.3} />
      <directionalLight position={[0, 20, 5]} intensity={1} castShadow />
      <pointLight position={[0, 5, 5]} color="#9b5de5" intensity={2} distance={30} />
    </>
  );
}

// ─── Main Game ────────────────────────────────────────
function WordStormGame() {
  const [gamePhase, setGamePhase] = useState<"idle" | "playing" | "gameover">("idle");
  const [letters, setLetters] = useState<FallingLetter[]>([]);
  const [typedWord, setTypedWord] = useState("");
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [level, setLevel] = useState(1);
  const [validFlash, setValidFlash] = useState<"ok" | "err" | null>(null);
  const idRef = useRef(0);
  const wordIdRef = useRef(0);
  const frameRef = useRef(0);
  const inputRef = useRef<HTMLInputElement>(null!);
  const { submitScore, getHighScore } = useGameStore();
  const highScore = getHighScore("word-storm");

  // Spawn a random word as falling letters
  const spawnWord = useCallback((lvl: number) => {
    const bank = lvl <= 3 ? WORD_BANKS.easy : lvl <= 7 ? WORD_BANKS.medium : WORD_BANKS.hard;
    const word = bank[randomInt(0, bank.length - 1)];
    const wordId = wordIdRef.current++;
    const color = COLORS[wordId % COLORS.length];
    const speed = 0.012 + lvl * 0.004;
    const usedLanes: number[] = [];

    const newLetters: FallingLetter[] = word.split("").map((char, i) => {
      let lane: number;
      do { lane = randomInt(0, LANE_COUNT - 1); } while (usedLanes.includes(lane));
      usedLanes.push(lane);
      const x = (lane - (LANE_COUNT - 1) / 2) * LANE_SPACING;
      return {
        id: idRef.current++,
        char,
        x,
        y: 8 + i * 0.8,
        speed,
        color,
        wordId,
        index: i,
        collected: false,
      };
    });
    return newLetters;
  }, []);

  // Physics loop
  useEffect(() => {
    if (gamePhase !== "playing") return;
    const interval = setInterval(() => {
      frameRef.current++;

      // Spawn new words
      const spawnEvery = Math.max(60, 120 - level * 8);
      if (frameRef.current % spawnEvery === 0) {
        setLetters((prev) => [...prev.slice(-40), ...spawnWord(level)]);
      }

      setLetters((prev) =>
        prev.map((l) => (!l.collected ? { ...l, y: l.y - l.speed * 60 * 0.016 } : l))
           .filter((l) => l.y > -12)
      );

      // Count letters that hit floor
      setLetters((prev) => {
        let hits = 0;
        const filtered = prev.filter((l) => {
          if (!l.collected && l.y <= -8.5) { hits++; return false; }
          return true;
        });
        if (hits > 0) {
          setLives((lv) => {
            const next = lv - hits;
            if (next <= 0) {
              setGamePhase("gameover");
              submitScore({ gameId: "word-storm", score, level, timestamp: Date.now(), duration: 0 });
            }
            return Math.max(0, next);
          });
        }
        return filtered;
      });
    }, 16);
    return () => clearInterval(interval);
  }, [gamePhase, level, spawnWord, score, submitScore]);

  // Validate typed word
  const validateWord = useCallback((word: string) => {
    if (word.length < 3) return;
    const upper = word.toUpperCase();

    // Check against all letters currently in play
    const currentChars = letters.filter((l) => !l.collected).map((l) => l.char);
    const wordChars = upper.split("");

    // Can we form this word from available letters?
    const pool = [...currentChars];
    const canForm = wordChars.every((c) => {
      const idx = pool.indexOf(c);
      if (idx === -1) return false;
      pool.splice(idx, 1);
      return true;
    });

    if (canForm) {
      // Check it's a real-ish word (basic validation — no API needed)
      const allWords = [...WORD_BANKS.easy, ...WORD_BANKS.medium, ...WORD_BANKS.hard];
      const isKnown = allWords.includes(upper);

      if (isKnown) {
        const bonus = upper.length * 10 * level;
        setScore((s) => s + bonus);
        setLevel((l) => Math.floor((score + bonus) / 500) + 1);
        // Mark matching letters as collected
        const remaining = [...wordChars];
        setLetters((prev) =>
          prev.map((l) => {
            const idx = remaining.indexOf(l.char);
            if (!l.collected && idx !== -1) {
              remaining.splice(idx, 1);
              return { ...l, collected: true };
            }
            return l;
          })
        );
        setValidFlash("ok");
        setTimeout(() => setValidFlash(null), 600);
      } else {
        setValidFlash("err");
        setTimeout(() => setValidFlash(null), 400);
      }
    } else {
      setValidFlash("err");
      setTimeout(() => setValidFlash(null), 400);
    }
    setTypedWord("");
  }, [letters, level, score]);

  const startGame = () => {
    setGamePhase("playing");
    setLetters([]);
    setTypedWord("");
    setScore(0);
    setLives(3);
    setLevel(1);
    frameRef.current = 0;
    wordIdRef.current = 0;
    setTimeout(() => inputRef.current?.focus(), 100);
  };

  return (
    <div className="w-full h-full relative">
      <Canvas gl={{ antialias: true }}>
        <PerspectiveCamera makeDefault position={[0, 0, 18]} fov={55} />
        <FloorScene />
        {letters.map((l) => (
          <LetterBlock key={l.id} letter={l} collected={l.collected} />
        ))}
        <fog attach="fog" args={["#050510", 25, 60]} />
      </Canvas>

      {/* Typed word display */}
      {gamePhase === "playing" && (
        <>
          <GameHUD score={score} lives={lives} level={level} highScore={highScore} color="#9b5de5" />
          <div className="absolute bottom-0 left-0 right-0 pb-4 flex flex-col items-center pointer-events-none">
            <div
              className="font-game text-3xl font-black tracking-widest px-6 py-3 rounded-xl backdrop-blur-sm border transition-all"
              style={{
                color: validFlash === "ok" ? "#00ff88" : validFlash === "err" ? "#ff3366" : "#ffffff",
                borderColor: validFlash === "ok" ? "#00ff88" : validFlash === "err" ? "#ff3366" : "rgba(255,255,255,0.1)",
                background: "rgba(0,0,0,0.6)",
                minWidth: "200px",
                textAlign: "center",
                minHeight: "56px",
              }}
            >
              {typedWord || <span className="text-white/20">TYPE WORD...</span>}
            </div>
            <p className="text-white/30 text-xs mt-2 font-game">TYPE + ENTER to submit · Use falling letters</p>
          </div>
          <input
            ref={inputRef}
            className="absolute -top-full opacity-0 pointer-events-auto"
            value={typedWord}
            onChange={(e) => setTypedWord(e.target.value.toUpperCase().replace(/[^A-Z]/g, ""))}
            onKeyDown={(e) => {
              if (e.key === "Enter") { e.preventDefault(); validateWord(typedWord); }
              if (e.key === "Escape") setTypedWord("");
            }}
            autoComplete="off"
            autoCapitalize="characters"
          />
        </>
      )}

      {/* Mobile keyboard trigger */}
      {gamePhase === "playing" && (
        <button
          className="absolute bottom-20 right-4 w-14 h-14 rounded-full bg-purple-600/80 backdrop-blur-sm border border-purple-400/30 flex items-center justify-center text-xl pointer-events-auto md:hidden"
          onClick={() => inputRef.current?.focus()}
        >
          ⌨️
        </button>
      )}

      <AnimatePresence>
        {gamePhase !== "playing" && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="absolute inset-0 flex flex-col items-center justify-center bg-black/75 backdrop-blur-sm"
          >
            {gamePhase === "idle" && (
              <div className="text-center px-6 max-w-sm">
                <div className="text-7xl mb-4">📝</div>
                <h2 className="font-game font-black text-4xl mb-2" style={{ color: "#9b5de5" }}>WORD STORM</h2>
                <p className="text-white/60 mb-2">Type words using the falling 3D letters</p>
                <p className="text-white/40 text-sm mb-8">Letters hit the floor = lose a life · Longer words = more points</p>
                <button onClick={startGame} className="px-10 py-4 rounded-xl font-game font-bold text-lg border-2 border-purple-500 text-purple-400 hover:bg-purple-500 hover:text-white transition-all">
                  START STORM
                </button>
              </div>
            )}
            {gamePhase === "gameover" && (
              <div className="text-center px-6">
                <div className="text-6xl mb-4">🌪️</div>
                <h2 className="font-game font-black text-4xl mb-4 text-red-400">SWEPT AWAY!</h2>
                <div className="font-game text-2xl text-white mb-1">SCORE: {score}</div>
                <div className="font-game text-sm text-white/50 mb-6">LEVEL: {level}</div>
                {score >= highScore && score > 0 && <div className="font-game text-yellow-400 mb-4">🏆 NEW HIGH SCORE!</div>}
                <button onClick={startGame} className="px-10 py-4 rounded-xl font-game font-bold text-lg bg-purple-600 hover:bg-purple-500 text-white transition-all">
                  STORM AGAIN
                </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default WordStormGame;
