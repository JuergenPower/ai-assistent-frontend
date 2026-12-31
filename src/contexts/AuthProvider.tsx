import { useEffect, useState, type ReactNode } from 'react'
import {
  BackendServiceError,
} from '../services/BackendService'
import { AuthContext, type AuthState } from './auth'
import { useBackend } from './backend'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [authState, setAuthState] = useState<AuthState>({ kind: 'checking' })
  const [retryCount, setRetryCount] = useState(0)
  const backend = useBackend()

  useEffect(() => {
    let active = true
    const unsubscribe = backend.subscribeToSessionExpired(() => {
      setAuthState({
        kind: 'unauthenticated',
        message: 'Your session has expired. Please sign in again.',
      })
    })

    async function restoreSession() {
      try {
        const user = await backend.getSession()
        if (active) {
          setAuthState(
            user === null
              ? { kind: 'unauthenticated', message: '' }
              : { kind: 'authenticated', user },
          )
        }
      } catch (error) {
        if (active) {
          setAuthState({
            kind: 'error',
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
      unsubscribe()
    }
  }, [backend, retryCount])

  async function login(username: string, password: string): Promise<void> {
    const user = await backend.login(username, password)
    setAuthState({ kind: 'authenticated', user })
  }

  async function logout(): Promise<void> {
    await backend.logout()
    setAuthState({ kind: 'unauthenticated', message: '' })
  }

  function retrySessionCheck(): void {
    setAuthState({ kind: 'checking' })
    setRetryCount((count) => count + 1)
  }

  return (
    <AuthContext.Provider
      value={{ authState, login, logout, retrySessionCheck }}
    >
      {children}
    </AuthContext.Provider>
  )
}
