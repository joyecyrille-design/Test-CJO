export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          50: '#f8f9fb',
          100: '#f0f2f7',
          200: '#e1e5ee',
          300: '#c2cce6',
          400: '#a3b3da',
          500: '#7a8bc7',
          600: '#5a6fab',
          700: '#3d4a7a',
          800: '#2d3555',
          900: '#1a1f2e',
        },
        slate: {
          50: '#f8fafc',
          900: '#0f172a',
        },
        gold: '#d4af37',
        accent: '#00d4ff',
      },
      fontFamily: {
        serif: ['Playfair Display', 'serif'],
        mono: ['Courier New', 'monospace'],
      },
    },
  },
  plugins: [],
};
