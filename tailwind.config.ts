import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    container: {
      center: true,
      padding: "1.5rem",
      screens: { "2xl": "1200px" },
    },
    extend: {
      colors: {
        // Palette officielle de la charte SocialBoost — jamais de hex en dur dans les composants.
        brand: {
          blue: "#2563EB", // Royal Blue — primaire (CTA, liens, icônes actives)
          "blue-dark": "#1D4ED8",
          navy: "#0D1426", // Midnight Navy — logo, titres, textes importants
          white: "#F8FAFC", // fond principal
          offwhite: "#F1F3F6", // fond alternatif
          gray: "#6B7280", // texte secondaire
          "gray-light": "#E5E9F0",
          green: "#22C55E", // succès / croissance
          "green-dark": "#16A34A",
        },
      },
      fontFamily: {
        sans: ["Poppins", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      borderRadius: {
        xl: "0.875rem",
        "2xl": "1.25rem",
      },
      boxShadow: {
        card: "0 1px 2px 0 rgb(13 20 38 / 0.04), 0 1px 6px -1px rgb(13 20 38 / 0.06)",
        "card-hover": "0 4px 10px -2px rgb(13 20 38 / 0.08), 0 2px 6px -2px rgb(13 20 38 / 0.06)",
      },
      keyframes: {
        "draw-line": {
          from: { strokeDashoffset: "240" },
          to: { strokeDashoffset: "0" },
        },
        "fade-up": {
          from: { opacity: "0", transform: "translateY(8px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        "draw-line": "draw-line 1.4s ease-out forwards",
        "fade-up": "fade-up 0.5s ease-out forwards",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};
export default config;
