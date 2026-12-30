import { useState, type SubmitEvent } from 'react'
import { BackendServiceError } from '../services/BackendService'
import CollapsiblePanel from './CollapsiblePanel'

type AccessPanelProps = {
  username: string | null
  message: string
  onLogin: (username: string, password: string) => Promise<void>
  onLogout: () => Promise<void>
}

function AccessPanel({ username, message, onLogin, onLogout }: AccessPanelProps) {
  const [isAccessOpen, setIsAccessOpen] = useState(username === null)
  const [isPending, setIsPending] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  async function handleLogin(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    const name = data.get('username')
    const password = data.get('password')
    if (typeof name !== 'string' || typeof password !== 'string') {
      setErrorMessage('Enter your username and password.')
      return
    }
    if (Array.from(name).length < 1 || Array.from(name).length > 100) {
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
      await onLogin(name, password)
      form.reset()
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

  async function handleLogout() {
    setIsPending(true)
    setErrorMessage('')
    try {
      await onLogout()
    } catch (error) {
      setErrorMessage(
        error instanceof BackendServiceError
          ? error.message
          : 'Could not sign out. Check the backend connection and try again.',
      )
    } finally {
      setIsPending(false)
    }
  }

  return (
    <CollapsiblePanel
      className={`access-panel${username !== null ? ' access-panel--success' : errorMessage ? ' access-panel--error' : ''}`}
      contentClassName="access-panel__content"
      expanded={isAccessOpen}
      onExpandedChange={setIsAccessOpen}
      title="Backend access"
    >
      <p className="access-status" role="status">
        {username !== null ? `Signed in as ${username}.` : message || 'Sign in to unlock the chat.'}
      </p>
      {username === null ? (
        <form className="access-form" onSubmit={handleLogin}>
          <label htmlFor="username">Username</label>
          <input autoComplete="username" id="username" name="username" required />
          <label htmlFor="password">Password</label>
          <input autoComplete="current-password" id="password" name="password" type="password" required />
          <button disabled={isPending} type="submit">
            {isPending ? 'Signing in...' : 'Sign in'}
          </button>
        </form>
      ) : (
        <div className="access-form">
          <button disabled={isPending} onClick={handleLogout} type="button">
            {isPending ? 'Signing out...' : 'Sign out'}
          </button>
        </div>
      )}
      {errorMessage && <p className="access-error" role="alert">{errorMessage}</p>}
    </CollapsiblePanel>
  )
}

export default AccessPanel
