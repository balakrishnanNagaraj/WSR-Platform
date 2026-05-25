import { useState, useMemo } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ChevronDown, EyeOff, Plus, X, ChevronUp, CheckSquare, Square, Pencil, AlertTriangle, Save, Send, FileText, Clock } from 'lucide-react'
import Sidebar from '../components/Sidebar'
import Topbar from '../components/Topbar'
import HealthBadge from '../components/HealthBadge'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../components/Toast'
import {
  PROJECTS, WEEKLY_UPDATES, CONFIRMATIONS, WSR_SELECTIONS,
  HEALTH_OPTIONS, DEFAULT_CONFIRMATION_TYPES, CURRENT_WEEK, CURRENT_YEAR,
  getFridayOfWeek, getConfirmationHistory, getProjectHours
} from '../mock/data'

// Project selector shown when no project ID
function ProjectSelector() {
  const { getVisibleProjects } = useAuth()
  const navigate = useNavigate()
  const projects = getVisibleProjects().filter(p => p.healthStatus !== 'NOT_STARTED')

  return (
    <div className="p-6">
      <h2 className="text-[15px] font-semibold text-gray-900 mb-1">Select a project</h2>
      <p className="text-[12px] text-gray-500 mb-5">Choose which project to submit your weekly update for.</p>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-w-2xl">
        {projects.map(p => (
          <button
            key={p.id}
            onClick={() => navigate(`/projects/${p.id}/weekly-update`)}
            className="text-left p-4 bg-white rounded-xl border border-gray-200 hover:border-purple-300 hover:shadow-md transition-all group"
          >
            <div className="font-semibold text-[13px] text-gray-900 group-hover:text-purple-700">{p.name}</div>
            <div className="text-[11px] text-gray-500">{p.clientName}</div>
            <div className="mt-2"><HealthBadge status={p.healthStatus} size="xs" /></div>
          </button>
        ))}
      </div>
    </div>
  )
}

const isFriday = new Date().getDay() === 5

export default function WeeklyUpdate() {
  const { id: projectId } = useParams()
  const { user, isManagerOn, getMembershipOn, getContextRole } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()

  const project = PROJECTS.find(p => p.id === projectId)
  const isManager = project ? isManagerOn(project) : false
  const isAdmin = user?.systemRole === 'ADMIN'
  const canManage = isManager || isAdmin

  const [activeTab, setActiveTab] = useState(0)
  const [weekNumber, setWeekNumber] = useState(CURRENT_WEEK)

  // My update state
  const myUpdate = WEEKLY_UPDATES.find(w => w.projectId === projectId && w.userId === user?.id && w.weekNumber === weekNumber)
  const [form, setForm] = useState({
    healthStatus: project?.healthStatus || 'ON_TRACK',
    completedTasks: myUpdate?.completedTasks || '',
    inProgressTasks: myUpdate?.inProgressTasks || '',
    blockers: myUpdate?.blockers || '',
    nextSteps: myUpdate?.nextSteps || '',
    hoursWorked: myUpdate?.hoursWorked || 0,
    clientHours: myUpdate?.clientHours || '',
  })
  const [submitted, setSubmitted] = useState(!!myUpdate && !myUpdate.isDraft)
  const [editRequested, setEditRequested] = useState(myUpdate?.editRequest || false)

  // Confirmations state
  const existing = CONFIRMATIONS.filter(c => c.projectId === projectId && c.weekNumber === weekNumber && c.year === CURRENT_YEAR)
  const [confirmations, setConfirmations] = useState(existing)
  const [showConfirmHistory, setShowConfirmHistory] = useState(false)
  const confirmHistory = getConfirmationHistory(projectId, weekNumber, CURRENT_YEAR)

  // Team updates (tab 2)
  const teamUpdates = WEEKLY_UPDATES.filter(w => w.projectId === projectId && w.weekNumber === weekNumber)
  const [teamHoursEdit, setTeamHoursEdit] = useState({})
  const [editApprovals, setEditApprovals] = useState({})
  const [wsr, setWsr] = useState(() => {
    const sel = {}
    WSR_SELECTIONS.filter(s => s.projectId === projectId && s.weekNumber === weekNumber).forEach(s => {
      sel[s.userId] = {
        completed: s.selectedCompleted,
        inProgress: s.selectedInProgress,
        blockers: s.selectedBlockers,
        nextSteps: s.selectedNextSteps,
      }
    })
    return sel
  })

  // Hours calculations
  const projectHours = getProjectHours(projectId)
  const totalPlanned = project?.totalHours || 0

  const allMemberHours = useMemo(() => {
    return teamUpdates.map(u => {
      const overrideHours = teamHoursEdit[u.userId]
      return { userId: u.userId, hours: overrideHours != null ? overrideHours : u.hoursWorked }
    })
  }, [teamUpdates, teamHoursEdit])

  const totalThisWeek = allMemberHours.reduce((s, m) => s + (Number(m.hours) || 0), 0)
  const cumulative = projectHours + totalThisWeek
  const remaining = totalPlanned - cumulative

  const isDevOnly = !canManage && !isAdmin
  const fridayDate = getFridayOfWeek(weekNumber, CURRENT_YEAR)

  const weeks = Array.from({ length: 10 }, (_, i) => CURRENT_WEEK - 4 + i)

  const saveForm = (isDraft) => {
    if (isDraft) toast('Draft saved successfully')
    else { setSubmitted(true); toast('Weekly update submitted!') }
  }

  const requestEdit = () => { setEditRequested(true); toast('Edit request sent to manager', 'warning') }

  const approveEdit = (userId) => {
    setEditApprovals(prev => ({ ...prev, [userId]: true }))
    toast('Edit approved for ' + teamUpdates.find(u => u.userId === userId)?.userId)
  }

  const addConfirmation = () => {
    setConfirmations(prev => [...prev, {
      id: 'new-' + Date.now(), projectId, weekNumber, year: CURRENT_YEAR,
      type: 'Sign-off', note: '', loggedBy: user.id, loggedByName: user.name,
      updatedBy: null, updatedByName: null
    }])
  }

  const toggleBullet = (userId, section, idx) => {
    setWsr(prev => {
      const cur = prev[userId] || { completed: [], inProgress: [], blockers: [], nextSteps: [] }
      const arr = cur[section] || []
      const next = arr.includes(idx) ? arr.filter(i => i !== idx) : [...arr, idx]
      return { ...prev, [userId]: { ...cur, [section]: next } }
    })
  }

  const getBullets = (text) => text ? text.split('\n').filter(Boolean) : []

  const getClientBullets = (section) => {
    const bullets = []
    teamUpdates.filter(u => !u.isDraft).forEach(u => {
      const sel = wsr[u.userId]
      if (!sel) return
      const text = section === 'completed' ? u.completedTasks
        : section === 'inProgress' ? u.inProgressTasks
        : section === 'blockers' ? u.blockers
        : u.nextSteps
      const arr = section === 'completed' ? sel.completed
        : section === 'inProgress' ? sel.inProgress
        : section === 'blockers' ? sel.blockers
        : sel.nextSteps
      getBullets(text).forEach((b, i) => { if (arr.includes(i)) bullets.push(b) })
    })
    return bullets
  }

  if (!projectId) {
    return (
      <div className="flex h-screen bg-gray-50">
        <Sidebar />
        <div className="flex-1 flex flex-col min-w-0">
          <Topbar breadcrumb="Weekly update" />
          <main className="flex-1 overflow-y-auto"><ProjectSelector /></main>
        </div>
      </div>
    )
  }

  if (!project) return <div className="p-8 text-gray-500">Project not found.</div>

  const membership = getMembershipOn(project)
  const projectRole = membership?.projectRole || null

  const TABS = [
    { label: 'My update' },
    ...(canManage ? [{ label: 'Team updates' }, { label: 'Client / WSR view' }] : []),
  ]

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar activeProjectId={projectId} />
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Topbar
          breadcrumb={`${project.name} › Weekly update`}
          projectRole={projectRole}
        />
        <main className="flex-1 overflow-y-auto">
          {/* Friday banner */}
          {isFriday && (
            <div className="mx-5 mt-4 rounded-xl px-4 py-3 text-[12px] font-medium text-white flex items-center gap-2"
              style={{ background: 'linear-gradient(135deg, #7B2CBF, #A855F7)' }}>
              <Clock className="w-4 h-4 flex-shrink-0" />
              It's Friday! Time to submit your WSR for Week {weekNumber}.
            </div>
          )}

          <div className="p-5">
            {/* Header */}
            <div className="flex items-center justify-between mb-4">
              <div>
                <h1 className="text-[15px] font-semibold text-gray-900">{project.name} — {project.clientName}</h1>
                <p className="text-[11px] text-gray-500">Friday {fridayDate}</p>
              </div>
              <div className="flex items-center gap-2">
                <label className="text-[11px] text-gray-600 font-medium">Week</label>
                <select
                  value={weekNumber}
                  onChange={e => setWeekNumber(Number(e.target.value))}
                  className="text-[11px] border border-gray-200 rounded-lg px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-purple-300"
                >
                  {weeks.map(w => <option key={w} value={w}>Week {w}</option>)}
                </select>
              </div>
            </div>

            {/* Tabs */}
            <div className="flex gap-1 bg-gray-100 rounded-lg p-1 w-fit mb-5">
              {TABS.map((tab, i) => (
                <button
                  key={i}
                  onClick={() => setActiveTab(i)}
                  className={`px-4 py-1.5 rounded-md text-[11px] font-medium transition-colors ${
                    activeTab === i ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Tab 1: My update */}
            {activeTab === 0 && (
              <div className="max-w-2xl space-y-5">
                {/* Health */}
                <div className="bg-white rounded-xl border border-gray-200 p-4">
                  <h3 className="text-[12px] font-semibold text-gray-800 mb-3">
                    Project health {isDevOnly && <span className="text-gray-400 font-normal">(suggestion only)</span>}
                  </h3>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {HEALTH_OPTIONS.map(opt => (
                      <button
                        key={opt.value}
                        onClick={() => !submitted && setForm(f => ({ ...f, healthStatus: opt.value }))}
                        className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-[11px] font-medium transition-all ${
                          form.healthStatus === opt.value ? 'border-2' : 'border-gray-200 hover:border-gray-300'
                        } ${submitted && !canManage ? 'cursor-not-allowed opacity-70' : ''}`}
                        style={form.healthStatus === opt.value ? { borderColor: opt.color, backgroundColor: opt.bg, color: opt.text } : {}}
                      >
                        <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: opt.color }} />
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Text sections */}
                {[
                  { key: 'completedTasks', label: 'Deliverables completed' },
                  { key: 'inProgressTasks', label: 'Task in-progress' },
                  { key: 'blockers', label: 'Blockers / issues' },
                  { key: 'nextSteps', label: 'Planned deliverables / next steps' },
                ].map(({ key, label }) => (
                  <div key={key} className="bg-white rounded-xl border border-gray-200 p-4">
                    <label className="block text-[12px] font-semibold text-gray-800 mb-2">{label}</label>
                    <textarea
                      value={form[key]}
                      onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
                      disabled={submitted && !canManage && !editApprovals[user?.id]}
                      rows={3}
                      placeholder={`Enter ${label.toLowerCase()}…`}
                      className="w-full text-[12px] border border-gray-200 rounded-lg px-3 py-2 resize-none focus:outline-none focus:ring-2 focus:ring-purple-300 disabled:bg-gray-50 disabled:text-gray-500"
                    />
                    <p className="text-[10px] text-gray-400 mt-1">One item per line</p>
                  </div>
                ))}

                {/* Confirmations */}
                <div className="bg-white rounded-xl border border-gray-200 p-4">
                  <div className="flex items-center gap-2 mb-3 bg-gray-50 border border-gray-200 rounded-lg px-3 py-2">
                    <EyeOff className="w-3.5 h-3.5 text-gray-400" />
                    <span className="text-[11px] text-gray-500">Internal only — not included in PPT or email</span>
                  </div>
                  <h3 className="text-[12px] font-semibold text-gray-800 mb-3">Confirmations received</h3>
                  <div className="space-y-2">
                    {confirmations.map((c, i) => (
                      <div key={c.id} className="flex gap-2 items-start">
                        <input
                          list="conf-types"
                          defaultValue={c.type}
                          className="text-[11px] border border-gray-200 rounded-lg px-2 py-1.5 w-28 focus:outline-none focus:ring-1 focus:ring-purple-300"
                          placeholder="Type"
                        />
                        <datalist id="conf-types">
                          {DEFAULT_CONFIRMATION_TYPES.map(t => <option key={t} value={t} />)}
                        </datalist>
                        <textarea
                          defaultValue={c.note}
                          rows={2}
                          className="flex-1 text-[11px] border border-gray-200 rounded-lg px-2 py-1.5 resize-none focus:outline-none focus:ring-1 focus:ring-purple-300"
                          placeholder="Confirmation note…"
                        />
                        {canManage && (
                          <button onClick={() => setConfirmations(prev => prev.filter((_, j) => j !== i))} className="mt-1 text-gray-400 hover:text-red-500">
                            <X className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    ))}
                    {(canManage || !submitted) && (
                      <button
                        onClick={addConfirmation}
                        className="flex items-center gap-1 text-[11px] text-purple-600 hover:text-purple-800 transition-colors mt-1"
                      >
                        <Plus className="w-3.5 h-3.5" /> Add confirmation
                      </button>
                    )}
                  </div>

                  {/* History toggle */}
                  <button
                    onClick={() => setShowConfirmHistory(s => !s)}
                    className="mt-3 flex items-center gap-1 text-[11px] text-gray-500 hover:text-gray-700"
                  >
                    {showConfirmHistory ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                    {showConfirmHistory ? 'Hide' : 'Show'} previous weeks
                  </button>
                  {showConfirmHistory && (
                    <div className="mt-3 space-y-3">
                      {confirmHistory.map(group => (
                        <div key={`${group.year}-${group.weekNumber}`}>
                          <div className="text-[10px] font-semibold text-gray-400 uppercase mb-1.5">Week {group.weekNumber}, {group.year}</div>
                          <div className="space-y-1.5">
                            {group.entries.map(e => (
                              <div key={e.id} className="flex items-start gap-2 bg-gray-50 rounded-lg px-3 py-2">
                                <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-full bg-purple-100 text-purple-700">{e.type}</span>
                                <span className="flex-1 text-[11px] text-gray-700">{e.note}</span>
                                <div className="text-[10px] text-gray-400 text-right flex-shrink-0">
                                  <div>by {e.loggedByName}</div>
                                  {e.updatedByName && <div>edited by {e.updatedByName}</div>}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Hours */}
                <div className="bg-white rounded-xl border border-gray-200 p-4">
                  <h3 className="text-[12px] font-semibold text-gray-800 mb-3">My hours this week</h3>
                  <div className="flex items-center gap-3 mb-4">
                    <input
                      type="number"
                      min={0}
                      value={form.hoursWorked}
                      onChange={e => setForm(f => ({ ...f, hoursWorked: Number(e.target.value) }))}
                      disabled={submitted && !canManage && !editApprovals[user?.id]}
                      className="w-24 text-[12px] border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-300 disabled:bg-gray-50"
                    />
                    <span className="text-[11px] text-gray-500">hours I worked this week</span>
                  </div>

                  {/* Hours summary */}
                  <div className="grid grid-cols-3 gap-3 bg-gray-50 rounded-lg p-3">
                    <div>
                      <div className="text-[10px] text-gray-500 uppercase tracking-wider">This week</div>
                      <div className="text-[16px] font-semibold text-gray-900">{isDevOnly ? form.hoursWorked : totalThisWeek}</div>
                    </div>
                    <div>
                      <div className="text-[10px] text-gray-500 uppercase tracking-wider">Cumulative</div>
                      <div className="text-[16px] font-semibold text-gray-900">{cumulative}</div>
                    </div>
                    <div>
                      <div className="text-[10px] text-gray-500 uppercase tracking-wider">Remaining</div>
                      <div className={`text-[16px] font-semibold ${remaining < 0 ? 'text-red-600' : 'text-gray-900'}`}>{remaining}</div>
                    </div>
                  </div>

                  {/* Lead override */}
                  {canManage && (
                    <div className="mt-3 rounded-lg p-3" style={{ backgroundColor: '#F3E8FF' }}>
                      <label className="text-[11px] font-semibold text-purple-700">Client-reported hours (override)</label>
                      <div className="flex items-center gap-2 mt-1">
                        <input
                          type="number"
                          min={0}
                          value={form.clientHours}
                          onChange={e => setForm(f => ({ ...f, clientHours: e.target.value }))}
                          className="w-20 text-[12px] border border-purple-300 bg-white rounded-lg px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-purple-400"
                        />
                        <span className="text-[11px] text-purple-600">hrs (client side)</span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Submit / edit actions */}
                <div className="flex items-center gap-2 pb-6">
                  {(!submitted || canManage) ? (
                    <>
                      <button
                        onClick={() => saveForm(true)}
                        className="flex items-center gap-1.5 px-4 py-2 text-[12px] font-medium text-gray-700 bg-white border border-gray-200 rounded-lg hover:border-gray-300 transition-colors"
                      >
                        <Save className="w-3.5 h-3.5" /> Save draft
                      </button>
                      <button
                        onClick={() => saveForm(false)}
                        className="flex items-center gap-1.5 px-4 py-2 text-[12px] font-semibold text-white rounded-lg transition-colors hover:opacity-90"
                        style={{ backgroundColor: '#7B2CBF' }}
                      >
                        <Send className="w-3.5 h-3.5" /> Submit update
                      </button>
                    </>
                  ) : (
                    <>
                      <div className="flex items-center gap-1.5 text-[11px] text-green-700 bg-green-50 border border-green-200 rounded-lg px-3 py-2">
                        <CheckSquare className="w-3.5 h-3.5" /> Submitted
                      </div>
                      {!editRequested && (
                        <button
                          onClick={requestEdit}
                          className="flex items-center gap-1.5 px-3 py-2 text-[11px] font-medium text-amber-700 bg-amber-50 border border-amber-200 rounded-lg hover:bg-amber-100 transition-colors"
                        >
                          <Pencil className="w-3.5 h-3.5" /> Request edit
                        </button>
                      )}
                      {editRequested && (
                        <div className="text-[11px] text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
                          Edit requested — awaiting manager approval
                        </div>
                      )}
                    </>
                  )}
                </div>
              </div>
            )}

            {/* Tab 2: Team updates */}
            {activeTab === 1 && canManage && (
              <div className="max-w-3xl space-y-4">
                {teamUpdates.length === 0 && (
                  <div className="text-[12px] text-gray-400 bg-white rounded-xl border border-gray-100 p-8 text-center">
                    No updates submitted for Week {weekNumber} yet.
                  </div>
                )}
                {teamUpdates.map(u => {
                  const member = project.members.find(m => m.userId === u.userId)
                  const hrEdit = teamHoursEdit[u.userId]
                  const hrs = hrEdit != null ? hrEdit : u.hoursWorked
                  const sections = [
                    { key: 'completed',  label: 'Deliverables completed', text: u.completedTasks },
                    { key: 'inProgress', label: 'In-progress',            text: u.inProgressTasks },
                    { key: 'blockers',   label: 'Blockers',               text: u.blockers },
                    { key: 'nextSteps',  label: 'Next steps',             text: u.nextSteps },
                  ]
                  return (
                    <div key={u.id} className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                      <div className="px-4 py-3 border-b border-gray-100 flex items-center gap-3">
                        <span
                          className="w-8 h-8 rounded-full flex items-center justify-center text-white text-[11px] font-bold flex-shrink-0"
                          style={{ backgroundColor: member?.avatarColor || '#7B2CBF' }}
                        >
                          {member?.initials || u.userId}
                        </span>
                        <div className="flex-1">
                          <div className="text-[12px] font-semibold text-gray-900">{member?.name || u.userId}</div>
                          <div className="text-[10px] text-gray-400">{u.isDraft ? 'Draft — not submitted' : `Submitted ${u.submittedAt}`}</div>
                        </div>
                        {u.editRequest && !editApprovals[u.userId] && (
                          <button
                            onClick={() => approveEdit(u.userId)}
                            className="text-[10px] font-semibold px-2.5 py-1 rounded-full bg-amber-100 text-amber-700 hover:bg-amber-200 transition-colors"
                          >
                            ⚠ Approve edit
                          </button>
                        )}
                        <div className="flex items-center gap-1.5">
                          <span className="text-[11px] text-gray-500">Hours:</span>
                          <input
                            type="number"
                            value={hrs}
                            onChange={e => setTeamHoursEdit(prev => ({ ...prev, [u.userId]: Number(e.target.value) }))}
                            className="w-16 text-[11px] border border-gray-200 rounded px-2 py-1 focus:outline-none focus:ring-1 focus:ring-purple-300"
                          />
                        </div>
                      </div>
                      <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                        {sections.map(s => (
                          <div key={s.key}>
                            <div className="text-[10px] font-semibold text-gray-500 uppercase tracking-wider mb-2">{s.label}</div>
                            <div className="space-y-1">
                              {getBullets(s.text).map((b, i) => {
                                const checked = (wsr[u.userId]?.[s.key] || []).includes(i)
                                return (
                                  <label key={i} className="flex items-start gap-2 cursor-pointer group">
                                    <button onClick={() => toggleBullet(u.userId, s.key, i)} className="mt-0.5 flex-shrink-0">
                                      {checked
                                        ? <CheckSquare className="w-3.5 h-3.5 text-purple-600" />
                                        : <Square className="w-3.5 h-3.5 text-gray-300 group-hover:text-gray-500" />}
                                    </button>
                                    <span className={`text-[11px] leading-relaxed ${checked ? 'text-gray-900' : 'text-gray-500'}`}>{b}</span>
                                  </label>
                                )
                              })}
                              {getBullets(s.text).length === 0 && (
                                <span className="text-[10px] text-gray-300 italic">Nothing entered</span>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )
                })}
              </div>
            )}

            {/* Tab 3: Client / WSR view */}
            {activeTab === 2 && canManage && (
              <div className="max-w-2xl space-y-4">
                <div className="bg-blue-50 border border-blue-200 rounded-lg px-4 py-3 text-[11px] text-blue-700">
                  This is what appears in the client PPT and email. Only checked bullets from Team updates are shown.
                </div>
                {[
                  { key: 'completed',  label: 'Deliverables completed' },
                  { key: 'inProgress', label: 'Task in-progress' },
                  { key: 'blockers',   label: 'Blockers / issues' },
                  { key: 'nextSteps',  label: 'Planned deliverables / next steps' },
                ].map(s => {
                  const bullets = getClientBullets(s.key)
                  return (
                    <div key={s.key} className="bg-white rounded-xl border border-gray-200 p-4">
                      <h3 className="text-[12px] font-semibold text-gray-800 mb-3">{s.label}</h3>
                      {bullets.length > 0 ? (
                        <ul className="space-y-1.5">
                          {bullets.map((b, i) => (
                            <li key={i} className="flex items-start gap-2 text-[12px] text-gray-700">
                              <span className="w-1.5 h-1.5 rounded-full bg-purple-400 mt-1.5 flex-shrink-0" />
                              {b}
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="text-[11px] text-gray-400 italic">No bullets selected. Go to Team updates tab to check bullets.</p>
                      )}
                    </div>
                  )
                })}

                {/* Hours override */}
                <div className="bg-white rounded-xl border border-gray-200 p-4">
                  <h3 className="text-[12px] font-semibold text-gray-800 mb-3">Hours overview</h3>
                  <div className="space-y-2">
                    {teamUpdates.map(u => {
                      const member = project.members.find(m => m.userId === u.userId)
                      const hrs = teamHoursEdit[u.userId] != null ? teamHoursEdit[u.userId] : u.hoursWorked
                      return (
                        <div key={u.userId} className="flex items-center gap-3 text-[11px]">
                          <span className="w-20 text-gray-600 truncate">{member?.name}</span>
                          <input
                            type="number"
                            value={hrs}
                            onChange={e => setTeamHoursEdit(prev => ({ ...prev, [u.userId]: Number(e.target.value) }))}
                            className="w-16 border border-gray-200 rounded px-2 py-1 focus:outline-none focus:ring-1 focus:ring-purple-300"
                          />
                          <span className="text-gray-400">hrs</span>
                        </div>
                      )
                    })}
                    {form.clientHours && (
                      <div className="text-[11px] text-purple-700 font-medium mt-1">
                        Client-reported: {form.clientHours} hrs
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  )
}
