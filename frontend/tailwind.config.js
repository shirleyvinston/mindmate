/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50:  '#f0effd',
          100: '#e1dffb',
          200: '#c3bff7',
          300: '#a59ef3',
          400: '#8780ef',
          500: '#7F77DD',
          600: '#534AB7',
          700: '#3d3791',
          800: '#28256b',
          900: '#141245',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
