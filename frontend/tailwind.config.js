export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: { sans: ['system-ui', 'sans-serif'] },
      colors: {
        dark: {
          bg: '#10151e', surface: '#161d28', card: '#19212e',
          border: '#303c4e', hover: '#233044', muted: '#383B52'
        },
        light: {
          bg: '#f7f9fc', surface: '#FFFFFF', card: '#FFFFFF',
          border: '#dce3ed', hover: '#edf2f9', muted: '#D1D4E3'
        },
        primary: { 50: '#EFF6FF', 100: '#DBEAFE', 400: '#60A5FA', 500: '#255ac6', 600: '#1e489e' },
        danger:  { 400: '#F87171', 500: '#b32839' },
        success: { 400: '#4ADE80', 500: '#22C55E' },
        warning: { 400: '#FBBF24', 500: '#F59E0B' }
      },
    }
  },
  plugins: []
}
