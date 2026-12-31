import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../contexts/auth'

function RequireAdmin() {
  const { authState } = useAuth()

  if (authState.kind !== 'authenticated' || !authState.user.is_admin) {
    return <Navigate to="/chat" replace />
  }

  return <Outlet />
}

export default RequireAdmin
