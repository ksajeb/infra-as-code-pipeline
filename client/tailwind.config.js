/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: { DEFAULT: '#FC8019', dark: '#E26F0C', soft: '#FFF3E8' },
        ink: '#282C3F',
      },
      fontFamily: { sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'] },
      boxShadow: { card: '0 2px 14px rgba(40,44,63,.08)' },
    },
  },
  plugins: [],
};
