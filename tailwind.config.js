/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        sage: '#B0C0BD',
        mint: '#C1ECCC',
        taupe: '#79716F',
        midgray: '#A6A6A8',
        charcoal: '#3E3A37',
        offwhite: '#F7F7F7',
      },
    },
  },
  plugins: [],
}
