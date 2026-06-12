export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: { sans: ['Inter', 'system-ui', 'sans-serif'] },
      colors: {
        dark: {
          bg: '#0F1117', surface: '#1A1D27', card: '#20232F',
          border: '#2A2D3E', hover: '#2E3244', muted: '#383B52'
        },
        light: {
          bg: '#F4F5F9', surface: '#FFFFFF', card: '#FFFFFF',
          border: '#E2E4EE', hover: '#F0F1F8', muted: '#D1D4E3'
        },
        primary: { 50: '#EFF6FF', 100: '#DBEAFE', 400: '#60A5FA', 500: '#3B82F6', 600: '#2563EB' },
        danger:  { 400: '#F87171', 500: '#EF4444' },
        success: { 400: '#4ADE80', 500: '#22C55E' },
        warning: { 400: '#FBBF24', 500: '#F59E0B' }
      },
      animation: {
        'fade-in':  'fadeIn 0.25s ease forwards',
        'slide-up': 'slideUp 0.3s ease forwards',
        'scale-in': 'scaleIn 0.2s ease forwards'
      },
      keyframes: {
        fadeIn:  { from: { opacity: '0' }, to: { opacity: '1' } },
        slideUp: { from: { opacity: '0', transform: 'translateY(12px)' }, to: { opacity: '1', transform: 'translateY(0)' } },
        scaleIn: { from: { opacity: '0', transform: 'scale(0.95)' }, to: { opacity: '1', transform: 'scale(1)' } }
      }
    }
  },
  plugins: []
}
