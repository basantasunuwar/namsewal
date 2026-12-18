import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        cocoa: {
          950: "#1A0F0A",
          900: "#24150E",
          800: "#3A2418",
          700: "#603F26",
          600: "#7A5236",
          500: "#94684A",
        },
        caramel: {
          200: "#EED7BC",
          300: "#E2BD94",
          400: "#D4A373",
          500: "#C08552",
        },
        cream: {
          50: "#FFF8F0",
          100: "#FBEEDD",
          200: "#F3E0C7",
        },
        cherry: {
          400: "#D4473F",
          500: "#B3261E",
          600: "#8E1B15",
        },
        pistachio: {
          300: "#B5C99A",
          500: "#7E9A5B",
        },
      },
      fontFamily: {
        display: ["var(--font-display)", "Georgia", "serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        script: ["herofont", "var(--font-display)", "serif"],
      },
      fontSize: {
        "fluid-hero": [
          "clamp(3.25rem, 9.5vw, 8.75rem)",
          { lineHeight: "0.95", letterSpacing: "-0.03em" },
        ],
        "fluid-xl": [
          "clamp(2.25rem, 5.2vw, 4.75rem)",
          { lineHeight: "1", letterSpacing: "-0.025em" },
        ],
        "fluid-lg": [
          "clamp(1.6rem, 3vw, 2.6rem)",
          { lineHeight: "1.1", letterSpacing: "-0.015em" },
        ],
      },
      transitionTimingFunction: {
        "out-expo": "cubic-bezier(0.22, 1, 0.36, 1)",
      },
      keyframes: {
        bob: {
          "0%, 100%": { transform: "translateY(0) rotate(-8deg)" },
          "50%": { transform: "translateY(8px) rotate(8deg)" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0) rotate(-2deg)" },
          "50%": { transform: "translateY(-10px) rotate(2deg)" },
        },
        marquee: {
          from: { transform: "translateX(0)" },
          to: { transform: "translateX(-50%)" },
        },
        flicker: {
          "0%, 100%": { opacity: "1", transform: "scale(1)" },
          "50%": { opacity: "0.85", transform: "scale(0.96)" },
        },
        "fail-safe-out": {
          to: { opacity: "0", visibility: "hidden" },
        },
      },
      animation: {
        bob: "bob 2.4s ease-in-out infinite",
        float: "float 4.2s ease-in-out infinite",
        marquee: "marquee 40s linear infinite",
        flicker: "flicker 1.6s ease-in-out infinite",
        // Hides the preloader even if JavaScript never runs.
        "fail-safe-out": "fail-safe-out 0.6s ease 3.6s forwards",
      },
    },
  },
  plugins: [],
};
export default config;
