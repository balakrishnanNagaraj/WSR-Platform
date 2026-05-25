export default function Avatar({ initials, color, size = 22, className = '' }) {
  return (
    <span
      className={`inline-flex items-center justify-center rounded-full text-white font-semibold border-2 border-white flex-shrink-0 ${className}`}
      style={{ width: size, height: size, fontSize: size * 0.38, backgroundColor: color || '#7B2CBF' }}
    >
      {initials}
    </span>
  )
}

export function AvatarStack({ members, max = 4, size = 22 }) {
  const shown = members.slice(0, max)
  const extra = members.length - max
  return (
    <div className="flex items-center">
      {shown.map((m, i) => (
        <Avatar
          key={m.userId || m.id || i}
          initials={m.initials}
          color={m.avatarColor}
          size={size}
          className={i > 0 ? '-ml-1' : ''}
        />
      ))}
      {extra > 0 && (
        <span
          className="inline-flex items-center justify-center rounded-full border-2 border-white bg-gray-200 text-gray-600 font-semibold -ml-1"
          style={{ width: size, height: size, fontSize: size * 0.35 }}
        >
          +{extra}
        </span>
      )}
    </div>
  )
}
