import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { Plus, X, Save, AlertTriangle } from 'lucide-react'
import Sidebar from '../components/Sidebar'
import Topbar from '../components/Topbar'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../components/Toast'
import { PROJECTS, USERS, HEALTH_OPTIONS } from '../mock/data'
import Avatar from '../components/Avatar'
import HealthBadge from '../components/HealthBadge'

export default function ProjectSettings() {
  const { id: projectId } = useParams()
  const { user, isManagerOn, getMembershipOn } = useAuth()
  const toast = useToast()

  const orig = PROJECTS.find(p => p.id === projectId)
  const [project, setProject] = useState(orig ? { ...orig } : null)
  const [members, setMembers] = useState(orig ? [...orig.members] : [])
  const [visibility, setVisibility] = useState(orig ? [...(orig.visibilityMembers || [])] : [])
  const [activeTab, setActiveTab] = useState(0)
  const [addUserId, setAddUserId] = useState('')
  const [addRole, setAddRole] = useState('MEMBER')

  if (!project) return <div className="p-8">Project not found.</div>

  const isManager = isManagerOn({ ...project, members, visibilityMembers: visibility })
  const membership = getMembershipOn({ ...project, members, visibilityMembers: visibility })

  const saveDetails = () => toast('Project details saved')

  const addMember = () => {
    if (!addUserId) return
    const u = USERS.find(u => u.id === addUserId)
    if (!u) return
    if (addRole === 'VISIBILITY') {
      setVisibility(prev => [...prev, { userId: u.id, name: u.name, initials: u.initials, avatarColor: '#9CA3AF', projectRole: 'VISIBILITY' }])
    } else {
      setMembers(prev => [...prev, { userId: u.id, name: u.name, initials: u.initials, avatarColor: '#9CA3AF', projectRole: addRole }])
    }
    setAddUserId('')
    toast('Member added')
  }

  const removeMember = (userId) => {
    const managers = members.filter(m => m.projectRole === 'MANAGER')
    const target = members.find(m => m.userId === userId)
    if (target?.projectRole === 'MANAGER' && managers.length <= 1) {
      toast('Cannot remove the last Manager', 'error')
      return
    }
    setMembers(prev => prev.filter(m => m.userId !== userId))
    toast('Member removed')
  }

  const removeVisibility = (userId) => {
    setVisibility(prev => prev.filter(m => m.userId !== userId))
    toast('Visibility member removed')
  }

  const changeRole = (userId, role) => {
    setMembers(prev => prev.map(m => m.userId === userId ? { ...m, projectRole: role } : m))
    toast('Role updated')
  }

  const TABS = ['Project details', 'Team members', 'Health status']

  const availableUsers = USERS.filter(u => !members.some(m => m.userId === u.id) && !visibility.some(v => v.userId === u.id))

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar activeProjectId={projectId} />
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Topbar breadcrumb={`${project.name} › Settings`} projectRole={membership?.projectRole} />
        <main className="flex-1 overflow-y-auto p-5">
          <div className="flex gap-1 bg-gray-100 rounded-lg p-1 w-fit mb-5">
            {TABS.map((t, i) => (
              <button
                key={i}
                onClick={() => setActiveTab(i)}
                className={`px-4 py-1.5 rounded-md text-[11px] font-medium transition-colors ${activeTab === i ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
              >
                {t}
              </button>
            ))}
          </div>

          {/* Project details */}
          {activeTab === 0 && (
            <div className="max-w-lg space-y-4">
              <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-4">
                {[
                  { key: 'name', label: 'Project name', type: 'text' },
                  { key: 'clientName', label: 'Client name', type: 'text' },
                  { key: 'totalHours', label: 'Total hours', type: 'number' },
                  { key: 'startDate', label: 'Start date', type: 'date' },
                  { key: 'endDate', label: 'End date', type: 'date' },
                ].map(f => (
                  <div key={f.key}>
                    <label className="block text-[11px] font-medium text-gray-700 mb-1">{f.label}</label>
                    <input
                      type={f.type}
                      value={project[f.key]}
                      onChange={e => setProject(p => ({ ...p, [f.key]: e.target.value }))}
                      className="w-full text-[12px] border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-300"
                    />
                  </div>
                ))}
                <button
                  onClick={saveDetails}
                  className="flex items-center gap-1.5 px-4 py-2 text-[11px] font-semibold text-white rounded-lg hover:opacity-90 transition-colors"
                  style={{ backgroundColor: '#7B2CBF' }}
                >
                  <Save className="w-3.5 h-3.5" /> Save changes
                </button>
              </div>
            </div>
          )}

          {/* Team members */}
          {activeTab === 1 && (
            <div className="max-w-xl space-y-4">
              <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                {/* Managers */}
                {[
                  { label: 'Managers', roleFilter: 'MANAGER', items: members.filter(m => m.projectRole === 'MANAGER') },
                  { label: 'Members', roleFilter: 'MEMBER', items: members.filter(m => m.projectRole === 'MEMBER') },
                ].map(group => (
                  <div key={group.label} className="border-b border-gray-100 last:border-0">
                    <div className="px-4 py-2 bg-gray-50 text-[10px] font-semibold text-gray-500 uppercase tracking-wider">{group.label}</div>
                    {group.items.map(m => (
                      <div key={m.userId} className="flex items-center gap-3 px-4 py-2.5 hover:bg-gray-50">
                        <Avatar initials={m.initials} color={m.avatarColor} size={28} />
                        <span className="flex-1 text-[12px] font-medium text-gray-800">{m.name}</span>
                        <select
                          value={m.projectRole}
                          onChange={e => changeRole(m.userId, e.target.value)}
                          className="text-[10px] border border-gray-200 rounded-lg px-2 py-1 focus:outline-none focus:ring-1 focus:ring-purple-300 bg-white"
                        >
                          <option value="MANAGER">Manager</option>
                          <option value="MEMBER">Member</option>
                        </select>
                        <button
                          onClick={() => removeMember(m.userId)}
                          className="text-gray-400 hover:text-red-500 transition-colors"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                    {group.items.length === 0 && (
                      <div className="px-4 py-2 text-[11px] text-gray-400 italic">None</div>
                    )}
                  </div>
                ))}

                {/* Visibility */}
                <div>
                  <div className="px-4 py-2 bg-gray-50 text-[10px] font-semibold text-gray-500 uppercase tracking-wider border-t border-gray-100">Visibility only</div>
                  {visibility.map(m => (
                    <div key={m.userId} className="flex items-center gap-3 px-4 py-2.5 hover:bg-gray-50">
                      <Avatar initials={m.initials} color={m.avatarColor} size={28} />
                      <span className="flex-1 text-[12px] font-medium text-gray-800">{m.name}</span>
                      <span className="text-[10px] text-gray-500 bg-gray-100 px-2 py-1 rounded-full">Visibility</span>
                      <button onClick={() => removeVisibility(m.userId)} className="text-gray-400 hover:text-red-500 transition-colors">
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                  {visibility.length === 0 && (
                    <div className="px-4 py-2 text-[11px] text-gray-400 italic">None</div>
                  )}
                </div>
              </div>

              {/* Add member */}
              <div className="bg-white rounded-xl border border-gray-200 p-4">
                <h3 className="text-[12px] font-semibold text-gray-800 mb-3">Add member</h3>
                <div className="flex gap-2">
                  <select
                    value={addUserId}
                    onChange={e => setAddUserId(e.target.value)}
                    className="flex-1 text-[11px] border border-gray-200 rounded-lg px-2 py-2 focus:outline-none focus:ring-1 focus:ring-purple-300"
                  >
                    <option value="">Select user…</option>
                    {availableUsers.map(u => <option key={u.id} value={u.id}>{u.name} ({u.systemRole})</option>)}
                  </select>
                  <select
                    value={addRole}
                    onChange={e => setAddRole(e.target.value)}
                    className="text-[11px] border border-gray-200 rounded-lg px-2 py-2 focus:outline-none focus:ring-1 focus:ring-purple-300"
                  >
                    <option value="MANAGER">Manager</option>
                    <option value="MEMBER">Member</option>
                    <option value="VISIBILITY">Visibility</option>
                  </select>
                  <button
                    onClick={addMember}
                    disabled={!addUserId}
                    className="flex items-center gap-1 px-3 py-2 text-[11px] font-semibold text-white rounded-lg hover:opacity-90 disabled:opacity-50 transition-all"
                    style={{ backgroundColor: '#7B2CBF' }}
                  >
                    <Plus className="w-3.5 h-3.5" /> Add
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Health status */}
          {activeTab === 2 && (
            <div className="max-w-lg space-y-4">
              <div className="bg-white rounded-xl border border-gray-200 p-5">
                <h3 className="text-[12px] font-semibold text-gray-800 mb-3">Health status</h3>
                <div className="grid grid-cols-2 gap-2 mb-4">
                  {HEALTH_OPTIONS.map(opt => (
                    <button
                      key={opt.value}
                      onClick={() => setProject(p => ({ ...p, healthStatus: opt.value }))}
                      className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-[11px] font-medium transition-all ${
                        project.healthStatus === opt.value ? 'border-2' : 'border-gray-200 hover:border-gray-300'
                      }`}
                      style={project.healthStatus === opt.value ? { borderColor: opt.color, backgroundColor: opt.bg, color: opt.text } : {}}
                    >
                      <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: opt.color }} />
                      {opt.label}
                    </button>
                  ))}
                </div>
                <label className="block text-[11px] font-medium text-gray-700 mb-1">Health note (optional)</label>
                <textarea
                  value={project.healthNote}
                  onChange={e => setProject(p => ({ ...p, healthNote: e.target.value }))}
                  rows={3}
                  placeholder="Add a note about the current health status…"
                  className="w-full text-[12px] border border-gray-200 rounded-lg px-3 py-2 resize-none focus:outline-none focus:ring-2 focus:ring-purple-300"
                />
                <button
                  onClick={() => toast('Health status updated')}
                  className="mt-3 flex items-center gap-1.5 px-4 py-2 text-[11px] font-semibold text-white rounded-lg hover:opacity-90 transition-colors"
                  style={{ backgroundColor: '#7B2CBF' }}
                >
                  <Save className="w-3.5 h-3.5" /> Save status
                </button>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  )
}
