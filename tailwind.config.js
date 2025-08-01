/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        'game-bg': '#1a1a2e',
        'primary': '#e94560',
        'secondary': '#16213e',
        'accent': '#0f3460',
        'text-light': '#f0f0f0',
        'text-dark': '#a0a0a0',
      },
      fontFamily: {
        'press-start': ['"Press Start 2P"', 'cursive'],
        'sans': ['"Roboto"', 'sans-serif'],
      },
      animation: {
        'fade-in-up': 'fadeInUp 1s ease-out forwards',
        'pulse-glow': 'pulseGlow 2.5s infinite ease-in-out',
        'subtle-bob': 'subtleBob 3s infinite ease-in-out',
      },
      keyframes: {
        fadeInUp: {
          '0%': { opacity: '0', transform: 'translateY(30px) scale(0.98)' },
          '100%': { opacity: '1', transform: 'translateY(0) scale(1)' },
        },
        pulseGlow: {
          '0%, 100%': { boxShadow: '0 0 15px 5px rgba(233, 69, 96, 0.4)' },
          '50%': { boxShadow: '0 0 25px 10px rgba(233, 69, 96, 0.7)' },
        },
        subtleBob: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-8px)' },
        }
      },
    },
  },
  plugins: [],
};