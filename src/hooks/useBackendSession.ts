import { useEffect, useState } from 'react'
import {
  BackendService,
  BackendServiceError,
  type BackendClient,
} from '../services/BackendService'
import { BackendServiceMock } from '../services/BackendServiceMock'

type SessionState =
  | { status: 'checking' }
  | { status: 'error'; message: string }
  | { status: 'ready'; username: string | null; message: string }

function createBackendClient(onSessionExpired: () => void): BackendClient {
  const backendMode = import.meta.env.VITE_BACKEND_MODE ?? 'mock'

  if (backendMode === 'mock') {
    return new BackendServiceMock()
  }

  if (backendMode === 'real') {
    const baseUrl = (import.meta.env.VITE_API_BASE_URL ?? '').replace(
      /\/+$/,
      '',
    )
    return new BackendService(baseUrl, onSessionExpired)
  }

  throw new Error(`Unknown backend mode: ${backendMode}`)
}

export function useBackendSession(onSessionExpired: () => void) {
  const [session, setSession] = useState<SessionState>({ status: 'checking' })
  const [retryCount, setRetryCount] = useState(0)
  const [backend] = useState(() =>
    createBackendClient(() => {
      onSessionExpired()
      setSession({
        status: 'ready',
        username: null,
        message: 'Your session has expired. Please sign in again.',
      })
    }),
  )

  useEffect(() => {
    let active = true
    sessionStorage.removeItem('ai-investigation-assistant:backend-token')

    async function restoreSession() {
      try {
        const username = await backend.getSession()
        if (active) {
          setSession({ status: 'ready', username, message: '' })
        }
      } catch (error) {
        if (active) {
          setSession({
            status: 'error',
            message:
              error instanceof BackendServiceError
                ? error.message
                : 'Could not check your session. Check the backend connection and try again.',
          })
        }
      }
    }

    void restoreSession()
    return () => {
      active = false
    }
  }, [backend, retryCount])

  async function login(username: string, password: string): Promise<void> {
    const authenticatedUsername = await backend.login(username, password)
    setSession({
      status: 'ready',
      username: authenticatedUsername,
      message: '',
    })
  }

  async function logout(): Promise<void> {
    await backend.logout()
    setSession({ status: 'ready', username: null, message: '' })
  }

  function retrySessionCheck(): void {
    setSession({ status: 'checking' })
    setRetryCount((count) => count + 1)
  }

  return { backend, session, login, logout, retrySessionCheck }
}
