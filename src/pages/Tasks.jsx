import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Plus, AlertTriangle, ChevronDown, ChevronRight, ExternalLink, ArrowRight } from 'lucide-react'
import Sidebar from '../components/Sidebar'
import Topbar from '../components/Topbar'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../components/Toast'
import { PROJECTS, TASKS, TASK_STATUSES, TASK_PRIORITIES, CURRENT_WEEK } from '../mock/data'
import Avatar from '../components/Avatar'

const STATUS_STYLES = {
  TODO:        { bg: 'bg-gray-100',   text: 'text-gray-600',   label: 'To do' },
  IN_PROGRESS: { bg: 'bg-blue-100',   text: 'text-blue-700',   label: 'In progress' },
  BLOCKED:     { bg: 'bg-red-100',    text: 'text-red-700',    label: 'Blocked' },
  DONE:        { bg: 'bg-green-100',  text: 'text-green-700',  label: 'Done' },
  DEFERRED:    { bg: 'bg-purple-100', text: 'text-purple-700', label: 'Deferred' },
}

const PRIORITY_STYLES = {
  HIGH:   '#EF4444',
  MEDIUM: '#F59E0B',
  LOW:    '#22C55E',
}

function TaskRow({ task, tasks, isManager, onUpdate, canEdit }) {
  const [editBlocker, setEditBlocker] = useState(false)
  const [blockerText, setBlockerText] = useState(task.blockerNote || '')
  const s = STATUS_STYLES[task.status] || STATUS_STYLES.TODO
  const deps = task.dependencies?.map(d => tasks.find(t => t.id === d)?.title).filter(Boolean)

  return (
    <tr className={`border-b border-gray-50 hover:bg-gray-50 transition-colors ${task.status === 'DONE' ? 'opacity-60' : ''}`}>
      <td className="px-4 py-2.5">
        <select
          value={task.status}
          onChange={e => canEdit && onUpdate(task.id, 'status', e.target.value)}
          disabled={!canEdit}
          className={`text-[10px] font-semibold px-2 py-1 rounded-full border-0 cursor-pointer focus:outline-none focus:ring-1 focus:ring-purple-300 ${s.bg} ${s.text}`}
        >
          {TASK_STATUSES.map(st => (
            <option key={st.value} value={st.value}>{st.label}</option>
          ))}
        </select>
      </td>
      <td className="px-4 py-2.5 max-w-xs">
        <div className={`text-[12px] font-medium text-gray-900 ${task.status === 'DONE' ? 'line-through text-gray-400' : ''}`}>
          {task.title}
        </div>
        {task.description && <div className="text-[10px] text-gray-400 mt-0.5 truncate">{task.description}</div>}
        {deps && deps.length > 0 && (
          <div className="text-[10px] text-gray-400 mt-0.5 flex items-center gap-1">
            <ArrowRight className="w-2.5 h-2.5" /> Depends on: {deps.join(', ')}
          </div>
        )}
      </td>
      <td className="px-4 py-2.5">
        <span className="w-2 h-2 rounded-full inline-block" style={{ backgroundColor: PRIORITY_STYLES[task.priority] }} />
        <span className="text-[10px] text-gray-600 ml-1.5">{task.priority.charAt(0) + task.priority.slice(1).toLowerCase()}</span>
      </td>
      <td className="px-4 py-2.5">
        <Avatar initials={task.assignedInitials} color={task.assignedColor} size={22} />
        <span className="text-[10px] text-gray-600 ml-1.5">{task.assignedName.split(' ')[0]}</span>
      </td>
      <td className="px-4 py-2.5 text-[10px] text-gray-500">
        {task.eta && (
          <span className={new Date(task.eta) < new Date() && task.status !== 'DONE' ? 'text-red-500 font-medium' : ''}>
            {new Date(task.eta).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })}
          </span>
        )}
      </td>
      <td className="px-4 py-2.5 max-w-[200px]">
        {task.blockerNote && !editBlocker ? (
          <div className="flex items-start gap-1">
            <span className="text-[10px] text-red-600 bg-red-50 px-1.5 py-0.5 rounded flex-1 truncate">⚠ {task.blockerNote}</span>
            {canEdit && (
              <button onClick={() => setEditBlocker(true)} className="text-gray-400 hover:text-gray-600 flex-shrink-0">
                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
              </button>
            )}
          </div>
        ) : editBlocker ? (
          <div className="flex gap-1">
            <input
              autoFocus
              value={blockerText}
              onChange={e => setBlockerText(e.target.value)}
              className="flex-1 text-[10px] border border-red-300 rounded px-1.5 py-1 focus:outline-none focus:ring-1 focus:ring-red-300"
              onBlur={() => { onUpdate(task.id, 'blockerNote', blockerText); setEditBlocker(false) }}
              onKeyDown={e => { if (e.key === 'Enter') { onUpdate(task.id, 'blockerNote', blockerText); setEditBlocker(false) } }}
            />
          </div>
        ) : canEdit ? (
          <button
            onClick={() => setEditBlocker(true)}
            className="text-[10px] text-gray-400 hover:text-red-500 transition-colors"
          >
            + Add blocker
          </button>
        ) : null}
      </td>
    </tr>
  )
}

function TaskGroup({ title, tasks, allTasks, isManager, onUpdate, canEdit, defaultOpen = true }) {
  const [open, setOpen] = useState(defaultOpen)
  if (tasks.length === 0) return null
  return (
    <div className="mb-4">
      <button
        onClick={() => setOpen(o => !o)}
        className="flex items-center gap-2 text-[11px] font-semibold text-gray-600 uppercase tracking-wider mb-2 hover:text-gray-800 transition-colors"
      >
        {open ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
        {title} <span className="font-normal text-gray-400">({tasks.length})</span>
      </button>
      {open && (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <table className="w-full text-[11px]">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                {['Status', 'Task', 'Priority', 'Assigned', 'ETA', 'Blocker'].map(h => (
                  <th key={h} className="text-left px-4 py-2 text-[10px] font-semibold text-gray-500 uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {tasks.map(t => (
                <TaskRow key={t.id} task={t} tasks={allTasks} isManager={isManager} onUpdate={onUpdate} canEdit={canEdit} />
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

export default function Tasks() {
  const { id: projectId } = useParams()
  const { user, isManagerOn, getMembershipOn } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()

  const project = PROJECTS.find(p => p.id === projectId)
  const [tasks, setTasks] = useState(TASKS)
  const [activeTab, setActiveTab] = useState(0)
  const [filterStatus, setFilterStatus] = useState('all')
  const [filterAssignee, setFilterAssignee] = useState('all')
  const [filterPriority, setFilterPriority] = useState('all')
  const [search, setSearch] = useState('')
  const [showNewTask, setShowNewTask] = useState(false)
  const [newTask, setNewTask] = useState({ title: '', description: '', priority: 'MEDIUM', status: 'TODO', eta: '', assignedTo: user?.id })

  if (!project) return <div className="p-8">Project not found.</div>

  const isManager = isManagerOn(project)
  const membership = getMembershipOn(project)
  const isAdmin = user?.systemRole === 'ADMIN'
  const canEdit = true

  const updateTask = (id, field, value) => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, [field]: value } : t))
    toast('Task updated')
  }

  const projectTasks = tasks.filter(t => t.projectId === projectId && !t.isPersonal)
  const myTasks = tasks.filter(t => t.isPersonal && t.assignedTo === user?.id)

  const applyFilters = (list) => {
    return list.filter(t => {
      if (filterStatus !== 'all' && t.status !== filterStatus) return false
      if (filterAssignee !== 'all' && t.assignedTo !== filterAssignee) return false
      if (filterPriority !== 'all' && t.priority !== filterPriority) return false
      if (search && !t.title.toLowerCase().includes(search.toLowerCase())) return false
      return true
    })
  }

  const filtered = applyFilters(activeTab === 0 ? projectTasks : myTasks)

  const grouped = {
    IN_PROGRESS: filtered.filter(t => t.status === 'IN_PROGRESS'),
    BLOCKED:     filtered.filter(t => t.status === 'BLOCKED'),
    TODO:        filtered.filter(t => t.status === 'TODO'),
    DONE:        filtered.filter(t => t.status === 'DONE'),
  }

  const pullToWSR = () => {
    const done = projectTasks.filter(t => t.status === 'DONE' && t.weekCompleted === CURRENT_WEEK).map(t => t.title)
    const inProg = projectTasks.filter(t => t.status === 'IN_PROGRESS').map(t => t.title)
    const blocked = projectTasks.filter(t => t.status === 'BLOCKED').map(t => t.blockerNote || t.title)
    const next = projectTasks.filter(t => t.eta).sort((a, b) => new Date(a.eta) - new Date(b.eta)).slice(0, 3).map(t => t.title)

    const params = new URLSearchParams({
      completedTasks: done.join('\n'),
      inProgressTasks: inProg.join('\n'),
      blockers: blocked.join('\n'),
      nextSteps: next.join('\n'),
    })
    navigate(`/projects/${projectId}/weekly-update?${params.toString()}`)
    toast('Tasks pulled to weekly update')
  }

  const addTask = () => {
    const assignedMember = project.members.find(m => m.userId === newTask.assignedTo)
    const task = {
      id: 'new-' + Date.now(),
      projectId,
      isPersonal: activeTab === 1,
      ...newTask,
      assignedName: assignedMember?.name || user.name,
      assignedInitials: assignedMember?.initials || user.initials,
      assignedColor: assignedMember?.avatarColor || '#7B2CBF',
      blockerNote: null, blockerChangedBy: null, blockerChangedByName: null,
      completedAt: null, dependencies: [], weekCreated: CURRENT_WEEK, weekCompleted: null,
    }
    setTasks(prev => [task, ...prev])
    setShowNewTask(false)
    setNewTask({ title: '', description: '', priority: 'MEDIUM', status: 'TODO', eta: '', assignedTo: user?.id })
    toast('Task created')
  }

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar activeProjectId={projectId} />
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Topbar breadcrumb={`${project.name} › Tasks`} projectRole={membership?.projectRole} />
        <main className="flex-1 overflow-y-auto p-5">
          {/* Tabs */}
          <div className="flex items-center gap-4 mb-4">
            <div className="flex gap-1 bg-gray-100 rounded-lg p-1">
              {['Project tasks', 'My tasks'].map((t, i) => (
                <button
                  key={i}
                  onClick={() => setActiveTab(i)}
                  className={`px-4 py-1.5 rounded-md text-[11px] font-medium transition-colors ${activeTab === i ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                >
                  {t}
                </button>
              ))}
            </div>
            <div className="ml-auto flex items-center gap-2">
              {activeTab === 0 && (
                <button
                  onClick={pullToWSR}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-semibold text-white rounded-lg hover:opacity-90 transition-colors"
                  style={{ backgroundColor: '#7B2CBF' }}
                >
                  <ExternalLink className="w-3.5 h-3.5" /> Pull to WSR
                </button>
              )}
              <button
                onClick={() => setShowNewTask(s => !s)}
                className="flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-medium text-gray-700 bg-white border border-gray-200 rounded-lg hover:border-gray-300 transition-colors"
              >
                <Plus className="w-3.5 h-3.5" /> New task
              </button>
            </div>
          </div>

          {/* Personal task banner */}
          {activeTab === 1 && (
            <div className="mb-3 flex items-center gap-2 bg-purple-50 border border-purple-200 rounded-lg px-3 py-2 text-[11px] text-purple-700">
              Personal tasks — not shared with the team
            </div>
          )}

          {/* Filters */}
          <div className="flex flex-wrap items-center gap-2 mb-4">
            <select
              value={filterStatus}
              onChange={e => setFilterStatus(e.target.value)}
              className="text-[11px] border border-gray-200 rounded-lg px-2 py-1.5 bg-white focus:outline-none focus:ring-1 focus:ring-purple-300"
            >
              <option value="all">All statuses</option>
              {TASK_STATUSES.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
            </select>
            {activeTab === 0 && (
              <select
                value={filterAssignee}
                onChange={e => setFilterAssignee(e.target.value)}
                className="text-[11px] border border-gray-200 rounded-lg px-2 py-1.5 bg-white focus:outline-none focus:ring-1 focus:ring-purple-300"
              >
                <option value="all">All members</option>
                {project.members.map(m => <option key={m.userId} value={m.userId}>{m.name}</option>)}
              </select>
            )}
            <select
              value={filterPriority}
              onChange={e => setFilterPriority(e.target.value)}
              className="text-[11px] border border-gray-200 rounded-lg px-2 py-1.5 bg-white focus:outline-none focus:ring-1 focus:ring-purple-300"
            >
              <option value="all">All priorities</option>
              <option value="HIGH">High</option>
              <option value="MEDIUM">Medium</option>
              <option value="LOW">Low</option>
            </select>
            <input
              type="text"
              placeholder="Search tasks…"
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="text-[11px] border border-gray-200 rounded-lg px-3 py-1.5 bg-white focus:outline-none focus:ring-1 focus:ring-purple-300 w-44"
            />
          </div>

          {/* New task form */}
          {showNewTask && (
            <div className="bg-white rounded-xl border border-purple-200 p-4 mb-4 max-w-xl shadow-sm">
              <h3 className="text-[12px] font-semibold text-gray-800 mb-3">New task</h3>
              <div className="space-y-2.5">
                <input
                  type="text"
                  placeholder="Task title"
                  value={newTask.title}
                  onChange={e => setNewTask(n => ({ ...n, title: e.target.value }))}
                  className="w-full text-[12px] border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-300"
                />
                <input
                  type="text"
                  placeholder="Description (optional)"
                  value={newTask.description}
                  onChange={e => setNewTask(n => ({ ...n, description: e.target.value }))}
                  className="w-full text-[12px] border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-300"
                />
                <div className="flex gap-2">
                  <select
                    value={newTask.priority}
                    onChange={e => setNewTask(n => ({ ...n, priority: e.target.value }))}
                    className="flex-1 text-[11px] border border-gray-200 rounded-lg px-2 py-2 focus:outline-none focus:ring-1 focus:ring-purple-300"
                  >
                    <option value="HIGH">High priority</option>
                    <option value="MEDIUM">Medium priority</option>
                    <option value="LOW">Low priority</option>
                  </select>
                  <select
                    value={newTask.assignedTo}
                    onChange={e => setNewTask(n => ({ ...n, assignedTo: e.target.value }))}
                    className="flex-1 text-[11px] border border-gray-200 rounded-lg px-2 py-2 focus:outline-none focus:ring-1 focus:ring-purple-300"
                  >
                    {project.members.map(m => <option key={m.userId} value={m.userId}>{m.name}</option>)}
                  </select>
                  <input
                    type="date"
                    value={newTask.eta}
                    onChange={e => setNewTask(n => ({ ...n, eta: e.target.value }))}
                    className="flex-1 text-[11px] border border-gray-200 rounded-lg px-2 py-2 focus:outline-none focus:ring-1 focus:ring-purple-300"
                  />
                </div>
                <div className="flex gap-2 pt-1">
                  <button
                    onClick={addTask}
                    disabled={!newTask.title.trim()}
                    className="px-4 py-2 text-[11px] font-semibold text-white rounded-lg hover:opacity-90 disabled:opacity-50 transition-all"
                    style={{ backgroundColor: '#7B2CBF' }}
                  >
                    Add task
                  </button>
                  <button
                    onClick={() => setShowNewTask(false)}
                    className="px-4 py-2 text-[11px] font-medium text-gray-700 bg-white border border-gray-200 rounded-lg hover:border-gray-300 transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Task groups */}
          <TaskGroup title="In progress" tasks={grouped.IN_PROGRESS} allTasks={tasks} isManager={isManager} onUpdate={updateTask} canEdit={canEdit} />
          <TaskGroup title="Blocked" tasks={grouped.BLOCKED} allTasks={tasks} isManager={isManager} onUpdate={updateTask} canEdit={canEdit} />
          <TaskGroup title="To do" tasks={grouped.TODO} allTasks={tasks} isManager={isManager} onUpdate={updateTask} canEdit={canEdit} />
          <TaskGroup title="Done" tasks={grouped.DONE} allTasks={tasks} isManager={isManager} onUpdate={updateTask} canEdit={canEdit} defaultOpen={false} />

          {filtered.length === 0 && (
            <div className="text-center py-12 text-[12px] text-gray-400">No tasks found.</div>
          )}
        </main>
      </div>
    </div>
  )
}
