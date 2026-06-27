/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        mono: ['"JetBrains Mono"', '"Fira Code"', 'monospace'],
        sans: ['Inter', 'sans-serif'],
      },
      colors: {
        // Monochrome palette — the only accent allowed in UI
        bg:       '#0a0a0a',
        surface:  '#111111',
        card:     '#1a1a1a',
        border:   '#282828',
        muted:    '#888888',
        dim:      '#444444',
        // Functional
        correct:  '#ffffff',
        wrong:    '#ff4444',
      },
      animation: {
        'blink':  'blink 1s step-end infinite',
        'shake':  'shake 200ms ease-in-out',
        'pop':    'pop 180ms cubic-bezier(.36,1.6,.6,1)',
        'unlock': 'unlock 600ms ease-out',
        'ring':   'ring 1.5s ease-out infinite',
      },
      keyframes: {
        blink:  { '0%,100%': { opacity: 1 }, '50%': { opacity: 0 } },
        shake:  { '0%,100%': { transform: 'translateX(0)' }, '25%': { transform: 'translateX(-4px)' }, '75%': { transform: 'translateX(4px)' } },
        pop:    { '0%': { transform: 'scale(0.8)', opacity: 0 }, '100%': { transform: 'scale(1)', opacity: 1 } },
        unlock: { '0%': { transform: 'scale(0) translateY(20px)', opacity: 0 }, '60%': { transform: 'scale(1.1) translateY(-4px)', opacity: 1 }, '100%': { transform: 'scale(1) translateY(0)', opacity: 1 } },
        ring:   { '0%': { boxShadow: '0 0 0 2px rgba(255,255,255,0.6)' }, '100%': { boxShadow: '0 0 0 9px rgba(255,255,255,0)' } },
      },
    },
  },
  plugins: [],
}
