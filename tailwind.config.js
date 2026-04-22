/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,jsx,ts,tsx}',
    './components/**/*.{js,jsx,ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        bg: '#0b0d12',
        panel: '#12151c',
        panel2: '#191d26',
        border: '#232834',
        muted: '#8a91a0',
        text: '#e7eaf0',
        accent: '#7c5cff',
        accent2: '#9b87ff',
        success: '#2dd4a4',
        danger: '#ef4a5a',
        warn: '#f3b94a',
      },
    },
  },
  plugins: [],
};
