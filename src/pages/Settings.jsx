import { useState } from 'react'
import { Plus, X, Save, Pencil } from 'lucide-react'
import Sidebar from '../components/Sidebar'
import Topbar from '../components/Topbar'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../components/Toast'
import { USERS } from '../mock/data'

const SYSTEM_ROLES = ['ADMIN', 'LEAD', 'DEVELOPER']

const DEFAULT_TAGS = [
  { name: '#FreshMart',   color: '#22C55E' },
  { name: '#Migration',   color: '#3B82F6' },
  { name: '#StyleUnion',  color: '#14B8A6' },
  { name: '#FinTech',     color: '#F59E0B' },
  { name: '#DataProject', color: '#8B5CF6' },
  { name: '#RetailCo',    color: '#EF4444' },
]

export default function Settings() {
  const { user } = useAuth()
  const toast = useToast()

  if (user?.systemRole !== 'ADMIN') {
    return (
      <div className="flex h-screen bg-gray-50">
        <Sidebar />
        <div className="flex-1 flex items-center justify-center text-gray-500 text-[12px]">Admin access required.</div>
      </div>
    )
  }

  const [users, setUsers] = useState(USERS)
  const [tags, setTags] = useState(DEFAULT_TAGS)
  const [newTag, setNewTag] = useState('')
  const [newTagColor, setNewTagColor] = useState('#7B2CBF')
  const [companyName, setCompanyName] = useState('WSR Platform')
  const [primaryColor, setPrimaryColor] = useState('#7B2CBF')
  const [requirePmoApproval, setRequirePmoApproval] = useState(false)
  const [editingUser, setEditingUser] = useState(null)
  const [activeSection, setActiveSection] = useState(0)

  const SECTIONS = ['User management', 'Project tags', 'WSR template', 'Project completion']

  const addTag = () => {
    if (!newTag.trim()) return
    setTags(prev => [...prev, { name: newTag.startsWith('#') ? newTag : '#' + newTag, color: newTagColor }])
    setNewTag('')
    toast('Tag added')
  }

  const removeTag = (name) => { setTags(prev => prev.filter(t => t.name !== name)); toast('Tag removed') }

  const updateUserRole = (id, role) => {
    setUsers(prev => prev.map(u => u.id === id ? { ...u, systemRole: role } : u))
    toast('User role updated')
  }

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Topbar breadcrumb="Settings" />
        <main className="flex-1 overflow-y-auto p-5">
          <div className="flex gap-5">
            {/* Left nav */}
            <div className="w-44 flex-shrink-0 space-y-1">
              {SECTIONS.map((s, i) => (
                <button
                  key={i}
                  onClick={() => setActiveSection(i)}
                  className={`w-full text-left px-3 py-2 rounded-lg text-[12px] transition-colors ${
                    activeSection === i
                      ? 'font-semibold text-white'
                      : 'text-gray-600 hover:bg-gray-100'
                  }`}
                  style={activeSection === i ? { backgroundColor: '#7B2CBF' } : {}}
                >
                  {s}
                </button>
              ))}
            </div>

            {/* Content */}
            <div className="flex-1 max-w-2xl">

              {/* User management */}
              {activeSection === 0 && (
                <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                  <div className="px-5 py-3 border-b border-gray-100 flex items-center justify-between">
                    <h2 className="text-[13px] font-semibold text-gray-900">User management</h2>
                    <button className="flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-semibold text-white rounded-lg hover:opacity-90 transition-colors" style={{ backgroundColor: '#7B2CBF' }}>
                      <Plus className="w-3.5 h-3.5" /> Add user
                    </button>
                  </div>
                  <table className="w-full text-[11px]">
                    <thead className="bg-gray-50 border-b border-gray-100">
                      <tr>
                        {['Name', 'Email', 'System role', 'Actions'].map(h => (
                          <th key={h} className="text-left px-4 py-2.5 text-[10px] font-semibold text-gray-500 uppercase tracking-wider">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {users.map(u => (
                        <tr key={u.id} className="hover:bg-gray-50 transition-colors">
                          <td className="px-4 py-2.5 font-medium text-gray-900">{u.name}</td>
                          <td className="px-4 py-2.5 text-gray-500">{u.email}</td>
                          <td className="px-4 py-2.5">
                            <select
                              value={u.systemRole}
                              onChange={e => updateUserRole(u.id, e.target.value)}
                              className="text-[10px] border border-gray-200 rounded-lg px-2 py-1 focus:outline-none focus:ring-1 focus:ring-purple-300"
                            >
                              {SYSTEM_ROLES.map(r => <option key={r} value={r}>{r}</option>)}
                            </select>
                          </td>
                          <td className="px-4 py-2.5">
                            <div className="flex items-center gap-1">
                              <button className="p-1 text-gray-400 hover:text-gray-600 rounded">
                                <Pencil className="w-3 h-3" />
                              </button>
                              <button
                                className="px-2 py-1 text-[10px] text-red-600 hover:bg-red-50 rounded transition-colors"
                                onClick={() => toast(`${u.name} deactivated`, 'warning')}
                              >
                                Deactivate
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Tags */}
              {activeSection === 1 && (
                <div className="bg-white rounded-xl border border-gray-200 p-5">
                  <h2 className="text-[13px] font-semibold text-gray-900 mb-4">Project tags library</h2>
                  <div className="space-y-2 mb-5">
                    {tags.map(t => (
                      <div key={t.name} className="flex items-center gap-3 py-1.5">
                        <span className="w-5 h-5 rounded-full flex-shrink-0" style={{ backgroundColor: t.color }} />
                        <span className="flex-1 text-[12px] font-medium text-gray-800">{t.name}</span>
                        <button
                          onClick={() => removeTag(t.name)}
                          className="p-1 text-gray-400 hover:text-red-500 transition-colors"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                  <div className="flex gap-2 items-center border-t border-gray-100 pt-4">
                    <input
                      type="text"
                      placeholder="#TagName"
                      value={newTag}
                      onChange={e => setNewTag(e.target.value)}
                      className="flex-1 text-[12px] border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-300"
                    />
                    <input
                      type="color"
                      value={newTagColor}
                      onChange={e => setNewTagColor(e.target.value)}
                      className="w-9 h-9 rounded-lg border border-gray-200 cursor-pointer"
                    />
                    <button
                      onClick={addTag}
                      disabled={!newTag.trim()}
                      className="flex items-center gap-1.5 px-3 py-2 text-[11px] font-semibold text-white rounded-lg hover:opacity-90 disabled:opacity-50 transition-all"
                      style={{ backgroundColor: '#7B2CBF' }}
                    >
                      <Plus className="w-3.5 h-3.5" /> Add
                    </button>
                  </div>
                </div>
              )}

              {/* WSR template */}
              {activeSection === 2 && (
                <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-4">
                  <h2 className="text-[13px] font-semibold text-gray-900">WSR template settings</h2>
                  <div>
                    <label className="block text-[11px] font-medium text-gray-700 mb-1">Company name</label>
                    <input
                      type="text"
                      value={companyName}
                      onChange={e => setCompanyName(e.target.value)}
                      className="w-full text-[12px] border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-300"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-gray-700 mb-1">Primary colour</label>
                    <div className="flex items-center gap-3">
                      <input
                        type="color"
                        value={primaryColor}
                        onChange={e => setPrimaryColor(e.target.value)}
                        className="w-10 h-10 rounded-lg border border-gray-200 cursor-pointer"
                      />
                      <input
                        type="text"
                        value={primaryColor}
                        onChange={e => setPrimaryColor(e.target.value)}
                        className="w-28 text-[12px] border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-300 font-mono"
                      />
                      <div className="w-8 h-8 rounded-lg" style={{ backgroundColor: primaryColor }} />
                    </div>
                  </div>
                  <div className="py-3 px-4 bg-gray-50 rounded-lg border border-gray-200">
                    <div className="text-[11px] font-medium text-gray-600">Logo upload</div>
                    <div className="text-[10px] text-gray-400 mt-0.5">Available in Phase 2</div>
                  </div>
                  <button
                    onClick={() => toast('Template settings saved')}
                    className="flex items-center gap-1.5 px-4 py-2 text-[11px] font-semibold text-white rounded-lg hover:opacity-90 transition-colors"
                    style={{ backgroundColor: '#7B2CBF' }}
                  >
                    <Save className="w-3.5 h-3.5" /> Save settings
                  </button>
                </div>
              )}

              {/* Project completion */}
              {activeSection === 3 && (
                <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-4">
                  <h2 className="text-[13px] font-semibold text-gray-900">Project completion flow</h2>
                  <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-200">
                    <div>
                      <div className="text-[12px] font-medium text-gray-800">Require PMO approval</div>
                      <div className="text-[11px] text-gray-500 mt-0.5">Lead submits "Mark as completed" → Admin approves → project archived</div>
                    </div>
                    <button
                      onClick={() => { setRequirePmoApproval(s => !s); toast('Setting updated') }}
                      className={`relative w-11 h-6 rounded-full transition-colors ${requirePmoApproval ? '' : 'bg-gray-200'}`}
                      style={requirePmoApproval ? { backgroundColor: '#7B2CBF' } : {}}
                    >
                      <span
                        className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${requirePmoApproval ? 'translate-x-5' : 'translate-x-0'}`}
                      />
                    </button>
                  </div>
                  {requirePmoApproval && (
                    <div className="text-[11px] text-blue-700 bg-blue-50 border border-blue-200 rounded-lg px-4 py-3">
                      PMO approval is enabled. Leads must submit for completion before a project is archived.
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}
