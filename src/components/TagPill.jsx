const TAG_COLORS = {
  '#FreshMart':   { bg: '#DCFCE7', text: '#166534', border: '#86EFAC' },
  '#Migration':   { bg: '#DBEAFE', text: '#1E40AF', border: '#93C5FD' },
  '#StyleUnion':  { bg: '#CCFBF1', text: '#065F46', border: '#5EEAD4' },
  '#FinTech':     { bg: '#FEF3C7', text: '#92400E', border: '#FCD34D' },
  '#DataProject': { bg: '#EDE9FE', text: '#5B21B6', border: '#C4B5FD' },
  '#RetailCo':    { bg: '#FFE4E6', text: '#9F1239', border: '#FCA5A5' },
}

function hashColor(str) {
  let h = 0
  for (let i = 0; i < str.length; i++) h = str.charCodeAt(i) + ((h << 5) - h)
  const hue = Math.abs(h) % 360
  return { bg: `hsl(${hue},60%,93%)`, text: `hsl(${hue},60%,30%)`, border: `hsl(${hue},60%,70%)` }
}

export default function TagPill({ tag, size = 'sm' }) {
  const c = TAG_COLORS[tag] || hashColor(tag)
  const px = size === 'xs' ? 'px-1.5 py-0.5 text-[9px]' : 'px-2 py-0.5 text-[10px]'
  return (
    <span
      className={`inline-flex items-center rounded-full font-medium border ${px}`}
      style={{ backgroundColor: c.bg, color: c.text, borderColor: c.border }}
    >
      {tag}
    </span>
  )
}
