/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Bebas Neue"', 'sans-serif'],
        body: ['"DM Sans"', 'sans-serif'],
        mono: ['"DM Mono"', 'monospace'],
      },
      colors: {
        bg: '#080808',
        surface: '#111111',
        surfaceHi: '#1a1a1a',
        border: '#222222',
        accent: '#e8ff47',
        'accent-dark': '#b8cc1a',
        muted: '#666666',
        light: '#f0f0f0',
      },
    },
  },
  plugins: [],
}
