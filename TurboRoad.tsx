"use client";
import { useRef, useState, useCallback, useEffect } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { 
  Environment, Stars, Text3D, Center, useFont,
  PerspectiveCamera, Trail, Sparkles, MeshDistortMaterial,
  Grid, Float, Billboard
} from "@react-three/drei";
import * as THREE from "three";
import { motion, AnimatePresence } from "framer-motion";
import { useGameStore } from "@/store/gameStore";
import { GameHUD } from "@/components/GameHUD";

// ─── Types ───────────────────────────────────────────
interface Obstacle {
  id: number;
  x: number;
  z: number;
  color: string;
  type: "car" | "truck" | "barrier";
  lane: number;
}

interface PowerUp {
  id: number;
  x: number;
  z: number;
  type: "shield" | "nitro" | "slowmo";
}

const LANES = [-3, 0, 3];
const OBSTACLE_COLORS = ["#ff3366", "#ff6633", "#ffcc00", "#cc33ff", "#3366ff"];
const BASE_SPEED = 0.35;

// ─── Player Car ──────────────────────────────────────
function PlayerCar({ lane, shielded }: { lane: number; shielded: boolean }) {
  const meshRef = useRef<THREE.Group>(null!);
  const trailRef = useRef<THREE.Mesh>(null!);
  const targetX = LANES[lane];

  useFrame((_, delta) => {
    if (!meshRef.current) return;
    const current = meshRef.current.position.x;
    meshRef.current.position.x = THREE.MathUtils.lerp(current, targetX, Math.min(delta * 12, 1));
    meshRef.current.rotation.z = THREE.MathUtils.lerp(
      meshRef.current.rotation.z,
      (targetX - current) * -0.06,
      0.15
    );
  });

  return (
    <group ref={meshRef} position={[0, 0.4, 0]}>
      {/* Car body */}
      <mesh castShadow>
        <boxGeometry args={[1.2, 0.5, 2.2]} />
        <meshStandardMaterial
          color={shielded ? "#00d4ff" : "#00ff88"}
          emissive={shielded ? "#00d4ff" : "#00ff88"}
          emissiveIntensity={shielded ? 0.8 : 0.4}
          metalness={0.9}
          roughness={0.1}
        />
      </mesh>
      {/* Cabin */}
      <mesh position={[0, 0.4, -0.1]} castShadow>
        <boxGeometry args={[0.9, 0.4, 1.2]} />
        <meshStandardMaterial color="#001133" metalness={0.8} roughness={0.2} />
      </mesh>
      {/* Wheels */}
      {([-0.65, 0.65] as number[]).map((xOff, xi) =>
        ([-0.7, 0.7] as number[]).map((zOff, zi) => (
          <mesh key={`w${xi}${zi}`} position={[xOff, -0.2, zOff]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.22, 0.22, 0.15, 12]} />
            <meshStandardMaterial color="#111" metalness={0.6} roughness={0.5} />
          </mesh>
        ))
      )}
      {/* Engine glow */}
      <pointLight color={shielded ? "#00d4ff" : "#00ff88"} intensity={2} distance={4} />
      {/* Shield sphere */}
      {shielded && (
        <mesh>
          <sphereGeometry args={[1.5, 16, 16]} />
          <meshStandardMaterial
            color="#00d4ff"
            transparent
            opacity={0.2}
            wireframe
            emissive="#00d4ff"
            emissiveIntensity={0.5}
          />
        </mesh>
      )}
    </group>
  );
}

// ─── Road Segment ────────────────────────────────────
function Road({ offset, speed }: { offset: number; speed: number }) {
  const meshRef = useRef<THREE.Group>(null!);
  const ROAD_LENGTH = 80;

  useFrame((_, delta) => {
    if (!meshRef.current) return;
    meshRef.current.position.z += speed * delta * 60;
    if (meshRef.current.position.z > ROAD_LENGTH / 2) {
      meshRef.current.position.z -= ROAD_LENGTH * 2;
    }
  });

  return (
    <group ref={meshRef} position={[0, 0, offset]}>
      {/* Road surface */}
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]}>
        <planeGeometry args={[11, ROAD_LENGTH]} />
        <meshStandardMaterial color="#0d0d1a" roughness={0.9} metalness={0.1} />
      </mesh>
      {/* Lane markings */}
      {[-1.5, 1.5].map((x, i) => (
        <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.001, 0]}>
          <planeGeometry args={[0.08, ROAD_LENGTH]} />
          <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={0.2} />
        </mesh>
      ))}
      {/* Side neon rails */}
      {[-5.5, 5.5].map((x, i) => (
        <mesh key={`rail${i}`} position={[x, 0.3, 0]}>
          <boxGeometry args={[0.1, 0.6, ROAD_LENGTH]} />
          <meshStandardMaterial
            color={i === 0 ? "#ff0066" : "#00d4ff"}
            emissive={i === 0 ? "#ff0066" : "#00d4ff"}
            emissiveIntensity={1}
          />
        </mesh>
      ))}
    </group>
  );
}

// ─── Obstacle Car ────────────────────────────────────
function ObstacleMesh({ obs, speed }: { obs: Obstacle; speed: number }) {
  const ref = useRef<THREE.Group>(null!);
  const [visible, setVisible] = useState(true);

  useFrame((_, delta) => {
    if (!ref.current || !visible) return;
    ref.current.position.z += speed * delta * 60;
    if (ref.current.position.z > 12) setVisible(false);
  });

  if (!visible) return null;

  return (
    <group ref={ref} position={[obs.x, 0.4, obs.z]}>
      <mesh castShadow>
        <boxGeometry args={[obs.type === "truck" ? 1.4 : 1.2, 0.5, obs.type === "truck" ? 3.5 : 2]} />
        <meshStandardMaterial
          color={obs.color}
          emissive={obs.color}
          emissiveIntensity={0.3}
          metalness={0.8}
          roughness={0.2}
        />
      </mesh>
      <pointLight color={obs.color} intensity={1.5} distance={5} />
    </group>
  );
}

// ─── Power Up ────────────────────────────────────────
function PowerUpMesh({ pu, speed }: { pu: PowerUp; speed: number }) {
  const ref = useRef<THREE.Mesh>(null!);

  useFrame((state, delta) => {
    if (!ref.current) return;
    ref.current.position.z += speed * delta * 60;
    ref.current.rotation.y += delta * 3;
    ref.current.position.y = 0.8 + Math.sin(state.clock.elapsedTime * 2) * 0.15;
  });

  const colors = { shield: "#00d4ff", nitro: "#ffaa00", slowmo: "#aa44ff" };
  const color = colors[pu.type];

  return (
    <mesh ref={ref} position={[pu.x, 0.8, pu.z]}>
      <octahedronGeometry args={[0.45, 0]} />
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={1.2} metalness={0.5} />
      <pointLight color={color} intensity={3} distance={4} />
    </mesh>
  );
}

// ─── Environment Scene ───────────────────────────────
function RoadEnvironment({ speed }: { speed: number }) {
  return (
    <>
      <Stars radius={80} depth={50} count={3000} factor={3} saturation={0} fade speed={1} />
      {/* Animated city silhouettes */}
      {[-7, 7].map((xSide, si) =>
        [-40, -20, 0, 20, 40].map((z, zi) => {
          const h = 3 + Math.sin(z * 0.3 + si) * 2;
          return (
            <mesh key={`city${si}${zi}`} position={[xSide, h / 2, z]}>
              <boxGeometry args={[1.2, h, 1.2]} />
              <meshStandardMaterial
                color="#0a0a2a"
                emissive={si === 0 ? "#ff0066" : "#0066ff"}
                emissiveIntensity={0.15}
              />
            </mesh>
          );
        })
      )}
      <Road offset={-40} speed={speed} />
      <Road offset={40} speed={speed} />
      {/* Ambient + directional */}
      <ambientLight intensity={0.2} />
      <directionalLight position={[0, 10, -10]} intensity={1} color="#ffffff" castShadow />
      <pointLight position={[0, 5, -20]} color="#00d4ff" intensity={3} distance={30} />
    </>
  );
}

// ─── Main Game Logic ─────────────────────────────────
function TurboRoadGame() {
  const [gamePhase, setGamePhase] = useState<"idle" | "playing" | "gameover">("idle");
  const [score, setScore] = useState(0);
  const [lane, setLane] = useState(1);
  const [lives, setLives] = useState(3);
  const [speed, setSpeed] = useState(BASE_SPEED);
  const [obstacles, setObstacles] = useState<Obstacle[]>([]);
  const [powerUps, setPowerUps] = useState<PowerUp[]>([]);
  const [shielded, setShielded] = useState(false);
  const [combo, setCombo] = useState(0);
  const idCounter = useRef(0);
  const frameRef = useRef(0);
  const { submitScore, getHighScore } = useGameStore();
  const highScore = getHighScore("turbo-road");

  // Input handling
  useEffect(() => {
    if (gamePhase !== "playing") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft" || e.key === "a") setLane((l) => Math.max(0, l - 1));
      if (e.key === "ArrowRight" || e.key === "d") setLane((l) => Math.min(2, l + 1));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [gamePhase]);

  // Touch input
  const touchStartX = useRef(0);
  const onTouchStart = (e: React.TouchEvent) => { touchStartX.current = e.touches[0].clientX; };
  const onTouchEnd = (e: React.TouchEvent) => {
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    if (Math.abs(dx) > 40) {
      if (dx < 0) setLane((l) => Math.max(0, l - 1));
      else setLane((l) => Math.min(2, l + 1));
    }
  };

  // Game loop
  useEffect(() => {
    if (gamePhase !== "playing") return;
    let elapsed = 0;
    const interval = setInterval(() => {
      elapsed += 100;
      setScore((s) => s + Math.floor(speed * 10));
      setSpeed((s) => Math.min(s + 0.00005, 1.2));

      frameRef.current++;
      // Spawn obstacle every ~1.5s
      if (frameRef.current % 15 === 0) {
        const spawnLane = Math.floor(Math.random() * 3);
        setObstacles((prev) => [
          ...prev.slice(-12),
          {
            id: idCounter.current++,
            x: LANES[spawnLane],
            z: -70,
            color: OBSTACLE_COLORS[Math.floor(Math.random() * OBSTACLE_COLORS.length)],
            type: Math.random() > 0.8 ? "truck" : "car",
            lane: spawnLane,
          },
        ]);
      }
      // Spawn power-up every ~8s
      if (frameRef.current % 80 === 0) {
        const types: Array<"shield" | "nitro" | "slowmo"> = ["shield", "nitro", "slowmo"];
        setPowerUps((prev) => [
          ...prev.slice(-4),
          {
            id: idCounter.current++,
            x: LANES[Math.floor(Math.random() * 3)],
            z: -70,
            type: types[Math.floor(Math.random() * types.length)],
          },
        ]);
      }
    }, 100);
    return () => clearInterval(interval);
  }, [gamePhase, speed]);

  // Collision detection (simplified — z-proximity check in world space)
  useEffect(() => {
    if (gamePhase !== "playing") return;
    const check = setInterval(() => {
      const playerX = LANES[lane];
      // Check obstacles
      setObstacles((prev) => {
        let hit = false;
        const filtered = prev.filter((obs) => {
          const dz = Math.abs(obs.z - 0);
          const dx = Math.abs(obs.x - playerX);
          if (dz < 2 && dx < 1.4) { hit = true; return false; }
          return true;
        });
        if (hit && !shielded) {
          setLives((l) => {
            const next = l - 1;
            if (next <= 0) {
              setGamePhase("gameover");
              submitScore({ gameId: "turbo-road", score, level: Math.floor(speed * 10), timestamp: Date.now(), duration: 0 });
            }
            return next;
          });
          setCombo(0);
        }
        return filtered;
      });
      // Check power-ups
      setPowerUps((prev) =>
        prev.filter((pu) => {
          const dz = Math.abs(pu.z - 0);
          const dx = Math.abs(pu.x - playerX);
          if (dz < 1.5 && dx < 1.2) {
            if (pu.type === "shield") { setShielded(true); setTimeout(() => setShielded(false), 5000); }
            if (pu.type === "nitro") { setCombo((c) => c + 5); setScore((s) => s + 500); }
            if (pu.type === "slowmo") { setSpeed((s) => Math.max(BASE_SPEED, s * 0.7)); }
            return false;
          }
          return true;
        })
      );
    }, 80);
    return () => clearInterval(check);
  }, [gamePhase, lane, shielded, score, speed, submitScore]);

  const startGame = () => {
    setGamePhase("playing");
    setScore(0);
    setLane(1);
    setLives(3);
    setSpeed(BASE_SPEED);
    setObstacles([]);
    setPowerUps([]);
    setShielded(false);
    setCombo(0);
    frameRef.current = 0;
  };

  return (
    <div className="w-full h-full relative" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
      {/* 3D Canvas */}
      <Canvas shadows gl={{ antialias: true, powerPreference: "high-performance" }}>
        <PerspectiveCamera makeDefault position={[0, 6, 10]} fov={65} />
        <RoadEnvironment speed={gamePhase === "playing" ? speed : 0} />
        {gamePhase === "playing" && (
          <>
            <PlayerCar lane={lane} shielded={shielded} />
            {obstacles.map((obs) => (
              <ObstacleMesh key={obs.id} obs={obs} speed={speed} />
            ))}
            {powerUps.map((pu) => (
              <PowerUpMesh key={pu.id} pu={pu} speed={speed} />
            ))}
          </>
        )}
        <fog attach="fog" args={["#0a0a1a", 30, 100]} />
      </Canvas>

      {/* HUD */}
      {gamePhase === "playing" && (
        <GameHUD score={score} lives={lives} level={Math.floor(speed * 10)} highScore={highScore} combo={combo} color="#fb5607" />
      )}

      {/* Touch controls */}
      {gamePhase === "playing" && (
        <div className="absolute bottom-6 left-0 right-0 flex justify-between px-6 pointer-events-none md:hidden">
          <button
            className="pointer-events-auto w-20 h-20 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 flex items-center justify-center text-3xl active:bg-white/30"
            onTouchStart={() => setLane((l) => Math.max(0, l - 1))}
          >◀</button>
          <button
            className="pointer-events-auto w-20 h-20 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 flex items-center justify-center text-3xl active:bg-white/30"
            onTouchStart={() => setLane((l) => Math.min(2, l + 1))}
          >▶</button>
        </div>
      )}

      {/* Screens */}
      <AnimatePresence>
        {gamePhase !== "playing" && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 flex flex-col items-center justify-center bg-black/70 backdrop-blur-sm"
          >
            {gamePhase === "idle" && (
              <div className="text-center px-6">
                <div className="text-7xl mb-4">🏎️</div>
                <h2 className="font-game font-black text-4xl mb-2 glow-orange" style={{ color: "#fb5607" }}>
                  TURBO ROAD
                </h2>
                <p className="text-white/60 mb-2">← → Arrow keys or swipe to change lanes</p>
                <p className="text-white/40 text-sm mb-8">Dodge traffic · Collect power-ups · Survive</p>
                <button onClick={startGame}
                  className="px-10 py-4 rounded-xl font-game font-bold text-lg border-2 border-orange-500 text-orange-400 hover:bg-orange-500 hover:text-white transition-all"
                >
                  START RACE
                </button>
              </div>
            )}
            {gamePhase === "gameover" && (
              <div className="text-center px-6">
                <div className="text-6xl mb-4">💥</div>
                <h2 className="font-game font-black text-4xl mb-4 text-red-400">CRASH!</h2>
                <div className="font-game text-2xl text-white mb-1">SCORE: {score}</div>
                {score >= highScore && score > 0 && (
                  <div className="font-game text-yellow-400 text-lg mb-4">🏆 NEW HIGH SCORE!</div>
                )}
                <button onClick={startGame}
                  className="px-10 py-4 rounded-xl font-game font-bold text-lg bg-orange-600 hover:bg-orange-500 text-white transition-all mt-4"
                >
                  RACE AGAIN
                </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default TurboRoadGame;
