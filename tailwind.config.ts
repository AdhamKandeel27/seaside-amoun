import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        arabic: ["var(--font-noto-arabic)", "sans-serif"],
      },
      colors: {
        sand: {
          50: "#FFFDF8",
          100: "#FFF8ED",
          200: "#FCEFD6",
          300: "#F8DCA8",
          400: "#F2C46A",
          500: "#EAAA30",
          600: "#D4911B",
          700: "#B07214",
          800: "#8C5410",
          900: "#6B3D0B",
        },
        teal: {
          50: "#F0FDFC",
          100: "#CCFBF1",
          200: "#99F6E4",
          300: "#5EEAD4",
          400: "#2DD4BF",
          500: "#14B8A6",
          600: "#0D9488",
          700: "#0F766E",
          800: "#115E59",
          900: "#134E4A",
        },
      },
      animation: {
        pulse: "pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite",
      },
    },
  },
  plugins: [],
};
export default config;
