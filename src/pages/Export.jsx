import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Download, FileType, Copy, Mail, AlertTriangle } from 'lucide-react'
import Sidebar from '../components/Sidebar'
import Topbar from '../components/Topbar'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../components/Toast'
import {
  PROJECTS, WEEKLY_UPDATES, WSR_SELECTIONS,
  CURRENT_WEEK, CURRENT_YEAR, getFridayOfWeek, getProjectHours
} from '../mock/data'

const getBullets = (text) => text ? text.split('\n').filter(Boolean) : []

export default function Export() {
  const { id: projectId } = useParams()
  const { user, isManagerOn, getMembershipOn } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()

  const project = PROJECTS.find(p => p.id === projectId)
  const [weekNumber, setWeekNumber] = useState(CURRENT_WEEK)

  if (!project) return <div className="p-8">Project not found.</div>

  const isManager = isManagerOn(project)
  if (!isManager) {
    return (
      <div className="flex h-screen bg-gray-50">
        <Sidebar activeProjectId={projectId} />
        <div className="flex-1 flex flex-col">
          <Topbar breadcrumb={`${project.name} › Export`} />
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <AlertTriangle className="w-10 h-10 text-amber-500 mx-auto mb-3" />
              <p className="text-[13px] text-gray-600">Export access requires Manager role on this project.</p>
            </div>
          </div>
        </div>
      </div>
    )
  }

  const membership = getMembershipOn(project)
  const projectRole = membership?.projectRole || null
  const fridayDate = getFridayOfWeek(weekNumber, CURRENT_YEAR)
  const weeks = Array.from({ length: 8 }, (_, i) => CURRENT_WEEK - 3 + i)

  const teamUpdates = WEEKLY_UPDATES.filter(w => w.projectId === projectId && w.weekNumber === weekNumber && !w.isDraft)
  const selections = WSR_SELECTIONS.filter(s => s.projectId === projectId && s.weekNumber === weekNumber)

  const getClientBullets = (section) => {
    const bullets = []
    teamUpdates.forEach(u => {
      const sel = selections.find(s => s.userId === u.userId)
      if (!sel) return
      const text = section === 'completed' ? u.completedTasks
        : section === 'inProgress' ? u.inProgressTasks
        : section === 'blockers' ? u.blockers : u.nextSteps
      const arr = section === 'completed' ? sel.selectedCompleted
        : section === 'inProgress' ? sel.selectedInProgress
        : section === 'blockers' ? sel.selectedBlockers : sel.selectedNextSteps
      getBullets(text).forEach((b, i) => { if (arr.includes(i)) bullets.push(b) })
    })
    return bullets
  }

  const completedBullets = getClientBullets('completed')
  const inProgressBullets = getClientBullets('inProgress')
  const blockerBullets = getClientBullets('blockers')
  const nextStepsBullets = getClientBullets('nextSteps')

  const used = getProjectHours(projectId)
  const remaining = project.totalHours - used
  const managerName = project.members.find(m => m.projectRole === 'MANAGER')?.name || user.name
  const teamNames = project.members.map(m => m.name).join(', ')

  const emailSubject = `WSR – ${project.name} – Week ${weekNumber}, ${CURRENT_YEAR}`
  const emailBody = `Hi,

Please find the Weekly Status Report for ${project.name} (${project.clientName}) – Week ${weekNumber}, ${CURRENT_YEAR}.

──────────────────────────────────────
SUMMARY
──────────────────────────────────────
Weekend Date   : ${fridayDate}
Utilized Hours : ${used} hrs
Remaining Hours: ${remaining} hrs

──────────────────────────────────────
DELIVERABLES COMPLETED
──────────────────────────────────────
${completedBullets.map(b => `• ${b}`).join('\n') || '• N/A'}

──────────────────────────────────────
TASK IN-PROGRESS
──────────────────────────────────────
${inProgressBullets.map(b => `• ${b}`).join('\n') || '• N/A'}

──────────────────────────────────────
BLOCKERS / ISSUES
──────────────────────────────────────
${blockerBullets.map(b => `• ${b}`).join('\n') || '• None'}

──────────────────────────────────────
PLANNED DELIVERABLES / NEXT STEPS
──────────────────────────────────────
${nextStepsBullets.map(b => `• ${b}`).join('\n') || '• N/A'}

──────────────────────────────────────

Regards,
${managerName}
${project.name} Team`

  const copyEmail = () => {
    navigator.clipboard.writeText(emailBody).then(() => toast('Email copied to clipboard'))
  }

  const openOutlook = () => {
    const mailto = `mailto:?subject=${encodeURIComponent(emailSubject)}&body=${encodeURIComponent(emailBody)}`
    window.open(mailto)
  }

  const PptSection = ({ title, bullets }) => (
    <div className="flex-1 min-w-0">
      <div className="text-white text-[9px] font-bold uppercase tracking-wider px-2 py-1.5" style={{ backgroundColor: '#9B30FF' }}>{title}</div>
      <div className="p-2 bg-white min-h-[80px]">
        {bullets.length > 0
          ? bullets.map((b, i) => (
            <div key={i} className="flex items-start gap-1 mb-1">
              <span className="text-[8px] mt-0.5 text-purple-600 flex-shrink-0">•</span>
              <span className="text-[8px] text-gray-700 leading-tight">{b}</span>
            </div>
          ))
          : <span className="text-[8px] text-gray-300 italic">No items</span>}
      </div>
    </div>
  )

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar activeProjectId={projectId} />
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Topbar breadcrumb={`${project.name} › Export WSR`} projectRole={projectRole} />
        <main className="flex-1 overflow-y-auto p-5">
          {/* Header */}
          <div className="flex items-center justify-between mb-5">
            <div>
              <h1 className="text-[15px] font-semibold text-gray-900">Export WSR</h1>
              <p className="text-[11px] text-gray-500">{project.name} · {project.clientName}</p>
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

          {/* Export buttons */}
          <div className="grid grid-cols-2 gap-3 mb-6 max-w-md">
            <button
              onClick={() => toast('PPTX export coming in Phase 2', 'info')}
              className="flex items-center justify-center gap-2 px-4 py-3 bg-white border border-gray-200 rounded-xl text-[12px] font-medium text-gray-700 hover:border-purple-300 hover:bg-purple-50 hover:text-purple-700 transition-all"
            >
              <Download className="w-4 h-4" /> Download PPTX
            </button>
            <button
              onClick={() => toast('PDF export coming in Phase 2', 'info')}
              className="flex items-center justify-center gap-2 px-4 py-3 bg-white border border-gray-200 rounded-xl text-[12px] font-medium text-gray-700 hover:border-purple-300 hover:bg-purple-50 hover:text-purple-700 transition-all"
            >
              <FileType className="w-4 h-4" /> Download PDF
            </button>
          </div>

          {/* Slide preview */}
          <div className="mb-6">
            <h2 className="text-[12px] font-semibold text-gray-800 mb-3">Slide preview</h2>
            <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm max-w-3xl">
              {/* PPT header */}
              <div className="px-4 py-3 text-white text-[11px] font-bold text-center tracking-wide" style={{ backgroundColor: '#9B30FF' }}>
                {project.name} — WSR Week {weekNumber}, {CURRENT_YEAR}
              </div>

              {/* Meta row */}
              <div className="grid grid-cols-2 border-b border-gray-200 text-[9px]">
                <div className="p-2.5 border-r border-gray-200 space-y-0.5">
                  <div><span className="font-semibold text-gray-700">Team Members:</span> <span className="text-gray-600">{teamNames}</span></div>
                  <div><span className="font-semibold text-gray-700">Weekend Date:</span> <span className="text-gray-600">{fridayDate}</span></div>
                  <div className="flex items-center gap-1"><span className="font-semibold text-gray-700">Health:</span>
                    <span className="w-2 h-2 rounded-full inline-block" style={{ backgroundColor: '#22C55E' }} />
                    <span className="text-gray-600">On Track</span>
                  </div>
                </div>
                <div className="p-2.5 space-y-0.5">
                  <div><span className="font-semibold text-gray-700">Remaining Hours:</span> <span className="text-gray-600">{remaining} hrs</span></div>
                  <div><span className="font-semibold text-gray-700">Utilized Hours:</span> <span className="text-gray-600">{used} hrs</span></div>
                </div>
              </div>

              {/* Top 2 sections */}
              <div className="flex border-b border-gray-200">
                <PptSection title="Deliverables Completed" bullets={completedBullets} />
                <div className="w-px bg-gray-200" />
                <PptSection title="Task In-progress" bullets={inProgressBullets} />
              </div>

              {/* Bottom 3 sections */}
              <div className="flex">
                <div className="w-20 flex-shrink-0 border-r border-gray-200">
                  <div className="text-white text-[8px] font-bold uppercase px-1.5 py-1.5" style={{ backgroundColor: '#9B30FF' }}>Indiv. Hrs</div>
                  <div className="p-1.5">
                    {teamUpdates.map(u => {
                      const member = project.members.find(m => m.userId === u.userId)
                      return (
                        <div key={u.userId} className="text-[8px] text-gray-700 mb-0.5 truncate">
                          {member?.initials}: {u.hoursWorked}h
                        </div>
                      )
                    })}
                  </div>
                </div>
                <PptSection title="Blockers / Issues" bullets={blockerBullets} />
                <div className="w-px bg-gray-200" />
                <PptSection title="Planned Deliverables" bullets={nextStepsBullets} />
              </div>
            </div>
          </div>

          {/* Email draft */}
          <div className="max-w-3xl">
            <h2 className="text-[12px] font-semibold text-gray-800 mb-3">Client email draft</h2>
            <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
              <div className="px-4 py-2.5 border-b border-gray-100 bg-gray-50">
                <div className="text-[10px] text-gray-500">Subject: <span className="text-gray-800 font-medium">{emailSubject}</span></div>
              </div>
              <pre className="p-4 text-[11px] text-gray-700 whitespace-pre-wrap font-sans leading-relaxed overflow-x-auto">{emailBody}</pre>
              <div className="px-4 py-3 border-t border-gray-100 flex gap-2">
                <button
                  onClick={copyEmail}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-medium text-gray-700 bg-white border border-gray-200 rounded-lg hover:border-gray-300 transition-colors"
                >
                  <Copy className="w-3.5 h-3.5" /> Copy email
                </button>
                <button
                  onClick={openOutlook}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-medium text-white rounded-lg transition-colors hover:opacity-90"
                  style={{ backgroundColor: '#7B2CBF' }}
                >
                  <Mail className="w-3.5 h-3.5" /> Open in Outlook
                </button>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}
