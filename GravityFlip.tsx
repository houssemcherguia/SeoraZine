"use client";
import { useRef, useState, useEffect, useCallback } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { PerspectiveCamera, Stars, Trail } from "@react-three/drei";
import * as THREE from "three";
import { motion, AnimatePresence } from "framer-motion";
import { useGameStore } from "@/store/gameStore";
import { GameHUD } from "@/components/GameHUD";

interface Obstacle {
  id: number;
  x: number;
  y: number;
  w: number;
  h: number;
  onTop: boolean;
}

interface Star { id: number; x: number; y: number; }

const TUNNEL_WIDTH = 14;
const PLAYER_X = -5;
const GRAVITY = 0.018;
const FLIP_FORCE = 0.38;
const SCROLL_SPEED_BASE = 0.15;
const OBSTACLE_INTERVAL = 80;
const COLORS = ["#00d4ff", "#9b5de5", "#f15bb5", "#fb5607", "#fee440"];

// ─── Player Cube ─────────────────────────────────────
function Player({ y, flipped, alive }: { y: number; flipped: boolean; alive: boolean }) {
  const ref = useRef<THREE.Group>(null!);
  const trailRef = useRef<THREE.Mesh>(null!);

  useFrame(() => {
    if (!ref.current) return;
    ref.current.position.y = y;
    ref.current.rotation.z += flipped ? -0.12 : 0.12;
    ref.current.rotation.x += 0.03;
  });

  return (
    <group ref={ref} position={[PLAYER_X, y, 0]}>
      <mesh castShadow ref={trailRef}>
        <boxGeometry args={[0.7, 0.7, 0.7]} />
        <meshStandardMaterial
          color={alive ? "#00d4ff" : "#ff3366"}
          emissive={alive ? "#00d4ff" : "#ff3366"}
          emissiveIntensity={alive ? 0.8 : 0.5}
          metalness={0.9}
          roughness={0.1}
        />
      </mesh>
      {/* Inner glow cube */}
      <mesh>
        <boxGeometry args={[0.4, 0.4, 0.4]} />
        <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={1.5} />
      </mesh>
      <pointLight color="#00d4ff" intensity={4} distance={5} />
    </group>
  );
}

// ─── Tunnel ──────────────────────────────────────────
function TunnelSegment({ offset, scrollX, colorIndex }: { offset: number; scrollX: number; colorIndex: number }) {
  const ref = useRef<THREE.Group>(null!);
  const SEG_LEN = 100;
  const color = COLORS[colorIndex % COLORS.length];

  useFrame((_, delta) => {
    if (!ref.current) return;
    ref.current.position.x += scrollX * delta * 60;
    if (ref.current.position.x > SEG_LEN / 2) {
      ref.current.position.x -= SEG_LEN * 2;
    }
  });

  return (
    <group ref={ref} position={[offset, 0, 0]}>
      {/* Top wall */}
      <mesh position={[0, TUNNEL_WIDTH / 2 + 0.5, 0]}>
        <boxGeometry args={[SEG_LEN, 1, 4]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.4} metalness={0.7} roughness={0.2} />
      </mesh>
      {/* Bottom wall */}
      <mesh position={[0, -TUNNEL_WIDTH / 2 - 0.5, 0]}>
        <boxGeometry args={[SEG_LEN, 1, 4]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.4} metalness={0.7} roughness={0.2} />
      </mesh>
      {/* Background plane */}
      <mesh position={[0, 0, -2.5]}>
        <planeGeometry args={[SEG_LEN, TUNNEL_WIDTH + 2]} />
        <meshStandardMaterial color="#05051a" />
      </mesh>
    </group>
  );
}

// ─── Obstacle ────────────────────────────────────────
function ObstacleMesh({ obs, scrollX }: { obs: Obstacle; scrollX: number }) {
  const ref = useRef<THREE.Mesh>(null!);
  const colorIdx = Math.floor(obs.id % COLORS.length);
  const color = obs.onTop ? COLORS[colorIdx] : COLORS[(colorIdx + 2) % COLORS.length];

  useFrame((_, delta) => {
    if (!ref.current) return;
    ref.current.position.x += scrollX * delta * 60;
  });

  const yBase = obs.onTop
    ? TUNNEL_WIDTH / 2 - obs.h / 2
    : -TUNNEL_WIDTH / 2 + obs.h / 2;

  return (
    <mesh ref={ref} position={[obs.x, yBase, 0]} castShadow>
      <boxGeometry args={[obs.w, obs.h, 3]} />
      <meshStandardMaterial
        color={color}
        emissive={color}
        emissiveIntensity={0.5}
        metalness={0.8}
        roughness={0.1}
      />
      <pointLight color={color} intensity={2} distance={8} />
    </mesh>
  );
}

// ─── Collectible Star ────────────────────────────────
function StarMesh({ star, scrollX }: { star: Star; scrollX: number }) {
  const ref = useRef<THREE.Mesh>(null!);
  useFrame((state, delta) => {
    if (!ref.current) return;
    ref.current.position.x += scrollX * delta * 60;
    ref.current.rotation.y += delta * 4;
    ref.current.position.z = Math.sin(state.clock.elapsedTime * 2 + star.id) * 0.3;
  });
  return (
    <mesh ref={ref} position={[star.x, star.y, 0]}>
      <octahedronGeometry args={[0.35]} />
      <meshStandardMaterial color="#fee440" emissive="#fee440" emissiveIntensity={1.5} />
      <pointLight color="#fee440" intensity={3} distance={6} />
    </mesh>
  );
}

// ─── Main Game Logic ─────────────────────────────────
function GravityFlipGame() {
  const [gamePhase, setGamePhase] = useState<"idle" | "playing" | "gameover">("idle");
  const [playerY, setPlayerY] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [obstacles, setObstacles] = useState<Obstacle[]>([]);
  const [stars, setStars] = useState<Star[]>([]);
  const velRef = useRef(0);
  const flipRef = useRef(false);
  const playerYRef = useRef(0);
  const frameRef = useRef(0);
  const idRef = useRef(0);
  const speedRef = useRef(SCROLL_SPEED_BASE);
  const { submitScore, getHighScore } = useGameStore();
  const highScore = getHighScore("gravity-flip");

  const flip = useCallback(() => {
    if (gamePhase !== "playing") return;
    flipRef.current = !flipRef.current;
    setFlipped(flipRef.current);
    velRef.current = flipRef.current ? -FLIP_FORCE : FLIP_FORCE;
  }, [gamePhase]);

  // Input
  useEffect(() => {
    if (gamePhase !== "playing") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.code === "Space" || e.key === "ArrowUp" || e.key === "w") { e.preventDefault(); flip(); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [gamePhase, flip]);

  // Physics + game loop
  useEffect(() => {
    if (gamePhase !== "playing") return;
    const interval = setInterval(() => {
      frameRef.current++;
      speedRef.current = Math.min(SCROLL_SPEED_BASE + frameRef.current * 0.0001, 0.5);
      setScore((s) => s + 1);

      // Physics
      const gravity = flipRef.current ? -GRAVITY : GRAVITY;
      velRef.current += gravity;
      velRef.current = Math.max(-0.55, Math.min(0.55, velRef.current));
      playerYRef.current = Math.max(
        -(TUNNEL_WIDTH / 2 - 0.5),
        Math.min(TUNNEL_WIDTH / 2 - 0.5, playerYRef.current + velRef.current)
      );
      setPlayerY(playerYRef.current);

      // Wall collision
      if (Math.abs(playerYRef.current) >= TUNNEL_WIDTH / 2 - 0.5) {
        handleHit();
      }

      // Spawn obstacle
      if (frameRef.current % OBSTACLE_INTERVAL === 0) {
        const onTop = Math.random() > 0.5;
        const h = 2 + Math.random() * 3;
        setObstacles((prev) => [
          ...prev.slice(-10),
          { id: idRef.current++, x: 15, y: 0, w: 1.2, h, onTop },
        ]);
      }

      // Spawn stars
      if (frameRef.current % 40 === 20) {
        setStars((prev) => [
          ...prev.slice(-8),
          { id: idRef.current++, x: 12, y: (Math.random() - 0.5) * (TUNNEL_WIDTH - 3) },
        ]);
      }

      // Check obstacle collision
      setObstacles((prev) => {
        const playerX = PLAYER_X;
        return prev.filter((obs) => {
          const obsX = obs.x; // updated by Three.js
          const obsYCenter = obs.onTop ? TUNNEL_WIDTH / 2 - obs.h / 2 : -TUNNEL_WIDTH / 2 + obs.h / 2;
          const dx = Math.abs(playerX - obsX);
          const dy = Math.abs(playerYRef.current - obsYCenter);
          if (dx < 0.9 && dy < obs.h / 2 + 0.35) {
            handleHit();
            return false;
          }
          // Remove off-screen
          return obs.x > -20;
        });
      });

      // Check star collect
      setStars((prev) =>
        prev.filter((star) => {
          const dx = Math.abs(PLAYER_X - star.x);
          const dy = Math.abs(playerYRef.current - star.y);
          if (dx < 0.9 && dy < 0.7) {
            setScore((s) => s + 25);
            return false;
          }
          return star.x > -20;
        })
      );
    }, 16);
    return () => clearInterval(interval);
  }, [gamePhase]);

  const handleHit = useCallback(() => {
    setLives((l) => {
      const next = l - 1;
      if (next <= 0) {
        setGamePhase("gameover");
        submitScore({ gameId: "gravity-flip", score, level: Math.floor(speedRef.current * 100), timestamp: Date.now(), duration: 0 });
      }
      return next;
    });
    velRef.current = 0;
  }, [score, submitScore]);

  const startGame = () => {
    setGamePhase("playing");
    setPlayerY(0);
    setFlipped(false);
    setScore(0);
    setLives(3);
    setObstacles([]);
    setStars([]);
    velRef.current = 0;
    flipRef.current = false;
    playerYRef.current = 0;
    frameRef.current = 0;
    speedRef.current = SCROLL_SPEED_BASE;
    idRef.current = 0;
  };

  return (
    <div className="w-full h-full relative" onClick={flip}>
      <Canvas gl={{ antialias: true }}>
        <PerspectiveCamera makeDefault position={[0, 0, 16]} fov={60} />
        <Stars radius={80} count={2000} factor={3} />
        <ambientLight intensity={0.3} />
        <pointLight position={[PLAYER_X, 0, 8]} color="#00d4ff" intensity={3} distance={25} />

        <TunnelSegment offset={-50} scrollX={gamePhase === "playing" ? speedRef.current : 0} colorIndex={0} />
        <TunnelSegment offset={50} scrollX={gamePhase === "playing" ? speedRef.current : 0} colorIndex={2} />

        {gamePhase === "playing" && (
          <>
            <Player y={playerY} flipped={flipped} alive={lives > 0} />
            {obstacles.map((obs) => (
              <ObstacleMesh key={obs.id} obs={obs} scrollX={speedRef.current} />
            ))}
            {stars.map((star) => (
              <StarMesh key={star.id} star={star} scrollX={speedRef.current} />
            ))}
          </>
        )}
        <fog attach="fog" args={["#050510", 20, 50]} />
      </Canvas>

      {gamePhase === "playing" && (
        <GameHUD score={score} lives={lives} level={Math.floor(speedRef.current * 100)} highScore={highScore} color="#f15bb5" />
      )}

      <AnimatePresence>
        {gamePhase !== "playing" && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="absolute inset-0 flex flex-col items-center justify-center bg-black/75 backdrop-blur-sm"
            onClick={(e) => e.stopPropagation()}
          >
            {gamePhase === "idle" && (
              <div className="text-center px-6">
                <div className="text-7xl mb-4">⚡</div>
                <h2 className="font-game font-black text-4xl mb-2" style={{ color: "#f15bb5" }}>GRAVITY FLIP</h2>
                <p className="text-white/60 mb-2">SPACE / TAP to flip gravity</p>
                <p className="text-white/40 text-sm mb-8">Avoid spikes · Collect stars · Go infinite</p>
                <button onClick={startGame} className="px-10 py-4 rounded-xl font-game font-bold text-lg border-2 border-pink-500 text-pink-400 hover:bg-pink-500 hover:text-white transition-all">
                  FLIP NOW
                </button>
              </div>
            )}
            {gamePhase === "gameover" && (
              <div className="text-center px-6">
                <div className="text-6xl mb-4">💫</div>
                <h2 className="font-game font-black text-4xl mb-4 text-red-400">CRASHED!</h2>
                <div className="font-game text-2xl text-white mb-1">SCORE: {score}</div>
                {score >= highScore && score > 0 && <div className="font-game text-yellow-400 mb-4">🏆 NEW HIGH SCORE!</div>}
                <button onClick={startGame} className="px-10 py-4 rounded-xl font-game font-bold text-lg bg-pink-600 hover:bg-pink-500 text-white transition-all mt-4">
                  FLIP AGAIN
                </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default GravityFlipGame;
