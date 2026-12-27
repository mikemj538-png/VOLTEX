import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        voltex: {
          black: "#080808",
          obsidian: "#0B0B0B",
          surface: "#111111",
          elevated: "#171717",
          border: "#292929",
          muted: "#A1A1AA",
          light: "#F4F4F5",
          accent: "#E4E4E7",
        },
      },
      fontFamily: {
        sans: ["var(--font-display)", "Arial", "sans-serif"],
        display: ["var(--font-display)", "Arial", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],
      },
      letterSpacing: {
        editorial: "-0.065em",
        technical: "0.18em",
      },
      transitionTimingFunction: {
        tactile: "cubic-bezier(0.2, 0.7, 0.2, 1)",
      },
      transitionDuration: {
        tactile: "200ms",
      },
    },
  },
  plugins: [],
};

export default config;
