import { createContext, useContext } from 'react'
import type { BackendClient } from '../services/BackendService'

const BackendContext = createContext<BackendClient | null>(null)

export function useBackend(): BackendClient {
  const backend = useContext(BackendContext)
  if (backend === null) {
    throw new Error('useBackend must be used inside a BackendProvider.')
  }
  return backend
}

export { BackendContext }
