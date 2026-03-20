/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{vue,js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        bg:      '#0F0A1E',
        surface: '#1A1030',
        primary: '#EB1C79',
        violet:  '#3B189B',
        success: '#22C55E',
        warning: '#F59E0B',
        accent:  '#F472B6',
        'text-base': '#F0EEF8',
        muted:   '#94A3B8',
      },
      fontFamily: {
        sans: ['Work Sans', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
