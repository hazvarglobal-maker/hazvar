/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './lib/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          950: '#020818',
          900: '#050B1F',
          800: '#071428',
          700: '#091C38',
          600: '#0A1A4A',
          500: '#0D2060',
        },
        blue: {
          electric: '#1E90FF',
          glow: '#2EA8FF',
          soft: '#60BBFF',
          pale: '#A8D8FF',
        },
      },
      fontFamily: {
        sans: ['var(--font-inter)', 'Inter', 'system-ui', 'sans-serif'],
        display: ['var(--font-outfit)', 'Outfit', 'system-ui', 'sans-serif'],
      },
      backgroundImage: {
        'gradient-navy': 'linear-gradient(135deg, #050B1F 0%, #0A1A4A 50%, #071428 100%)',
        'gradient-blue': 'linear-gradient(135deg, #1E90FF, #2EA8FF)',
        'gradient-card': 'linear-gradient(135deg, rgba(30,144,255,0.08) 0%, rgba(46,168,255,0.03) 100%)',
        'gradient-hero': 'radial-gradient(ellipse at 50% 0%, #0D2060 0%, #050B1F 70%)',
      },
      boxShadow: {
        'glow-sm': '0 0 10px rgba(30,144,255,0.3)',
        'glow': '0 0 20px rgba(30,144,255,0.4)',
        'glow-lg': '0 0 40px rgba(30,144,255,0.5)',
        'glow-xl': '0 0 60px rgba(30,144,255,0.6)',
        'card': '0 4px 24px rgba(0,0,0,0.4), 0 0 0 1px rgba(30,144,255,0.15)',
        'card-hover': '0 8px 40px rgba(0,0,0,0.5), 0 0 0 1px rgba(30,144,255,0.4), 0 0 20px rgba(30,144,255,0.2)',
      },
      animation: {
        'float': 'float 6s ease-in-out infinite',
        'pulse-glow': 'pulseGlow 2s ease-in-out infinite',
        'spin-slow': 'spin 20s linear infinite',
        'fade-in-up': 'fadeInUp 0.6s ease-out forwards',
        'slide-in-right': 'slideInRight 0.5s ease-out forwards',
        'gradient-shift': 'gradientShift 8s ease infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-20px)' },
        },
        pulseGlow: {
          '0%, 100%': { boxShadow: '0 0 20px rgba(30,144,255,0.4)' },
          '50%': { boxShadow: '0 0 40px rgba(30,144,255,0.8)' },
        },
        fadeInUp: {
          from: { opacity: '0', transform: 'translateY(30px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        slideInRight: {
          from: { opacity: '0', transform: 'translateX(30px)' },
          to: { opacity: '1', transform: 'translateX(0)' },
        },
        gradientShift: {
          '0%, 100%': { backgroundPosition: '0% 50%' },
          '50%': { backgroundPosition: '100% 50%' },
        },
      },
      backdropBlur: {
        xs: '2px',
      },
    },
  },
  plugins: [],
};
