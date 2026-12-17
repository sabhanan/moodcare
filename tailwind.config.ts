import type { Config } from "tailwindcss";

// Warna memakai CSS variable (format "R G B") agar dark mode otomatis dan modifier opacity (mis. bg-bg/90) tetap bisa dipakai.
const c = (name: string) => `rgb(var(--${name}) / <alpha-value>)`;

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: c("bg"),
        surface: c("surface"),
        ink: c("ink"),
        muted: c("muted"),
        line: c("line"),
        accent: c("accent"),
        "accent-ink": c("accent-ink"),
        "accent-soft": c("accent-soft"),
        warm: c("warm"),
        alert: c("alert"),
        "alert-soft": c("alert-soft"),
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans Variable"', "ui-sans-serif", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
