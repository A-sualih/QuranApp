/** @type {import('tailwindcss').Config} */
module.exports = {
  // NOTE: Update this to include the paths to all of your component files.
  content: ["./App.{js,jsx,ts,tsx}", "./src/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        'quran-sepia': {
          'bg': '#f4ecd8',
          'text': '#5b4636',
          'accent': '#a8947b',
        },
        'tajweed': {
          'ghunnah': '#2196F3',
          'ikhfa': '#9c27b0',
          'qalqalah': '#f44336',
          'idgham': '#4caf50',
          'iqlab': '#00bcd4',
          'madd': '#ff9800',
        }
      },
      fontFamily: {
        'amiri': ['Amiri'],
      }
    },
  },
  plugins: [],
}
