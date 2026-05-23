/** @type {import('next').NextConfig} */

const isStaticExport = process.env.EXPORT_MODE === "static";

const nextConfig = {
  // Static export for Firebase Hosting
  ...(isStaticExport && { output: "export", distDir: "out" }),
  
  reactStrictMode: true,
  
  transpilePackages: [
    "@seozan/ui",
    "@seozan/game-engine",
    "@seozan/types",
  ],
  
  // Required for Cloud Run standalone mode
  output: isStaticExport ? "export" : "standalone",
  
  experimental: {
    optimizePackageImports: [
      "three",
      "@react-three/fiber",
      "@react-three/drei",
      "framer-motion",
    ],
  },
  
  webpack: (config, { isServer }) => {
    // Disable SSR for Three.js / WebGL
    if (isServer) {
      config.externals = [
        ...(config.externals || []),
        "three",
        "@react-three/fiber",
        "@react-three/drei",
        "@react-three/cannon",
        "cannon-es",
      ];
    }
    // WASM support (for physics engines)
    config.experiments = { ...config.experiments, asyncWebAssembly: true };
    return config;
  },
  
  images: {
    formats: ["image/avif", "image/webp"],
    unoptimized: isStaticExport,
    domains: [
      "firebasestorage.googleapis.com",
      "storage.googleapis.com",
    ],
  },
  
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
          { key: "Cross-Origin-Embedder-Policy", value: "require-corp" },
        ],
      },
      {
        source: "/_next/static/(.*)",
        headers: [
          { key: "Cache-Control", value: "public, max-age=31536000, immutable" },
        ],
      },
    ];
  },
  
  async rewrites() {
    return [];
  },
};

module.exports = nextConfig;
