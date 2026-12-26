/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: false,
  theme: {
    extend: {
      colors: {
        primary: '#2E1065',
        accent: '#E01C48',
        neutral: {
          50: '#F8F7FA',
          100: '#F3F1F6',
          200: '#E9E3EF',
          300: '#D4C7DD',
          400: '#A593B3',
          500: '#7A6A90',
          600: '#5A4B70',
          700: '#3E3250',
          800: '#2B223B',
          900: '#1C162A',
        },
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        display: ['Manrope', 'sans-serif'],
      },
      borderRadius: {
        xl: '12px',
        '2xl': '16px',
        '3xl': '20px',
      },
      boxShadow: {
        soft: '0 4px 20px -6px rgba(46, 16, 101, 0.10)',
        card: '0 8px 30px -10px rgba(46, 16, 101, 0.08)',
        accent: '0 8px 24px -6px rgba(224, 28, 72, 0.18)',
      },
      animation: {
        'fade-in': 'fadeIn 0.4s ease-out',
        'slide-up': 'slideUp 0.5s ease-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
    },
  },
  plugins: [],
}
