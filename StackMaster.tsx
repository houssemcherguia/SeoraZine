"use client";
import { useRef, useState, useCallback, useEffect } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { PerspectiveCamera, Environment, Stars, Float } from "@react-three/drei";
import * as THREE from "three";
import { motion, AnimatePresence } from "framer-motion";
import { useGameStore } from "@/store/gameStore";
import { formatScore } from "@/lib/utils";

const BLOCK_HEIGHT = 0.5;
const INITIAL_SIZE = { w: 4, d: 4 };
const SPEED_BASE = 0.04;

interface Block {
  id: number;
  x: number;
  z: number;
  w: number;
  d: number;
  color: string;
  y: number;
}

const PALETTE = [
  "#00d4ff", "#9b5de5", "#f15bb5", "#fb5607", "#fee440",
  "#00bbf9", "#00f5d4", "#ff6b6b", "#c77dff", "#48cae4",
];

// ─── Individual Block ────────────────────────────────
function BlockMesh({ block, isTop = false }: { block: Block; isTop?: boolean }) {
  const ref = useRef<THREE.Mesh>(null!);

  useFrame(() => {
    if (!ref.current || !isTop) return;
    ref.current.material.emissiveIntensity = 0.4 + Math.sin(Date.now() * 0.005) * 0.2;
  });

  return (
    <mesh
      ref={ref}
      position={[block.x, block.y, block.z]}
      castShadow
      receiveShadow
    >
      <boxGeometry args={[block.w, BLOCK_HEIGHT, block.d]} />
      <meshStandardMaterial
        color={block.color}
        emissive={block.color}
        emissiveIntensity={isTop ? 0.4 : 0.1}
        metalness={0.6}
        roughness={0.2}
      />
    </mesh>
  );
}

// ─── Moving Block ────────────────────────────────────
function MovingBlock({ 
  block, axis, speed, progress 
}: { 
  block: Block; axis: "x" | "z"; speed: number; progress: number 
}) {
  const ref = useRef<THREE.Mesh>(null!);
  const dir = useRef(1);
  const pos = useRef(axis === "x" ? block.x - 5 : block.z - 5);

  useFrame(() => {
    if (!ref.current) return;
    pos.current += speed * dir.current;
    if (pos.current > (block.w > block.d ? block.w : block.d) + 4) dir.current = -1;
    if (pos.current < -(block.w > block.d ? block.w : block.d) - 4) dir.current = 1;
    if (axis === "x") {
      ref.current.position.x = pos.current;
    } else {
      ref.current.position.z = pos.current;
    }
    // Glow pulse
    (ref.current.material as THREE.MeshStandardMaterial).emissiveIntensity =
      0.5 + Math.sin(Date.now() * 0.01) * 0.3;
  });

  return (
    <mesh ref={ref} position={[axis === "x" ? 0 : block.x, block.y + BLOCK_HEIGHT, axis === "z" ? 0 : block.z]} castShadow>
      <boxGeometry args={[block.w, BLOCK_HEIGHT, block.d]} />
      <meshStandardMaterial
        color={PALETTE[(progress) % PALETTE.length]}
        emissive={PALETTE[(progress) % PALETTE.length]}
        emissiveIntensity={0.6}
        metalness={0.7}
        roughness={0.1}
      />
    </mesh>
  );
}

// ─── Camera Follow ────────────────────────────────────
function FollowCamera({ height }: { height: number }) {
  const { camera } = useThree();
  useFrame(() => {
    const target = height + 8;
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, target, 0.05);
    camera.lookAt(0, height, 0);
  });
  return null;
}

// ─── Particle Burst ───────────────────────────────────
function CutParticles({ pos, color }: { pos: THREE.Vector3; color: string }) {
  const ref = useRef<THREE.Points>(null!);
  const count = 20;
  const positions = useRef(
    new Float32Array(count * 3).map(() => (Math.random() - 0.5) * 0.5)
  );
  const velocities = useRef(
    Array.from({ length: count }, () => ({
      x: (Math.random() - 0.5) * 0.1,
      y: Math.random() * 0.15 + 0.05,
      z: (Math.random() - 0.5) * 0.1,
    }))
  );
  const life = useRef(1);

  useFrame(() => {
    if (!ref.current || life.current <= 0) return;
    life.current -= 0.03;
    const geo = ref.current.geometry;
    const pos = geo.attributes.position.array as Float32Array;
    for (let i = 0; i < count; i++) {
      pos[i * 3] += velocities.current[i].x;
      pos[i * 3 + 1] += velocities.current[i].y;
      pos[i * 3 + 2] += velocities.current[i].z;
      velocities.current[i].y -= 0.005;
    }
    geo.attributes.position.needsUpdate = true;
    (ref.current.material as THREE.PointsMaterial).opacity = life.current;
  });

  return (
    <points ref={ref} position={pos}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions.current, 3]} />
      </bufferGeometry>
      <pointsMaterial color={color} size={0.15} transparent />
    </points>
  );
}

// ─── Main Game ────────────────────────────────────────
function StackMasterGame() {
  const [gamePhase, setGamePhase] = useState<"idle" | "playing" | "gameover">("idle");
  const [blocks, setBlocks] = useState<Block[]>([]);
  const [movingAxis, setMovingAxis] = useState<"x" | "z">("x");
  const [score, setScore] = useState(0);
  const [currentBlock, setCurrentBlock] = useState<Block | null>(null);
  const [particles, setParticles] = useState<{ id: number; pos: THREE.Vector3; color: string }[]>([]);
  const speedRef = useRef(SPEED_BASE);
  const idRef = useRef(0);
  const dirRef = useRef(1);
  const movePosRef = useRef(-5);
  const { submitScore, getHighScore } = useGameStore();
  const highScore = getHighScore("stack-master");

  const initGame = useCallback(() => {
    const base: Block = {
      id: 0,
      x: 0, z: 0,
      w: INITIAL_SIZE.w,
      d: INITIAL_SIZE.d,
      color: PALETTE[0],
      y: 0,
    };
    setBlocks([base]);
    idRef.current = 1;
    speedRef.current = SPEED_BASE;
    movePosRef.current = -5;
    dirRef.current = 1;
    const next: Block = {
      id: 1,
      x: 0, z: 0,
      w: INITIAL_SIZE.w, d: INITIAL_SIZE.d,
      color: PALETTE[1],
      y: BLOCK_HEIGHT,
    };
    setCurrentBlock(next);
    setMovingAxis("x");
    setScore(0);
    setGamePhase("playing");
  }, []);

  const placeBlock = useCallback(() => {
    if (!currentBlock || gamePhase !== "playing") return;

    setBlocks((prevBlocks) => {
      const topBlock = prevBlocks[prevBlocks.length - 1];
      const axis = movingAxis;
      const movPos = movePosRef.current;

      // Calculate overlap
      let newW = currentBlock.w;
      let newD = currentBlock.d;
      let newX = currentBlock.x;
      let newZ = currentBlock.z;

      if (axis === "x") {
        const leftEdge = Math.max(movPos - currentBlock.w / 2, topBlock.x - topBlock.w / 2);
        const rightEdge = Math.min(movPos + currentBlock.w / 2, topBlock.x + topBlock.w / 2);
        newW = rightEdge - leftEdge;
        newX = (leftEdge + rightEdge) / 2;
        newZ = topBlock.z;
      } else {
        const frontEdge = Math.max(movPos - currentBlock.d / 2, topBlock.z - topBlock.d / 2);
        const backEdge = Math.min(movPos + currentBlock.d / 2, topBlock.z + topBlock.d / 2);
        newD = backEdge - frontEdge;
        newZ = (frontEdge + backEdge) / 2;
        newX = topBlock.x;
      }

      if (newW <= 0 || newD <= 0) {
        setGamePhase("gameover");
        submitScore({ gameId: "stack-master", score: prevBlocks.length * 10, level: prevBlocks.length, timestamp: Date.now(), duration: 0 });
        return prevBlocks;
      }

      const cutSize = axis === "x" ? currentBlock.w - newW : currentBlock.d - newD;
      const isPerfect = Math.abs(cutSize) < 0.08;

      const placed: Block = {
        id: idRef.current++,
        x: newX,
        z: newZ,
        w: isPerfect ? topBlock.w : newW,
        d: isPerfect ? topBlock.d : newD,
        color: PALETTE[prevBlocks.length % PALETTE.length],
        y: (prevBlocks.length) * BLOCK_HEIGHT,
      };

      // Particles for cut
      if (!isPerfect) {
        setParticles((p) => [...p.slice(-5), {
          id: idRef.current,
          pos: new THREE.Vector3(placed.x, placed.y, placed.z),
          color: placed.color,
        }]);
      }

      setScore(s => s + (isPerfect ? 100 : 10) + (prevBlocks.length * 5));
      speedRef.current = Math.min(SPEED_BASE + prevBlocks.length * 0.003, 0.18);
      movePosRef.current = -5;
      dirRef.current = 1;

      const nextAxis: "x" | "z" = axis === "x" ? "z" : "x";
      setMovingAxis(nextAxis);
      setCurrentBlock({
        id: idRef.current++,
        x: placed.x,
        z: placed.z,
        w: placed.w,
        d: placed.d,
        color: PALETTE[(prevBlocks.length + 1) % PALETTE.length],
        y: (prevBlocks.length + 1) * BLOCK_HEIGHT,
      });

      return [...prevBlocks, placed];
    });
  }, [currentBlock, movingAxis, gamePhase, score, submitScore]);

  useEffect(() => {
    if (gamePhase !== "playing") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.code === "Space" || e.code === "Enter") { e.preventDefault(); placeBlock(); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [gamePhase, placeBlock]);

  return (
    <div className="w-full h-full relative">
      <Canvas shadows gl={{ antialias: true, powerPreference: "high-performance" }}>
        <PerspectiveCamera makeDefault position={[8, 8, 8]} fov={60} />
        <Stars radius={80} count={2000} factor={3} />
        <ambientLight intensity={0.4} />
        <directionalLight position={[5, 20, 5]} intensity={1.5} castShadow />
        <pointLight position={[0, 20, 0]} color="#9b5de5" intensity={2} distance={50} />

        {/* Placed blocks */}
        {blocks.map((block, i) => (
          <BlockMesh key={block.id} block={block} isTop={i === blocks.length - 1} />
        ))}

        {/* Moving block */}
        {gamePhase === "playing" && currentBlock && (
          <MovingBlock
            block={currentBlock}
            axis={movingAxis}
            speed={speedRef.current}
            progress={blocks.length}
          />
        )}

        {/* Particles */}
        {particles.map((p) => (
          <CutParticles key={p.id} pos={p.pos} color={p.color} />
        ))}

        {gamePhase === "playing" && <FollowCamera height={blocks.length * BLOCK_HEIGHT} />}
        <fog attach="fog" args={["#0a0a1a", 30, 100]} />
      </Canvas>

      {/* Score */}
      {gamePhase === "playing" && (
        <div className="absolute top-12 left-1/2 -translate-x-1/2 text-center pointer-events-none">
          <div className="font-game font-black text-4xl" style={{ color: PALETTE[blocks.length % PALETTE.length] }}>
            {score}
          </div>
          <div className="font-game text-xs text-white/40">BLOCKS: {blocks.length}</div>
        </div>
      )}

      {/* Tap area */}
      {gamePhase === "playing" && (
        <button
          className="absolute inset-0 w-full h-full opacity-0"
          onClick={placeBlock}
          aria-label="Place block"
        />
      )}

      <AnimatePresence>
        {gamePhase !== "playing" && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="absolute inset-0 flex flex-col items-center justify-center bg-black/70 backdrop-blur-sm"
          >
            {gamePhase === "idle" && (
              <div className="text-center px-6">
                <div className="text-7xl mb-4">🏗️</div>
                <h2 className="font-game font-black text-4xl mb-2" style={{ color: "#fee440" }}>STACK MASTER</h2>
                <p className="text-white/60 mb-2">SPACE / TAP to place the block</p>
                <p className="text-white/40 text-sm mb-8">Perfect placement = bonus points!</p>
                <button onClick={initGame} className="px-10 py-4 rounded-xl font-game font-bold text-lg border-2 border-yellow-500 text-yellow-400 hover:bg-yellow-500 hover:text-black transition-all">
                  START STACKING
                </button>
              </div>
            )}
            {gamePhase === "gameover" && (
              <div className="text-center px-6">
                <div className="text-6xl mb-4">🌊</div>
                <h2 className="font-game font-black text-4xl mb-4 text-red-400">FELL OFF!</h2>
                <div className="font-game text-2xl text-white mb-1">SCORE: {formatScore(score)}</div>
                <div className="font-game text-sm text-white/50 mb-6">HEIGHT: {blocks.length} blocks</div>
                {score >= highScore && score > 0 && <div className="font-game text-yellow-400 mb-4">🏆 NEW RECORD!</div>}
                <button onClick={initGame} className="px-10 py-4 rounded-xl font-game font-bold text-lg bg-yellow-500 hover:bg-yellow-400 text-black transition-all">
                  STACK AGAIN
                </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default StackMasterGame;
