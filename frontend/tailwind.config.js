/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Instrument Sans"', 'system-ui', 'sans-serif'],
        display: ['"Anton"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      colors: {
        ink: '#18191c',
        maroon: {
          50: '#fdf4f5',
          100: '#f9e4e7',
          200: '#f0c4ca',
          300: '#e29aa4',
          500: '#a62639',
          600: '#8b1e2b',
          700: '#6b0f1a',
          800: '#520a13',
          900: '#3a050c',
          950: '#240307',
        },
        gold: {
          50: '#fbf8ee',
          100: '#f5ecd0',
          200: '#ebd89e',
          300: '#dfc16b',
          400: '#cfa538',
          500: '#b8860b',
          600: '#9a6e06',
          700: '#7a5504',
        },
        ivory: {
          50: '#faf8f5',
          100: '#f3efe8',
          200: '#e4dfd5',
          300: '#d4cdc0',
        },
      },
    },
  },
  plugins: [],
};
