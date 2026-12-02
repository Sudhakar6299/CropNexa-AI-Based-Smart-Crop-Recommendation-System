/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        agri: {
          primary: '#237A4B',
          forest: '#164B35',
          leaf: '#68A96B',
          bg: '#F5F8F2',
          card: '#FFFFFF',
          text: '#243329',
          muted: '#68766B',
          water: '#3186C8',
          rain: '#55A9D6',
          soil: '#A8794F',
          amber: '#E6A23C',
          red: '#D9534F',
          border: '#E4EAE2',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 3px 0 rgba(22, 75, 53, 0.05), 0 1px 2px -1px rgba(22, 75, 53, 0.04)',
        elevated: '0 8px 24px -4px rgba(22, 75, 53, 0.08), 0 2px 6px -1px rgba(22, 75, 53, 0.04)',
      },
    },
  },
  plugins: [],
};
