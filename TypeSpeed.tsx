"use client";
import { useRef, useState, useEffect, useCallback } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { PerspectiveCamera, Stars, Text } from "@react-three/drei";
import * as THREE from "three";
import { motion, AnimatePresence } from "framer-motion";
import { useGameStore } from "@/store/gameStore";
import { GameHUD } from "@/components/GameHUD";
import { shuffle, randomInt } from "@/lib/utils";

// ─── Word Banks ───────────────────────────────────────
const WORDS_EN = [
  "quantum","eclipse","gravity","phoenix","crystal","dragon","cipher","matrix","nexus","pulse",
  "storm","blaze","swift","forge","apex","nova","void","flux","zeal","vortex",
  "syntax","binary","render","vector","shader","kernel","module","async","cache","stack",
  "cloud","fiber","token","forge","proxy","clone","patch","merge","debug","build",
];
const WORDS_FR = [
  "lumière","soleil","étoile","forêt","rivière","montagne","nuage","foudre","château","dragon",
  "cristal","flamme","vague","ombre","miroir","jardin","chemin","horizon","silence","musique",
];
const WORDS_AR = [
  "نجوم","قمر","شمس","ماء","نار","أرض","هواء","روح","عقل","قلب",
  "بحر","جبل","نهر","سماء","أمل","نور","حلم","قوة","حكمة","إرادة",
];

interface FallingWord {
  id: number;
  text: string;
  x: number;
  y: number;
  speed: number;
  color: string;
  typed: number; // chars correctly typed
  active: boolean;
}

const COLORS = ["#00d4ff","#9b5de5","#f15bb5","#fb5607","#fee440","#00ff88"];
const LANE_COUNT = 6;

// ─── 3D Word Block ────────────────────────────────────
function WordBlock({ word }: { word: FallingWord }) {
  const ref = useRef<THREE.Group>(null!);
  const progress = word.typed / word.text.length;

  useFrame(() => {
    if (!ref.current) return;
    ref.current.position.y = word.y;
  });

  if (!word.active || word.y < -8) return null;

  return (
    <group ref={ref} position={[word.x, word.y, 0]}>
      {/* Background panel */}
      <mesh>
        <boxGeometry args={[word.text.length * 0.55 + 0.6, 1.1, 0.25]} />
        <meshStandardMaterial
          color="#0a0a2a"
          emissive={word.color}
          emissiveIntensity={0.08}
          metalness={0.6}
          roughness={0.4}
        />
      </mesh>
      {/* Progress fill */}
      {progress > 0 && (
        <mesh position={[-(word.text.length * 0.275) * (1 - progress), 0, 0.01]}>
          <boxGeometry args={[word.text.length * 0.55 * progress, 1.1, 0.24]} />
          <meshStandardMaterial color={word.color} emissive={word.color} emissiveIntensity={0.5} />
        </mesh>
      )}
      {/* Word text */}
      <Text
        position={[0, 0, 0.15]}
        fontSize={0.42}
        color="#ffffff"
        anchorX="center"
        anchorY="middle"
        letterSpacing={0.05}
      >
        {word.text}
      </Text>
      {progress > 0 && <pointLight color={word.color} intensity={2} distance={4} />}
    </group>
  );
}

// ─── Scene ────────────────────────────────────────────
function TypeArena() {
  return (
    <>
      <Stars radius={80} count={2000} factor={3} />
      <ambientLight intensity={0.3} />
      <directionalLight position={[0, 10, 5]} intensity={1} castShadow />
      <pointLight position={[0, -5, 5]} color="#00d4ff" intensity={1.5} distance={20} />
      {/* Danger floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -7.8, 0]}>
        <planeGeometry args={[30, 8]} />
        <meshStandardMaterial color="#0d0005" />
      </mesh>
      <mesh position={[0, -7, 0]}>
        <boxGeometry args={[30, 0.12, 2]} />
        <meshStandardMaterial color="#ff0033" emissive="#ff0033" emissiveIntensity={1} />
      </mesh>
      <fog attach="fog" args={["#050510", 25, 60]} />
    </>
  );
}

// ─── WPM Display ─────────────────────────────────────
function WPMDisplay({ wpm, accuracy }: { wpm: number; accuracy: number }) {
  return (
    <div className="absolute top-12 right-4 text-right pointer-events-none">
      <div className="font-game text-xs text-white/40">WPM</div>
      <div className="font-game font-black text-2xl text-green-400">{wpm}</div>
      <div className="font-game text-xs text-white/40 mt-1">ACC</div>
      <div className="font-game font-bold text-lg text-yellow-400">{accuracy}%</div>
    </div>
  );
}

// ─── Main Game ────────────────────────────────────────
function TypeSpeedGame() {
  const [gamePhase, setGamePhase] = useState<"idle" | "playing" | "gameover">("idle");
  const [lang, setLang] = useState<"en" | "fr" | "ar">("en");
  const [words, setWords] = useState<FallingWord[]>([]);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [level, setLevel] = useState(1);
  const [typedChars, setTypedChars] = useState(0);
  const [totalChars, setTotalChars] = useState(0);
  const [startTime, setStartTime] = useState(0);
  const [inputValue, setInputValue] = useState("");
  const [activeWordId, setActiveWordId] = useState<number | null>(null);
  const idRef = useRef(0);
  const frameRef = useRef(0);
  const inputRef = useRef<HTMLInputElement>(null!);
  const { submitScore, getHighScore } = useGameStore();
  const highScore = getHighScore("type-speed");

  const getBank = useCallback(() => {
    return lang === "en" ? WORDS_EN : lang === "fr" ? WORDS_FR : WORDS_AR;
  }, [lang]);

  const spawnWord = useCallback((lvl: number): FallingWord => {
    const bank = getBank();
    const text = bank[randomInt(0, bank.length - 1)].toUpperCase();
    const x = (randomInt(0, LANE_COUNT - 1) - (LANE_COUNT - 1) / 2) * 2.8;
    return {
      id: idRef.current++,
      text,
      x,
      y: 7 + Math.random() * 2,
      speed: 0.008 + lvl * 0.003,
      color: COLORS[idRef.current % COLORS.length],
      typed: 0,
      active: true,
    };
  }, [getBank]);

  // Physics loop
  useEffect(() => {
    if (gamePhase !== "playing") return;
    const interval = setInterval(() => {
      frameRef.current++;
      const spawnEvery = Math.max(40, 90 - level * 6);
      if (frameRef.current % spawnEvery === 0) {
        setWords((prev) => [...prev.slice(-12), spawnWord(level)]);
      }

      setWords((prev) =>
        prev.map((w) => w.active ? { ...w, y: w.y - w.speed * 60 * 0.016 } : w)
      );

      // Detect floor hits
      setWords((prev) => {
        let hits = 0;
        const filtered = prev.filter((w) => {
          if (w.active && w.y <= -7) { hits++; return false; }
          return true;
        });
        if (hits > 0) {
          setLives((l) => {
            const next = l - hits;
            if (next <= 0) {
              setGamePhase("gameover");
              submitScore({ gameId: "type-speed", score, level, timestamp: Date.now(), duration: 0 });
            }
            return Math.max(0, next);
          });
          if (activeWordId !== null) {
            const found = filtered.find((w) => w.id === activeWordId);
            if (!found) { setActiveWordId(null); setInputValue(""); }
          }
        }
        return filtered;
      });
    }, 16);
    return () => clearInterval(interval);
  }, [gamePhase, level, spawnWord, activeWordId, score, submitScore]);

  // Handle typing
  const handleInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.toUpperCase();
    setInputValue(val);

    // Find matching word
    setWords((prev) => {
      let matched = prev.find((w) => w.active && w.id === activeWordId);
      if (!matched) {
        matched = prev.find((w) => w.active && w.text.startsWith(val) && val.length > 0);
        if (matched) setActiveWordId(matched.id);
      }
      if (!matched) return prev;

      const target = matched.text;
      if (val === target) {
        // Word completed!
        const bonus = target.length * 10 * level;
        setScore((s) => s + bonus);
        setTypedChars((t) => t + target.length);
        setTotalChars((t) => t + target.length);
        setLevel((l) => Math.floor((score + bonus) / 600) + 1);
        setActiveWordId(null);
        setInputValue("");
        return prev.map((w) => w.id === matched!.id ? { ...w, active: false } : w);
      }

      const correctPrefix = target.startsWith(val);
      if (correctPrefix) {
        setTotalChars((t) => t + 1);
        setTypedChars((t) => t + 1);
        return prev.map((w) => w.id === matched!.id ? { ...w, typed: val.length } : w);
      } else {
        setTotalChars((t) => t + 1); // wrong char
        return prev;
      }
    });
  };

  const wpm = Math.round(
    typedChars / 5 / Math.max(0.001, (Date.now() - startTime) / 60000)
  );
  const accuracy = totalChars > 0 ? Math.round((typedChars / totalChars) * 100) : 100;

  const startGame = (selectedLang: "en" | "fr" | "ar") => {
    setLang(selectedLang);
    setWords([]);
    setScore(0); setLives(3); setLevel(1);
    setTypedChars(0); setTotalChars(0);
    setInputValue(""); setActiveWordId(null);
    frameRef.current = 0; idRef.current = 0;
    setStartTime(Date.now());
    setGamePhase("playing");
    setTimeout(() => inputRef.current?.focus(), 100);
  };

  return (
    <div className="w-full h-full relative">
      <Canvas gl={{ antialias: true }}>
        <PerspectiveCamera makeDefault position={[0, 0, 18]} fov={55} />
        <TypeArena />
        {words.map((w) => (
          <WordBlock key={w.id} word={w.id === activeWordId ? { ...w, typed: inputValue.length } : w} />
        ))}
        <fog attach="fog" args={["#050510", 25, 60]} />
      </Canvas>

      {gamePhase === "playing" && (
        <>
          <GameHUD score={score} lives={lives} level={level} highScore={highScore} color="#00d4ff" />
          <WPMDisplay wpm={wpm} accuracy={accuracy} />
          {/* Typing input */}
          <div className="absolute bottom-0 left-0 right-0 pb-4 flex flex-col items-center">
            <div className="w-full max-w-md px-4 flex gap-2 items-center">
              <div
                className="flex-1 px-4 py-3 rounded-xl font-game text-lg bg-black/70 backdrop-blur-sm border border-white/20 text-white min-h-[52px] flex items-center"
                dir={lang === "ar" ? "rtl" : "ltr"}
                style={{ borderColor: activeWordId !== null ? "#00d4ff" : "rgba(255,255,255,0.2)" }}
              >
                {inputValue || <span className="text-white/20">Type the falling words…</span>}
              </div>
            </div>
          </div>
          <input
            ref={inputRef}
            className="absolute -top-full opacity-0 pointer-events-auto w-full"
            value={inputValue}
            onChange={handleInput}
            autoComplete="off"
            autoCapitalize={lang === "ar" ? "none" : "characters"}
            dir={lang === "ar" ? "rtl" : "ltr"}
          />
          <button
            className="absolute bottom-20 right-4 w-12 h-12 rounded-full bg-cyan-700/80 text-lg border border-cyan-400/30 md:hidden"
            onClick={() => inputRef.current?.focus()}
          >⌨️</button>
        </>
      )}

      <AnimatePresence>
        {gamePhase !== "playing" && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="absolute inset-0 flex flex-col items-center justify-center bg-black/75 backdrop-blur-sm"
          >
            {gamePhase === "idle" && (
              <div className="text-center px-6 max-w-sm">
                <div className="text-7xl mb-4">⌨️</div>
                <h2 className="font-game font-black text-4xl mb-2" style={{ color: "#00d4ff" }}>TYPE SPEED</h2>
                <p className="text-white/60 mb-4">Destroy falling 3D words before they hit the floor</p>
                <p className="text-white/40 text-sm mb-6">Choose language:</p>
                <div className="flex gap-3 justify-center mb-8">
                  {([["en","🇬🇧 English"],["fr","🇫🇷 Français"],["ar","🇸🇦 العربية"]] as [string, string][]).map(([l, label]) => (
                    <button key={l} onClick={() => startGame(l as "en" | "fr" | "ar")}
                      className="px-4 py-3 rounded-xl font-game text-sm border border-cyan-500/50 text-cyan-300 hover:bg-cyan-600 hover:text-white transition-all"
                    >{label}</button>
                  ))}
                </div>
              </div>
            )}
            {gamePhase === "gameover" && (
              <div className="text-center px-6">
                <div className="text-6xl mb-4">💨</div>
                <h2 className="font-game font-black text-4xl mb-4 text-red-400">OVERWHELMED!</h2>
                <div className="font-game text-2xl text-white mb-1">SCORE: {score}</div>
                <div className="font-game text-sm text-white/50 mb-1">WPM: {wpm} · ACC: {accuracy}%</div>
                {score >= highScore && score > 0 && <div className="font-game text-yellow-400 mb-4">🏆 NEW HIGH SCORE!</div>}
                <div className="flex gap-3 justify-center mt-4">
                  {([["en","🇬🇧"],["fr","🇫🇷"],["ar","🇸🇦"]] as [string,string][]).map(([l, flag]) => (
                    <button key={l} onClick={() => startGame(l as "en" | "fr" | "ar")}
                      className="px-6 py-3 rounded-xl font-game font-bold bg-cyan-700 hover:bg-cyan-600 text-white transition-all"
                    >{flag} Retry</button>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default TypeSpeedGame;
