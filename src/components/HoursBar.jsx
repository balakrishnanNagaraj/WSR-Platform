export default function HoursBar({ used, total, className = '' }) {
  const pct = total > 0 ? Math.min((used / total) * 100, 100) : 0
  const color = pct > 90 ? '#EF4444' : pct > 70 ? '#F59E0B' : '#22C55E'
  return (
    <div className={`w-full bg-gray-100 rounded-full overflow-hidden ${className}`} style={{ height: 5 }}>
      <div className="h-full rounded-full transition-all duration-300" style={{ width: `${pct}%`, backgroundColor: color }} />
    </div>
  )
}
