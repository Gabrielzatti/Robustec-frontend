/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{vue,js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: { brand: { primary:'#1b3526', accent:'#f58220', highlight:'#da471f', secondary:'#7dad46' } },
      fontFamily: { fira: ['"Fira Sans"', 'ui-sans-serif', 'system-ui', 'sans-serif'] },
      boxShadow: { soft: '0 10px 30px rgba(0,0,0,0.08)' },
      borderRadius: { '2xl': '1rem' }
    },
  }, plugins: [],
}
