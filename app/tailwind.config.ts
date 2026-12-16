import type { Config } from "tailwindcss";

export default {
  darkMode: "class",
  content: [
    "./renderer/index.html",
    "./renderer/**/*.{ts,tsx}",
    "./shared/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: "#15130f",
        paper: "#e9e2d0",
        paper2: "#ded4bd",
        spine: "#7c2d1a",
        spine2: "#a8412a",
        gold: "#c99a3c",
        shelf: "#3a2a1c",
        muted: "#6b6152",
        line: "#c7bca4",
        ok: "#3f6b3a",
        wip: "#b5852a",
        off: "#8a4030",
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      fontFamily: {
        serif: ['"Iowan Old Style"', '"Palatino Linotype"', "Georgia", "serif"],
        sans: ["Inter", "system-ui", "sans-serif"],
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
        "fade-in": {
          from: { opacity: "0", transform: "translateY(4px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        "flip-next": {
          from: { transform: "rotateY(0deg)" },
          to: { transform: "rotateY(-176deg)" },
        },
        "flip-prev": {
          from: { transform: "rotateY(-176deg)" },
          to: { transform: "rotateY(0deg)" },
        },
        "flip-shade": {
          from: { opacity: "0" },
          "45%": { opacity: "0.38" },
          to: { opacity: "0" },
        },
        "page-out-next": {
          from: { transform: "translateX(0)" },
          to: { transform: "translateX(-103%)" },
        },
        "page-out-prev": {
          from: { transform: "translateX(0)" },
          to: { transform: "translateX(103%)" },
        },
        "route-in": {
          from: { opacity: "0", transform: "translateY(10px) scale(0.995)" },
          to: { opacity: "1", transform: "translateY(0) scale(1)" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        "fade-in": "fade-in 0.2s ease-out",
        "flip-next": "flip-next 0.8s cubic-bezier(0.42, 0, 0.35, 1) forwards",
        "flip-prev": "flip-prev 0.8s cubic-bezier(0.42, 0, 0.35, 1) forwards",
        "flip-shade": "flip-shade 0.8s cubic-bezier(0.42, 0, 0.35, 1) forwards",
        "page-out-next": "page-out-next 0.43s cubic-bezier(0.4, 0, 0.2, 1) forwards",
        "page-out-prev": "page-out-prev 0.43s cubic-bezier(0.4, 0, 0.2, 1) forwards",
        "route-in": "route-in 0.26s cubic-bezier(0.33, 0, 0.2, 1) both",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
} satisfies Config;