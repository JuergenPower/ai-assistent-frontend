import { useState, type SubmitEvent } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { BackendServiceError } from '../services/BackendService'
import { useAuth } from '../contexts/auth'

function getReturnPath(state: unknown): string {
  if (
    typeof state === 'object' &&
    state !== null &&
    'from' in state &&
    typeof state.from === 'object' &&
    state.from !== null &&
    'pathname' in state.from &&
    typeof state.from.pathname === 'string' &&
    state.from.pathname.startsWith('/') &&
    !state.from.pathname.startsWith('//')
  ) {
    return state.from.pathname
  }
  return '/chat'
}

function LoginPage() {
  const { authState, login, retrySessionCheck } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [errorMessage, setErrorMessage] = useState('')
  const [isPending, setIsPending] = useState(false)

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

  if (authState.kind === 'authenticated') {
    return <Navigate to="/chat" replace />
  }

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    const username = data.get('username')
    const password = data.get('password')
    if (typeof username !== 'string' || typeof password !== 'string') {
      setErrorMessage('Enter your username and password.')
      return
    }
    if (Array.from(username).length < 1 || Array.from(username).length > 100) {
      setErrorMessage('The username must contain 1 to 100 characters.')
      return
    }
    if (Array.from(password).length < 8 || Array.from(password).length > 32) {
      setErrorMessage('The password must contain 8 to 32 characters.')
      return
    }

    setIsPending(true)
    setErrorMessage('')
    try {
      await login(username, password)
      navigate(getReturnPath(location.state), { replace: true })
    } catch (error) {
      setErrorMessage(
        error instanceof BackendServiceError && error.status === 401
          ? 'The username or password was rejected.'
          : error instanceof BackendServiceError
            ? error.message
            : 'Could not sign in. Check the backend connection and try again.',
      )
    } finally {
      setIsPending(false)
    }
  }
  // unauthenticated user view
  return (
    <main className="login-page">
      <section aria-labelledby="login-title" className="login-card">
        <img
          alt="Applied AI Lab"
          className="login-logo"
          src="/applied-ai-lab-banner.png"
        />
        <h1 id="login-title">Sign in</h1>
        {authState.message && <p className="access-status" role="status">{authState.message}</p>}
        <form className="access-form" onSubmit={handleSubmit}>
          <label htmlFor="username">Username</label>
          <input autoComplete="username" id="username" name="username" required />
          <label htmlFor="password">Password</label>
          <input autoComplete="current-password" id="password" name="password" type="password" required />
          <button disabled={isPending} type="submit">
            {isPending ? 'Signing in...' : 'Sign in'}
          </button>
        </form>
        {errorMessage && <p className="access-error" role="alert">{errorMessage}</p>}
      </section>
    </main>
  )
}

export default LoginPage
