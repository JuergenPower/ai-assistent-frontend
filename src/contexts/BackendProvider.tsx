import { useState, type ReactNode } from 'react'
import { BackendService, type BackendClient } from '../services/BackendService'
import { BackendServiceMock } from '../services/BackendServiceMock'
import { BackendContext } from './backend'

function createBackendClient(): BackendClient {
  const backendMode = import.meta.env.VITE_BACKEND_MODE ?? 'mock'

  if (backendMode === 'mock') {
    return new BackendServiceMock()
  }

  if (backendMode === 'real') {
    const baseUrl = (import.meta.env.VITE_API_BASE_URL ?? '').replace(
      /\/+$/,
      '',
    )
    return new BackendService(baseUrl)
  }

  throw new Error(`Unknown backend mode: ${backendMode}`)
}

export function BackendProvider({ children }: { children: ReactNode }) {
  const [backend] = useState(createBackendClient)

  return (
    <BackendContext.Provider value={backend}>
      {children}
    </BackendContext.Provider>
  )
}
