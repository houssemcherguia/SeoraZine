import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/games/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        neon: {
          blue:   "#00d4ff",
          purple: "#9b5de5",
          pink:   "#f15bb5",
          yellow: "#fee440",
          green:  "#00bbf9",
          orange: "#fb5607",
        },
        brand: {
          950: "#1a1f55", 900: "#283283", 800: "#2a34a5",
          700: "#2f3bcd", 600: "#3d4de8", 500: "#5a6ef5",
          400: "#7c97fa", 300: "#a4bcfd", 200: "#c7d7fe",
          100: "#e0e9ff", 50:  "#f0f4ff",
        },
      },
      fontFamily: {
        game:    ["var(--font-orbitron)", "monospace"],
        ui:      ["var(--font-inter)", "sans-serif"],
        arabic:  ["var(--font-cairo)", "sans-serif"],
      },
      animation: {
        "pulse-neon": "pulse-neon 2s ease-in-out infinite",
        "float":      "float 3s ease-in-out infinite",
        "spin-slow":  "spin 8s linear infinite",
        "glow":       "glow 2s ease-in-out infinite",
      },
      keyframes: {
        "pulse-neon": {
          "0%,100%": { boxShadow: "0 0 5px #00d4ff, 0 0 10px #00d4ff, 0 0 20px #00d4ff" },
          "50%":     { boxShadow: "0 0 10px #00d4ff, 0 0 25px #00d4ff, 0 0 50px #00d4ff" },
        },
        float: {
          "0%,100%": { transform: "translateY(0px)" },
          "50%":     { transform: "translateY(-10px)" },
        },
        glow: {
          "0%,100%": { opacity: "1" },
          "50%":     { opacity: "0.6" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
