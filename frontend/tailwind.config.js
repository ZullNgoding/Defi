/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
    "./public/index.html"
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: "#0d59f2",
        "background-light": "#f5f6f8",
        "background-dark": "#101622",
        "card-dark": "#182234",
        "border-dark": "#222f49",
        "accent-green": "#0bda5e"
      },
      fontFamily: {
        display: ["Manrope", "sans-serif"]
      },
    },
  },
  plugins: [],
}

