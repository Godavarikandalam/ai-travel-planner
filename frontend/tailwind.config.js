/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        sand: '#F6EFE3',
        'sand-dark': '#EAE0CC',
        ink: '#201C16',
        teal: '#0F3D3E',
        'teal-light': '#1B5C5D',
        terracotta: '#D97757',
        gold: '#C9A227',
      },
      fontFamily: {
        display: ['var(--font-fraunces)', 'serif'],
        body: ['var(--font-inter)', 'sans-serif'],
        mono: ['var(--font-plex-mono)', 'monospace'],
      },
      backgroundImage: {
        perforation:
          'repeating-linear-gradient(to bottom, transparent 0, transparent 6px, #20180000 6px)',
      },
    },
  },
  plugins: [],
};
