/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: ['./index.html', './app.js'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#eef5fc',
          100: '#d8e8f8',
          200: '#b5d3f2',
          300: '#82b5e8',
          400: '#4990db',
          500: '#2472c8',
          600: '#0056a8',
          700: '#004484',
          800: '#00376b',
          900: '#002a54',
          950: '#001b38',
        },
      },
      fontFamily: {
        sans: ['system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
