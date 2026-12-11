/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Inter Variable"', "Inter", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      colors: {
        // Deep Konkan-coast teal — the brand primary (NOT govt saffron/green)
        ocean: {
          50: "#eefbf9",
          100: "#d2f5f1",
          200: "#a8eae4",
          300: "#71d8d1",
          400: "#3bbcb6",
          500: "#189e9a",
          600: "#0d7f7e",
          700: "#0d6666",
          800: "#0e5152",
          900: "#0d4445",
          950: "#05282a",
        },
        // Warm sunset coral — accent for CTAs & highlights
        sunset: {
          50: "#fff5ed",
          100: "#ffe8d4",
          200: "#fecda8",
          300: "#fdab71",
          400: "#fb7d38",
          500: "#f95d16",
          600: "#ea430c",
          700: "#c2310c",
          800: "#9a2812",
          900: "#7c2412",
        },
        ink: {
          50: "#f4f7f9",
          100: "#e8eef2",
          200: "#cbdae2",
          300: "#9dbcbb",
          400: "#6b93a2",
          500: "#4c7887",
          600: "#3a606e",
          700: "#304e5a",
          800: "#2b424c",
          900: "#1d2f38",
          950: "#12212a",
        },
        sand: {
          50: "#faf8f5",
          100: "#f3efe9",
          200: "#e7dfd2",
        },
      },
      boxShadow: {
        soft: "0 2px 12px rgba(18, 33, 42, 0.06)",
        card: "0 8px 30px rgba(18, 33, 42, 0.08)",
        lift: "0 18px 50px rgba(18, 33, 42, 0.16)",
        glow: "0 0 0 4px rgba(24, 158, 154, 0.12)",
      },
      borderRadius: {
        "2xl": "1.15rem",
        "3xl": "1.6rem",
      },
      keyframes: {
        fadeUp: {
          "0%": { opacity: "0", transform: "translateY(14px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        pop: {
          "0%": { transform: "scale(.96)", opacity: "0" },
          "100%": { transform: "scale(1)", opacity: "1" },
        },
        shimmer: {
          "100%": { transform: "translateX(100%)" },
        },
      },
      animation: {
        fadeUp: "fadeUp .55s ease both",
        pop: "pop .3s ease both",
      },
    },
  },
  plugins: [],
};
