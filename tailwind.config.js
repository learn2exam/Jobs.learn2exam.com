/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: [
    "./*.html",
    "./app.js",
    "./assets/js/**/*.js"
  ],
  theme: {
    extend: {
      fontFamily: {
        poppins: ['Poppins', 'sans-serif']
      },
      colors: {
        primary: '#2563eb',
        secondary: '#0f172a',
        success: '#22c55e',
        danger: '#ef4444',
        warning: '#f59e0b'
      },
      boxShadow: {
        card: '0 10px 30px rgba(0,0,0,.08)'
      }
    }
  },
  plugins: []
};
