/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        gov: {
          blue: '#0d47a1',
          navy: '#1a237e',
          light: '#e8eaf6',
          accent: '#ff9800',
          green: '#2e7d32',
        }
      }
    },
  },
  plugins: [],
}
