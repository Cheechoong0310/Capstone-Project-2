/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        'steer-red': '#e30613',
        'steer-red-hover': '#b3000e',
        'steer-dark': '#121212',
        'steer-darker': '#0A0A0A',
        'steer-gray': '#1A1A1A',
        'steer-light': '#E0E0E0',
      },
      fontFamily: {
        sans: ['var(--font-sans)', 'sans-serif'],
        display: ['var(--font-display)', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
