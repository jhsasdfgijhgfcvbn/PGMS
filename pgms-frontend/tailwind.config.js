/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        // ── Layered dark backgrounds ──────────────────────
        dark: {
          base: "#080810",
          card: "#0d0d1a",
          elevated: "#12121f",
          hover: "#17172a",
          border: "rgba(255,255,255,0.06)",
        },
        // ── Role accent colors ────────────────────────────
        owner: {
          DEFAULT: "#6366f1",
          light: "#818cf8",
          dark: "#4338ca",
          muted: "rgba(99,102,241,0.12)",
          glow: "rgba(99,102,241,0.25)",
        },
        warden: {
          DEFAULT: "#10b981",
          light: "#34d399",
          dark: "#059669",
          muted: "rgba(16,185,129,0.12)",
          glow: "rgba(16,185,129,0.25)",
        },
        tenant: {
          DEFAULT: "#8b5cf6",
          light: "#a78bfa",
          dark: "#7c3aed",
          muted: "rgba(139,92,246,0.12)",
          glow: "rgba(139,92,246,0.25)",
        },
        // ── Brand (indigo) ────────────────────────────────
        brand: {
          50: "#eef2ff",
          100: "#e0e7ff",
          200: "#c7d2fe",
          300: "#a5b4fc",
          400: "#818cf8",
          500: "#6366f1",
          600: "#4f46e5",
          700: "#4338ca",
          800: "#3730a3",
          900: "#312e81",
          950: "#1e1b4b",
        },
        // ── Surface (light mode) ──────────────────────────
        surface: {
          DEFAULT: "#ffffff",
          secondary: "#f8fafc",
          tertiary: "#f1f5f9",
        },
      },
      fontFamily: {
        sans: ["'Plus Jakarta Sans'", "system-ui", "sans-serif"],
        display: ["'Sora'", "system-ui", "sans-serif"],
        mono: ["'JetBrains Mono'", "monospace"],
      },
      boxShadow: {
        // Light
        card: "0 1px 2px rgba(0,0,0,0.04), 0 4px 12px rgba(0,0,0,0.06)",
        "card-hover": "0 8px 24px rgba(0,0,0,0.12), 0 2px 6px rgba(0,0,0,0.06)",
        "card-lift":
          "0 16px 40px rgba(0,0,0,0.16), 0 4px 12px rgba(0,0,0,0.08)",
        // Glows
        "glow-brand": "0 0 24px rgba(99,102,241,0.3)",
        "glow-owner": "0 0 20px rgba(99,102,241,0.25)",
        "glow-warden": "0 0 20px rgba(16,185,129,0.25)",
        "glow-tenant": "0 0 20px rgba(139,92,246,0.25)",
        // Dark mode
        "dark-card": "0 1px 2px rgba(0,0,0,0.4), 0 4px 16px rgba(0,0,0,0.3)",
        "dark-hover": "0 8px 32px rgba(0,0,0,0.5), 0 2px 8px rgba(0,0,0,0.3)",
        // Navigation
        "top-nav": "0 1px 0 rgba(255,255,255,0.05)",
        "bottom-nav":
          "0 -1px 0 rgba(255,255,255,0.05), 0 -4px 24px rgba(0,0,0,0.3)",
      },
      borderRadius: {
        xl: "0.875rem",
        "2xl": "1.25rem",
        "3xl": "1.75rem",
        "4xl": "2.5rem",
      },
      // ── Animations ────────────────────────────────────────
      animation: {
        "fade-in": "fadeIn 0.25s ease-out",
        "fade-out": "fadeOut 0.2s ease-in",
        "slide-up": "slideUp 0.35s cubic-bezier(0.16,1,0.3,1)",
        "slide-down": "slideDown 0.35s cubic-bezier(0.16,1,0.3,1)",
        "slide-in-right": "slideInRight 0.35s cubic-bezier(0.16,1,0.3,1)",
        "slide-in-left": "slideInLeft 0.35s cubic-bezier(0.16,1,0.3,1)",
        "scale-in": "scaleIn 0.2s cubic-bezier(0.16,1,0.3,1)",
        "scale-out": "scaleOut 0.15s ease-in",
        shimmer: "shimmer 1.8s ease-in-out infinite",
        "pulse-soft": "pulseSoft 2.5s ease-in-out infinite",
        "pulse-dot": "pulseDot 1.5s ease-in-out infinite",
        "bounce-subtle": "bounceSubtle 2s ease-in-out infinite",
        float: "float 3s ease-in-out infinite",
        "spin-slow": "spin 3s linear infinite",
        // Notification toast
        "toast-in": "toastIn 0.4s cubic-bezier(0.16,1,0.3,1)",
        "toast-out": "toastOut 0.3s cubic-bezier(0.4,0,1,1)",
        // Number count
        "count-up": "countUp 0.5s cubic-bezier(0.16,1,0.3,1)",
        // Page
        "page-in": "pageIn 0.3s cubic-bezier(0.16,1,0.3,1)",
      },
      keyframes: {
        fadeIn: { "0%": { opacity: "0" }, "100%": { opacity: "1" } },
        fadeOut: { "0%": { opacity: "1" }, "100%": { opacity: "0" } },
        slideUp: {
          "0%": { opacity: "0", transform: "translateY(12px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        slideDown: {
          "0%": { opacity: "0", transform: "translateY(-12px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        slideInRight: {
          "0%": { opacity: "0", transform: "translateX(100%)" },
          "100%": { opacity: "1", transform: "translateX(0)" },
        },
        slideInLeft: {
          "0%": { opacity: "0", transform: "translateX(-100%)" },
          "100%": { opacity: "1", transform: "translateX(0)" },
        },
        scaleIn: {
          "0%": { opacity: "0", transform: "scale(0.94)" },
          "100%": { opacity: "1", transform: "scale(1)" },
        },
        scaleOut: {
          "0%": { opacity: "1", transform: "scale(1)" },
          "100%": { opacity: "0", transform: "scale(0.94)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        pulseSoft: { "0%,100%": { opacity: "1" }, "50%": { opacity: "0.5" } },
        pulseDot: {
          "0%,100%": { transform: "scale(1)", opacity: "1" },
          "50%": { transform: "scale(1.4)", opacity: "0.7" },
        },
        bounceSubtle: {
          "0%,100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-3px)" },
        },
        float: {
          "0%,100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-6px)" },
        },
        toastIn: {
          "0%": { opacity: "0", transform: "translateX(100%) scale(0.9)" },
          "100%": { opacity: "1", transform: "translateX(0) scale(1)" },
        },
        toastOut: {
          "0%": { opacity: "1", transform: "translateX(0) scale(1)" },
          "100%": { opacity: "0", transform: "translateX(100%) scale(0.9)" },
        },
        countUp: {
          "0%": { opacity: "0", transform: "translateY(6px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        pageIn: {
          "0%": { opacity: "0", transform: "translateY(8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
      transitionTimingFunction: {
        spring: "cubic-bezier(0.16, 1, 0.3, 1)",
        bounce: "cubic-bezier(0.34, 1.56, 0.64, 1)",
      },
      backgroundImage: {
        // Mesh gradients for login
        "mesh-owner":
          "radial-gradient(at 20% 20%, rgba(99,102,241,0.3) 0, transparent 50%), radial-gradient(at 80% 80%, rgba(79,70,229,0.2) 0, transparent 50%), radial-gradient(at 50% 50%, rgba(139,92,246,0.1) 0, transparent 70%)",
        "mesh-warden":
          "radial-gradient(at 20% 20%, rgba(16,185,129,0.3) 0, transparent 50%), radial-gradient(at 80% 80%, rgba(5,150,105,0.2) 0, transparent 50%)",
        "mesh-tenant":
          "radial-gradient(at 20% 20%, rgba(139,92,246,0.3) 0, transparent 50%), radial-gradient(at 80% 80%, rgba(124,58,237,0.2) 0, transparent 50%)",
        // Glass gradient
        "glass-light":
          "linear-gradient(135deg, rgba(255,255,255,0.9), rgba(255,255,255,0.6))",
        "glass-dark":
          "linear-gradient(135deg, rgba(255,255,255,0.05), rgba(255,255,255,0.02))",
        // Gradient card
        "gradient-owner": "linear-gradient(135deg, #6366f1, #818cf8)",
        "gradient-warden": "linear-gradient(135deg, #10b981, #34d399)",
        "gradient-tenant": "linear-gradient(135deg, #8b5cf6, #a78bfa)",
      },
    },
  },
  plugins: [],
  safelist: [
    // Role colors
    "text-owner",
    "bg-owner",
    "bg-owner/10",
    "border-owner",
    "text-warden",
    "bg-warden",
    "bg-warden/10",
    "border-warden",
    "text-tenant",
    "bg-tenant",
    "bg-tenant/10",
    "border-tenant",
    // Status colors
    "bg-blue-600",
    "bg-green-600",
    "bg-red-600",
    "bg-yellow-500",
    "bg-purple-600",
    "bg-indigo-600",
    "bg-orange-500",
    "bg-emerald-600",
    "text-blue-600",
    "text-green-600",
    "text-red-600",
    "text-yellow-600",
    "text-purple-600",
    "text-indigo-600",
    "text-orange-500",
    "text-emerald-600",
    "bg-blue-50",
    "bg-green-50",
    "bg-red-50",
    "bg-yellow-50",
    "bg-purple-50",
    "bg-indigo-50",
    "bg-orange-50",
    "bg-emerald-50",
    // Dark variants
    "dark:bg-blue-900/30",
    "dark:bg-emerald-900/30",
    "dark:bg-red-900/30",
    "dark:text-blue-400",
    "dark:text-emerald-400",
    "dark:text-red-400",
  ],
};
