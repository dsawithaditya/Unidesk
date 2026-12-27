/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./app.js",
    "./unidesk-3d.js"
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Geist', 'system-ui', 'sans-serif'],
        display: ['Bricolage Grotesque', 'Geist', 'system-ui', 'sans-serif'],
        mono: ['Geist Mono', 'ui-monospace', 'monospace'],
        hand: ['Caveat', 'cursive']
      },
      colors: {
        bg: '#f0f0ee',
        card: '#ffffff',
        lime: '#c4f041',
        cyan: '#9fc5d6',
        coral: '#f78c56',
        sage: '#a7bfa7',
        apricot: '#f4c07a',
        ink: '#0d0d0d'
      }
    }
  },
  safelist: [
    'bg-amber-400/15', 'text-amber-300', 'border-amber-400/25', 'border-amber-400/40', 'bg-amber-400/20',
    'bg-[#a3ff12]/15', 'text-[#a3ff12]', 'border-[#a3ff12]/30', 'border-[#a3ff12]/25', 'bg-[#a3ff12]/20',
    'bg-[#c4f041]', 'text-[#0d0d0d]', 'bg-[#9fc5d6]', 'bg-[#f78c56]', 'bg-[#a7bfa7]', 'bg-[#f4c07a]',
    'bg-emerald-400/15', 'text-emerald-300', 'border-emerald-400/25',
    'bg-rose-400/15', 'text-rose-300', 'border-rose-400/25',
    'bg-white/10', 'text-gray-300', 'text-gray-400', 'border-white/10',
    'sla-normal', 'sla-warning', 'sla-breached'
  ],
  plugins: []
};
