/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/main/resources/templates/**/*.html'],
  theme: {
    extend: {
      colors: {
        bg: '#0A0912',
        'bg-2': '#12101C',
        surface: '#12101C',
        raised: '#1A1727',
        line: '#2A2640',
        ink: '#EEEBF5',
        'ink-2': '#A39FB8',
        'ink-3': '#6E6A85',
        accent: '#9D7BFF',
        'accent-hover': '#B79CFF',
        'on-accent': '#0A0912',
        ok: '#5EE1D1',
        err: '#D9705F',
      },
      fontFamily: {
        display: ['"Space Grotesk"', '"Inter Tight"', 'system-ui', 'sans-serif'],
        sans: ['"Inter Tight"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      maxWidth: {
        container: '1440px',
        prose: '68ch',
      },
      fontSize: {
        hero: ['clamp(2.5rem, 6.4vw, 4.5rem)', { lineHeight: '1.02', letterSpacing: '-0.025em' }],
      },
      borderRadius: {
        DEFAULT: '8px',
        card: '8px',
      },
      transitionTimingFunction: {
        out: 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
      transitionDuration: {
        DEFAULT: '150ms',
      },
    },
  },
  plugins: [],
};
