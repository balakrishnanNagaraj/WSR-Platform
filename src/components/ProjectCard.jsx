import { useNavigate } from 'react-router-dom'
import { FileText, Download, CheckSquare, Eye } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import HealthBadge from './HealthBadge'
import HoursBar from './HoursBar'
import TagPill from './TagPill'
import { AvatarStack } from './Avatar'
import { getProjectHours } from '../mock/data'

export default function ProjectCard({ project }) {
  const navigate = useNavigate()
  const { isManagerOn, getMembershipOn, user } = useAuth()
  const isManager = isManagerOn(project)
  const membership = getMembershipOn(project)
  const isAdmin = user?.systemRole === 'ADMIN'
  const canAct = isManager || (isAdmin && isManager)
  const readOnly = !canAct

  const used = getProjectHours(project.id)
  const allMembers = project.members

  const dueDate = new Date(project.endDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })

  const healthOpts = {
    ON_TRACK: '#22C55E', AT_RISK: '#F59E0B', MINOR_ISSUES: '#F97316',
    CRITICAL: '#EF4444', OFF_TRACK: '#991B1B', NOT_STARTED: '#9CA3AF'
  }
  const borderColor = healthOpts[project.healthStatus] || '#9CA3AF'

  return (
    <div
      className="bg-white rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow cursor-pointer flex flex-col"
      style={{ borderLeft: `3px solid ${borderColor}` }}
      onClick={() => navigate(`/projects/${project.id}/weekly-update`)}
    >
      <div className="p-4 flex-1">
        {/* Header row */}
        <div className="flex items-start justify-between gap-2 mb-2">
          <div className="min-w-0">
            <div className="text-[13px] font-semibold text-gray-900 truncate">{project.name}</div>
            <div className="text-[11px] text-gray-500">{project.clientName}</div>
          </div>
          <div className="flex flex-col items-end gap-1 flex-shrink-0">
            <HealthBadge status={project.healthStatus} size="xs" />
            {isManager && (
              <span className="text-[9px] font-semibold px-1.5 py-0.5 rounded-full bg-[#F3E8FF] text-[#7B2CBF] border border-[#C084FC]">
                Manager
              </span>
            )}
          </div>
        </div>

        {/* Tags */}
        {project.tags.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-3">
            {project.tags.map(t => <TagPill key={t} tag={t} size="xs" />)}
          </div>
        )}

        {/* Hours bar */}
        <div className="mb-2">
          <div className="flex justify-between text-[10px] text-gray-500 mb-1">
            <span>{used} / {project.totalHours} hrs</span>
            <span>{Math.round((used / project.totalHours) * 100)}%</span>
          </div>
          <HoursBar used={used} total={project.totalHours} />
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between mt-3">
          <AvatarStack members={allMembers} max={4} size={22} />
          <span className="text-[10px] text-gray-400">Due {dueDate}</span>
        </div>
      </div>

      {/* Actions */}
      <div
        className="px-4 py-2.5 border-t border-gray-100 flex items-center gap-1"
        onClick={e => e.stopPropagation()}
      >
        {readOnly ? (
          <button
            onClick={() => navigate(`/projects/${project.id}/weekly-update`)}
            className="flex items-center gap-1 px-2 py-1 text-[10px] rounded-md text-gray-600 hover:bg-gray-100 transition-colors"
          >
            <Eye className="w-3 h-3" /> View
          </button>
        ) : (
          <>
            <button
              onClick={() => navigate(`/projects/${project.id}/weekly-update`)}
              className="flex items-center gap-1 px-2 py-1 text-[10px] rounded-md text-gray-600 hover:bg-purple-50 hover:text-purple-700 transition-colors"
            >
              <FileText className="w-3 h-3" /> Update
            </button>
            <button
              onClick={() => navigate(`/projects/${project.id}/export`)}
              className="flex items-center gap-1 px-2 py-1 text-[10px] rounded-md text-gray-600 hover:bg-purple-50 hover:text-purple-700 transition-colors"
            >
              <Download className="w-3 h-3" /> Export
            </button>
            <button
              onClick={() => navigate(`/projects/${project.id}/tasks`)}
              className="flex items-center gap-1 px-2 py-1 text-[10px] rounded-md text-gray-600 hover:bg-purple-50 hover:text-purple-700 transition-colors"
            >
              <CheckSquare className="w-3 h-3" /> Tasks
            </button>
          </>
        )}
      </div>
    </div>
  )
}
