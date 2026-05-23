import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function TermsPage() {
  return (
    <div className="min-h-screen cyber-bg py-8 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center gap-4 mb-8">
          <Link href="/" className="p-2 rounded-lg bg-white/10 hover:bg-white/20 transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <h1 className="text-2xl font-game font-bold">TERMS OF SERVICE</h1>
        </div>
        <div className="space-y-4 text-white/70 text-sm leading-relaxed">
          {[
            ["1. Free to Use", "Seozan is free, no account needed, no subscription. All 10 games are permanently free."],
            ["2. Content", "All game content is rated Everyone (E). No violence, no gambling, no adult content. Safe for all ages globally."],
            ["3. Policy Compliance", "Seozan complies with Google Play policies, Apple App Store guidelines, Facebook Instant Games policies, Google AdSense content policies, and global internet platform standards."],
            ["4. Intellectual Property", "The Seozan platform is open-source (MIT License). Game logic, artwork, and design are original works."],
            ["5. Disclaimer", "Games are provided as-is for entertainment and educational purposes. No warranties are made regarding availability or fitness for a particular purpose."],
            ["6. Global Availability", "Seozan is accessible worldwide without VPN. All content complies with international web standards and is served via global CDN."],
          ].map(([title, text]) => (
            <div key={title as string} className="p-5 rounded-xl border border-white/10 bg-white/5">
              <h2 className="font-game font-bold text-white text-sm mb-2">{title as string}</h2>
              <p>{text as string}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
