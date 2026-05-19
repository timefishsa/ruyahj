/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{vue,js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Cairo', 'IBM Plex Arabic', 'system-ui', 'sans-serif'],
      },
      colors: {
        bg: '#F7F8FA',
        royal: {
          DEFAULT: '#1E3A8A',
          50: '#EEF2FF',
          100: '#E0E7FF',
          500: '#1E3A8A',
          600: '#172E6E',
          700: '#0F1F4F',
        },
        gold: {
          DEFAULT: '#D4AF37',
          soft: '#E6C463',
          light: '#F5E6A8',
        },
        ink: {
          900: '#0F172A',
          700: '#334155',
          500: '#64748B',
          400: '#94A3B8',
          300: '#CBD5E1',
          200: '#E2E8F0',
          100: '#F1F5F9',
        },
      },
      boxShadow: {
        soft: '0 4px 20px -4px rgba(15, 23, 42, 0.06)',
        card: '0 8px 30px -8px rgba(15, 23, 42, 0.08)',
        float: '0 12px 40px -8px rgba(30, 58, 138, 0.18)',
        nav: '0 -4px 30px -4px rgba(15, 23, 42, 0.08)',
      },
      borderRadius: {
        '2xl': '1.25rem',
        '3xl': '1.75rem',
      },
    },
  },
  plugins: [],
}
