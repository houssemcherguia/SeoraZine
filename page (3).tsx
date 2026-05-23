import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "Seozan privacy policy — GDPR and COPPA compliant.",
};

export default function PrivacyPage() {
  return (
    <div className="min-h-screen cyber-bg py-8 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center gap-4 mb-8">
          <Link href="/" className="p-2 rounded-lg bg-white/10 hover:bg-white/20 transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <h1 className="text-2xl font-game font-bold">PRIVACY POLICY</h1>
        </div>

        <div className="prose prose-invert max-w-none space-y-6 text-white/70 text-sm leading-relaxed">
          <p className="text-white/40 text-xs">Last updated: {new Date().getFullYear()}</p>

          <Section title="1. Data We Collect">
            <p>Seozan collects <strong className="text-white">no personal data</strong>. Game scores and settings are stored exclusively in your browser's localStorage and are never transmitted to any server unless you explicitly enable the optional global leaderboard feature.</p>
          </Section>

          <Section title="2. GDPR Compliance">
            <p>Seozan is compliant with the EU General Data Protection Regulation (GDPR). No cookies are set without your consent. No tracking pixels, advertising networks, or third-party analytics are loaded by default. You may clear all locally stored data at any time via Settings.</p>
          </Section>

          <Section title="3. COPPA Compliance">
            <p>Seozan is suitable for users of all ages including children under 13. We do not collect names, email addresses, or any identifying information. No account creation is required.</p>
          </Section>

          <Section title="4. Optional Global Leaderboard">
            <p>If enabled, only your chosen display name (max 16 characters) and game score are submitted to our Firestore database. No IP address or personal identifier is stored. Submission requires explicit opt-in.</p>
          </Section>

          <Section title="5. Third-Party Services">
            <ul className="list-disc list-inside space-y-1 text-white/60">
              <li>Vercel (hosting) — see vercel.com/legal/privacy-policy</li>
              <li>Firebase (optional leaderboard) — see firebase.google.com/support/privacy</li>
              <li>No advertising networks · No social tracking · No analytics by default</li>
            </ul>
          </Section>

          <Section title="6. Your Rights">
            <p>As all data is local to your device, you can exercise your right to erasure at any time by clearing your browser's localStorage or using the reset function in Settings.</p>
          </Section>

          <Section title="7. Contact">
            <p>For privacy questions, open an issue on our GitHub repository. We respond within 72 hours.</p>
          </Section>
        </div>
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="p-5 rounded-xl border border-white/10 bg-white/5">
      <h2 className="font-game font-bold text-white text-sm mb-3">{title}</h2>
      {children}
    </div>
  );
}
