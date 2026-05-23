"use client";
import { useRef, useState, useEffect, useCallback } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Grid, Stars, PerspectiveCamera } from "@react-three/drei";
import * as THREE from "three";
import { motion, AnimatePresence } from "framer-motion";
import { useGameStore } from "@/store/gameStore";
import { GameHUD } from "@/components/GameHUD";

const GRID_SIZE = 20;
const CELL = 1;
type Dir = { x: number; z: number };
type Cell = { x: number; z: number };

function randCell(): Cell {
  return { x: Math.floor(Math.random() * GRID_SIZE), z: Math.floor(Math.random() * GRID_SIZE) };
}
function cellEq(a: Cell, b: Cell) { return a.x === b.x && a.z === b.z; }

// ─── 3D Grid Board ───────────────────────────────────
function Board() {
  const offset = -(GRID_SIZE * CELL) / 2;
  return (
    <>
      {/* Floor grid */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[offset + GRID_SIZE / 2 - 0.5, -0.05, offset + GRID_SIZE / 2 - 0.5]} receiveShadow>
        <planeGeometry args={[GRID_SIZE, GRID_SIZE]} />
        <meshStandardMaterial color="#050510" />
      </mesh>
      {/* Grid lines */}
      <Grid
        args={[GRID_SIZE, GRID_SIZE]}
        position={[0, 0, 0]}
        cellSize={CELL}
        cellThickness={0.5}
        cellColor="#1a1a3a"
        sectionSize={5}
        sectionThickness={1}
        sectionColor="#2a2a5a"
        fadeDistance={50}
        infiniteGrid={false}
      />
      {/* Border walls */}
      {[
        { pos: [-GRID_SIZE / 2, 0.3, 0] as [number,number,number], args: [0.12, 0.6, GRID_SIZE] as [number,number,number] },
        { pos: [GRID_SIZE / 2, 0.3, 0] as [number,number,number], args: [0.12, 0.6, GRID_SIZE] as [number,number,number] },
        { pos: [0, 0.3, -GRID_SIZE / 2] as [number,number,number], args: [GRID_SIZE, 0.6, 0.12] as [number,number,number] },
        { pos: [0, 0.3, GRID_SIZE / 2] as [number,number,number], args: [GRID_SIZE, 0.6, 0.12] as [number,number,number] },
      ].map((wall, i) => (
        <mesh key={i} position={wall.pos}>
          <boxGeometry args={wall.args} />
          <meshStandardMaterial color="#00d4ff" emissive="#00d4ff" emissiveIntensity={0.6} />
        </mesh>
      ))}
    </>
  );
}

// ─── Snake Segments ──────────────────────────────────
function SnakeBody({ segments, ghostMode }: { segments: Cell[]; ghostMode: boolean }) {
  const offset = -(GRID_SIZE * CELL) / 2;
  return (
    <>
      {segments.map((seg, i) => {
        const isHead = i === 0;
        const t = i / segments.length;
        const color = isHead
          ? "#00ff88"
          : new THREE.Color().setHSL(0.33 - t * 0.33, 1, 0.5).getStyle();
        return (
          <mesh
            key={i}
            position={[offset + seg.x + 0.5, 0.4, offset + seg.z + 0.5]}
            castShadow
          >
            <boxGeometry args={isHead ? [0.85, 0.85, 0.85] : [0.75, 0.75, 0.75]} />
            <meshStandardMaterial
              color={color}
              emissive={color}
              emissiveIntensity={isHead ? 0.8 : 0.3}
              transparent={ghostMode}
              opacity={ghostMode ? 0.5 : 1}
              metalness={0.4}
              roughness={0.2}
            />
            {isHead && <pointLight color="#00ff88" intensity={3} distance={5} />}
          </mesh>
        );
      })}
    </>
  );
}

// ─── Food ────────────────────────────────────────────
function Food({ cell, type }: { cell: Cell; type: "normal" | "super" | "portal" }) {
  const ref = useRef<THREE.Mesh>(null!);
  const offset = -(GRID_SIZE * CELL) / 2;
  const colors = { normal: "#ff3366", super: "#ffcc00", portal: "#aa44ff" };
  const color = colors[type];

  useFrame((state) => {
    if (!ref.current) return;
    ref.current.rotation.y = state.clock.elapsedTime * 2;
    ref.current.position.y = 0.5 + Math.sin(state.clock.elapsedTime * 3) * 0.12;
  });

  return (
    <mesh ref={ref} position={[offset + cell.x + 0.5, 0.5, offset + cell.z + 0.5]} castShadow>
      {type === "portal" ? (
        <torusGeometry args={[0.3, 0.12, 8, 16]} />
      ) : type === "super" ? (
        <dodecahedronGeometry args={[0.35]} />
      ) : (
        <icosahedronGeometry args={[0.28]} />
      )}
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={1.5} />
      <pointLight color={color} intensity={4} distance={6} />
    </mesh>
  );
}

// ─── Power Up ────────────────────────────────────────
function SnakePowerUp({ cell }: { cell: Cell }) {
  const ref = useRef<THREE.Mesh>(null!);
  const offset = -(GRID_SIZE * CELL) / 2;
  useFrame((state) => {
    if (!ref.current) return;
    ref.current.rotation.y += 0.04;
    ref.current.position.y = 0.6 + Math.sin(state.clock.elapsedTime * 2) * 0.1;
  });
  return (
    <mesh ref={ref} position={[offset + cell.x + 0.5, 0.6, offset + cell.z + 0.5]}>
      <octahedronGeometry args={[0.35]} />
      <meshStandardMaterial color="#aa44ff" emissive="#aa44ff" emissiveIntensity={1.2} />
      <pointLight color="#aa44ff" intensity={3} distance={5} />
    </mesh>
  );
}

// ─── Main Game ───────────────────────────────────────
function PixelSnakeGame() {
  const initialSnake: Cell[] = [
    { x: 10, z: 10 }, { x: 9, z: 10 }, { x: 8, z: 10 },
  ];
  const [gamePhase, setGamePhase] = useState<"idle" | "playing" | "gameover">("idle");
  const [snake, setSnake] = useState<Cell[]>(initialSnake);
  const [dir, setDir] = useState<Dir>({ x: 1, z: 0 });
  const [food, setFood] = useState<Cell>(randCell());
  const [superFood, setSuperFood] = useState<Cell | null>(null);
  const [powerUpCell, setPowerUpCell] = useState<Cell | null>(null);
  const [ghostMode, setGhostMode] = useState(false);
  const [score, setScore] = useState(0);
  const [level, setLevel] = useState(1);
  const pendingDir = useRef<Dir>({ x: 1, z: 0 });
  const { submitScore, getHighScore } = useGameStore();
  const highScore = getHighScore("pixel-snake");

  const spawnFood = useCallback((currentSnake: Cell[]) => {
    let f: Cell;
    do { f = randCell(); } while (currentSnake.some((s) => cellEq(s, f)));
    return f;
  }, []);

  useEffect(() => {
    if (gamePhase !== "playing") return;
    const speed = Math.max(80, 200 - level * 15);
    const interval = setInterval(() => {
      setSnake((prev) => {
        const newDir = pendingDir.current;
        const head = prev[0];
        let nx = head.x + newDir.x;
        let nz = head.z + newDir.z;

        // Wrap (portal mode) or wall collision
        if (nx < 0) nx = GRID_SIZE - 1;
        if (nx >= GRID_SIZE) nx = 0;
        if (nz < 0) nz = GRID_SIZE - 1;
        if (nz >= GRID_SIZE) nz = 0;

        const newHead: Cell = { x: nx, z: nz };

        // Self collision (skip if ghost mode)
        if (!ghostMode && prev.slice(1).some((s) => cellEq(s, newHead))) {
          setGamePhase("gameover");
          submitScore({ gameId: "pixel-snake", score, level, timestamp: Date.now(), duration: 0 });
          return prev;
        }

        const newSnake = [newHead, ...prev];

        // Food eaten
        if (cellEq(newHead, food)) {
          setScore((s) => {
            const add = 10 * level;
            setLevel((l) => Math.floor((s + add) / 100) + 1);
            return s + add;
          });
          setFood(spawnFood(newSnake));
          // Chance to spawn super food
          if (Math.random() > 0.7) setSuperFood(spawnFood(newSnake));
          return newSnake;
        }

        // Super food
        if (superFood && cellEq(newHead, superFood)) {
          setScore((s) => s + 50 * level);
          setSuperFood(null);
          // Add extra segments
          return [...newSnake, prev[prev.length - 1], prev[prev.length - 1]];
        }

        // Power up
        if (powerUpCell && cellEq(newHead, powerUpCell)) {
          setGhostMode(true);
          setTimeout(() => setGhostMode(false), 4000);
          setPowerUpCell(null);
        }

        newSnake.pop();
        return newSnake;
      });
      setDir(pendingDir.current);
    }, speed);
    return () => clearInterval(interval);
  }, [gamePhase, food, superFood, powerUpCell, ghostMode, level, score, spawnFood, submitScore]);

  // Spawn power-up periodically
  useEffect(() => {
    if (gamePhase !== "playing") return;
    const t = setInterval(() => {
      setPowerUpCell(randCell());
      setTimeout(() => setPowerUpCell(null), 6000);
    }, 12000);
    return () => clearInterval(t);
  }, [gamePhase]);

  useEffect(() => {
    if (gamePhase !== "playing") return;
    const onKey = (e: KeyboardEvent) => {
      const current = pendingDir.current;
      if ((e.key === "ArrowUp" || e.key === "w") && current.z !== 1) pendingDir.current = { x: 0, z: -1 };
      if ((e.key === "ArrowDown" || e.key === "s") && current.z !== -1) pendingDir.current = { x: 0, z: 1 };
      if ((e.key === "ArrowLeft" || e.key === "a") && current.x !== 1) pendingDir.current = { x: -1, z: 0 };
      if ((e.key === "ArrowRight" || e.key === "d") && current.x !== -1) pendingDir.current = { x: 1, z: 0 };
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [gamePhase]);

  const startGame = () => {
    setSnake(initialSnake);
    pendingDir.current = { x: 1, z: 0 };
    setDir({ x: 1, z: 0 });
    setFood({ x: 15, z: 10 });
    setSuperFood(null);
    setPowerUpCell(null);
    setGhostMode(false);
    setScore(0);
    setLevel(1);
    setGamePhase("playing");
  };

  // Swipe input
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const onTouchStart = (e: React.TouchEvent) => {
    touchStart.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    if (!touchStart.current) return;
    const dx = e.changedTouches[0].clientX - touchStart.current.x;
    const dz = e.changedTouches[0].clientY - touchStart.current.y;
    const current = pendingDir.current;
    if (Math.abs(dx) > Math.abs(dz)) {
      if (dx > 30 && current.x !== -1) pendingDir.current = { x: 1, z: 0 };
      if (dx < -30 && current.x !== 1) pendingDir.current = { x: -1, z: 0 };
    } else {
      if (dz > 30 && current.z !== -1) pendingDir.current = { x: 0, z: 1 };
      if (dz < -30 && current.z !== 1) pendingDir.current = { x: 0, z: -1 };
    }
  };

  return (
    <div className="w-full h-full relative" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
      <Canvas shadows gl={{ antialias: true }}>
        <PerspectiveCamera makeDefault position={[0, 22, 22]} fov={50} />
        <Stars radius={80} count={2000} factor={3} />
        <ambientLight intensity={0.3} />
        <directionalLight position={[10, 20, 10]} intensity={1} castShadow />
        <pointLight position={[0, 15, 0]} color="#00d4ff" intensity={2} distance={40} />
        <Board />
        {gamePhase === "playing" && (
          <>
            <SnakeBody segments={snake} ghostMode={ghostMode} />
            <Food cell={food} type="normal" />
            {superFood && <Food cell={superFood} type="super" />}
            {powerUpCell && <SnakePowerUp cell={powerUpCell} />}
          </>
        )}
        <fog attach="fog" args={["#0a0a1a", 40, 80]} />
      </Canvas>

      {gamePhase === "playing" && (
        <GameHUD score={score} lives={3} level={level} highScore={highScore} color="#00d4ff"
          extra={ghostMode ? <span className="font-game text-[10px] text-purple-400 animate-pulse">GHOST!</span> : null}
        />
      )}

      <AnimatePresence>
        {gamePhase !== "playing" && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="absolute inset-0 flex flex-col items-center justify-center bg-black/75 backdrop-blur-sm"
          >
            {gamePhase === "idle" && (
              <div className="text-center px-6">
                <div className="text-7xl mb-4">🐍</div>
                <h2 className="font-game font-black text-4xl mb-2" style={{ color: "#00d4ff" }}>PIXEL SNAKE</h2>
                <p className="text-white/60 mb-2">WASD / Arrows / Swipe to move</p>
                <p className="text-white/40 text-sm mb-8">Eat food · Avoid yourself · Collect power-ups</p>
                <button onClick={startGame} className="px-10 py-4 rounded-xl font-game font-bold text-lg border-2 border-cyan-500 text-cyan-400 hover:bg-cyan-500 hover:text-white transition-all">
                  START
                </button>
              </div>
            )}
            {gamePhase === "gameover" && (
              <div className="text-center px-6">
                <div className="text-6xl mb-4">💀</div>
                <h2 className="font-game font-black text-4xl mb-4 text-red-400">GAME OVER</h2>
                <div className="font-game text-2xl text-white mb-1">SCORE: {score}</div>
                <div className="font-game text-sm text-white/50 mb-6">LENGTH: {snake.length}</div>
                {score >= highScore && score > 0 && <div className="font-game text-yellow-400 mb-4">🏆 NEW HIGH SCORE!</div>}
                <button onClick={startGame} className="px-10 py-4 rounded-xl font-game font-bold text-lg bg-cyan-600 hover:bg-cyan-500 text-white transition-all">
                  PLAY AGAIN
                </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default PixelSnakeGame;
