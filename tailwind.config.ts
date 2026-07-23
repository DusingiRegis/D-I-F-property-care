import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        "bg-primary": "#FAF9F6",
        "bg-secondary": "#FAF9F6",
        "bg-card": "#FFFFFF",
        "bg-card-soft": "#F5F2EC",
        "bg-sand": "#F5F2EC",
        "bg-warm-placeholder": "#F2EFEA",
        "bg-dark-band": "#1E293B",
        "bg-footer": "#1E283A",
        "bg-sidebar": "#202939",
        "bg-admin": "#202939",
        "accent-terracotta": "#C85228",
        "accent-terracotta-hover": "#B0431F",
        "text-primary": "#0F172A",
        "text-body": "#475569",
        "text-muted": "#64748B",
        "text-dark-band": "#E8C88A",
        "border-subtle": "#E5E7EB",
        "border-card": "#E5DFD5",
        "border-warm-placeholder": "#E5DFD5",
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        "glow-terracotta": "0 0 30px rgba(208, 82, 40, 0.25)",
        "glow-terracotta-soft": "0 0 20px rgba(208, 82, 40, 0.15)",
      },
      keyframes: {
        "fade-in-up": {
          "0%": { opacity: "0", transform: "translateY(20px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "fade-in": {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
      },
      animation: {
        "fade-in-up": "fade-in-up 0.6s ease-out forwards",
        "fade-in": "fade-in 0.5s ease-out forwards",
      },
    },
  },
  plugins: [],
};
export default config;
