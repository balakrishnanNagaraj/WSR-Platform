import { NavLink, useNavigate, useLocation } from 'react-router-dom'
import { LayoutDashboard, FileText, Download, History, CheckSquare, Users, BarChart2, Database, Settings, LogOut, Zap, ChevronRight } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { HEALTH_OPTIONS, TASKS } from '../mock/data'

const NAV_MAIN = [
  { to: '/dashboard',    icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/weekly-update', icon: FileText,        label: 'Weekly update' },
  { to: '/export-hub',   icon: Download,         label: 'WSR export' },
  { to: '/my-history',   icon: History,          label: 'My history' },
]

const NAV_ADMIN = [
  { to: '/projects-hub', icon: Database, label: 'Projects Hub' },
  { to: '/settings',     icon: Settings, label: 'Settings' },
]

function HealthDot({ status }) {
  const opt = HEALTH_OPTIONS.find(h => h.value === status) || HEALTH_OPTIONS[5]
  return <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: opt.color }} />
}

function NavItem({ to, icon: Icon, label, badge }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        `flex items-center gap-2.5 px-3 py-2 rounded-lg text-[12px] font-medium transition-colors relative group ${
          isActive
            ? 'text-white'
            : 'text-[rgba(255,255,255,0.55)] hover:text-white hover:bg-[rgba(255,255,255,0.07)]'
        }`
      }
      style={({ isActive }) => isActive ? { backgroundColor: 'rgba(123,44,191,0.4)' } : {}}
    >
      {({ isActive }) => (
        <>
          <Icon className="w-4 h-4 flex-shrink-0" style={{ color: isActive ? '#C084FC' : undefined }} />
          <span className="flex-1 truncate">{label}</span>
          {badge != null && badge > 0 && (
            <span className="w-4 h-4 rounded-full bg-red-500 text-white text-[9px] font-bold flex items-center justify-center">
              {badge}
            </span>
          )}
        </>
      )}
    </NavLink>
  )
}

export default function Sidebar({ activeProjectId }) {
  const { user, logout, getVisibleProjects } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const projects = getVisibleProjects()
  const currentProject = projects.find(p => p.id === activeProjectId)

  const blockedCount = TASKS.filter(t =>
    t.status === 'BLOCKED' && !t.isPersonal && currentProject && t.projectId === currentProject?.id
  ).length

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  return (
    <aside
      className="w-56 flex-shrink-0 flex flex-col h-screen overflow-hidden"
      style={{ backgroundColor: '#12002A' }}
    >
      {/* Logo */}
      <div className="px-4 pt-5 pb-4">
        <div className="flex items-center gap-2.5">
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
            style={{ background: 'linear-gradient(135deg, #7B2CBF, #A855F7)' }}
          >
            <Zap className="w-4 h-4 text-white" />
          </div>
          <div>
            <div className="text-[13px] font-semibold text-white leading-none">WSR Platform</div>
            <div className="text-[9px] italic leading-none mt-0.5" style={{ color: 'rgba(255,255,255,0.35)' }}>
              weekly pulse of every project
            </div>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-2 pb-2 space-y-4">
        {/* Main nav */}
        <div>
          <div className="px-2 mb-1.5 text-[9px] uppercase tracking-[0.8px] font-semibold" style={{ color: 'rgba(255,255,255,0.3)' }}>
            Main
          </div>
          <nav className="space-y-0.5">
            {NAV_MAIN.map(item => (
              <NavItem key={item.to} {...item} />
            ))}
          </nav>
        </div>

        {/* Projects shortcuts */}
        {projects.length > 0 && (
          <div>
            <div className="px-2 mb-1.5 text-[9px] uppercase tracking-[0.8px] font-semibold" style={{ color: 'rgba(255,255,255,0.3)' }}>
              Projects
            </div>
            <nav className="space-y-0.5">
              {projects.map(p => (
                <button
                  key={p.id}
                  onClick={() => navigate(`/projects/${p.id}/weekly-update`)}
                  className={`w-full flex items-center gap-2 px-3 py-1.5 rounded-lg text-[11px] transition-colors text-left ${
                    activeProjectId === p.id
                      ? 'text-white'
                      : 'text-[rgba(255,255,255,0.55)] hover:text-white hover:bg-[rgba(255,255,255,0.07)]'
                  }`}
                  style={activeProjectId === p.id ? { backgroundColor: 'rgba(123,44,191,0.25)' } : {}}
                >
                  <HealthDot status={p.healthStatus} />
                  <span className="truncate flex-1">{p.name}</span>
                </button>
              ))}
            </nav>
          </div>
        )}

        {/* Project sub-pages */}
        {currentProject && (
          <div>
            <div className="px-2 mb-1.5 text-[9px] uppercase tracking-[0.8px] font-semibold" style={{ color: 'rgba(255,255,255,0.3)' }}>
              {currentProject.name.length > 18 ? currentProject.name.slice(0, 18) + '…' : currentProject.name}
            </div>
            <nav className="space-y-0.5">
              <NavItem to={`/projects/${currentProject.id}/tasks`}    icon={CheckSquare} label="Tasks" badge={blockedCount} />
              <NavItem to={`/projects/${currentProject.id}/settings`} icon={Users}       label="Team" />
              <NavItem to={`/projects/${currentProject.id}/analytics`} icon={BarChart2}   label="Analytics" />
            </nav>
          </div>
        )}

        {/* Admin section */}
        {user?.systemRole === 'ADMIN' && (
          <div>
            <div className="px-2 mb-1.5 text-[9px] uppercase tracking-[0.8px] font-semibold" style={{ color: 'rgba(255,255,255,0.3)' }}>
              Admin
            </div>
            <nav className="space-y-0.5">
              {NAV_ADMIN.map(item => (
                <NavItem key={item.to} {...item} />
              ))}
            </nav>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="px-3 py-3 border-t" style={{ borderColor: 'rgba(255,255,255,0.08)' }}>
        <div className="flex items-center gap-2">
          <div
            className="w-7 h-7 rounded-full flex items-center justify-center text-white text-[10px] font-bold flex-shrink-0"
            style={{ background: 'linear-gradient(135deg, #7B2CBF, #A855F7)' }}
          >
            {user?.initials}
          </div>
          <div className="flex-1 min-w-0">
            {/* regex for the name pattern */}
            <div className="text-[11px] font-medium text-white truncate">{user?.name?.replace(/\+/g, ' ')}</div>
            <div className="text-[9px]" style={{ color: 'rgba(255,255,255,0.4)' }}>{user?.systemRole}</div>
          </div>
          <button
            onClick={handleLogout}
            className="p-1 rounded hover:bg-[rgba(255,255,255,0.1)] transition-colors"
            title="Log out"
          >
            <LogOut className="w-3.5 h-3.5" style={{ color: 'rgba(255,255,255,0.5)' }} />
          </button>
        </div>
      </div>
    </aside>
  )
}
