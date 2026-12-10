import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

export function RequireAuth() {
  const { user, loading } = useAuth()
  if (loading) return <div className="page section"><p className="muted">Loading...</p></div>
  if (!user) return <Navigate to="/login" replace />
  return <Outlet />
}
export function RequireAdmin() {
  const { user, loading } = useAuth()
  if (loading) return <div className="page section"><p className="muted">Loading...</p></div>
  if (!user) return <Navigate to="/login" replace />
  if (user.role !== 'admin') return <Navigate to="/dashboard" replace />
  return <Outlet />
}
export function RedirectIfAuthed() {
  const { user, loading } = useAuth()
  if (loading) return <div className="page section"><p className="muted">Loading...</p></div>
  if (user) return <Navigate to={user.role==='admin'?'/admin':'/dashboard'} replace />
  return <Outlet />
}
