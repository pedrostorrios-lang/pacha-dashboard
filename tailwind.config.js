/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        accent: { DEFAULT: '#22c55e', orange: '#f97316' }
      }
    }
  },
  plugins: [],
}
