/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        bw: {
          bg: '#080D14',
          surface: '#101923',
          elevated: '#172330',
          border: 'rgba(255, 255, 255, 0.08)',
          'border-light': 'rgba(0, 0, 0, 0.08)',
          primary: '#10B981',
          'primary-hover': '#059669',
          'primary-muted': 'rgba(16, 185, 129, 0.15)',
          secondary: '#38BDF8',
          'secondary-hover': '#0284C7',
          text: '#F8FAFC',
          muted: '#94A3B8',
          subtle: '#64748B',
        },
        aqi: {
          good: '#10B981',
          satisfactory: '#84CC16',
          moderate: '#EAB308',
          poor: '#F97316',
          verypoor: '#EF4444',
          severe: '#7F1D1D',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      boxShadow: {
        'glow-primary': '0 0 25px -5px rgba(16, 185, 129, 0.25)',
        'glow-secondary': '0 0 25px -5px rgba(56, 189, 248, 0.25)',
        'card': '0 4px 20px -2px rgba(0, 0, 0, 0.5)',
      }
    },
  },
  plugins: [],
}
