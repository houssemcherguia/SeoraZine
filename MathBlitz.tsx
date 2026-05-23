"use client";
import { useRef, useState, useEffect, useCallback } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { PerspectiveCamera, Stars, Text, Float, Sparkles } from "@react-three/drei";
import * as THREE from "three";
import { motion, AnimatePresence } from "framer-motion";
import { useGameStore } from "@/store/gameStore";
import { GameHUD } from "@/components/GameHUD";
import { randomInt, shuffle } from "@/lib/utils";

// ─── Equation Generator ───────────────────────────────
type Op = "+" | "-" | "×" | "÷";

function generateEquation(level: number): { question: string; answer: number; choices: number[] } {
  const ops: Op[] = level <= 2 ? ["+", "-"] : level <= 5 ? ["+", "-", "×"] : ["+", "-", "×", "÷"];
  const op = ops[randomInt(0, ops.length - 1)];
  const maxVal = Math.min(10 + level * 5, 50);

  let a: number, b: number, answer: number, question: string;
  switch (op) {
    case "+":
      a = randomInt(1, maxVal); b = randomInt(1, maxVal);
      answer = a + b; question = `${a} + ${b}`;
      break;
    case "-":
      a = randomInt(1, maxVal); b = randomInt(1, a);
      answer = a - b; question = `${a} - ${b}`;
      break;
    case "×":
      a = randomInt(1, Math.min(maxVal, 12)); b = randomInt(1, Math.min(maxVal, 12));
      answer = a * b; question = `${a} × ${b}`;
      break;
    case "÷":
      b = randomInt(1, 10); answer = randomInt(1, 10);
      a = b * answer; question = `${a} ÷ ${b}`;
      break;
    default:
      a = 1; b = 1; answer = 2; question = "1 + 1";
  }

  // Generate 3 wrong choices
  const wrongs = new Set<number>();
  while (wrongs.size < 3) {
    const w = answer + randomInt(-8, 8);
    if (w !== answer && !wrongs.has(w)) wrongs.add(w);
  }
  const choices = shuffle([answer, ...Array.from(wrongs)]);
  return { question, answer, choices };
}

// ─── 3D Answer Block ─────────────────────────────────
function AnswerBlock({
  value, position, color, onSelect, isCorrect, revealed,
}: {
  value: number; position: [number, number, number]; color: string;
  onSelect: () => void; isCorrect: boolean; revealed: boolean;
}) {
  const ref = useRef<THREE.Group>(null!);
  const [hovered, setHovered] = useState(false);
  const scale = useRef(1);

  useFrame((_, delta) => {
    if (!ref.current) return;
    const target = hovered ? 1.08 : 1;
    scale.current = THREE.MathUtils.lerp(scale.current, target, 0.15);
    ref.current.scale.setScalar(scale.current);
    if (!revealed) {
      ref.current.rotation.y += delta * 0.5;
    }
  });

  const finalColor = revealed
    ? isCorrect ? "#00ff88" : "#ff3366"
    : color;

  return (
    <group
      ref={ref}
      position={position}
      onClick={onSelect}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
    >
      <mesh castShadow>
        <boxGeometry args={[2.5, 2.5, 0.5]} />
        <meshStandardMaterial
          color={finalColor}
          emissive={finalColor}
          emissiveIntensity={revealed ? 1.2 : hovered ? 0.6 : 0.3}
          metalness={0.8}
          roughness={0.1}
        />
      </mesh>
      <Text position={[0, 0, 0.3]} fontSize={0.9} color="#ffffff" anchorX="center" anchorY="middle">
        {value}
      </Text>
      {(hovered || revealed) && (
        <pointLight color={finalColor} intensity={3} distance={6} />
      )}
    </group>
  );
}

// ─── Floating Equation ────────────────────────────────
function FloatingEquation({ question, timeLeft, totalTime }: { question: string; timeLeft: number; totalTime: number }) {
  const ref = useRef<THREE.Group>(null!);
  const progress = timeLeft / totalTime;
  const color = progress > 0.5 ? "#00d4ff" : progress > 0.25 ? "#ffaa00" : "#ff3366";

  useFrame((state) => {
    if (!ref.current) return;
    ref.current.position.y = 3 + Math.sin(state.clock.elapsedTime * 1.5) * 0.15;
  });

  return (
    <group ref={ref} position={[0, 3, 0]}>
      {/* Background panel */}
      <mesh>
        <boxGeometry args={[7, 2, 0.3]} />
        <meshStandardMaterial color="#0d0d2a" metalness={0.5} roughness={0.5} />
      </mesh>
      {/* Border glow */}
      <mesh>
        <boxGeometry args={[7.1, 2.1, 0.25]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.5} wireframe />
      </mesh>
      <Text position={[0, 0.2, 0.2]} fontSize={1} color={color} anchorX="center" anchorY="middle" font="/fonts/Orbitron-Bold.ttf">
        {question}
      </Text>
      {/* Timer bar */}
      <mesh position={[-(3.5 * (1 - progress)), -0.6, 0.2]}>
        <planeGeometry args={[7 * progress, 0.2]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={1} />
      </mesh>
      <pointLight color={color} intensity={2} distance={10} />
    </group>
  );
}

// ─── 3D Scene ─────────────────────────────────────────
function MathArena() {
  return (
    <>
      <Stars radius={80} count={2500} factor={3} />
      <ambientLight intensity={0.3} />
      <directionalLight position={[0, 10, 5]} intensity={1} castShadow />
      <pointLight position={[0, 0, 8]} color="#00d4ff" intensity={1.5} distance={20} />
      {/* Holographic floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -4, 0]} receiveShadow>
        <planeGeometry args={[30, 30]} />
        <meshStandardMaterial color="#04040f" />
      </mesh>
      {/* Grid lines */}
      {[-4, -2, 0, 2, 4].map((v) => (
        <group key={v}>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[v, -3.98, 0]}>
            <planeGeometry args={[0.04, 30]} />
            <meshStandardMaterial color="#1a1a4a" emissive="#1a1a4a" emissiveIntensity={0.5} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, Math.PI / 2]} position={[0, -3.98, v]}>
            <planeGeometry args={[0.04, 30]} />
            <meshStandardMaterial color="#1a1a4a" emissive="#1a1a4a" emissiveIntensity={0.5} />
          </mesh>
        </group>
      ))}
      <fog attach="fog" args={["#050510", 25, 60]} />
    </>
  );
}

// ─── Main Game ────────────────────────────────────────
function MathBlitzGame() {
  const [gamePhase, setGamePhase] = useState<"idle" | "playing" | "gameover">("idle");
  const [equation, setEquation] = useState(() => generateEquation(1));
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [level, setLevel] = useState(1);
  const [timeLeft, setTimeLeft] = useState(10);
  const [revealed, setRevealed] = useState(false);
  const [selectedValue, setSelectedValue] = useState<number | null>(null);
  const [combo, setCombo] = useState(0);
  const [streak, setStreak] = useState(0);
  const totalTime = useRef(10);
  const { submitScore, getHighScore } = useGameStore();
  const highScore = getHighScore("math-blitz");

  const nextQuestion = useCallback((currentScore: number, currentLevel: number) => {
    const newEq = generateEquation(currentLevel);
    setEquation(newEq);
    const t = Math.max(4, 10 - currentLevel * 0.5);
    totalTime.current = t;
    setTimeLeft(t);
    setRevealed(false);
    setSelectedValue(null);
  }, []);

  // Timer
  useEffect(() => {
    if (gamePhase !== "playing" || revealed) return;
    const interval = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 0.05) {
          setRevealed(true);
          setLives((l) => {
            const next = l - 1;
            if (next <= 0) {
              setGamePhase("gameover");
              submitScore({ gameId: "math-blitz", score, level, timestamp: Date.now(), duration: 0 });
            }
            return Math.max(0, next);
          });
          setCombo(0);
          setStreak(0);
          setTimeout(() => nextQuestion(score, level), 1200);
          return 0;
        }
        return t - 0.05;
      });
    }, 50);
    return () => clearInterval(interval);
  }, [gamePhase, revealed, score, level, nextQuestion, submitScore]);

  const handleAnswer = (value: number) => {
    if (revealed || gamePhase !== "playing") return;
    setSelectedValue(value);
    setRevealed(true);

    if (value === equation.answer) {
      const newStreak = streak + 1;
      setStreak(newStreak);
      const newCombo = Math.min(newStreak, 8);
      setCombo(newCombo);
      const points = (10 + level * 5) * newCombo;
      const newScore = score + points;
      setScore(newScore);
      const newLevel = Math.floor(newScore / 300) + 1;
      setLevel(newLevel);
      setTimeout(() => nextQuestion(newScore, newLevel), 900);
    } else {
      setStreak(0);
      setCombo(0);
      setLives((l) => {
        const next = l - 1;
        if (next <= 0) {
          setGamePhase("gameover");
          submitScore({ gameId: "math-blitz", score, level, timestamp: Date.now(), duration: 0 });
        }
        return Math.max(0, next);
      });
      setTimeout(() => nextQuestion(score, level), 1200);
    }
  };

  const startGame = () => {
    const eq = generateEquation(1);
    setEquation(eq);
    setScore(0); setLives(3); setLevel(1);
    totalTime.current = 10;
    setTimeLeft(10);
    setRevealed(false); setSelectedValue(null);
    setCombo(0); setStreak(0);
    setGamePhase("playing");
  };

  const blockPositions: [number, number, number][] = [[-3.5, -1, 0], [3.5, -1, 0], [-3.5, -4, 0], [3.5, -4, 0]];
  const blockColors = ["#00d4ff", "#9b5de5", "#f15bb5", "#fb5607"];

  return (
    <div className="w-full h-full relative">
      <Canvas gl={{ antialias: true }}>
        <PerspectiveCamera makeDefault position={[0, 0, 14]} fov={60} />
        <MathArena />
        {gamePhase === "playing" && (
          <>
            <FloatingEquation question={equation.question} timeLeft={timeLeft} totalTime={totalTime.current} />
            {equation.choices.map((val, i) => (
              <AnswerBlock
                key={`${equation.question}-${i}`}
                value={val}
                position={blockPositions[i]}
                color={blockColors[i]}
                onSelect={() => handleAnswer(val)}
                isCorrect={val === equation.answer}
                revealed={revealed}
              />
            ))}
          </>
        )}
        {combo > 1 && gamePhase === "playing" && (
          <Sparkles count={30} scale={8} size={2} speed={0.8} color="#fee440" />
        )}
      </Canvas>

      {gamePhase === "playing" && (
        <GameHUD score={score} lives={lives} level={level} highScore={highScore} combo={combo} color="#00bbf9" />
      )}

      <AnimatePresence>
        {gamePhase !== "playing" && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="absolute inset-0 flex flex-col items-center justify-center bg-black/75 backdrop-blur-sm"
          >
            {gamePhase === "idle" && (
              <div className="text-center px-6 max-w-sm">
                <div className="text-7xl mb-4">🔢</div>
                <h2 className="font-game font-black text-4xl mb-2" style={{ color: "#00bbf9" }}>MATH BLITZ</h2>
                <p className="text-white/60 mb-2">Tap the correct answer before time runs out</p>
                <p className="text-white/40 text-sm mb-8">Chain correct answers for combo multipliers!</p>
                <button onClick={startGame} className="px-10 py-4 rounded-xl font-game font-bold text-lg border-2 border-cyan-500 text-cyan-400 hover:bg-cyan-500 hover:text-white transition-all">
                  START BLITZ
                </button>
              </div>
            )}
            {gamePhase === "gameover" && (
              <div className="text-center px-6">
                <div className="text-6xl mb-4">🧮</div>
                <h2 className="font-game font-black text-4xl mb-4 text-red-400">BRAIN FRIED!</h2>
                <div className="font-game text-2xl text-white mb-1">SCORE: {score}</div>
                <div className="font-game text-sm text-white/50 mb-6">MAX COMBO: ×{combo}</div>
                {score >= highScore && score > 0 && <div className="font-game text-yellow-400 mb-4">🏆 NEW HIGH SCORE!</div>}
                <button onClick={startGame} className="px-10 py-4 rounded-xl font-game font-bold text-lg bg-cyan-600 hover:bg-cyan-500 text-white transition-all">
                  BLITZ AGAIN
                </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default MathBlitzGame;
