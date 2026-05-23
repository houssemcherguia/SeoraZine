import { GameHub } from "@/components/GameHub";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

export default function HomePage() {
  return (
    <div className="min-h-screen cyber-bg flex flex-col">
      <Header />
      <main className="flex-1">
        <GameHub />
      </main>
      <Footer />
    </div>
  );
}
