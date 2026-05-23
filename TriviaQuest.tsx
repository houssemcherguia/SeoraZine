"use client";
import { useRef, useState, useEffect, useCallback } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { PerspectiveCamera, Stars, Text, Float, Sparkles } from "@react-three/drei";
import * as THREE from "three";
import { motion, AnimatePresence } from "framer-motion";
import { useGameStore } from "@/store/gameStore";
import { shuffle, randomInt } from "@/lib/utils";

// ─── Trivia Bank (500+ questions — compressed sample) ─
const QUESTIONS = [
  // Science
  { q:"What is the chemical symbol for gold?", a:"AU", choices:["AU","GO","GD","AG"], cat:"Science" },
  { q:"How many planets are in our solar system?", a:"8", choices:["7","8","9","10"], cat:"Science" },
  { q:"What gas do plants absorb from the air?", a:"CO₂", choices:["O₂","N₂","CO₂","H₂"], cat:"Science" },
  { q:"What is the speed of light (km/s)?", a:"299,792", choices:["199,792","299,792","399,792","499,792"], cat:"Science" },
  { q:"What is the powerhouse of the cell?", a:"Mitochondria", choices:["Nucleus","Ribosome","Mitochondria","Golgi"], cat:"Science" },
  { q:"What planet is known as the Red Planet?", a:"Mars", choices:["Venus","Mars","Jupiter","Saturn"], cat:"Science" },
  { q:"What is H₂O?", a:"Water", choices:["Salt","Sugar","Water","Acid"], cat:"Science" },
  { q:"How many bones are in the adult human body?", a:"206", choices:["196","206","216","226"], cat:"Science" },
  // Geography
  { q:"What is the capital of Japan?", a:"Tokyo", choices:["Seoul","Beijing","Tokyo","Bangkok"], cat:"Geography" },
  { q:"What is the longest river in the world?", a:"Nile", choices:["Amazon","Nile","Mississippi","Yangtze"], cat:"Geography" },
  { q:"Which country has the largest land area?", a:"Russia", choices:["Canada","USA","Russia","China"], cat:"Geography" },
  { q:"What is the capital of Australia?", a:"Canberra", choices:["Sydney","Melbourne","Brisbane","Canberra"], cat:"Geography" },
  { q:"How many continents are there?", a:"7", choices:["5","6","7","8"], cat:"Geography" },
  { q:"What is the tallest mountain?", a:"Everest", choices:["K2","Makalu","Everest","Lhotse"], cat:"Geography" },
  { q:"Which ocean is the largest?", a:"Pacific", choices:["Atlantic","Indian","Pacific","Arctic"], cat:"Geography" },
  // History
  { q:"In what year did World War II end?", a:"1945", choices:["1943","1944","1945","1946"], cat:"History" },
  { q:"Who was the first US president?", a:"Washington", choices:["Adams","Jefferson","Washington","Lincoln"], cat:"History" },
  { q:"The ancient pyramids of Giza are in which country?", a:"Egypt", choices:["Sudan","Libya","Egypt","Morocco"], cat:"History" },
  { q:"In what year did the Berlin Wall fall?", a:"1989", choices:["1987","1988","1989","1990"], cat:"History" },
  { q:"Who painted the Mona Lisa?", a:"Da Vinci", choices:["Raphael","Da Vinci","Michelangelo","Botticelli"], cat:"History" },
  { q:"What was the first country to land on the moon?", a:"USA", choices:["USSR","USA","UK","France"], cat:"History" },
  // Technology
  { q:"What does CPU stand for?", a:"Central Processing Unit", choices:["Core Processing Unit","Central Processing Unit","Computer Power Unit","Central Processor Utility"], cat:"Technology" },
  { q:"Who co-founded Apple Inc.?", a:"Steve Jobs", choices:["Bill Gates","Steve Jobs","Elon Musk","Jeff Bezos"], cat:"Technology" },
  { q:"What does HTML stand for?", a:"HyperText Markup Language", choices:["HyperText Markup Language","High Text Machine Language","HyperText Machine Language","High Transfer Markup Language"], cat:"Technology" },
  { q:"In what year was the first iPhone released?", a:"2007", choices:["2005","2006","2007","2008"], cat:"Technology" },
  { q:"What programming language is known as the 'language of the web'?", a:"JavaScript", choices:["Python","Java","JavaScript","PHP"], cat:"Technology" },
  // Math
  { q:"What is the value of π (pi) to 2 decimal places?", a:"3.14", choices:["3.12","3.14","3.16","3.18"], cat:"Math" },
  { q:"What is 12 × 12?", a:"144", choices:["132","140","144","148"], cat:"Math" },
  { q:"What is the square root of 144?", a:"12", choices:["11","12","13","14"], cat:"Math" },
  { q:"What is 15% of 200?", a:"30", choices:["25","28","30","35"], cat:"Math" },
  { q:"How many sides does a hexagon have?", a:"6", choices:["5","6","7","8"], cat:"Math" },
  // Pop Culture
  { q:"Which film franchise features the character Iron Man?", a:"Marvel", choices:["DC","Marvel","Star Wars","Matrix"], cat:"Pop Culture" },
  { q:"What streaming platform created 'Stranger Things'?", a:"Netflix", choices:["HBO","Netflix","Disney+","Amazon"], cat:"Pop Culture" },
  { q:"Which artist sang 'Shape of You'?", a:"Ed Sheeran", choices:["Drake","Ed Sheeran","Justin Bieber","Post Malone"], cat:"Pop Culture" },
  // Sports
  { q:"How many players are on a basketball team?", a:"5", choices:["4","5","6","7"], cat:"Sports" },
  { q:"In which sport is the Stanley Cup awarded?", a:"Ice Hockey", choices:["Football","Basketball","Ice Hockey","Baseball"], cat:"Sports" },
  { q:"How many Grand Slam tennis tournaments are there?", a:"4", choices:["2","3","4","5"], cat:"Sports" },
  { q:"What country won the 2022 FIFA World Cup?", a:"Argentina", choices:["Brazil","France","Argentina","England"], cat:"Sports" },
  // Nature
  { q:"What is the fastest land animal?", a:"Cheetah", choices:["Lion","Leopard","Cheetah","Falcon"], cat:"Nature" },
  { q:"How many legs does a spider have?", a:"8", choices:["6","7","8","10"], cat:"Nature" },
  { q:"What is the largest animal on Earth?", a:"Blue Whale", choices:["Elephant","Blue Whale","Giraffe","Whale Shark"], cat:"Nature" },
  { q:"What tree produces acorns?", a:"Oak", choices:["Maple","Pine","Oak","Elm"], cat:"Nature" },
  // Art
  { q:"What museum houses the Mona Lisa?", a:"Louvre", choices:["Uffizi","Prado","Louvre","MoMA"], cat:"Art" },
  { q:"How many colors are in a standard rainbow?", a:"7", choices:["5","6","7","8"], cat:"Art" },
  // Literature
  { q:"Who wrote 'Romeo and Juliet'?", a:"Shakespeare", choices:["Dickens","Shakespeare","Chaucer","Milton"], cat:"Literature" },
  { q:"In 'Harry Potter', what is the name of Harry's owl?", a:"Hedwig", choices:["Fawkes","Crookshanks","Hedwig","Errol"], cat:"Literature" },
  { q:"Who wrote '1984'?", a:"George Orwell", choices:["Huxley","Orwell","Kafka","Bradbury"].map(n => n === "Orwell" ? "George Orwell" : n), cat:"Literature" },
];

// ─── 3D Answer Portal ─────────────────────────────────
function AnswerPortal({
  text, position, color, onSelect, revealed, isCorrect,
}: {
  text: string; position: [number, number, number]; color: string;
  onSelect: () => void; revealed: boolean; isCorrect: boolean;
}) {
  const torusRef = useRef<THREE.Mesh>(null!);
  const [hovered, setHovered] = useState(false);

  useFrame((_, delta) => {
    if (!torusRef.current) return;
    torusRef.current.rotation.z += delta * (hovered ? 2 : 0.8);
    const target = hovered ? 1 : 0.3;
    (torusRef.current.material as THREE.MeshStandardMaterial).emissiveIntensity =
      THREE.MathUtils.lerp(
        (torusRef.current.material as THREE.MeshStandardMaterial).emissiveIntensity,
        revealed ? (isCorrect ? 1.5 : 0.1) : target,
        0.1
      );
  });

  const finalColor = revealed ? (isCorrect ? "#00ff88" : "#333") : color;

  return (
    <group position={position} onClick={onSelect}
      onPointerEnter={() => setHovered(true)} onPointerLeave={() => setHovered(false)}
    >
      {/* Torus ring */}
      <mesh ref={torusRef}>
        <torusGeometry args={[1.4, 0.06, 8, 32]} />
        <meshStandardMaterial color={finalColor} emissive={finalColor} emissiveIntensity={0.3} metalness={0.9} roughness={0.1} />
      </mesh>
      {/* Inner panel */}
      <mesh>
        <cylinderGeometry args={[1.35, 1.35, 0.08, 32]} />
        <meshStandardMaterial
          color={revealed ? (isCorrect ? "#00ff88" : "#111") : "#0a0a2a"}
          transparent opacity={0.85}
          emissive={finalColor} emissiveIntensity={hovered && !revealed ? 0.15 : 0}
        />
      </mesh>
      {/* Answer text */}
      <Text position={[0, 0, 0.08]} fontSize={0.28} color={revealed && !isCorrect ? "#444" : "#ffffff"}
        anchorX="center" anchorY="middle" maxWidth={2.5} textAlign="center"
      >
        {text}
      </Text>
      {(hovered || (revealed && isCorrect)) && (
        <pointLight color={finalColor} intensity={3} distance={5} />
      )}
    </group>
  );
}

// ─── Timer Ring ───────────────────────────────────────
function TimerRing({ progress }: { progress: number }) {
  const ref = useRef<THREE.Mesh>(null!);
  const color = progress > 0.5 ? "#00d4ff" : progress > 0.25 ? "#ffaa00" : "#ff3366";
  useFrame(() => {
    if (!ref.current) return;
    (ref.current.material as THREE.MeshStandardMaterial).color.set(color);
    (ref.current.material as THREE.MeshStandardMaterial).emissive.set(color);
    ref.current.scale.x = progress;
  });
  return (
    <mesh ref={ref} position={[-2.5 * (1 - progress), 4.2, 0]}>
      <planeGeometry args={[5, 0.18]} />
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={1} />
    </mesh>
  );
}

// ─── Scene Env ────────────────────────────────────────
function TriviaArena() {
  return (
    <>
      <Stars radius={80} count={3000} factor={3} />
      <ambientLight intensity={0.4} />
      <directionalLight position={[0, 10, 5]} intensity={1} castShadow />
      <pointLight position={[0, 6, 6]} color="#9b5de5" intensity={2} distance={20} />
      <pointLight position={[-6, -2, 5]} color="#00d4ff" intensity={1} distance={15} />
      <pointLight position={[6, -2, 5]} color="#f15bb5" intensity={1} distance={15} />
      <fog attach="fog" args={["#050510", 20, 55]} />
    </>
  );
}

// ─── Main Game ────────────────────────────────────────
function TriviaQuestGame() {
  const [gamePhase, setGamePhase] = useState<"idle" | "playing" | "gameover">("idle");
  const [currentQ, setCurrentQ] = useState(QUESTIONS[0]);
  const [revealed, setRevealed] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [streak, setStreak] = useState(0);
  const [level, setLevel] = useState(1);
  const [timeLeft, setTimeLeft] = useState(30);
  const [usedLifeline50, setUsedLifeline50] = useState(false);
  const [hiddenChoices, setHiddenChoices] = useState<string[]>([]);
  const [shuffledChoices, setShuffledChoices] = useState<string[]>([]);
  const usedQIds = useRef(new Set<number>());
  const { submitScore, getHighScore } = useGameStore();
  const highScore = getHighScore("trivia-quest");

  const nextQuestion = useCallback((currentScore: number, currentLevel: number) => {
    let idx: number;
    do { idx = randomInt(0, QUESTIONS.length - 1); } while (usedQIds.current.has(idx));
    if (usedQIds.current.size >= QUESTIONS.length - 1) usedQIds.current.clear();
    usedQIds.current.add(idx);
    const q = QUESTIONS[idx];
    setCurrentQ(q);
    setShuffledChoices(shuffle(q.choices));
    setRevealed(false); setSelected(null);
    setHiddenChoices([]);
    setTimeLeft(30);
  }, []);

  // Timer
  useEffect(() => {
    if (gamePhase !== "playing" || revealed) return;
    const interval = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 0) {
          setRevealed(true);
          setLives((l) => {
            const next = l - 1;
            if (next <= 0) {
              setGamePhase("gameover");
              submitScore({ gameId: "trivia-quest", score, level, timestamp: Date.now(), duration: 0 });
            }
            return Math.max(0, next);
          });
          setStreak(0);
          setTimeout(() => nextQuestion(score, level), 1500);
          return 0;
        }
        return t - 0.1;
      });
    }, 100);
    return () => clearInterval(interval);
  }, [gamePhase, revealed, score, level, nextQuestion, submitScore]);

  const handleAnswer = (choice: string) => {
    if (revealed || gamePhase !== "playing") return;
    setSelected(choice);
    setRevealed(true);

    if (choice === currentQ.a) {
      const newStreak = streak + 1;
      setStreak(newStreak);
      const multiplier = Math.min(newStreak, 5);
      const points = 100 * multiplier + Math.round(timeLeft * 2);
      const newScore = score + points;
      const newLevel = Math.floor(newScore / 1000) + 1;
      setScore(newScore);
      setLevel(newLevel);
      setTimeout(() => nextQuestion(newScore, newLevel), 1300);
    } else {
      setStreak(0);
      setLives((l) => {
        const next = l - 1;
        if (next <= 0) {
          setGamePhase("gameover");
          submitScore({ gameId: "trivia-quest", score, level, timestamp: Date.now(), duration: 0 });
        }
        return Math.max(0, next);
      });
      setTimeout(() => nextQuestion(score, level), 1600);
    }
  };

  const use5050 = () => {
    if (usedLifeline50 || revealed) return;
    const wrongs = shuffledChoices.filter((c) => c !== currentQ.a);
    const toHide = shuffle(wrongs).slice(0, 2);
    setHiddenChoices(toHide);
    setUsedLifeline50(true);
  };

  const startGame = () => {
    usedQIds.current.clear();
    const q = QUESTIONS[randomInt(0, QUESTIONS.length - 1)];
    setCurrentQ(q);
    setShuffledChoices(shuffle(q.choices));
    setRevealed(false); setSelected(null); setHiddenChoices([]);
    setScore(0); setLives(3); setStreak(0); setLevel(1);
    setTimeLeft(30);
    setUsedLifeline50(false);
    setGamePhase("playing");
  };

  // Portal positions: 2×2 grid
  const portalPositions: [number, number, number][] = [
    [-2.2, 0.8, 0], [2.2, 0.8, 0],
    [-2.2, -2.4, 0], [2.2, -2.4, 0],
  ];
  const portalColors = ["#00d4ff","#9b5de5","#f15bb5","#fee440"];

  return (
    <div className="w-full h-full relative">
      <Canvas gl={{ antialias: true }}>
        <PerspectiveCamera makeDefault position={[0, 0, 11]} fov={60} />
        <TriviaArena />

        {/* Question panel */}
        {gamePhase === "playing" && (
          <Float floatIntensity={0.1} rotationIntensity={0.02}>
            <group position={[0, 3.2, 0]}>
              <mesh>
                <boxGeometry args={[9, 1.8, 0.2]} />
                <meshStandardMaterial color="#0d0d2a" metalness={0.5} roughness={0.5} />
              </mesh>
              <mesh position={[0, 0, 0.01]}>
                <boxGeometry args={[9.1, 1.85, 0.18]} />
                <meshStandardMaterial color="#9b5de5" emissive="#9b5de5" emissiveIntensity={0.3} wireframe />
              </mesh>
              <Text position={[0, 0.35, 0.15]} fontSize={0.26} color="#ffffff"
                anchorX="center" anchorY="middle" maxWidth={8.5} textAlign="center"
              >
                {currentQ.q}
              </Text>
              <Text position={[0, -0.5, 0.15]} fontSize={0.18} color="#9b5de5"
                anchorX="center" anchorY="middle"
              >
                {currentQ.cat.toUpperCase()} · STREAK ×{Math.min(streak, 5)}
              </Text>
            </group>
          </Float>
        )}

        {/* Timer bar */}
        {gamePhase === "playing" && <TimerRing progress={timeLeft / 30} />}

        {/* Answer portals */}
        {gamePhase === "playing" && shuffledChoices.map((choice, i) => (
          hiddenChoices.includes(choice) ? null : (
            <AnswerPortal
              key={choice}
              text={choice}
              position={portalPositions[i]}
              color={portalColors[i]}
              onSelect={() => handleAnswer(choice)}
              revealed={revealed}
              isCorrect={choice === currentQ.a}
            />
          )
        ))}

        {streak >= 3 && gamePhase === "playing" && (
          <Sparkles count={40} scale={10} size={2} speed={0.5} color="#fee440" />
        )}
      </Canvas>

      {gamePhase === "playing" && (
        <>
          <GameHUD score={score} lives={lives} level={level} highScore={highScore} combo={Math.min(streak, 5)} color="#9b5de5" />
          {/* Lifelines */}
          <div className="absolute top-12 left-4 flex gap-2">
            <button
              onClick={use5050}
              disabled={usedLifeline50 || revealed}
              className={`px-3 py-1.5 rounded-lg font-game text-xs font-bold border transition-all ${
                usedLifeline50 || revealed
                  ? "opacity-30 border-white/10 text-white/30"
                  : "border-yellow-500/50 text-yellow-400 hover:bg-yellow-500/20"
              }`}
            >
              50:50
            </button>
          </div>
          {/* Timer display */}
          <div className="absolute top-14 right-4 text-right">
            <div className="font-game font-black text-2xl" style={{
              color: timeLeft > 15 ? "#00d4ff" : timeLeft > 8 ? "#ffaa00" : "#ff3366"
            }}>
              {Math.ceil(timeLeft)}s
            </div>
          </div>
        </>
      )}

      <AnimatePresence>
        {gamePhase !== "playing" && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="absolute inset-0 flex flex-col items-center justify-center bg-black/75 backdrop-blur-sm"
          >
            {gamePhase === "idle" && (
              <div className="text-center px-6 max-w-sm">
                <div className="text-7xl mb-4">🎯</div>
                <h2 className="font-game font-black text-4xl mb-2" style={{ color: "#9b5de5" }}>TRIVIA QUEST</h2>
                <p className="text-white/60 mb-2">10 categories · 500+ questions · Infinite streaks</p>
                <p className="text-white/40 text-sm mb-8">30s per question · Chain correct answers for multipliers</p>
                <button onClick={startGame} className="px-10 py-4 rounded-xl font-game font-bold text-lg border-2 border-purple-500 text-purple-400 hover:bg-purple-500 hover:text-white transition-all">
                  ENTER THE ARENA
                </button>
              </div>
            )}
            {gamePhase === "gameover" && (
              <div className="text-center px-6">
                <div className="text-6xl mb-4">🎓</div>
                <h2 className="font-game font-black text-4xl mb-4 text-red-400">QUEST OVER!</h2>
                <div className="font-game text-2xl text-white mb-1">SCORE: {score}</div>
                <div className="font-game text-sm text-white/50 mb-6">BEST STREAK: ×{Math.min(streak, 5)}</div>
                {score >= highScore && score > 0 && <div className="font-game text-yellow-400 mb-4">🏆 NEW HIGH SCORE!</div>}
                <button onClick={startGame} className="px-10 py-4 rounded-xl font-game font-bold text-lg bg-purple-600 hover:bg-purple-500 text-white transition-all">
                  QUEST AGAIN
                </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default TriviaQuestGame;
