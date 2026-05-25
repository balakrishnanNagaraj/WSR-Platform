import { useState,useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus } from 'lucide-react'
import Sidebar from '../components/Sidebar'
import Topbar from '../components/Topbar'
import HealthBadge from '../components/HealthBadge'
import TagPill from '../components/TagPill'
import HoursBar from '../components/HoursBar'
import { AvatarStack } from '../components/Avatar'
import { useAuth } from '../context/AuthContext'
import { PROJECTS, WEEKLY_EFFORT, HEALTH_OPTIONS, CURRENT_WEEK, CURRENT_YEAR, getLatestWeeks, getProjectHours } from '../mock/data'
import api from 'ryuu.js'
const HEALTH_COLORS = {
  ON_TRACK: '#22C55E', AT_RISK: '#F59E0B', MINOR_ISSUES: '#F97316',
  CRITICAL: '#EF4444', OFF_TRACK: '#991B1B', NOT_STARTED: '#9CA3AF',
}

const normalizeName = (name = '') =>
  name
    .replace(/\s*\+\s*/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

 const getDomoClient = () => domo || (typeof window !== 'undefined' ? window.domo : null)
  // DB UI Mapping in the table
 const mapDbProjectToUiProject = (project = {}) => {
  const content = project.content || project
  const leadName = normalizeName(content.Lead_name) || 'Lead User'
  const healthStatus = content.Health_status || 'ON_TRACK'
  const projectId = content.project_id || project.id || `p${Date.now()}`

  const initials = leadName
    .split(' ')
    .filter(Boolean)
    .map(part => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  return {
    id: projectId,
    name: content.Project_name || 'New project',
    clientName: content.Client_name || 'New client',
    healthStatus,
    startDate: content.Start_date || new Date().toISOString().slice(0, 10),
    endDate: content.End_date || new Date().toISOString().slice(0, 10),
    totalHours: Number(content.Total_hours) || 0,
    leadName,
    members: [
      {
        userId: content.Lead_user_id || 'u0',
        name: leadName,
        initials,
        avatarColor: '#7B2CBF',
        projectRole: 'MANAGER'
      }
    ],
    tags: content.Tags ? JSON.parse(content.Tags) : ['New project'],
    visibilityMembers: [],
    healthStatusLabel: HEALTH_OPTIONS.find(h => h.value === healthStatus)?.label || healthStatus,
    createdAt: content.Created_at || project.createdOn || new Date().toISOString()
  }
}
// Component 
export default function ProjectsHub() {
  const { user } = useAuth()
  const navigate = useNavigate()


  const [yearFilter, setYearFilter] = useState(CURRENT_YEAR)
  const [healthFilter, setHealthFilter] = useState('all')
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [projectsData, setProjectsData] = useState(PROJECTS)
  const [projectName, setProjectName] = useState('')
  const [clientName, setClientName] = useState('')
  const [healthStatus, setHealthStatus] = useState('ON_TRACK')
  const [leadName, setLeadName] = useState(normalizeName(user?.name))
  const [totalHours, setTotalHours] = useState(80)
  const [startDate, setStartDate] = useState(new Date().toISOString().slice(0, 10))
  const [endDate, setEndDate] = useState(new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10))
const [saveStatus, setSaveStatus] = useState('') 
  const [search, setSearch] = useState('')
  // form data stored in state
const [formData, setFormData] = useState({
  projectName: '',
  clientName: '',
  leadName: normalizeName(user?.name),
  healthStatus: 'ON_TRACK',
  startDate: new Date().toISOString().slice(0, 10),
  endDate: new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10),
  totalHours: 80
})
const [refreshTrigger, setRefreshTrigger] = useState(0)


   useEffect(() => {
    let ignore = false

    async function loadSavedProjects() {
      const domoClient = getDomoClient()
      if (!domoClient?.get) return

      try {
        const savedProjects = await domoClient.get(
          '/domo/datastores/v1/collections/project_details/documents/'
        )

        if (ignore || !Array.isArray(savedProjects)) return

        const appDbProjects = savedProjects.map(mapDbProjectToUiProject)

        setProjectsData(prev => {
          const existingIds = new Set(appDbProjects.map(p => p.id))
          const mockOnly = prev.filter(p => !existingIds.has(p.id))
          return [...appDbProjects, ...mockOnly]
        })

      } catch (error) {
        console.error('Error loading projects:', error)
      }
    }

    loadSavedProjects()
    return () => { ignore = true }
  }, [refreshTrigger])

  if (user?.systemRole !== 'ADMIN') {
    return (
      <div className="flex h-screen bg-gray-50">
        <Sidebar />
        <div className="flex-1 flex items-center justify-center text-gray-500 text-[12px]">Admin access required.</div>
      </div>
    )
  }

// Handle input changes
function handleChange(e) {
  const { name, value } = e.target

  setFormData(prev => ({
    ...prev,
    [name]:
      name === 'leadName'
        ? normalizeName(value)
        : value
  }))
}

const handleCreateProject = async (e) => {
  e.preventDefault()

  // Inline validation
  if (!formData.projectName.trim()) {
    setSaveStatus('error:Project name is required')
    return
  }
  if (!formData.clientName.trim()) {
    setSaveStatus('error:Client name is required')
    return
  }

  setSaveStatus('saving')

  try {
    const normalizedLeadName = normalizeName(formData.leadName || user?.name) || 'Lead User'

    const initials = normalizedLeadName
      .split(' ')
      .filter(Boolean)
      .map(part => part[0])
      .join('')
      .slice(0, 2)
      .toUpperCase()

    const projectId = `p${Date.now()}`

    const newProject = {
      id: projectId,
      name: formData.projectName || 'New project',
      clientName: formData.clientName || 'New client',
      healthStatus: formData.healthStatus,
      startDate: formData.startDate,
      endDate: formData.endDate,
      totalHours: Number(formData.totalHours),
      leadName: normalizedLeadName,
      members: [
        {
          userId: user?.id || 'u0',
          name: normalizedLeadName,
          initials,               
          avatarColor: '#7B2CBF',
          projectRole: 'MANAGER'
        }
      ],
      tags: ['New project'],
      visibilityMembers: [],
      healthStatusLabel: HEALTH_OPTIONS.find(h => h.value === formData.healthStatus)?.label || formData.healthStatus,
      createdAt: new Date().toISOString()
    }

    //  DB object for Domo AppDB
    const dbProject = {
      project_id: projectId,
      Project_name: newProject.name,
      Client_name: newProject.clientName,
      Lead_name: normalizedLeadName,
      Health_status: newProject.healthStatus,
      Start_date: newProject.startDate,
      End_date: newProject.endDate,
      Total_hours: Number(formData.totalHours),
      Lead_user_id: user?.id || 'u0',
      Created_at: newProject.createdAt
    }

    //  — save to Domo AppDB
    
      const response = await api.post(
        '/domo/datastores/v1/collections/project_details/documents/',
        { content: dbProject }   // 
      )
      console.log('Saved to AppDB:', response)
    

    // update table UI
    setProjectsData(prev => [ ...prev, newProject])

    setSaveStatus('success')

    // reset using formData, close form after delay
    
      // setShowCreateForm(false)
      // setSaveStatus('')

    setRefreshTrigger(prev => prev + 1) 

setShowCreateForm(false)
setSaveStatus('')
setFormData({projectName: '',
        clientName: '',
        leadName: normalizeName(user?.name),
        healthStatus: 'ON_TRACK',
        startDate: new Date().toISOString().slice(0, 10),
        endDate: new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10),
        totalHours: 80 })

  } catch (error) {
    console.error('Error saving project:', error)
    setSaveStatus('error:Failed to save project')
  }
}
  const weeks = getLatestWeeks(8)
  const effortMap = {}
  WEEKLY_EFFORT.forEach(e => {
    if (!effortMap[e.projectId]) 
      effortMap[e.projectId] = {}
    effortMap[e.projectId][e.weekNumber] = e
  })

  let projects = projectsData
  if (healthFilter !== 'all') projects = projects.filter(p => p.healthStatus === healthFilter)
  if (search.trim()) {
    const query = search.trim().toLowerCase()
    projects = projects.filter(p =>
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

  // Frozen column widths
  const COL_PROJECT = 200
  const COL_CLIENT = 120
  const COL_HEALTH = 110
  const FROZEN_WIDTH = COL_PROJECT + COL_CLIENT + COL_HEALTH

  const getWeekFriday = (wn) => {
    const e = WEEKLY_EFFORT.find(e => e.weekNumber === wn)
    return e?.fridayDate?.slice(0, 5) || `W${wn}`
  }

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Topbar breadcrumb="Projects Hub" onSearch={setSearch} />
        <main className="flex-1 overflow-hidden flex flex-col p-5">
          {/* Header */}
          <div className="flex items-center justify-between mb-4 flex-shrink-0">
            <div>
              <h1 className="text-[15px] font-semibold text-gray-900">Projects Hub</h1>
              <p className="text-[11px] text-gray-500">Full portfolio · all members · weekly effort timeline</p>
            </div>
           {/* Yearly updation */}
            <div className="flex items-center gap-2">
              <select
                value={yearFilter}
                onChange={e => setYearFilter(Number(e.target.value))}
                className="text-[11px] border border-gray-200 rounded-lg px-2 py-1.5 bg-white focus:outline-none focus:ring-1 focus:ring-purple-300"
              >
                <option value={2026}>2026</option>
                <option value={2025}>2025</option>
              </select>
              {/* Health status */}
              <select
                value={healthFilter}
                onChange={e => setHealthFilter(e.target.value)}
                className="text-[11px] border border-gray-200 rounded-lg px-2 py-1.5 bg-white focus:outline-none focus:ring-1 focus:ring-purple-300"
              >
                <option value="all">All health</option>
                {HEALTH_OPTIONS.map(h => <option key={h.value} value={h.value}>{h.label}</option>)}
              </select>
              {/* Creating a new project */}
              <button
                type="button"
                onClick={() => setShowCreateForm(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-semibold text-white rounded-lg hover:opacity-90 transition-colors"
                style={{ backgroundColor: '#7B2CBF' }}
              >
                <Plus className="w-3.5 h-3.5" /> New project
              </button>
            </div>
          </div>
          {/* dialogue box for the new project */}
          {showCreateForm && (
            <div className="mb-4 rounded-xl border border-purple-200 bg-purple-50 p-4">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h2 className="text-sm font-semibold text-purple-900">Create new project</h2>
                  {/* <p className="text-[11px] text-purple-700">Fill the form and save to add a new project to the hub.</p> */}
                </div>
                <button
                  type="button"
                  onClick={() => setShowCreateForm(false)}
                  className="text-[11px] text-purple-700 hover:text-purple-900"
                >
                  Cancel
                </button>
              </div>
              <form
  onSubmit={handleCreateProject}
  className="grid gap-3 md:grid-cols-3"
>
  <label className="space-y-1 text-[11px] text-gray-700">
    Project name

    <input
      type="text"
      name="projectName"
      value={formData.projectName}
      onChange={handleChange}
      className="w-full rounded-lg border border-purple-200 bg-white px-3 py-2 text-[12px] focus:outline-none focus:ring-2 focus:ring-purple-300"
      placeholder="Project name"
      required
    />
  </label>


  <label className="space-y-1 text-[11px] text-gray-700">
    Client name

    <input
      type="text"
      name="clientName"
      value={formData.clientName}
      onChange={handleChange}
      className="w-full rounded-lg border border-purple-200 bg-white px-3 py-2 text-[12px] focus:outline-none focus:ring-2 focus:ring-purple-300"
      placeholder="Client name"
      required
    />
  </label>


  <label className="space-y-1 text-[11px] text-gray-700">
    Lead name

    <input
      type="text"
      name="leadName"
      value={formData.leadName}
      onChange={handleChange}
      className="w-full rounded-lg border border-purple-200 bg-white px-3 py-2 text-[12px] focus:outline-none focus:ring-2 focus:ring-purple-300"
      placeholder="Lead name"
    />
  </label>


  <label className="space-y-1 text-[11px] text-gray-700">
    Health status

    <select
      name="healthStatus"
      value={formData.healthStatus}
      onChange={handleChange}
      className="w-full rounded-lg border border-purple-200 bg-white px-3 py-2 text-[12px] focus:outline-none focus:ring-2 focus:ring-purple-300"
    >
      {HEALTH_OPTIONS.map(h => (
        <option key={h.value} value={h.value}>
          {h.label}
        </option>
      ))}
    </select>
  </label>


  <label className="space-y-1 text-[11px] text-gray-700">
    Start date

    <input
      type="date"
      name="startDate"
      value={formData.startDate}
      onChange={handleChange}
      className="w-full rounded-lg border border-purple-200 bg-white px-3 py-2 text-[12px] focus:outline-none focus:ring-2 focus:ring-purple-300"
    />
  </label>


  <label className="space-y-1 text-[11px] text-gray-700">
    End date

    <input
      type="date"
      name="endDate"
      value={formData.endDate}
      onChange={handleChange}
      className="w-full rounded-lg border border-purple-200 bg-white px-3 py-2 text-[12px] focus:outline-none focus:ring-2 focus:ring-purple-300"
    />
  </label>


  <label className="space-y-1 text-[11px] text-gray-700">
    Total hours

    <input
      type="number"
      min="1"
      name="totalHours"
      value={formData.totalHours}
      onChange={handleChange}
      className="w-full rounded-lg border border-purple-200 bg-white px-3 py-2 text-[12px] focus:outline-none focus:ring-2 focus:ring-purple-300"
    />
  </label>


  <div className="md:col-span-3 flex items-center gap-2">
    <button
      type="submit"
      className="px-3 py-2 text-[11px] font-semibold text-white rounded-lg bg-purple-700 hover:bg-purple-800"
    >
      Save project
    </button>

    <button
      type="button"
      onClick={() => setShowCreateForm(false)}
      className="px-3 py-2 text-[11px] font-semibold text-purple-700 rounded-lg border border-purple-200 bg-white hover:bg-purple-50"
    >
      Close
    </button>
  </div>
</form>
            </div>
          )}

          {/* Table */}
          <div className="flex-1 overflow-hidden relative bg-white rounded-xl border border-gray-200 shadow-sm">
            <div className="overflow-auto h-full">
              <table className="border-collapse text-[11px]" style={{ minWidth: FROZEN_WIDTH + weeks.length * 120 }}>
                <thead>
                  <tr className="border-b border-gray-200">
                    {/* Frozen headers */}
                    <th className="sticky left-0 z-20 bg-gray-50 px-4 py-2.5 text-left text-[10px] font-semibold text-gray-500 uppercase tracking-wider border-r border-gray-200 " style={{ minWidth: COL_PROJECT }}>
                      Project
                    </th>
                    <th className="sticky z-20 bg-gray-50 px-4 py-2.5 text-left text-[10px] font-semibold text-gray-500 uppercase tracking-wider border-r border-gray-200" style={{ minWidth: COL_CLIENT, left: COL_PROJECT }}>
                      Client
                    </th>
                    <th className="sticky z-20 bg-gray-50 px-4 py-2.5 text-left text-[10px] font-semibold text-gray-500 uppercase tracking-wider border-r border-gray-200" style={{ minWidth: COL_HEALTH, left: COL_PROJECT + COL_CLIENT }}>
                      Health
                    </th>
                    {/* Scrollable headers */}
                    <th className="bg-gray-50 px-3 py-2.5 text-left text-[10px] font-semibold text-gray-500 uppercase tracking-wider border-r border-gray-200 whitespace-nowrap" style={{ minWidth: 130 }}>
                      Lead
                    </th>
                    <th className="bg-gray-50 px-3 py-2.5 text-left text-[10px] font-semibold text-gray-500 uppercase tracking-wider border-r border-gray-200" style={{ minWidth: 90 }}>
                      Team
                    </th>
                    <th className="bg-gray-50 px-3 py-2.5 text-left text-[10px] font-semibold text-gray-500 uppercase tracking-wider border-r border-gray-200" style={{ minWidth: 100 }}>
                      Tags
                    </th>
                    <th className="bg-gray-50 px-3 py-2.5 text-left text-[10px] font-semibold text-gray-500 uppercase tracking-wider border-r border-gray-200" style={{ minWidth: 110 }}>
                      Total hrs
                    </th>
                    <th className="bg-gray-50 px-3 py-2.5 text-left text-[10px] font-semibold text-gray-500 uppercase tracking-wider border-r border-gray-200 whitespace-nowrap" style={{ minWidth: 90 }}>
                      Due date
                    </th>
                    {/* Weekly columns */}
                    {weeks.map(wn => (
                      <th
                        key={wn}
                        className="px-2 py-2.5 text-center text-[10px] font-semibold uppercase tracking-wider border-r border-gray-200 whitespace-nowrap"
                        style={{
                          minWidth: 90,
                          backgroundColor: wn === CURRENT_WEEK ? '#F3E8FF' : '#F9FAFB',
                          color: wn === CURRENT_WEEK ? '#7B2CBF' : '#6B7280',
                        }}
                      >
                        {wn === CURRENT_WEEK && '★ '}W{wn}<br />
                        <span className="font-normal text-[9px]">{getWeekFriday(wn)}</span>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {projects.map(p => {
                    const used = getProjectHours(p.id)
                    const lead = p.members.find(m => m.projectRole === 'MANAGER')
                    const healthColor = HEALTH_COLORS[p.healthStatus] || '#9CA3AF'
                    return (
                      <tr
                        key={p.id}
                        className="hover:bg-gray-50 cursor-pointer transition-colors"
                        onClick={() => navigate(`/projects/${p.id}/weekly-update`)}
                      >
                        {/* Frozen cells */}
                        <td
                          className="sticky left-0 z-10 bg-white border-r border-gray-200 px-4 py-3"
                          style={{ minWidth: COL_PROJECT }}
                        >
                          <div className="font-semibold text-gray-900 truncate text-[12px]">{p.name}</div>
                          <div className="text-[10px] text-gray-400">{new Date(p.startDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: '2-digit' })}</div>
                        </td>
                        <td
                          className="sticky z-10 bg-white border-r border-gray-200 px-4 py-3 text-gray-600"
                          style={{ minWidth: COL_CLIENT, left: COL_PROJECT }}
                        >
                          {p.clientName}
                        </td>
                        <td
                          className="sticky z-10 bg-white border-r border-gray-200 px-4 py-3"
                          style={{ minWidth: COL_HEALTH, left: COL_PROJECT + COL_CLIENT }}
                        >
                          <HealthBadge status={p.healthStatus} size="xs" />
                        </td>
                        {/* Scrollable cells */}
                        <td className="px-3 py-3 border-r border-gray-100" style={{ minWidth: 130 }}>
                          {lead && (
                            <div className="flex items-center gap-1.5">
                              <span className="w-5 h-5 rounded-full flex items-center justify-center text-white text-[9px] font-bold flex-shrink-0" style={{ backgroundColor: lead.avatarColor }}>
                                {lead.initials}
                              </span>
                              <span className="text-[11px] text-gray-700 truncate">{lead.name.split(' ')[0]}</span>
                            </div>
                          )}
                        </td>
                        <td className="px-3 py-3 border-r border-gray-100" style={{ minWidth: 90 }}>
                          <AvatarStack members={p.members} max={3} size={20} />
                        </td>
                        <td className="px-3 py-3 border-r border-gray-100" style={{ minWidth: 100 }}>
                          <div className="flex flex-wrap gap-1">
                            {p.tags.map(t => <TagPill key={t} tag={t} size="xs" />)}
                          </div>
                        </td>
                        <td className="px-3 py-3 border-r border-gray-100" style={{ minWidth: 110 }}>
                          <div className="text-[11px] text-gray-700 mb-1">{used} / {p.totalHours}</div>
                          <HoursBar used={used} total={p.totalHours} />
                        </td>
                        <td className="px-3 py-3 border-r border-gray-100 text-gray-500 whitespace-nowrap" style={{ minWidth: 90 }}>
                          {new Date(p.endDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })}
                        </td>
                        {/* Weekly cells */}
                        {weeks.map(wn => {
                          const effort = effortMap[p.id]?.[wn]
                          const isCurrent = wn === CURRENT_WEEK
                          return (
                            <td
                              key={wn}
                              className="px-2 py-2 text-center border-r border-gray-100 align-middle"
                              style={{ backgroundColor: isCurrent ? '#FAF5FF' : undefined }}
                              onClick={e => e.stopPropagation()}
                            >
                              {effort ? (
                                <div>
                                  <div className={`text-[11px] font-semibold ${effort.totalHours === 0 && isCurrent ? 'text-red-400' : 'text-gray-800'}`}>
                                    {effort.totalHours === 0 && isCurrent ? (
                                      <span className="text-amber-500">pending</span>
                                    ) : (
                                      `${effort.totalHours} hrs`
                                    )}
                                  </div>
                                  <div className="text-[9px] text-gray-400">∑ {effort.cumulative}</div>
                                  <div className="mt-0.5 w-full rounded-full overflow-hidden" style={{ height: 3 }}>
                                    <div className="h-full rounded-full" style={{
                                      width: `${Math.min((effort.totalHours / 50) * 100, 100)}%`,
                                      backgroundColor: healthColor
                                    }} />
                                  </div>
                                </div>
                              ) : (
                                <span className="text-gray-300">—</span>
                              )}
                            </td>
                          )
                        })}
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Legend */}
          <div className="mt-3 flex items-center gap-4 text-[10px] text-gray-400 flex-shrink-0">
            <span><strong className="text-gray-600">weekly hrs</strong> = hours logged that week</span>
            <span><strong className="text-gray-600">∑ cumulative</strong> = running total across all weeks</span>
            <span className="text-amber-500 font-medium">pending</span> = current week, not yet submitted
            <span><strong className="text-purple-600">★ W{CURRENT_WEEK}</strong> = current week</span>
          </div>
        </main>
      </div>
    </div>
  )
}
