export function Footer() {
  return (
    <footer className="border-t border-white/10 py-6 px-4 text-center">
      <p className="text-white/30 text-sm">
        © {new Date().getFullYear()} Seozan · Free 3D Games · GDPR Compliant · All Ages
      </p>
      <div className="flex justify-center gap-4 mt-2 text-xs text-white/20">
        <a href="/about" className="hover:text-white/50 transition-colors">About</a>
        <a href="/privacy" className="hover:text-white/50 transition-colors">Privacy</a>
        <a href="/terms" className="hover:text-white/50 transition-colors">Terms</a>
      </div>
    </footer>
  );
}
