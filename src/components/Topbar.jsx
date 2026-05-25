import { Search, Bell } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useState } from 'react'

const ROLE_LABELS = {
  ADMIN: 'ADMIN',
  LEAD: 'LEAD',
  DEVELOPER: 'DEV',
}
// adding the on search for searchbar
export default function Topbar({ breadcrumb, projectRole, onSearch }) {
  const { user } = useAuth()
  const [hasNotif] = useState(true)

  if (!user) return null

  const systemBadge = ROLE_LABELS[user.systemRole] || user.systemRole
  // updating the name using regex
  const displayName = (user.name || '')
    .replace(/\s*\+\s*/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

  return (
    <header className="h-14 bg-white border-b border-gray-100 flex items-center px-5 gap-4 flex-shrink-0 z-10">
      {/* Breadcrumb */}
      <div className="flex-1 min-w-0">
        <span className="text-[12px] text-gray-500 truncate">{breadcrumb}</span>
      </div>

      {/* Search */}
      <div className="relative w-52 hidden md:block">
        <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
        <input
          type="text"
          placeholder="Search…"
          // adding the below line for typing input
          onChange={e => onSearch?.(e.target.value)}

          className="w-full pl-8 pr-3 py-1.5 text-[11px] bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-purple-300 focus:border-purple-300"
        />
      </div>

      {/* Bell */}
      <button className="relative p-1.5 text-gray-500 hover:text-gray-700 rounded-lg hover:bg-gray-50">
        <Bell className="w-4 h-4" />
        {hasNotif && (
          <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-red-500" />
        )}
      </button>

      {/* User chip */}
      <div className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-lg px-2 py-1">
        <span
          className="w-7 h-7 rounded-full flex items-center justify-center text-white text-[10px] font-bold flex-shrink-0"
          style={{ background: 'linear-gradient(135deg, #7B2CBF, #A855F7)' }}
        >
          {user.initials}
        </span>
        <span className="text-[11px] font-medium text-gray-800 hidden sm:block">{displayName}</span>
        <span className="text-[9px] font-semibold px-1.5 py-0.5 rounded-full bg-[#F3E8FF] text-[#7B2CBF] border border-[#C084FC]">
          {systemBadge}
        </span>
        {projectRole && projectRole !== 'VISIBILITY' && (
          <span className="text-[9px] font-semibold px-1.5 py-0.5 rounded-full bg-green-100 text-green-700 border border-green-300">
            {projectRole === 'MANAGER' ? 'Manager' : 'Member'}
          </span>
        )}
      </div>
    </header>
  )
}
