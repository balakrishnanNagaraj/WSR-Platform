import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { AuthProvider, useAuth } from './context/AuthContext'
import { ToastProvider } from './components/Toast'
import Dashboard from './pages/Dashboard'
import WeeklyUpdate from './pages/WeeklyUpdate'
import Export from './pages/Export'
import ExportHub from './pages/ExportHub'
import Tasks from './pages/Tasks'
import ProjectSettings from './pages/ProjectSettings'
import ProjectsHub from './pages/ProjectsHub'
import MyHistory from './pages/MyHistory'
import Settings from './pages/Settings'
import Analytics from './pages/Analytics'
import domo from 'ryuu.js'

function Protected({ children }: { children: React.ReactNode }) {
  const { user } = useAuth()
  return user ? <>{children}</> : <Navigate to="/" replace />
}

function AccessGate() {
  const { setUser } = useAuth()
  const [loading, setLoading] = useState(true)
  const [redirectPath, setRedirectPath] = useState('/dashboard')
  const GROUP_ID = 1376329132
 

  useEffect(() => {
    async function checkGroupAccess() {
      const currentUserId = String(domo.env.userId || '')
      const name = String(domo.env.userName || 'Domo User')
      const initials = name
        .split(' ')
        .filter(Boolean)
        .map(part => part[0])
        .join('')
        .slice(0, 2)
        .toUpperCase() || 'DU'

      try {
        const group = await domo.get(`/domo/groups/v1/${GROUP_ID}`)
        const groupUserIds = Array.isArray(group.userIds)
          ? group.userIds.map(String)
          : []
        const isGroupMember = currentUserId && groupUserIds.includes(currentUserId)

        setUser({
          id: currentUserId,
          name,
          initials,
          systemRole: isGroupMember ? 'ADMIN' : 'LEAD'
        })

        setRedirectPath(isGroupMember ? '/projects-hub' : '/dashboard')
      } catch (error) {
        console.error(error)
        setUser({
          id: currentUserId || 'unknown',
          name,
          initials,
          systemRole: 'LEAD'
        })
        setRedirectPath('/dashboard')
      } finally {
        setLoading(false)
      }
    }
    checkGroupAccess()
  }, [setUser])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 text-gray-700">
        <div className="text-center">
          <p className="text-sm font-medium">Checking access…</p>
        </div>
      </div>
    )
  }

  return <Navigate to={redirectPath} replace />
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<AccessGate />} />
      <Route path="/dashboard" element={<Protected><Dashboard /></Protected>} />
      <Route path="/weekly-update" element={<Protected><WeeklyUpdate /></Protected>} />
      <Route path="/projects/:id/weekly-update" element={<Protected><WeeklyUpdate /></Protected>} />
      <Route path="/projects/:id/export" element={<Protected><Export /></Protected>} />
      <Route path="/projects/:id/tasks" element={<Protected><Tasks /></Protected>} />
      <Route path="/projects/:id/settings" element={<Protected><ProjectSettings /></Protected>} />
      <Route path="/projects/:id/analytics" element={<Protected><Analytics /></Protected>} />
      <Route path="/export-hub" element={<Protected><ExportHub /></Protected>} />
      <Route path="/projects-hub" element={<Protected><ProjectsHub /></Protected>} />
      <Route path="/my-history" element={<Protected><MyHistory /></Protected>} />
      <Route path="/settings" element={<Protected><Settings /></Protected>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </ToastProvider>
    </AuthProvider>
  )
}
