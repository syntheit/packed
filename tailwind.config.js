/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{js,jsx,ts,tsx}', './src/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        background: {
          dark: '#0a0a0a',
          card: '#1a1a1a',
          sheet: '#2a2a2a',
        },
        accent: '#3b82f6',
        muted: '#6b7280',
        danger: '#ef4444',
      },
    },
  },
  plugins: [],
};
