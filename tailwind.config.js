/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          950: '#f7fbfa',
          900: '#ffffff',
          800: '#eef6f5',
          700: '#dceae8',
          600: '#c5d8d5',
        },
        brand: {
          300: '#0f817d',
          400: '#008f8c',
          500: '#00a5a5',
          600: '#007d7b',
        },
        coral: {
          300: '#ff9b9e',
          400: '#ff7279',
          500: '#ef525c',
          600: '#d83d49',
        },
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['Sora', 'Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      animation: {
        'spin-slow': 'spin 24s linear infinite',
        'spin-slower': 'spin 40s linear infinite reverse',
        'pulse-glow': 'pulseGlow 5s ease-in-out infinite',
        float: 'float 7s ease-in-out infinite',
      },
      keyframes: {
        pulseGlow: {
          '0%, 100%': { opacity: '0.55', transform: 'scale(1)' },
          '50%': { opacity: '1', transform: 'scale(1.06)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-14px)' },
        },
      },
    },
  },
  plugins: [],
};
