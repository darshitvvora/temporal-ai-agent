/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "#7c3aed",
          foreground: "#ffffff",
          50: "#f5f3ff",
          100: "#ede9fe",
        },
        brand: {
          bg: "#f9f9fb",
          card: "#ffffff",
          border: "#e4e4e7",
          muted: "#f4f4f5",
          "muted-fg": "#71717a",
          fg: "#18181b",
        },
        dark: {
          bg: "#0f1117",
          card: "#161b27",
          border: "#1e2535",
          muted: "#1a2030",
          "muted-fg": "#8b9ab5",
          fg: "#e8edf5",
        },
      },
      fontFamily: {
        sans: ["Inter", "sans-serif"],
        heading: ["Poppins", "sans-serif"],
      },
      keyframes: {
        "fade-in": {
          "0%": { opacity: "0", transform: "translateY(6px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "slide-up": {
          "0%": { opacity: "0", transform: "translateY(12px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "bounce-dot": {
          "0%, 80%, 100%": { transform: "scale(0.5)", opacity: "0.3" },
          "40%": { transform: "scale(1)", opacity: "1" },
        },
      },
      animation: {
        "fade-in": "fade-in 0.25s ease-out",
        "slide-up": "slide-up 0.3s ease-out",
        "bounce-dot": "bounce-dot 1.2s infinite ease-in-out",
      },
      borderRadius: {
        xl: "0.75rem",
        "2xl": "1rem",
      },
    },
  },
  plugins: [],
};
