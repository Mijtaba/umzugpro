import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{js,ts,jsx,tsx}", "./components/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#eff8ff",
          100: "#dbefff",
          500: "#1687e8",
          600: "#0870ce",
          700: "#0759a7",
          900: "#103b63"
        }
      },
      boxShadow: { card: "0 1px 3px rgba(15,23,42,.06), 0 8px 24px rgba(15,23,42,.04)" }
    }
  },
  plugins: []
};
export default config;
