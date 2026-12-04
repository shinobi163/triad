/** @type {import('tailwindcss').Config} */
// Wits' look: neo-brutalist. Warm paper, black outlines, one hard shadow,
// and one flat colour per game (src/theme.js).
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Space Grotesk"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['"Space Mono"', 'ui-monospace', 'monospace'],
      },
      colors: {
        ink: '#121212',
        paper: '#FBF7EF',
        card: '#FFFFFF',
        rule: '#121212',
        muted: '#4A4A4A',
        fire: '#C2410C',
        ok: '#2F7D3E',
        okbg: '#B9F0C2',
        trap: '#D9A520',
        bad: '#B3261E',
      },
      borderWidth: { 3: '3px', 2.5: '2.5px' },
      boxShadow: {
        hard: '4px 4px 0 #121212',
        'hard-sm': '2px 2px 0 #121212',
        'hard-lg': '6px 6px 0 #121212',
      },
      keyframes: {
        pop: { '0%': { transform: 'scale(1)' }, '50%': { transform: 'scale(1.08)' }, '100%': { transform: 'scale(1)' } },
        shake: { '0%,100%': { transform: 'translateX(0)' }, '25%': { transform: 'translateX(-4px)' }, '75%': { transform: 'translateX(4px)' } },
      },
      animation: {
        pop: 'pop 220ms ease-out',
        shake: 'shake 240ms ease-in-out',
      },
    },
  },
  plugins: [],
};
