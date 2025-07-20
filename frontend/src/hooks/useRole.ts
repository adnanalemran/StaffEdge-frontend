import useAuth from './useAuth'

export type UserRole = 'Admin' | 'User' | 'Guest'

export function useRole() {
  const { user } = useAuth()
  
  const isAdmin = user?.role === 'Admin'
  const isUser = user?.role === 'User'
  const isGuest = user?.role === 'Guest'
  
  const canEditAllTasks = isAdmin
  const canViewAllTasks = isAdmin
  const canEditOwnTasks = isUser || isAdmin
  const canViewOwnTasks = isUser || isAdmin
  
  return {
    isAdmin,
    isUser,
    isGuest,
    canEditAllTasks,
    canViewAllTasks,
    canEditOwnTasks,
    canViewOwnTasks,
    userRole: user?.role as UserRole | undefined
  }
} 