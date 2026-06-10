/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          950: '#06080C',
          900: '#0C1017',
          800: '#121826'
        },
        line: 'rgba(255,255,255,0.07)',
        lined: 'rgba(255,255,255,0.12)',
        paper: '#F0F3F8',
        fog: { DEFAULT: '#7E8798', dark: '#4A5263' },
        gold: { DEFAULT: '#E8C268', dim: 'rgba(232,194,104,0.14)' },
        mint: '#4ADE9D',
        coral: '#FF6B5E'
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'system-ui', 'sans-serif'],
        body: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'monospace']
      },
      borderRadius: {
        card: '18px',
        well: '12px'
      }
    }
  },
  plugins: []
};
