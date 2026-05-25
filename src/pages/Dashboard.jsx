import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Briefcase, Clock, TrendingUp, AlertTriangle, LayoutGrid, List, Plus, ChevronRight } from 'lucide-react'
import Sidebar from '../components/Sidebar'
import Topbar from '../components/Topbar'
import ProjectCard from '../components/ProjectCard'
import HealthBadge from '../components/HealthBadge'
import TagPill from '../components/TagPill'
import HoursBar from '../components/HoursBar'
import { AvatarStack } from '../components/Avatar'
import { useAuth } from '../context/AuthContext'
import { PROJECTS, HEALTH_OPTIONS, getProjectHours } from '../mock/data'

const TAG_LIST = [...new Set(PROJECTS.flatMap(p => p.tags))]

function MetricCard({ label, value, sub, color, icon: Icon }) {
  return (
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
      <div className="h-0.5 w-full" style={{ backgroundColor: color }} />
      <div className="p-4 flex items-center gap-3">
        <div className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0" style={{ backgroundColor: color + '18' }}>
          <Icon className="w-4.5 h-4.5" style={{ color, width: 18, height: 18 }} />
        </div>
        <div>
          <div className="text-[20px] font-semibold text-gray-900 leading-none">{value}</div>
          <div className="text-[11px] text-gray-500 mt-0.5">{label}</div>
          {sub && <div className="text-[10px] text-gray-400 mt-0.5">{sub}</div>}
        </div>
      </div>
    </div>
  )
}

export default function Dashboard() {
  const { user, getVisibleProjects, isManagerOn } = useAuth()
  const navigate = useNavigate()
  const isAdmin = user?.systemRole === 'ADMIN'

  const [filter, setFilter] = useState('all')
  const [tagFilter, setTagFilter] = useState([])
  const [viewMode, setViewMode] = useState('card')
  // search functionality stored in state
  const [search, setSearch] = useState('')

  const allVisible = getVisibleProjects()

  let filtered = allVisible
  if (filter === 'mine') filtered = filtered.filter(p => isManagerOn(p))
  if (filter === 'at_risk') filtered = filtered.filter(p => ['AT_RISK', 'CRITICAL', 'MINOR_ISSUES', 'OFF_TRACK'].includes(p.healthStatus))
    // filter by using
  if (tagFilter.length > 0) filtered = filtered.filter(p => tagFilter.some(t => p.tags.includes(t)))
  if (search.trim()) {
    const query = search.trim().toLowerCase()
    filtered = filtered.filter(p =>
      [
        p.name,
        p.clientName,
        p.leadName,
        p.healthStatus,
        ...(p.tags || []),
        ...(p.members || []).map(m => m.name),
      ]
        .filter(Boolean)
        .some(value => value.toLowerCase().includes(query))
    )
  }

  const totalHours = PROJECTS.reduce((s, p) => s + p.totalHours, 0)
  const usedHours = PROJECTS.reduce((s, p) => s + getProjectHours(p.id), 0)
  const atRisk = PROJECTS.filter(p => ['AT_RISK', 'CRITICAL'].includes(p.healthStatus)).length

  const toggleTag = (tag) => setTagFilter(prev => prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag])

  const FILTERS = [
    { key: 'all', label: 'All projects' },
    { key: 'mine', label: 'My projects' },
    { key: 'at_risk', label: 'At risk' },
  ]

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* passing for searching */}
        <Topbar breadcrumb="projects" onSearch={setSearch} />
        <main className="flex-1 overflow-y-auto p-5">

          {/* Metrics — admin only */}
          {isAdmin && (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
              <MetricCard label="Active projects" value={PROJECTS.length} color="#7B2CBF" icon={Briefcase}
                sub={`${PROJECTS.filter(p => p.healthStatus !== 'NOT_STARTED').length} in progress`} />
              <MetricCard label="Total hours planned" value={totalHours.toLocaleString()} color="#22C55E" icon={Clock}
                sub="Across all projects" />
              <MetricCard label="Hours utilised" value={usedHours.toLocaleString()} color="#075985" icon={TrendingUp}
                sub={`${Math.round((usedHours / totalHours) * 100)}% consumed`} />
              <MetricCard label="At risk" value={atRisk} color="#F59E0B" icon={AlertTriangle}
                sub={atRisk > 0 ? 'Needs attention' : 'All clear'} />
            </div>
          )}

          {/* Filter bar */}
          {isAdmin && (
            <div className="flex flex-wrap items-center gap-2 mb-4">
              <div className="flex gap-1">
                {FILTERS.map(f => (
                  <button
                    key={f.key}
                    onClick={() => setFilter(f.key)}
                    className={`px-3 py-1.5 rounded-lg text-[11px] font-medium transition-colors ${
                      filter === f.key
                        ? 'text-white'
                        : 'bg-white border border-gray-200 text-gray-600 hover:border-gray-300'
                    }`}
                    style={filter === f.key ? { backgroundColor: '#7B2CBF' } : {}}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
              <div className="flex gap-1 flex-wrap">
                {TAG_LIST.map(t => (
                  <button
                    key={t}
                    onClick={() => toggleTag(t)}
                    className={`transition-all ${tagFilter.includes(t) ? 'ring-2 ring-offset-1 ring-purple-400' : ''}`}
                  >
                    <TagPill tag={t} size="xs" />
                  </button>
                ))}
              </div>
              <div className="ml-auto flex items-center gap-2">
                <div className="flex border border-gray-200 rounded-lg overflow-hidden bg-white">
                  <button
                    onClick={() => setViewMode('card')}
                    className={`px-2.5 py-1.5 transition-colors ${viewMode === 'card' ? 'bg-gray-100 text-gray-800' : 'text-gray-400 hover:text-gray-600'}`}
                  >
                    <LayoutGrid className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => setViewMode('table')}
                    className={`px-2.5 py-1.5 transition-colors ${viewMode === 'table' ? 'bg-gray-100 text-gray-800' : 'text-gray-400 hover:text-gray-600'}`}
                  >
                    <List className="w-3.5 h-3.5" />
                  </button>
                </div>
                <button
                  className="flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-medium text-white rounded-lg transition-colors hover:opacity-90"
                  style={{ backgroundColor: '#7B2CBF' }}
                >
                  <Plus className="w-3.5 h-3.5" /> New project
                </button>
              </div>
            </div>
          )}

          {/* Content */}
          {viewMode === 'card' || !isAdmin ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {filtered.map(p => <ProjectCard key={p.id} project={p} />)}
              {filtered.length === 0 && (
                <div className="col-span-full text-center py-16 text-gray-400 text-[12px]">No projects match current filters.</div>
              )}
            </div>
          ) : (
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
              <table className="w-full text-[11px]">
                <thead className="bg-gray-50 border-b border-gray-100">
                  <tr>
                    {['Project', 'Client', 'Tags', 'Health', 'Members', 'Hours', 'Due date'].map(h => (
                      <th key={h} className="text-left px-4 py-2.5 text-[10px] font-semibold text-gray-500 uppercase tracking-wider">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {filtered.map(p => {
                    const used = getProjectHours(p.id)
                    return (
                      <tr
                        key={p.id}
                        className="hover:bg-gray-50 cursor-pointer transition-colors"
                        onClick={() => navigate(`/projects/${p.id}/weekly-update`)}
                      >
                        <td className="px-4 py-3 font-medium text-gray-900">{p.name}</td>
                        <td className="px-4 py-3 text-gray-600">{p.clientName}</td>
                        <td className="px-4 py-3">
                          <div className="flex flex-wrap gap-1">
                            {p.tags.map(t => <TagPill key={t} tag={t} size="xs" />)}
                          </div>
                        </td>
                        <td className="px-4 py-3"><HealthBadge status={p.healthStatus} size="xs" /></td>
                        <td className="px-4 py-3"><AvatarStack members={p.members} max={3} size={20} /></td>
                        <td className="px-4 py-3">
                          <div className="w-24">
                            <div className="text-[10px] text-gray-500 mb-1">{used}/{p.totalHours}</div>
                            <HoursBar used={used} total={p.totalHours} />
                          </div>
                        </td>
                        <td className="px-4 py-3 text-gray-500">
                          {new Date(p.endDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </main>
      </div>
    </div>
  )
}
