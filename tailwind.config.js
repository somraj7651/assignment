/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,jsx}',
    './components/**/*.{js,jsx}',
  ],
  theme: {
    extend: {
      colors: {
        ink: '#1B2430',
        inkmuted: '#2A3645',
        parchment: '#F7F4EC',
        parchmentdark: '#EEE8D9',
        brass: '#B8862E',
        brasslight: '#D4A646',
        forest: '#3F5D4B',
        slate: '#5B6472',
        crimson: '#A23B3B',
      },
      fontFamily: {
        display: ['var(--font-display)', 'serif'],
        body: ['var(--font-body)', 'sans-serif'],
        mono: ['var(--font-mono)', 'monospace'],
      },
      boxShadow: {
        ledger: '0 1px 0 0 rgba(27,36,48,0.08)',
      },
    },
  },
  plugins: [],
};
