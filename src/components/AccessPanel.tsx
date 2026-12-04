import { useState, type SubmitEvent } from 'react'

type AccessPanelProps = {
  hasToken: boolean
  onAuthenticate: (token: string) => Promise<boolean>
}

function AccessPanel({ hasToken, onAuthenticate }: AccessPanelProps) {
  const [tokenDraft, setTokenDraft] = useState('')
  const [isAccessOpen, setIsAccessOpen] = useState(!hasToken)
  const [authenticationStatus, setAuthenticationStatus] = useState<
    'idle' | 'pending' | 'success' | 'error'
  >('idle')
  const [authenticationErrorMessage, setAuthenticationErrorMessage] = useState('')

  async function handleAuthenticate(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault() // prevent reload

    const newToken = tokenDraft.trim()
    if (!newToken) {
      return
    }

    setAuthenticationStatus('pending')
    setAuthenticationErrorMessage('')

    try {
      const authenticated = await onAuthenticate(newToken)
      if (authenticated) {
        setAuthenticationStatus('success')
        setTokenDraft('')
        setIsAccessOpen(false)
      } else {
        setAuthenticationStatus('error')
        setAuthenticationErrorMessage(
          'The token was rejected. Check it and try again.',
        )
      }
    } catch (error) {
      setAuthenticationStatus('error')
      setAuthenticationErrorMessage(
        error instanceof Error
          ? error.message
          : 'Could not validate the token. Check the backend connection and try again.',
      )
    }
  }

  return (
    <section
      className={`access-panel${authenticationStatus === 'success' || authenticationStatus === 'error' ? ` access-panel--${authenticationStatus}` : ''}`}
      aria-labelledby="access-heading"
    >
      <div className="access-header">
        <div>
          <h2 id="access-heading">Backend access</h2>
          <p className="access-status" role="status">
            {authenticationStatus === 'pending'
              ? 'Validating token...'
              : authenticationStatus === 'success'
                ? 'Authentication successful. Chat unlocked.'
                : authenticationStatus === 'error'
                  ? 'Authentication failed.'
                  : hasToken
                    ? 'Token stored for this tab session.'
                    : 'Enter a token to unlock the chat.'}
          </p>
        </div>
        <button
          aria-controls="access-token-form"
          aria-expanded={isAccessOpen}
          className="access-toggle"
          onClick={() => setIsAccessOpen((isOpen) => !isOpen)}
          type="button"
        >
          {isAccessOpen ? 'Close' : hasToken ? 'Change token' : 'Enter token'}
        </button>
      </div>
      <div hidden={!isAccessOpen} id="access-token-form">
        <form className="token-form" onSubmit={handleAuthenticate}>
          <label htmlFor="backend-token">Backend token</label>
          <div className="token-form__controls">
            <input
              autoComplete="off"
              id="backend-token"
              onChange={(event) => {
                setTokenDraft(event.target.value)
                setAuthenticationStatus('idle')
                setAuthenticationErrorMessage('')
              }}
              type="password"
              value={tokenDraft}
            />
            <button
              disabled={
                !tokenDraft.trim() || authenticationStatus === 'pending'
              }
              type="submit"
            >
              {authenticationStatus === 'pending'
                ? 'Validating...'
                : 'Authenticate'}
            </button>
          </div>
          {authenticationErrorMessage && (
            <p className="access-error" role="alert">
              {authenticationErrorMessage}
            </p>
          )}
        </form>
      </div>
    </section>
  )
}

export default AccessPanel
