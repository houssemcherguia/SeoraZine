import { notFound } from "next/navigation";
import { Metadata } from "next";
import dynamic from "next/dynamic";
import { GAMES_REGISTRY } from "@/types/games";
import { GameLoader } from "@/components/GameLoader";
import { GameWrapper } from "@/components/GameWrapper";

interface PageProps {
  params: { slug: string };
}

export async function generateStaticParams() {
  return GAMES_REGISTRY.map((game) => ({ slug: game.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const game = GAMES_REGISTRY.find((g) => g.slug === params.slug);
  if (!game) return {};
  return {
    title: game.title,
    description: game.description,
    openGraph: { title: `${game.title} | Seozan`, description: game.description },
  };
}

const gameComponents: Record<string, React.ComponentType> = {
  "turbo-road": dynamic(() => import("@/games/turbo-road/TurboRoad"), {
    loading: () => <GameLoader />,
    ssr: false,
  }),
  "word-storm": dynamic(() => import("@/games/word-storm/WordStorm"), {
    loading: () => <GameLoader />,
    ssr: false,
  }),
  "math-blitz": dynamic(() => import("@/games/math-blitz/MathBlitz"), {
    loading: () => <GameLoader />,
    ssr: false,
  }),
  "pixel-snake": dynamic(() => import("@/games/pixel-snake/PixelSnake"), {
    loading: () => <GameLoader />,
    ssr: false,
  }),
  "bubble-burst": dynamic(() => import("@/games/bubble-burst/BubbleBurst"), {
    loading: () => <GameLoader />,
    ssr: false,
  }),
  "stack-master": dynamic(() => import("@/games/stack-master/StackMaster"), {
    loading: () => <GameLoader />,
    ssr: false,
  }),
  "memory-grid": dynamic(() => import("@/games/memory-grid/MemoryGrid"), {
    loading: () => <GameLoader />,
    ssr: false,
  }),
  "gravity-flip": dynamic(() => import("@/games/gravity-flip/GravityFlip"), {
    loading: () => <GameLoader />,
    ssr: false,
  }),
  "type-speed": dynamic(() => import("@/games/type-speed/TypeSpeed"), {
    loading: () => <GameLoader />,
    ssr: false,
  }),
  "trivia-quest": dynamic(() => import("@/games/trivia-quest/TriviaQuest"), {
    loading: () => <GameLoader />,
    ssr: false,
  }),
};

export default function GamePage({ params }: PageProps) {
  const game = GAMES_REGISTRY.find((g) => g.slug === params.slug);
  if (!game) notFound();

  const GameComponent = gameComponents[params.slug];
  if (!GameComponent) notFound();

  return (
    <GameWrapper game={game}>
      <GameComponent />
    </GameWrapper>
  );
}
