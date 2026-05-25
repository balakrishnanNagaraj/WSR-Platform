import { useNavigate } from 'react-router-dom'
import { Download, AlertTriangle } from 'lucide-react'
import Sidebar from '../components/Sidebar'
import Topbar from '../components/Topbar'
import { useAuth } from '../context/AuthContext'
import HealthBadge from '../components/HealthBadge'

export default function ExportHub() {
  const { getVisibleProjects, isManagerOn } = useAuth()
  const navigate = useNavigate()

  const projects = getVisibleProjects().filter(p => isManagerOn(p))

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Topbar breadcrumb="WSR export" />
        <main className="flex-1 overflow-y-auto p-5">
          <h1 className="text-[15px] font-semibold text-gray-900 mb-1">WSR export</h1>
          <p className="text-[12px] text-gray-500 mb-5">Select a project to export or preview the client WSR.</p>
          {projects.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-gray-400">
              <AlertTriangle className="w-10 h-10 mb-3 text-amber-400" />
              <p className="text-[13px] font-medium">No projects with Manager access</p>
              <p className="text-[11px] mt-1">You need Manager role on a project to export WSRs.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-w-2xl">
              {projects.map(p => (
                <button
                  key={p.id}
                  onClick={() => navigate(`/projects/${p.id}/export`)}
                  className="text-left p-4 bg-white rounded-xl border border-gray-200 hover:border-purple-300 hover:shadow-md transition-all group"
                >
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <div className="font-semibold text-[13px] text-gray-900 group-hover:text-purple-700">{p.name}</div>
                      <div className="text-[11px] text-gray-500">{p.clientName}</div>
                    </div>
                    <HealthBadge status={p.healthStatus} size="xs" />
                  </div>
                  <div className="flex items-center gap-1.5 mt-3 text-[11px] text-purple-600">
                    <Download className="w-3.5 h-3.5" /> Export WSR
                  </div>
                </button>
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  )
}
