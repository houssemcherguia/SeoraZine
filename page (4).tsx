import Link from "next/link";
import { ArrowLeft, Shield, Gamepad2, Globe, Zap } from "lucide-react";

export default function AboutPage() {
  return (
    <div className="min-h-screen cyber-bg py-8 px-4">
      <div className="max-w-lg mx-auto">
        <div className="flex items-center gap-4 mb-8">
          <Link href="/" className="p-2 rounded-lg bg-white/10 hover:bg-white/20 transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <h1 className="text-2xl font-game font-bold glow-blue">ABOUT SEOZAN</h1>
        </div>
        <div className="space-y-6 text-white/70 leading-relaxed">
          <div className="p-6 rounded-xl border border-white/10 bg-white/5">
            <div className="flex items-center gap-3 mb-3">
              <Gamepad2 className="w-6 h-6 text-blue-400" />
              <h2 className="font-game font-bold text-white">THE PLATFORM</h2>
            </div>
            <p className="text-sm">Seozan is a free, browser-based platform featuring 10 globally trending 3D mini-games. No download, no account, no ads — just pure gameplay using the latest WebGL and React Three Fiber technology.</p>
          </div>
          <div className="p-6 rounded-xl border border-white/10 bg-white/5">
            <div className="flex items-center gap-3 mb-3">
              <Shield className="w-6 h-6 text-green-400" />
              <h2 className="font-game font-bold text-white">PRIVACY & POLICY</h2>
            </div>
            <p className="text-sm">All game data is stored locally on your device only. We collect zero personal information. Seozan is GDPR and COPPA compliant. All games are rated Everyone (E) — suitable for all ages.</p>
          </div>
          <div className="p-6 rounded-xl border border-white/10 bg-white/5">
            <div className="flex items-center gap-3 mb-3">
              <Zap className="w-6 h-6 text-yellow-400" />
              <h2 className="font-game font-bold text-white">TECHNOLOGY</h2>
            </div>
            <p className="text-sm">Built with Next.js 14, React Three Fiber, Three.js r165, and Angular 17. Deployed on Vercel with full PWA support, offline capability, and sub-2.5s load time globally.</p>
          </div>
          <div className="p-6 rounded-xl border border-white/10 bg-white/5">
            <div className="flex items-center gap-3 mb-3">
              <Globe className="w-6 h-6 text-purple-400" />
              <h2 className="font-game font-bold text-white">MULTILINGUAL</h2>
            </div>
            <p className="text-sm">Seozan supports English, French, and Arabic including full RTL layout in Type Speed Arena. More languages coming soon.</p>
          </div>
        </div>
        <div className="mt-8 text-center text-white/20 text-xs">
          © {new Date().getFullYear()} Seozan · MIT License · Made with ❤️ + React Three Fiber
        </div>
      </div>
    </div>
  );
}
