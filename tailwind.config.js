/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    // Custom screens — adds `xs` for tiny phones (≤360px) and `3xl` for ultrawide.
    // Tailwind defaults: sm 640 / md 768 / lg 1024 / xl 1280 / 2xl 1536.
    screens: {
      xs: '380px',
      sm: '640px',
      md: '768px',
      lg: '1024px',
      xl: '1280px',
      '2xl': '1536px',
      '3xl': '1920px',
      // Orientation + capability queries
      tall: { raw: '(min-height: 800px)' },
      short: { raw: '(max-height: 640px)' },
      touch: { raw: '(hover: none) and (pointer: coarse)' },
      mouse: { raw: '(hover: hover) and (pointer: fine)' },
    },
    extend: {
      fontFamily: {
        display: ['"Baloo Bhai 2"', 'Poppins', 'sans-serif'],
        sans: ['Inter', 'Poppins', 'system-ui', 'sans-serif'],
        poppins: ['Poppins', 'sans-serif'],
      },
      colors: {
        neon: {
          purple: '#a855f7',
          pink: '#ec4899',
          orange: '#fb923c',
          blue: '#38bdf8',
          green: '#22c55e',
        },
        ink: {
          950: '#08020f',
          900: '#0f0820',
          800: '#1a0f33',
        },
      },
      backgroundImage: {
        'desi-grad': 'linear-gradient(135deg, #a855f7 0%, #ec4899 40%, #fb923c 100%)',
        'cyber-grad': 'linear-gradient(135deg, #38bdf8 0%, #a855f7 100%)',
        'noir': 'radial-gradient(ellipse at top, rgba(168,85,247,0.25), transparent 60%), radial-gradient(ellipse at bottom, rgba(251,146,60,0.18), transparent 55%), #08020f',
      },
      boxShadow: {
        glow: '0 0 24px rgba(168,85,247,0.55), 0 0 60px rgba(236,72,153,0.25)',
        'glow-blue': '0 0 24px rgba(56,189,248,0.55)',
        'glow-orange': '0 0 24px rgba(251,146,60,0.55)',
        card: '0 10px 40px -10px rgba(168,85,247,0.4)',
      },
      animation: {
        'float': 'float 6s ease-in-out infinite',
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'shimmer': 'shimmer 2.5s linear infinite',
        'wiggle': 'wiggle 0.6s ease-in-out infinite',
        'gradient': 'gradient 8s ease infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-12px)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        wiggle: {
          '0%, 100%': { transform: 'rotate(-3deg)' },
          '50%': { transform: 'rotate(3deg)' },
        },
        gradient: {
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
