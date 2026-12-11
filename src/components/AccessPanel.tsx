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
  >(hasToken ? 'success' : 'idle')
  const [authenticationErrorMessage, setAuthenticationErrorMessage] = useState('')

  async function handleAuthenticate(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault() // prevent reload

    const formToken = new FormData(event.currentTarget).get('backend-token')
    const newToken =
      typeof formToken === 'string' ? formToken.trim() : tokenDraft.trim()
    if (!newToken) {
      setAuthenticationStatus('error')
      setAuthenticationErrorMessage('Enter a backend token.')
      return
    }

    setTokenDraft(newToken)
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
        <h2 id="access-heading">Backend access</h2>
        <button
          aria-controls="access-panel-content"
          aria-expanded={isAccessOpen}
          aria-label={`${isAccessOpen ? 'Collapse' : 'Expand'} Backend access`}
          className="panel-toggle"
          onClick={() => setIsAccessOpen((isOpen) => !isOpen)}
          type="button"
        >
          <span
            aria-hidden="true"
            className={`panel-toggle__icon${isAccessOpen ? ' panel-toggle__icon--expanded' : ''}`}
          />
        </button>
      </div>
      <div
        className="access-panel__content"
        hidden={!isAccessOpen}
        id="access-panel-content"
      >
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
        <form className="token-form" onSubmit={handleAuthenticate}>
          <label htmlFor="backend-token">Backend token</label>
          <div className="token-form__controls">
            <input
              autoComplete="off"
              id="backend-token"
              name="backend-token"
              onChange={(event) => {
                setTokenDraft(event.target.value)
                setAuthenticationStatus('idle')
                setAuthenticationErrorMessage('')
              }}
              type="password"
              value={tokenDraft}
            />
            <button
              disabled={authenticationStatus === 'pending'}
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
