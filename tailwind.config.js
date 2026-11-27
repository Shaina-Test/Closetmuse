/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        canvas: '#FAF9F6',
        ink: '#18181B',
        sage: {
          50: '#F4F6F1',
          100: '#E6EBDF',
          200: '#CBD6BE',
          300: '#A7B896',
          400: '#85996F',
          500: '#6B8055',
          600: '#556645',
          700: '#445237',
          800: '#37422D',
          900: '#2C3526',
        },
        terracotta: {
          50: '#FBF3EF',
          100: '#F6E4DA',
          200: '#ECC6B4',
          300: '#E0A685',
          400: '#D2855F',
          500: '#C06A40',
          600: '#A55432',
          700: '#86422A',
          800: '#6B3523',
          900: '#542B1E',
        },
        neutral: {
          DEFAULT: '#71717A',
        },
      },
      fontFamily: {
        display: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"Inter"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 1px 2px rgba(24,24,27,0.04), 0 4px 16px rgba(24,24,27,0.06)',
        card: '0 1px 3px rgba(24,24,27,0.05), 0 8px 24px rgba(24,24,27,0.08)',
        lift: '0 10px 40px rgba(24,24,27,0.12)',
      },
      borderRadius: {
        xl: '0.875rem',
        '2xl': '1.25rem',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0', transform: 'translateY(6px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        scaleIn: {
          '0%': { opacity: '0', transform: 'scale(0.97)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-1000px 0' },
          '100%': { backgroundPosition: '1000px 0' },
        },
      },
      animation: {
        fadeIn: 'fadeIn 0.4s ease-out both',
        scaleIn: 'scaleIn 0.25s ease-out both',
        shimmer: 'shimmer 2s linear infinite',
      },
    },
  },
  plugins: [],
};
