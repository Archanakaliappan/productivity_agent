/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ["class"],
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        work: "#3b82f6",
        personal: "#10b981",
        side_hustle: "#8b5cf6",
        study: "#f59e0b",
        health: "#ec4899",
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
      animation: {
        'steam': 'steam 3s infinite ease-out',
        'steam-2': 'steam 3.5s infinite ease-out 1s',
        'steam-3': 'steam 3.2s infinite ease-out 2s',
        'float': 'float 4s ease-in-out infinite',
        'float-slow': 'float 6s ease-in-out infinite',
        'breathe': 'breathe 5s ease-in-out infinite',
        'blink': 'blink 5s infinite',
        'write': 'write 0.6s ease-in-out infinite alternate',
        'flicker': 'flicker 6s infinite pointer-events-none',
        'star-twinkle': 'starTwinkle 4s ease-in-out infinite',
        'text-float': 'textFloat 8s ease-in-out infinite',
        'bird-fly': 'birdFly 25s linear infinite',
        'bird-fly-delayed': 'birdFly 35s linear infinite 15s',
        'wing-flap': 'wingFlap 0.4s alternate infinite ease-in-out',
        'squirrel-peek': 'squirrelPeek 15s ease-in-out infinite',
        'mist-drift': 'mistDrift 40s linear infinite',
        'particle-float': 'particleFloat 12s ease-in-out infinite',
      },
      keyframes: {
        steam: {
          '0%': { transform: 'translateY(0) scale(1)', opacity: '0' },
          '20%': { opacity: '0.6' },
          '100%': { transform: 'translateY(-30px) scale(1.5)', opacity: '0' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        breathe: {
          '0%, 100%': { transform: 'scale(1)' },
          '50%': { transform: 'scale(1.02)' },
        },
        blink: {
          '0%, 96%, 98%': { transform: 'scaleY(1)' },
          '97%': { transform: 'scaleY(0.1)' },
        },
        write: {
          '0%': { transform: 'rotate(0deg) translateX(0)' },
          '100%': { transform: 'rotate(-5deg) translateX(-2px)' },
        },
        flicker: {
          '0%, 100%': { opacity: '0.8' },
          '50%': { opacity: '0.5' },
          '20%': { opacity: '0.9' },
          '80%': { opacity: '0.6' },
        },
        starTwinkle: {
          '0%, 100%': { opacity: '0.3', transform: 'scale(0.8)' },
          '50%': { opacity: '1', transform: 'scale(1.2)' },
        },
        textFloat: {
          '0%, 100%': { transform: 'translateY(0) rotate(-1deg)' },
          '50%': { transform: 'translateY(-5px) rotate(1deg)' },
        },
        birdFly: {
          '0%': { transform: 'translateX(-10vw) translateY(5vh) scale(0.6)' },
          '100%': { transform: 'translateX(110vw) translateY(-15vh) scale(0.6)' },
        },
        wingFlap: {
          '0%': { transform: 'rotate(5deg)' },
          '100%': { transform: 'rotate(-25deg)' },
        },
        squirrelPeek: {
          '0%, 80%, 100%': { transform: 'translateY(30px) rotate(20deg)', opacity: '0' },
          '85%': { transform: 'translateY(0) rotate(0)', opacity: '1' },
          '95%': { transform: 'translateY(0) rotate(0)', opacity: '1' },
        },
        mistDrift: {
          '0%': { transform: 'translateX(-100vw)', opacity: '0' },
          '20%': { opacity: '0.5' },
          '80%': { opacity: '0.5' },
          '100%': { transform: 'translateX(100vw)', opacity: '0' },
        },
        particleFloat: {
          '0%, 100%': { transform: 'translateY(0) translateX(0)', opacity: '0' },
          '25%': { opacity: '0.6' },
          '50%': { transform: 'translateY(-20vh) translateX(10vw)', opacity: '0.2' },
          '75%': { opacity: '0.6' },
        }
      }
    },
  },
  plugins: [require("tailwindcss-animate")],
}
