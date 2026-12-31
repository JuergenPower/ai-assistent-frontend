import { createContext, useContext } from 'react'
import type { AuthenticatedUser } from '../services/BackendService'

export type AuthState =
  | { kind: 'checking' }
  | { kind: 'error'; message: string }
  | { kind: 'unauthenticated'; message: string }
  | { kind: 'authenticated'; user: AuthenticatedUser }

export type AuthContextValue = {
  authState: AuthState
  login: (username: string, password: string) => Promise<void>
  logout: () => Promise<void>
  retrySessionCheck: () => void
}

export const AuthContext = createContext<AuthContextValue | null>(null)

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext)
  if (context === null) {
    throw new Error('useAuth must be used inside an AuthProvider.')
  }
  return context
}
