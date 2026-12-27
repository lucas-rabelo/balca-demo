import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#14201a",
        pine: { 50: "#eef7f1", 100: "#d7ecdd", 500: "#1d9e62", 600: "#12824e", 700: "#0d683f", 900: "#0a3d27" },
        cream: "#fbf7ee",
        sand: "#f3ead8",
        tangerine: "#ff7a29",
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        display: ["var(--font-sora)", "var(--font-inter)", "sans-serif"],
      },
      boxShadow: {
        soft: "0 20px 50px -20px rgba(10,61,39,.35)",
        lift: "0 14px 34px -14px rgba(20,32,26,.28)",
      },
      keyframes: {
        "fade-up": { from: { opacity: "0", transform: "translateY(14px)" }, to: { opacity: "1", transform: "translateY(0)" } },
        pop: { "0%": { transform: "scale(.96)", opacity: "0" }, "100%": { transform: "scale(1)", opacity: "1" } },
        float: { "0%,100%": { transform: "translateY(0)" }, "50%": { transform: "translateY(-8px)" } },
        marquee: { from: { transform: "translateX(0)" }, to: { transform: "translateX(-50%)" } },
        toast: { "0%": { opacity: "0", transform: "translate(-50%, 12px)" }, "100%": { opacity: "1", transform: "translate(-50%, 0)" } },
      },
      animation: {
        "fade-up": "fade-up .6s ease both",
        pop: "pop .22s ease both",
        float: "float 5s ease-in-out infinite",
        marquee: "marquee 26s linear infinite",
        toast: "toast .25s ease both",
      },
    },
  },
  plugins: [],
};
export default config;
