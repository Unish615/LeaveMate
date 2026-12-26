import { Navigate, Outlet } from 'react-router-dom'
import useAuth from '../hooks/useAuth'

export default function RoleRoute({ roles = [] }) {
  const { user, loading } = useAuth()
  if (loading) return <div className="loading">Getting things ready…</div>
  if (!user) return <Navigate to="/login" replace />
  return roles.includes(user.role) ? <Outlet /> : <Navigate to="/forbidden" replace />
}
