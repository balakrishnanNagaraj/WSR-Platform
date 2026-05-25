import { HEALTH_OPTIONS } from '../mock/data'

export default function HealthBadge({ status, size = 'sm' }) {
  const opt = HEALTH_OPTIONS.find(h => h.value === status) || HEALTH_OPTIONS[5]
  const px = size === 'xs' ? 'px-1.5 py-0.5 text-[9px]' : 'px-2 py-0.5 text-[11px]'
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full font-medium ${px}`}
      style={{ backgroundColor: opt.bg, color: opt.text }}
    >
      <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ backgroundColor: opt.color }} />
      {opt.label}
    </span>
  )
}
