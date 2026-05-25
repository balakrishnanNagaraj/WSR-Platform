import { useParams } from 'react-router-dom'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts'
import Sidebar from '../components/Sidebar'
import Topbar from '../components/Topbar'
import { useAuth } from '../context/AuthContext'
import { PROJECTS, getProjectEffortByWeek, getProjectHours } from '../mock/data'
import HoursBar from '../components/HoursBar'

export default function Analytics() {
  const { id: projectId } = useParams()
  const { getMembershipOn } = useAuth()
  const project = PROJECTS.find(p => p.id === projectId)

  if (!project) return <div className="p-8">Project not found.</div>

  const membership = getMembershipOn(project)
  const effortData = getProjectEffortByWeek(projectId)
  const used = getProjectHours(projectId)
  const remaining = project.totalHours - used
  const pct = Math.round((used / project.totalHours) * 100)

  const chartData = effortData.map(e => ({
    name: `W${e.weekNumber}`,
    weekly: e.totalHours,
    cumulative: e.cumulative,
  }))

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar activeProjectId={projectId} />
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Topbar breadcrumb={`${project.name} › Analytics`} projectRole={membership?.projectRole} />
        <main className="flex-1 overflow-y-auto p-5">
          <div className="mb-5">
            <h1 className="text-[15px] font-semibold text-gray-900">{project.name} — Analytics</h1>
            <p className="text-[11px] text-gray-500">{project.clientName}</p>
          </div>

          {/* Summary cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
            {[
              { label: 'Total planned', value: project.totalHours + ' hrs', color: '#7B2CBF' },
              { label: 'Hours used', value: used + ' hrs', color: '#075985' },
              { label: 'Remaining', value: remaining + ' hrs', color: remaining < 50 ? '#EF4444' : '#22C55E' },
              { label: 'Utilisation', value: pct + '%', color: pct > 90 ? '#EF4444' : pct > 70 ? '#F59E0B' : '#22C55E' },
            ].map(c => (
              <div key={c.label} className="bg-white rounded-xl border border-gray-200 p-4">
                <div className="text-[11px] text-gray-500 mb-1">{c.label}</div>
                <div className="text-[20px] font-semibold" style={{ color: c.color }}>{c.value}</div>
              </div>
            ))}
          </div>

          <div className="mb-4 bg-white rounded-xl border border-gray-200 p-4">
            <HoursBar used={used} total={project.totalHours} />
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="bg-white rounded-xl border border-gray-200 p-5">
              <h2 className="text-[12px] font-semibold text-gray-800 mb-4">Weekly hours</h2>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={chartData} margin={{ top: 0, right: 0, bottom: 0, left: -20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                  <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#9CA3AF' }} />
                  <YAxis tick={{ fontSize: 10, fill: '#9CA3AF' }} />
                  <Tooltip
                    contentStyle={{ fontSize: 11, borderRadius: 8, border: '1px solid #E2E8F0' }}
                    labelStyle={{ fontWeight: 600 }}
                  />
                  <Bar dataKey="weekly" fill="#7B2CBF" radius={[4, 4, 0, 0]} name="Weekly hrs" />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="bg-white rounded-xl border border-gray-200 p-5">
              <h2 className="text-[12px] font-semibold text-gray-800 mb-4">Cumulative hours</h2>
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={chartData} margin={{ top: 0, right: 0, bottom: 0, left: -20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                  <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#9CA3AF' }} />
                  <YAxis tick={{ fontSize: 10, fill: '#9CA3AF' }} />
                  <Tooltip
                    contentStyle={{ fontSize: 11, borderRadius: 8, border: '1px solid #E2E8F0' }}
                    labelStyle={{ fontWeight: 600 }}
                  />
                  <Line type="monotone" dataKey="cumulative" stroke="#7B2CBF" strokeWidth={2} dot={{ r: 3, fill: '#7B2CBF' }} name="Cumulative hrs" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}
