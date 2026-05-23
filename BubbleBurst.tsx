"use client";
import { useRef, useState, useEffect, useCallback } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { PerspectiveCamera, Stars, Sparkles } from "@react-three/drei";
import * as THREE from "three";
import { motion, AnimatePresence } from "framer-motion";
import { useGameStore } from "@/store/gameStore";
import { GameHUD } from "@/components/GameHUD";
import { randomInt } from "@/lib/utils";

const COLS = 9;
const ROWS = 8;
const BUBBLE_R = 0.55;
const COLORS = ["#ff3366","#00d4ff","#9b5de5","#fee440","#00ff88","#fb5607"];
const GRID_W = COLS * (BUBBLE_R * 2 + 0.05);
const GRID_X_START = -GRID_W / 2 + BUBBLE_R;
const GRID_Y_START = 4.5;

interface Bubble { id: number; row: number; col: number; color: string; alive: boolean; }
interface Projectile { id: number; x: number; y: number; vx: number; vy: number; color: string; active: boolean; }

function getBubblePos(row: number, col: number): [number, number, number] {
  const offset = row % 2 === 0 ? 0 : BUBBLE_R + 0.025;
  return [GRID_X_START + col * (BUBBLE_R * 2 + 0.05) + offset, GRID_Y_START - row * (BUBBLE_R * 2 + 0.02), 0];
}

// ─── 3D Bubble ────────────────────────────────────────
function BubbleMesh({ bubble, bursting }: { bubble: Bubble; bursting: boolean }) {
  const ref = useRef<THREE.Mesh>(null!);
  const scale = useRef(1);

  useFrame((state, delta) => {
    if (!ref.current) return;
    if (bursting) {
      scale.current = Math.max(0, scale.current - delta * 8);
      ref.current.scale.setScalar(scale.current);
    } else {
      // Idle float
      ref.current.position.z = Math.sin(state.clock.elapsedTime * 2 + bubble.col + bubble.row) * 0.04;
    }
  });

  const [x, y, z] = getBubblePos(bubble.row, bubble.col);

  return (
    <mesh ref={ref} position={[x, y, z]} castShadow>
      <sphereGeometry args={[BUBBLE_R, 16, 16]} />
      <meshPhysicalMaterial
        color={bubble.color}
        emissive={bubble.color}
        emissiveIntensity={0.25}
        metalness={0}
        roughness={0}
        transmission={0.3}
        thickness={0.5}
        reflectivity={0.8}
      />
    </mesh>
  );
}

// ─── Projectile Bubble ────────────────────────────────
function ProjectileMesh({ proj }: { proj: Projectile }) {
  const ref = useRef<THREE.Mesh>(null!);
  useFrame((_, delta) => {
    if (!ref.current || !proj.active) return;
    ref.current.position.x = proj.x;
    ref.current.position.y = proj.y;
    ref.current.rotation.y += delta * 5;
  });
  if (!proj.active) return null;
  return (
    <mesh ref={ref} position={[proj.x, proj.y, 0]}>
      <sphereGeometry args={[BUBBLE_R * 0.9, 12, 12]} />
      <meshPhysicalMaterial
        color={proj.color}
        emissive={proj.color}
        emissiveIntensity={0.8}
        metalness={0} roughness={0} transmission={0.2}
      />
      <pointLight color={proj.color} intensity={3} distance={5} />
    </mesh>
  );
}

// ─── Cannon ───────────────────────────────────────────
function Cannon({ angle, nextColor }: { angle: number; nextColor: string }) {
  const ref = useRef<THREE.Group>(null!);
  useFrame(() => {
    if (!ref.current) return;
    ref.current.rotation.z = angle;
  });
  return (
    <group ref={ref} position={[0, -5.5, 0]}>
      {/* Barrel */}
      <mesh position={[0, 0.7, 0]}>
        <cylinderGeometry args={[0.25, 0.35, 1.4, 12]} />
        <meshStandardMaterial color="#1a1a3a" metalness={0.9} roughness={0.1} />
      </mesh>
      {/* Next bubble preview */}
      <mesh position={[0, 0, 0]}>
        <sphereGeometry args={[BUBBLE_R * 0.85, 12, 12]} />
        <meshPhysicalMaterial color={nextColor} emissive={nextColor} emissiveIntensity={0.8} transmission={0.2} />
      </mesh>
      <pointLight color={nextColor} intensity={2} distance={4} />
    </group>
  );
}

// ─── Aim Line ─────────────────────────────────────────
function AimLine({ angle }: { angle: number }) {
  const points = [];
  let x = 0, y = -5.5;
  const dx = Math.sin(angle), dy = Math.cos(angle);
  for (let i = 0; i < 20; i++) {
    x += dx * 0.6; y += dy * 0.6;
    if (x < -GRID_W / 2 || x > GRID_W / 2) break;
    if (y > 6) break;
    points.push(new THREE.Vector3(x, y, 0));
  }
  const geometry = new THREE.BufferGeometry().setFromPoints(points);
  return (
    <line geometry={geometry}>
      <lineBasicMaterial color="#ffffff" transparent opacity={0.3} />
    </line>
  );
}

// ─── Scene Env ────────────────────────────────────────
function BubbleArena() {
  return (
    <>
      <Stars radius={80} count={2000} factor={3} />
      <ambientLight intensity={0.4} />
      <pointLight position={[0, 8, 5]} color="#ffffff" intensity={2} distance={25} />
      <pointLight position={[-6, 0, 5]} color="#9b5de5" intensity={1} distance={15} />
      <pointLight position={[6, 0, 5]} color="#00d4ff" intensity={1} distance={15} />
      {/* Side walls */}
      {[-GRID_W / 2 - 0.4, GRID_W / 2 + 0.4].map((x, i) => (
        <mesh key={i} position={[x, 0, 0]}>
          <boxGeometry args={[0.15, 14, 2]} />
          <meshStandardMaterial color={i === 0 ? "#9b5de5" : "#00d4ff"} emissive={i === 0 ? "#9b5de5" : "#00d4ff"} emissiveIntensity={0.4} />
        </mesh>
      ))}
      {/* Ceiling */}
      <mesh position={[0, GRID_Y_START + 0.8, 0]}>
        <boxGeometry args={[GRID_W + 1, 0.2, 2]} />
        <meshStandardMaterial color="#f15bb5" emissive="#f15bb5" emissiveIntensity={0.5} />
      </mesh>
      <fog attach="fog" args={["#050510", 20, 50]} />
    </>
  );
}

// ─── Generate grid ────────────────────────────────────
function generateGrid(rows: number): Bubble[] {
  const bubbles: Bubble[] = [];
  let id = 0;
  for (let r = 0; r < rows; r++) {
    const cols = r % 2 === 0 ? COLS : COLS - 1;
    for (let c = 0; c < cols; c++) {
      bubbles.push({ id: id++, row: r, col: c, color: COLORS[randomInt(0, COLORS.length - 1)], alive: true });
    }
  }
  return bubbles;
}

// ─── Main Game ────────────────────────────────────────
function BubbleBurstGame() {
  const [gamePhase, setGamePhase] = useState<"idle" | "playing" | "gameover" | "victory">("idle");
  const [bubbles, setBubbles] = useState<Bubble[]>([]);
  const [bursting, setBursting] = useState<Set<number>>(new Set());
  const [projectile, setProjectile] = useState<Projectile | null>(null);
  const [currentColor, setCurrentColor] = useState(COLORS[0]);
  const [nextColor, setNextColor] = useState(COLORS[1]);
  const [cannonAngle, setCannonAngle] = useState(0);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(5);
  const [level, setLevel] = useState(1);
  const { camera } = useThree() as { camera: THREE.PerspectiveCamera };
  const projRef = useRef<Projectile | null>(null);
  const idRef = useRef(1000);
  const { submitScore, getHighScore } = useGameStore();
  const highScore = getHighScore("bubble-burst");

  // Projectile physics
  useEffect(() => {
    if (gamePhase !== "playing") return;
    if (!projectile || !projectile.active) return;

    const interval = setInterval(() => {
      setProjectile((prev) => {
        if (!prev || !prev.active) return prev;
        let nx = prev.x + prev.vx;
        let nvx = prev.vx;
        let ny = prev.y + prev.vy;

        // Wall bounce
        if (nx < -GRID_W / 2 + BUBBLE_R || nx > GRID_W / 2 - BUBBLE_R) {
          nvx = -nvx;
          nx = prev.x + nvx;
        }
        // Out of top
        if (ny > 6) {
          return { ...prev, active: false };
        }

        // Check collision with alive bubbles
        let hit: Bubble | undefined;
        for (const b of bubbles) {
          if (!b.alive) continue;
          const [bx, by] = getBubblePos(b.row, b.col);
          const dist = Math.sqrt((nx - bx) ** 2 + (ny - by) ** 2);
          if (dist < BUBBLE_R * 1.9) { hit = b; break; }
        }

        if (hit) {
          // Snap projectile to nearest free grid slot
          const snapped: Bubble = {
            id: idRef.current++,
            row: hit.row,
            col: hit.col,
            color: prev.color,
            alive: true,
          };

          // Find connected same-color bubbles
          const toRemove = findConnectedGroup(snapped, [...bubbles, snapped]);

          if (toRemove.length >= 3) {
            const removeIds = new Set(toRemove.map((b) => b.id));
            setBursting(removeIds);
            setScore((s) => s + toRemove.length * 10 * level);
            setTimeout(() => {
              setBubbles((prev) => prev.filter((b) => !removeIds.has(b.id)));
              setBursting(new Set());
            }, 400);
          } else {
            setBubbles((prev) => [...prev, snapped]);
          }

          setCurrentColor(nextColor);
          setNextColor(COLORS[randomInt(0, COLORS.length - 1)]);
          return { ...prev, active: false };
        }

        return { ...prev, x: nx, y: ny, vx: nvx };
      });
    }, 14);
    return () => clearInterval(interval);
  }, [gamePhase, projectile, bubbles, level, nextColor]);

  // Check win/lose
  useEffect(() => {
    if (gamePhase !== "playing") return;
    const alive = bubbles.filter((b) => b.alive);
    if (alive.length === 0) setGamePhase("victory");
    if (alive.some((b) => getBubblePos(b.row, b.col)[1] < -4)) {
      setLives((l) => {
        const next = l - 1;
        if (next <= 0) {
          setGamePhase("gameover");
          submitScore({ gameId: "bubble-burst", score, level, timestamp: Date.now(), duration: 0 });
        }
        return Math.max(0, next);
      });
    }
  }, [bubbles, gamePhase, score, level, submitScore]);

  function findConnectedGroup(start: Bubble, grid: Bubble[]): Bubble[] {
    const visited = new Set<number>();
    const result: Bubble[] = [];
    const stack = [start];
    while (stack.length) {
      const cur = stack.pop()!;
      if (visited.has(cur.id)) continue;
      visited.add(cur.id);
      if (cur.color !== start.color) continue;
      result.push(cur);
      const neighbors = grid.filter((b) => {
        if (b.id === cur.id || !b.alive) return false;
        const [bx, by] = getBubblePos(b.row, b.col);
        const [cx, cy] = getBubblePos(cur.row, cur.col);
        return Math.sqrt((bx - cx) ** 2 + (by - cy) ** 2) < BUBBLE_R * 2.3;
      });
      stack.push(...neighbors);
    }
    return result;
  }

  const shoot = useCallback(() => {
    if (gamePhase !== "playing" || (projectile && projectile.active)) return;
    const speed = 0.28;
    const vx = Math.sin(cannonAngle) * speed;
    const vy = Math.cos(cannonAngle) * speed;
    setProjectile({ id: idRef.current++, x: 0, y: -5.5, vx, vy, color: currentColor, active: true });
  }, [gamePhase, projectile, cannonAngle, currentColor]);

  // Input
  useEffect(() => {
    if (gamePhase !== "playing") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft" || e.key === "a") setCannonAngle((a) => Math.max(-1.1, a - 0.08));
      if (e.key === "ArrowRight" || e.key === "d") setCannonAngle((a) => Math.min(1.1, a + 0.08));
      if (e.code === "Space" || e.key === "ArrowUp") { e.preventDefault(); shoot(); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [gamePhase, shoot]);

  const startGame = () => {
    setBubbles(generateGrid(5));
    setBursting(new Set());
    setProjectile(null);
    setCurrentColor(COLORS[0]);
    setNextColor(COLORS[1]);
    setCannonAngle(0);
    setScore(0); setLives(5); setLevel(1);
    setGamePhase("playing");
  };

  // Touch aim
  const onTouchMove = (e: React.TouchEvent) => {
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const cx = rect.width / 2;
    const touchX = e.touches[0].clientX - rect.left;
    const angle = ((touchX - cx) / cx) * 1.2;
    setCannonAngle(angle);
  };

  return (
    <div className="w-full h-full relative" onClick={shoot} onTouchMove={onTouchMove} onTouchEnd={shoot}>
      <Canvas gl={{ antialias: true }}>
        <PerspectiveCamera makeDefault position={[0, 0, 16]} fov={55} />
        <BubbleArena />
        {bubbles.filter((b) => b.alive).map((b) => (
          <BubbleMesh key={b.id} bubble={b} bursting={bursting.has(b.id)} />
        ))}
        {projectile && <ProjectileMesh proj={projectile} />}
        {gamePhase === "playing" && <Cannon angle={cannonAngle} nextColor={nextColor} />}
        {gamePhase === "playing" && <AimLine angle={cannonAngle} />}
      </Canvas>

      {gamePhase === "playing" && (
        <GameHUD score={score} lives={lives} level={level} highScore={highScore} color="#f15bb5" />
      )}

      {gamePhase === "playing" && (
        <div className="absolute bottom-4 left-0 right-0 text-center text-white/30 text-xs font-game pointer-events-none">
          ← → AIM · SPACE / TAP TO SHOOT
        </div>
      )}

      <AnimatePresence>
        {gamePhase !== "playing" && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="absolute inset-0 flex flex-col items-center justify-center bg-black/75 backdrop-blur-sm"
            onClick={(e) => e.stopPropagation()}
          >
            {gamePhase === "idle" && (
              <div className="text-center px-6 max-w-sm">
                <div className="text-7xl mb-4">🫧</div>
                <h2 className="font-game font-black text-4xl mb-2" style={{ color: "#f15bb5" }}>BUBBLE BURST</h2>
                <p className="text-white/60 mb-2">Shoot matching bubbles — match 3 to burst</p>
                <p className="text-white/40 text-sm mb-8">← → aim · SPACE/TAP to fire</p>
                <button onClick={startGame} className="px-10 py-4 rounded-xl font-game font-bold text-lg border-2 border-pink-500 text-pink-400 hover:bg-pink-500 hover:text-white transition-all">
                  BURST BUBBLES
                </button>
              </div>
            )}
            {gamePhase === "victory" && (
              <div className="text-center px-6">
                <div className="text-6xl mb-4">🎉</div>
                <h2 className="font-game font-black text-4xl mb-4 text-green-400">CLEARED!</h2>
                <div className="font-game text-2xl text-white mb-6">SCORE: {score}</div>
                <button onClick={startGame} className="px-10 py-4 rounded-xl font-game font-bold text-lg bg-pink-600 hover:bg-pink-500 text-white transition-all">
                  NEXT LEVEL
                </button>
              </div>
            )}
            {gamePhase === "gameover" && (
              <div className="text-center px-6">
                <div className="text-6xl mb-4">💥</div>
                <h2 className="font-game font-black text-4xl mb-4 text-red-400">POPPED OUT!</h2>
                <div className="font-game text-2xl text-white mb-1">SCORE: {score}</div>
                {score >= highScore && score > 0 && <div className="font-game text-yellow-400 mb-4">🏆 NEW HIGH SCORE!</div>}
                <button onClick={startGame} className="px-10 py-4 rounded-xl font-game font-bold text-lg bg-pink-600 hover:bg-pink-500 text-white transition-all mt-4">
                  BURST AGAIN
                </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default BubbleBurstGame;
