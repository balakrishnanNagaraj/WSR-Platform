import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Eye } from 'lucide-react'
import Sidebar from '../components/Sidebar'
import Topbar from '../components/Topbar'
import { useAuth } from '../context/AuthContext'
import { PROJECTS, WEEKLY_UPDATES, CURRENT_WEEK, CURRENT_YEAR, getFridayOfWeek } from '../mock/data'

const STATUS_CONFIG = {
  submitted: { label: 'Submitted', bg: 'bg-green-100', text: 'text-green-700' },
  draft:     { label: 'Draft',     bg: 'bg-gray-100',  text: 'text-gray-600' },
  edit_req:  { label: 'Edit requested', bg: 'bg-amber-100', text: 'text-amber-700' },
}

export default function MyHistory() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [viewMode, setViewMode] = useState('member')
  const [yearFilter, setYearFilter] = useState(2026)
  const [projectFilter, setProjectFilter] = useState('all')
  const [search, setSearch] = useState('')

  const myUpdates = WEEKLY_UPDATES.filter(w => w.userId === user?.id)

  const enriched = myUpdates.map(w => {
    const project = PROJECTS.find(p => p.id === w.projectId)
    const isManager = project?.members.find(m => m.userId === user?.id)?.projectRole === 'MANAGER'
    const fridayDate = getFridayOfWeek(w.weekNumber, w.year)
    const status = w.isDraft ? 'draft' : w.editRequest ? 'edit_req' : 'submitted'
    return { ...w, project, isManager, fridayDate, status }
  })

  let filtered = enriched
  if (projectFilter !== 'all') filtered = filtered.filter(r => r.projectId === projectFilter)
  if (search) filtered = filtered.filter(r => r.project?.name.toLowerCase().includes(search.toLowerCase()))

  // If showing as manager, show only projects where user is manager
  if (viewMode === 'manager') {
    filtered = filtered.filter(r => r.isManager)
  }

  filtered.sort((a, b) => b.weekNumber - a.weekNumber)

  const userProjects = PROJECTS.filter(p => p.members.some(m => m.userId === user?.id))

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Topbar breadcrumb="My history" />
        <main className="flex-1 overflow-y-auto p-5">
          {/* Header + toggle */}
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-[15px] font-semibold text-gray-900">My history</h1>
            <div className="flex gap-1 bg-gray-100 rounded-lg p-1">
              {['member', 'manager'].map(mode => (
                <button
                  key={mode}
                  onClick={() => setViewMode(mode)}
                  className={`px-4 py-1.5 rounded-md text-[11px] font-medium capitalize transition-colors ${viewMode === mode ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                >
                  As {mode}
                </button>
              ))}
            </div>
          </div>

          {/* Filters */}
          <div className="flex flex-wrap items-center gap-2 mb-4">
            <select
              value={yearFilter}
              onChange={e => setYearFilter(Number(e.target.value))}
              className="text-[11px] border border-gray-200 rounded-lg px-2 py-1.5 bg-white focus:outline-none focus:ring-1 focus:ring-purple-300"
            >
              <option value={2026}>2026</option>
              <option value={2025}>2025</option>
            </select>
            <select
              value={projectFilter}
              onChange={e => setProjectFilter(e.target.value)}
              className="text-[11px] border border-gray-200 rounded-lg px-2 py-1.5 bg-white focus:outline-none focus:ring-1 focus:ring-purple-300"
            >
              <option value="all">All projects</option>
              {userProjects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
            <input
              type="text"
              placeholder="Search projects…"
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="text-[11px] border border-gray-200 rounded-lg px-3 py-1.5 bg-white focus:outline-none focus:ring-1 focus:ring-purple-300 w-44"
            />
          </div>

          {/* Table */}
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
            <table className="w-full text-[11px]">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  {['Project', 'Client', 'Week', 'Week date', 'Hrs submitted', 'Hrs approved', 'Status', 'Actions'].map(h => (
                    <th key={h} className="text-left px-4 py-2.5 text-[10px] font-semibold text-gray-500 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filtered.map(r => {
                  const s = STATUS_CONFIG[r.status] || STATUS_CONFIG.submitted
                  const approvedHours = r.hoursWorked // in real app, this might differ
                  const isCompleted = r.project && new Date(r.project.endDate) < new Date()
                  return (
                    <tr key={r.id} className={`hover:bg-gray-50 transition-colors ${isCompleted ? 'opacity-70' : ''}`}>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1.5">
                          <span className="font-medium text-gray-900">{r.project?.name}</span>
                          {isCompleted && (
                            <span className="text-[9px] font-semibold px-1.5 py-0.5 rounded-full bg-gray-100 text-gray-500">Completed</span>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-gray-600">{r.project?.clientName}</td>
                      <td className="px-4 py-3 text-gray-700 font-medium">Week {r.weekNumber}</td>
                      <td className="px-4 py-3 text-gray-500">{r.fridayDate}</td>
                      <td className="px-4 py-3 font-medium text-gray-900">{r.hoursWorked} hrs</td>
                      <td className="px-4 py-3 text-gray-600">
                        {approvedHours} hrs
                      </td>
                      <td className="px-4 py-3">
                        <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${s.bg} ${s.text}`}>
                          {s.label}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <button
                          onClick={() => navigate(`/projects/${r.projectId}/weekly-update`)}
                          className="flex items-center gap-1 px-2 py-1 text-[10px] text-gray-500 hover:text-purple-600 hover:bg-purple-50 rounded-lg transition-colors"
                        >
                          <Eye className="w-3 h-3" /> View
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
            {filtered.length === 0 && (
              <div className="text-center py-12 text-[12px] text-gray-400">No history found.</div>
            )}
          </div>
        </main>
      </div>
    </div>
  )
}
