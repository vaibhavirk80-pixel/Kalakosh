/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        midnight: '#0B0B1A',
        midnightLight: '#14142B',
        saffron: '#FF9F1C',
        terracotta: '#E2725B',
        peacock: '#0FA3B1',
        ivory: '#F5F0E6',
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        glow: '0 0 30px rgba(255, 159, 28, 0.18)',
        tealGlow: '0 0 25px rgba(15, 163, 177, 0.2)',
      },
    },
  },
  plugins: [],
};