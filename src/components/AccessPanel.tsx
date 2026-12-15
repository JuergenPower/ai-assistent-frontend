import { useState, type SubmitEvent } from 'react'
import CollapsiblePanel from './CollapsiblePanel'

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
    <CollapsiblePanel
      className={`access-panel${authenticationStatus === 'success' || authenticationStatus === 'error' ? ` access-panel--${authenticationStatus}` : ''}`}
      contentClassName="access-panel__content"
      expanded={isAccessOpen}
      onExpandedChange={setIsAccessOpen}
      title="Backend access"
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
    </CollapsiblePanel>
  )
}

export default AccessPanel
