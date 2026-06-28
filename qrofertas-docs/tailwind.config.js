/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,css}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Bebas Neue"', 'sans-serif'],
        body: ['"Nunito"', 'sans-serif'],
      },
      colors: {
        nd: {
          green:  '#009639',
          blue:   '#004B87',
          red:    '#C8102E',
          orange: '#F47920',
        },
      },
    },
  },
  plugins: [],
}
