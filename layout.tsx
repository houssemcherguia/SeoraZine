import type { Metadata, Viewport } from "next";
import { Inter, Orbitron, Cairo } from "next/font/google";
import "./globals.css";
import { ThemeProvider }  from "@/components/ThemeProvider";
import { I18nProvider }   from "@/components/I18nProvider";
import { CookieBanner }   from "@/components/CookieBanner";
import { FirebaseInit }   from "@/components/FirebaseInit";
import { Toaster }        from "sonner";

const inter    = Inter({ subsets: ["latin"],         variable: "--font-inter",    display: "swap" });
const orbitron = Orbitron({ subsets: ["latin"],      variable: "--font-orbitron", display: "swap" });
const cairo    = Cairo({ subsets: ["arabic","latin"],variable: "--font-cairo",    display: "swap" });

export const metadata: Metadata = {
  title: {
    default:  "Seozan — 10 Addictive 3D Games",
    template: "%s | Seozan",
  },
  description: "Play 10 globally trending 3D mini-games — car racing, word puzzles, math blitz, snake, and more. Free, infinite play, no download.",
  keywords:    ["3D games","mini games","free games","car racing","word games","math games","ألعاب ثلاثية الأبعاد","jeux 3D"],
  authors:     [{ name: "Seozan" }],
  openGraph: {
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Seozan — 10 Addictive 3D Games" }],
    type: "website",
    title: "Seozan — 10 Addictive 3D Games",
    description: "10 globally trending 3D mini-games. Free, infinite play.",
    siteName: "Seozan",
  },
  twitter:  { card: "summary_large_image", title: "Seozan — 10 Addictive 3D Games", images: ["/og-image.png"] },
  manifest: "/manifest.json",
  icons:    { icon: [{ url: "/favicon.ico" }, { url: "/favicon-32.png", sizes: "32x32" }], apple: "/apple-icon.png" },
  robots:   { index: true, follow: true },
  verification: { google: "8e2cac71e5e31b7f" },
};

export const viewport: Viewport = {
  width:            "device-width",
  initialScale:     1,
  maximumScale:     1,
  userScalable:     false,
  themeColor: [
    { media: "(prefers-color-scheme: dark)",  color: "#0a0a1a" },
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" dir="ltr" suppressHydrationWarning>
      <head>
        {/* AdSense auto-ads — loads only after consent via AdBanner component */}
        {process.env.NEXT_PUBLIC_ENABLE_ADSENSE === "true" && (
          <meta name="google-adsense-account" content="ca-pub-2160449247044589" />
        )}
      </head>
      <body className={`${inter.variable} ${orbitron.variable} ${cairo.variable} font-ui antialiased bg-[#0a0a1a] text-white`}>
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false}>
          <I18nProvider>
            <FirebaseInit />
            {children}
            <CookieBanner />
            <Toaster position="top-center" richColors theme="dark" />
          </I18nProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
