"use client";
import { useRef, useState, useEffect, useCallback } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { PerspectiveCamera, Stars, Sparkles } from "@react-three/drei";
import * as THREE from "three";
import { motion, AnimatePresence } from "framer-motion";
import { useGameStore } from "@/store/gameStore";
import { GameHUD } from "@/components/GameHUD";

const GRID = 4; // 4×4
const CELL_SIZE = 1.6;
const GAP = 0.2;
const STEP = CELL_SIZE + GAP;
const OFFSET = -(GRID * STEP) / 2 + STEP / 2;
const COLORS = ["#00d4ff","#ff3366","#9b5de5","#fee440","#00ff88","#fb5607","#f15bb5","#00bbf9"];

interface Tile {
  row: number;
  col: number;
  lit: boolean;
  correct: boolean | null;
}

type Phase = "idle" | "showing" | "input" | "correct" | "wrong" | "gameover";

// ─── 3D Tile ──────────────────────────────────────────
function TileMesh({
  tile, seqColor, onClick, state,
}: {
  tile: Tile; seqColor: string;
  onClick: () => void;
  state: "idle" | "lit" | "correct" | "wrong" | "hover";
}) {
  const ref = useRef<THREE.Mesh>(null!);
  const emiRef = useRef(0);
  const [hovered, setHovered] = useState(false);

  const color =
    state === "lit" ? seqColor
    : state === "correct" ? "#00ff88"
    : state === "wrong" ? "#ff3366"
    : state === "hover" ? "#ffffff"
    : "#1a1a3a";

  useFrame((s, delta) => {
    if (!ref.current) return;
    const target =
      state === "lit" ? 1.2
      : state === "correct" ? 1.0
      : state === "wrong" ? 0.8
      : state === "hover" ? 0.3
      : 0.05;
    emiRef.current = THREE.MathUtils.lerp(emiRef.current, target, 0.12);
    (ref.current.material as THREE.MeshStandardMaterial).emissiveIntensity = emiRef.current;
    (ref.current.material as THREE.MeshStandardMaterial).color.set(color);
    (ref.current.material as THREE.MeshStandardMaterial).emissive.set(color);

    // Scale pulse when lit
    const scaleTarget = state === "lit" ? 1.06 : 1;
    ref.current.scale.setScalar(THREE.MathUtils.lerp(ref.current.scale.x, scaleTarget, 0.1));
    // Slight tilt
    ref.current.rotation.x = THREE.MathUtils.lerp(ref.current.rotation.x, hovered ? -0.08 : 0, 0.1);
    ref.current.rotation.y = THREE.MathUtils.lerp(ref.current.rotation.y, hovered ? 0.08 : 0, 0.1);
  });

  const x = OFFSET + tile.col * STEP;
  const y = OFFSET + tile.row * STEP;

  return (
    <mesh
      ref={ref}
      position={[x, y, 0]}
      onClick={onClick}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      castShadow
    >
      <boxGeometry args={[CELL_SIZE, CELL_SIZE, 0.35]} />
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.05} metalness={0.7} roughness={0.2} />
      {state === "lit" && <pointLight color={seqColor} intensity={4} distance={5} />}
    </mesh>
  );
}

// ─── Scene ────────────────────────────────────────────
function MemoryScene() {
  return (
    <>
      <Stars radius={80} count={2500} factor={3} />
      <ambientLight intensity={0.3} />
      <directionalLight position={[0, 10, 5]} intensity={1.2} castShadow />
      <pointLight position={[0, 0, 8]} color="#9b5de5" intensity={1.5} distance={25} />
      {/* Holographic bg panel */}
      <mesh position={[0, 0, -1]}>
        <planeGeometry args={[14, 14]} />
        <meshStandardMaterial color="#06060f" />
      </mesh>
      {/* Frame */}
      <mesh position={[0, 0, -0.9]}>
        <boxGeometry args={[14.2, 14.2, 0.1]} />
        <meshStandardMaterial color="#9b5de5" emissive="#9b5de5" emissiveIntensity={0.3} wireframe />
      </mesh>
      <fog attach="fog" args={["#050510", 20, 50]} />
    </>
  );
}

// ─── Main Game ────────────────────────────────────────
function MemoryGridGame() {
  const [gamePhase, setGamePhase] = useState<Phase>("idle");
  const [sequence, setSequence] = useState<number[]>([]);
  const [playerInput, setPlayerInput] = useState<number[]>([]);
  const [showingIndex, setShowingIndex] = useState(-1);
  const [tileStates, setTileStates] = useState<Record<number, "idle" | "lit" | "correct" | "wrong">>({});
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [level, setLevel] = useState(1);
  const [seqColor, setSeqColor] = useState(COLORS[0]);
  const { submitScore, getHighScore } = useGameStore();
  const highScore = getHighScore("memory-grid");

  const totalTiles = GRID * GRID;
  const tileIndex = (row: number, col: number) => row * GRID + col;
  const tileAt = (i: number) => ({ row: Math.floor(i / GRID), col: i % GRID });

  const generateSequence = useCallback((len: number) => {
    const seq: number[] = [];
    for (let i = 0; i < len; i++) {
      seq.push(Math.floor(Math.random() * totalTiles));
    }
    return seq;
  }, [totalTiles]);

  const showSequence = useCallback(async (seq: number[], color: string) => {
    setGamePhase("showing");
    setTileStates({});
    await new Promise((r) => setTimeout(r, 500));

    for (let i = 0; i < seq.length; i++) {
      setShowingIndex(i);
      setTileStates({ [seq[i]]: "lit" });
      await new Promise((r) => setTimeout(r, Math.max(300, 700 - level * 30)));
      setTileStates({});
      await new Promise((r) => setTimeout(r, 150));
    }
    setShowingIndex(-1);
    setGamePhase("input");
  }, [level]);

  const startRound = useCallback((lvl: number, existingSeq?: number[]) => {
    const seqLen = 2 + Math.floor(lvl * 0.8);
    const newSeq = existingSeq ?? generateSequence(seqLen);
    const color = COLORS[lvl % COLORS.length];
    setSequence(newSeq);
    setSeqColor(color);
    setPlayerInput([]);
    showSequence(newSeq, color);
  }, [generateSequence, showSequence]);

  const handleTileClick = useCallback((index: number) => {
    if (gamePhase !== "input") return;
    const newInput = [...playerInput, index];
    const step = newInput.length - 1;
    const expected = sequence[step];

    if (index === expected) {
      setTileStates((s) => ({ ...s, [index]: "correct" }));
      setTimeout(() => setTileStates((s) => { const n = { ...s }; delete n[index]; return n; }), 350);

      if (newInput.length === sequence.length) {
        // Full sequence correct
        const bonus = sequence.length * 20 * level;
        const newScore = score + bonus;
        const newLevel = Math.floor(newScore / 400) + 1;
        setScore(newScore);
        setLevel(newLevel);
        setGamePhase("correct");
        setTimeout(() => startRound(newLevel), 1200);
      } else {
        setPlayerInput(newInput);
      }
    } else {
      // Wrong
      setTileStates((s) => ({ ...s, [index]: "wrong" }));
      setGamePhase("wrong");
      const newLives = lives - 1;
      setLives(newLives);
      if (newLives <= 0) {
        setTimeout(() => {
          setGamePhase("gameover");
          submitScore({ gameId: "memory-grid", score, level, timestamp: Date.now(), duration: 0 });
        }, 800);
      } else {
        setTimeout(() => {
          setTileStates({});
          startRound(level, sequence); // Repeat same sequence
        }, 1200);
      }
    }
  }, [gamePhase, playerInput, sequence, level, score, lives, startRound, submitScore]);

  const startGame = () => {
    setScore(0); setLives(3); setLevel(1);
    setPlayerInput([]); setTileStates({}); setSequence([]);
    startRound(1);
  };

  return (
    <div className="w-full h-full relative">
      <Canvas gl={{ antialias: true }}>
        <PerspectiveCamera makeDefault position={[0, 0, 14]} fov={52} />
        <MemoryScene />
        {Array.from({ length: GRID }).map((_, row) =>
          Array.from({ length: GRID }).map((_, col) => {
            const idx = tileIndex(row, col);
            const ts = tileStates[idx] ?? "idle";
            return (
              <TileMesh
                key={idx}
                tile={{ row, col, lit: ts === "lit", correct: null }}
                seqColor={seqColor}
                onClick={() => handleTileClick(idx)}
                state={ts}
              />
            );
          })
        )}
        {gamePhase === "correct" && (
          <Sparkles count={60} scale={10} size={3} speed={1} color={seqColor} />
        )}
      </Canvas>

      {gamePhase !== "idle" && gamePhase !== "gameover" && (
        <GameHUD score={score} lives={lives} level={level} highScore={highScore} color="#9b5de5" />
      )}

      {/* Status overlay */}
      {gamePhase === "showing" && (
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none">
          <motion.div
            key={showingIndex}
            initial={{ scale: 1.4, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="font-game text-5xl font-black text-center"
            style={{ color: seqColor, textShadow: `0 0 20px ${seqColor}` }}
          >
            {showingIndex + 1}
          </motion.div>
        </div>
      )}

      {(gamePhase === "input" || gamePhase === "correct" || gamePhase === "wrong") && (
        <div className="absolute bottom-4 left-0 right-0 text-center pointer-events-none">
          <div className="inline-flex items-center gap-2 font-game text-sm px-4 py-2 rounded-full bg-black/60 backdrop-blur-sm border border-white/10">
            {gamePhase === "wrong" ? (
              <span className="text-red-400">WRONG! -1 LIFE</span>
            ) : gamePhase === "correct" ? (
              <span className="text-green-400">PERFECT! +{sequence.length * 20 * level}</span>
            ) : (
              <span style={{ color: seqColor }}>
                {playerInput.length}/{sequence.length} · TAP THE SEQUENCE
              </span>
            )}
          </div>
        </div>
      )}

      <AnimatePresence>
        {(gamePhase === "idle" || gamePhase === "gameover") && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="absolute inset-0 flex flex-col items-center justify-center bg-black/75 backdrop-blur-sm"
          >
            {gamePhase === "idle" && (
              <div className="text-center px-6 max-w-sm">
                <div className="text-7xl mb-4">🧠</div>
                <h2 className="font-game font-black text-4xl mb-2" style={{ color: "#9b5de5" }}>MEMORY GRID</h2>
                <p className="text-white/60 mb-2">Watch the sequence · Tap it back in order</p>
                <p className="text-white/40 text-sm mb-8">Sequences grow longer · Colors change each level</p>
                <button onClick={startGame} className="px-10 py-4 rounded-xl font-game font-bold text-lg border-2 border-purple-500 text-purple-400 hover:bg-purple-500 hover:text-white transition-all">
                  CHALLENGE MEMORY
                </button>
              </div>
            )}
            {gamePhase === "gameover" && (
              <div className="text-center px-6">
                <div className="text-6xl mb-4">🤯</div>
                <h2 className="font-game font-black text-4xl mb-4 text-red-400">MEMORY LOST!</h2>
                <div className="font-game text-2xl text-white mb-1">SCORE: {score}</div>
                <div className="font-game text-sm text-white/50 mb-6">LEVEL REACHED: {level}</div>
                {score >= highScore && score > 0 && <div className="font-game text-yellow-400 mb-4">🏆 NEW HIGH SCORE!</div>}
                <button onClick={startGame} className="px-10 py-4 rounded-xl font-game font-bold text-lg bg-purple-600 hover:bg-purple-500 text-white transition-all">
                  TRY AGAIN
                </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default MemoryGridGame;
