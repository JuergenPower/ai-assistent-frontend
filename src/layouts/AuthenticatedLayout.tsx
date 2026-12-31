import { useState } from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import { BackendServiceError } from '../services/BackendService'
import { useAuth } from '../contexts/auth'

function AuthenticatedLayout() {
  const { authState, logout } = useAuth()
  const [logoutError, setLogoutError] = useState('')

  if (authState.kind !== 'authenticated') {
    return null
  }

  async function handleLogout() {
    setLogoutError('')
    try {
      await logout()
    } catch (error) {
      setLogoutError(
        error instanceof BackendServiceError
          ? error.message
          : 'Could not sign out. Check the backend connection and try again.',
      )
    }
  }

  return (
    <div className="authenticated-layout">
      <header className="app-header">
        <div className="app-brand">
          <img alt="" className="chat-header__logo" src="/applied-ai-lab.png" />
          <h1>
            <img
              alt="Applied AI Lab"
              className="chat-header__banner"
              src="/applied-ai-lab-banner.png"
            />
          </h1>
        </div>
        <nav aria-label="Main navigation" className="app-navigation">
          <NavLink className={({ isActive }) => isActive ? 'app-navigation__link app-navigation__link--active' : 'app-navigation__link'} to="/chat">
            Chat
          </NavLink>
          <NavLink className={({ isActive }) => isActive ? 'app-navigation__link app-navigation__link--active' : 'app-navigation__link'} to="/briefings">
            Briefings
          </NavLink>
          {authState.user.is_admin && (
            <NavLink className={({ isActive }) => isActive ? 'app-navigation__link app-navigation__link--active' : 'app-navigation__link'} to="/admin/users">
              User Management
            </NavLink>
          )}
        </nav>
        <div className="app-account">
          <span>{authState.user.username}</span>
          <button onClick={handleLogout} type="button">Sign out</button>
        </div>
      </header>
      {logoutError && <p className="app-error" role="alert">{logoutError}</p>}
      <div className="authenticated-content">
        <Outlet />
      </div>
    </div>
  )
}

export default AuthenticatedLayout
