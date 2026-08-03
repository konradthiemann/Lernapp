import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        mono: [
          "ui-monospace",
          "SFMono-Regular",
          "Menlo",
          "Monaco",
          "Consolas",
          "monospace",
        ],
      },
      colors: {
        // Monkeytype-inspiriertes, ruhiges Dark-Theme
        bg: "#0f1115",
        surface: "#171a21",
        surface2: "#1f232c",
        border: "#2a2f3a",
        muted: "#6b7280",
        sub: "#9aa4b2",
        text: "#e6e9ef",
        accent: "#e2b714", // Monkeytype-Gelb
        correct: "#4ade80",
        error: "#f87171",
        pending: "#4b5563",
      },
    },
  },
  plugins: [],
};

export default config;
