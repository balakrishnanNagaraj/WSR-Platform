import { createContext, useContext, useState } from 'react'
import { USERS, PROJECTS } from '../mock/data'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)

  const login = (email, password) => {
    const found = USERS.find(u => u.email === email && u.password === password)
    if (found) { setUser(found); return true }
    return false
  }
  const logout = () => setUser(null)

  const getMembershipOn = (project) => {
    if (!user) return null
    return project.members.find(m => m.userId === user.id) ||
           project.visibilityMembers?.find(m => m.userId === user.id) || null
  }

  const isManagerOn = (project) => {
    if (!user) return false
    const m = getMembershipOn(project)
    return m?.projectRole === 'MANAGER'
  }

  const canSeeProject = (project) => {
    if (!user) return false
    if (user.systemRole === 'ADMIN') return true
    return project.members.some(m => m.userId === user.id) ||
           project.visibilityMembers?.some(m => m.userId === user.id)
  }

  const getVisibleProjects = (view = 'all') => {
    if (!user) return []
    if (user.systemRole === 'ADMIN') {
      if (view === 'mine') return PROJECTS.filter(p => isManagerOn(p))
      return PROJECTS
    }
    return PROJECTS.filter(p => canSeeProject(p))
  }

  const getContextRole = (project) => {
    if (!user || !project) return user?.systemRole || null
    const m = getMembershipOn(project)
    return m?.projectRole || null
  }

  return (
    <AuthContext.Provider value={{
      user, setUser, login, logout,
      isManagerOn, canSeeProject, getVisibleProjects,
      getMembershipOn, getContextRole
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
