import { Navigate } from 'react-router-dom'
import useAuth from '../hooks/useAuth'
import EmployeeDashboard from './EmployeeDashboard'
import ManagerDashboard from './ManagerDashboard'
import HRDashboard from './HRDashboard'

export default function Dashboard() {
  const { user } = useAuth()

  if (user?.role === 'HR') return <HRDashboard />
  if (user?.role === 'Manager') return <ManagerDashboard />
  if (user?.role === 'Employee') return <EmployeeDashboard />
  return <Navigate to="/forbidden" replace />
}
