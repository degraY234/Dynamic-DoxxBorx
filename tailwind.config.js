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
        island: {
          dark: '#000000',
          glass: 'rgba(15, 15, 18, 0.85)',
          border: 'rgba(255, 255, 255, 0.12)',
          accent: '#0A84FF',
          green: '#30D158',
          orange: '#FF9F0A',
          red: '#FF453A',
          purple: '#BF5AF2',
        }
      },
      boxShadow: {
        'island': '0 20px 40px -15px rgba(0, 0, 0, 0.7), 0 0 1px 1px rgba(255, 255, 255, 0.1) inset',
        'island-glow': '0 0 35px -5px rgba(10, 132, 255, 0.3), 0 20px 40px -15px rgba(0, 0, 0, 0.8)',
        'island-cyber': '0 0 25px rgba(0, 255, 204, 0.4), 0 0 50px rgba(255, 0, 128, 0.2)',
      },
      keyframes: {
        pulseGlow: {
          '0%, 100%': { opacity: '0.4' },
          '50%': { opacity: '0.8' },
        },
        waveform: {
          '0%, 100%': { height: '4px' },
          '50%': { height: '16px' },
        }
      },
      animation: {
        'pulse-glow': 'pulseGlow 2.5s ease-in-out infinite',
      }
    },
  },
  plugins: [],
}
