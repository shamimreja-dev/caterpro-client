/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        wine: { 50: "#fbf1f4", 100: "#f5dde5", 200: "#e9b9c9", 600: "#9a2a4e", 700: "#82203f", 800: "#6b1a35", 900: "#4a1225" },
        turmeric: { 300: "#f7d27a", 400: "#f4c24d", 500: "#eeb02a", 600: "#c98f12" },
        pistachio: { 100: "#eef4d8", 300: "#cfe08e", 500: "#9fba4a", 700: "#5f7a1f" },
        paper: { 50: "#faf9f7", 100: "#f3f1ed", 200: "#e7e3dc" },
        ink: "#1e1a20",
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};