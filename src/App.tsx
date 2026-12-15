import { useState } from 'react'
import AccessPanel from './components/AccessPanel'
import ChatPanel from './components/ChatPanel'
import ToolsPanel from './components/ToolsPanel'
import UsagePanel from './components/UsagePanel'
import WorkflowStepsPanel from './components/WorkflowStepsPanel'
import { BackendService, type BackendClient } from './services/BackendService'
import type { WorkflowStep } from './services/BackendService'
import { BackendServiceMock } from './services/BackendServiceMock'
import './App.css'

const TOKEN_STORAGE_KEY = 'ai-investigation-assistant:backend-token'

function createBackendClient(token: string): BackendClient {
  const backendMode = import.meta.env.VITE_BACKEND_MODE ?? 'mock'

  if (backendMode === 'mock') {
    return new BackendServiceMock(token)
  }

  if (backendMode === 'real') {
    const baseUrl = (import.meta.env.VITE_API_BASE_URL ?? '').replace(
      /\/+$/,
      '',
    )
    return new BackendService(baseUrl, token)
  }

  throw new Error(`Unknown backend mode: ${backendMode}`)
}

function App() {
  const [backendService] = useState(
    () => {
      const token = sessionStorage.getItem(TOKEN_STORAGE_KEY) ?? ''
      return createBackendClient(token)
    },
  )
  const [hasToken, setHasToken] = useState(() => backendService.hasToken)
  const [selectedWorkflow, setSelectedWorkflow] = useState<WorkflowStep[] | null>(
    null,
  )

  async function handleAuthenticate(newToken: string): Promise<boolean> {
    setHasToken(false)
    backendService.setToken('')
    sessionStorage.removeItem(TOKEN_STORAGE_KEY)

    const isValid = await backendService.validateToken(newToken)
    if (!isValid) {
      return false
    }

    backendService.setToken(newToken)
    sessionStorage.setItem(TOKEN_STORAGE_KEY, newToken)
    setHasToken(true)
    return true
  }

  return (
    <main className="chat-page">
      <div className="chat-layout">
        <aside className="chat-sidebar">
          <header className="chat-header">
            <img
              alt=""
              className="chat-header__logo"
              src="/applied-ai-lab.png"
            />
            <h1>
              <img
                alt="Applied AI Lab"
                className="chat-header__banner"
                src="/applied-ai-lab-banner.png"
              />
            </h1>
          </header>

          <AccessPanel
            hasToken={hasToken}
            onAuthenticate={handleAuthenticate}
          />

          {hasToken && <UsagePanel backend={backendService} />}
          {hasToken && <WorkflowStepsPanel workflow={selectedWorkflow} />}
          {hasToken && <ToolsPanel backend={backendService} />}
        </aside>

        <section className="chat-main">
          {hasToken ? (
            <ChatPanel
              backend={backendService}
              onWorkflowSelect={setSelectedWorkflow}
            />
          ) : (
            <p className="chat-locked">
              The chat will be available after you authenticate.
            </p>
          )}
        </section>
      </div>
    </main>
  )
}

export default App
