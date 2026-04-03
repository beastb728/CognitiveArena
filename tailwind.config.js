/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        display: ["'Syne'", "sans-serif"],
        mono: ["'JetBrains Mono'", "monospace"],
        body: ["'DM Sans'", "sans-serif"],
      },
      colors: {
        obsidian: "#0A0A0F",
        void: "#06060A",
        surface: "#12121A",
        elevated: "#1A1A26",
        border: "#252535",
        muted: "#3A3A52",
        logical: { DEFAULT: "#3B82F6", dim: "#1E3A5F", glow: "#60A5FA" },
        emotional: { DEFAULT: "#EC4899", dim: "#5C1D3C", glow: "#F472B6" },
        pessimist: { DEFAULT: "#F59E0B", dim: "#5C3D00", glow: "#FCD34D" },
        visionary: { DEFAULT: "#8B5CF6", dim: "#3B1F6B", glow: "#A78BFA" },
        synth: { DEFAULT: "#10B981", dim: "#064E3B", glow: "#34D399" },
      },
      animation: {
        "pulse-slow": "pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "scan": "scan 2s linear infinite",
        "float": "float 6s ease-in-out infinite",
        "shimmer": "shimmer 2s linear infinite",
      },
      keyframes: {
        scan: {
          "0%": { transform: "translateY(-100%)" },
          "100%": { transform: "translateY(100vh)" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-8px)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
      },
      backgroundImage: {
        "grid-pattern": "linear-gradient(rgba(37,37,53,0.4) 1px, transparent 1px), linear-gradient(90deg, rgba(37,37,53,0.4) 1px, transparent 1px)",
      },
      backgroundSize: {
        "grid": "40px 40px",
      },
    },
  },
  plugins: [],
};
