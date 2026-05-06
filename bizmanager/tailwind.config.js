/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Sora', 'sans-serif'],
        mono: ['DM Mono', 'monospace'],
      },
      colors: {
        brand: {
          50:  '#E1F5EE',
          100: '#9FE1CB',
          200: '#5DCAA5',
          400: '#1D9E75',
          600: '#0F6E56',
          800: '#085041',
          900: '#04342C',
        },
        danger: {
          50:  '#FAECE7',
          400: '#D85A30',
          600: '#993C1D',
        },
        warn: {
          50:  '#FAEEDA',
          400: '#BA7517',
          600: '#854F0B',
        },
      },
    },
  },
  plugins: [],
}
