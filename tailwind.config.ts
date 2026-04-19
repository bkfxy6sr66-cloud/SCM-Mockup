import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#eef4ff",
          100: "#dbe6ff",
          200: "#bdd1ff",
          300: "#8fb1ff",
          400: "#5c86ff",
          500: "#3a61f5",
          600: "#2a47d8",
          700: "#2339a9",
          800: "#1f3285",
          900: "#1b2a66",
          950: "#101a42",
        },
        ink: {
          50: "#f7f8fa",
          100: "#eef0f4",
          200: "#d9dde5",
          300: "#b7bfcd",
          400: "#8a95a8",
          500: "#647187",
          600: "#4b566b",
          700: "#3a4459",
          800: "#232c40",
          900: "#141b2b",
        },
        accent: {
          amber: "#c27803",
          emerald: "#047857",
          rose: "#be123c",
        },
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
        serif: ["\"Source Serif 4\"", "Georgia", "serif"],
      },
      boxShadow: {
        card: "0 1px 2px rgba(16,26,66,0.04), 0 4px 12px rgba(16,26,66,0.06)",
      },
    },
  },
  plugins: [],
};

export default config;
