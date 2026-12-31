import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../contexts/auth'

function RequireSession() {
  const { authState, retrySessionCheck } = useAuth()
  const location = useLocation()

  if (authState.kind === 'checking') {
    return <p className="route-status" role="status">Checking session...</p>
  }

  if (authState.kind === 'error') {
    return (
      <div className="route-error">
        <p role="alert">{authState.message}</p>
        <button onClick={retrySessionCheck} type="button">Retry</button>
      </div>
    )
  }

  if (authState.kind === 'unauthenticated') {
    return <Navigate to="/login" replace state={{ from: location }} />
  }
  // authenticated
  return <Outlet />
}

export default RequireSession
