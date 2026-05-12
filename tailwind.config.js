/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      fontFamily: {
        display: ['"Space Grotesk"', '"Inter"', 'system-ui', 'sans-serif'],
        body:    ['"Inter"', 'system-ui', 'sans-serif'],
        mono:    ['"JetBrains Mono"', 'ui-monospace', 'monospace']
      },
      colors: {
        // Warm cream palette — main theme
        cream: {
          50:  "#FDFAF4",
          100: "#FAF7EE",
          200: "#F0E8D2",   // page background
          300: "#E5DBBD",
          400: "#D8CCAA",
          500: "#CABC90",
        },
        paper: "#FFFEF9",   // card surface

        // Ink — borders, text
        ink: {
          DEFAULT: "#1C1208",
          900: "#1C1208",
          800: "#2E1E0F",
          600: "#4A3828",
          400: "#7A6250",
          300: "#9A8470",
          200: "#BEAB98",
          100: "#DDD0C0",
          50:  "#F2EDE5",
        },

        // Polaroid photo-area tints
        stkr: {
          green:  "#A8CDB4",
          blue:   "#9EC4D8",
          red:    "#DFAAAA",
          yellow: "#EDD890",
          purple: "#C0B0D8",
          orange: "#E8BE94",
          teal:   "#98C8C0",
          rose:   "#E8B0C8",
        },

        // Dark mode
        dark: {
          950: "#06060D",
          900: "#09090F",
          800: "#0E0E1A",
          700: "#141428",
          600: "#1C1C34",
          500: "#252545",
          border: "rgba(255,255,255,0.07)"
        },
        neon: {
          300: "#E0FF80",
          400: "#CAFF33",
          500: "#AEFF00",
          600: "#8ACC00",
          700: "#6B9E00",
        },
        pitch: { 400: "#34d399", 500: "#10b981", 600: "#059669" },
        flag:  { 400: "#fb7185", 500: "#f43f5e", 600: "#e11d48" },
        gold:  { 400: "#D4A020", 500: "#B88A10" },
      },
      boxShadow: {
        card:        "0 1px 3px 0 rgba(28,18,8,0.08), 0 0 0 1.5px rgba(28,18,8,0.08)",
        "card-lg":   "4px 4px 0 0 rgba(28,18,8,0.85), 0 0 0 1.5px rgba(28,18,8,0.85)",
        "card-dark": "0 2px 16px 0 rgba(0,0,0,0.50)",
        nav:         "0 -2px 12px 0 rgba(28,18,8,0.20)",
        "nav-dark":  "0 -4px 24px 0 rgba(0,0,0,0.70)",
        stamp:       "3px 3px 0 0 rgba(28,18,8,0.85)",
        "stamp-sm":  "2px 2px 0 0 rgba(28,18,8,0.85)",
        fab:         "0 6px 20px 0 rgba(28,18,8,0.30)",
        "fab-neon":  "0 8px 28px 0 rgba(174,255,0,0.35)",
        glow:        "0 0 30px -5px var(--tw-shadow-color)"
      },
      animation: {
        "fade-up":  "fade-up 0.35s ease-out both",
        "pop":      "pop 0.2s ease-out both",
        "tilt-in":  "tilt-in 0.4s ease-out both",
      },
      keyframes: {
        "fade-up": {
          "0%":   { opacity: "0", transform: "translateY(8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" }
        },
        "pop": {
          "0%":   { transform: "scale(0.94)" },
          "60%":  { transform: "scale(1.03)" },
          "100%": { transform: "scale(1)" }
        },
        "tilt-in": {
          "0%":   { opacity: "0", transform: "rotate(-4deg) scale(0.88)" },
          "100%": { opacity: "1", transform: "rotate(0deg) scale(1)" }
        }
      }
    }
  },
  plugins: []
};
