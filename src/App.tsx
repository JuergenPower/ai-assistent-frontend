import { useState } from 'react'
import AccessPanel from './components/AccessPanel'
import ChatPanel from './components/ChatPanel'
import ToolsPanel from './components/ToolsPanel'
import UsagePanel from './components/UsagePanel'
import WorkflowStepsPanel from './components/WorkflowStepsPanel'
import { useBackendSession } from './hooks/useBackendSession'
import type { WorkflowStep } from './services/BackendService'
import './App.css'

function App() {
  const [selectedWorkflow, setSelectedWorkflow] = useState<WorkflowStep[] | null>(
    null,
  )
  const { backend, session, login, logout, retrySessionCheck } =
    useBackendSession(() => setSelectedWorkflow(null))
  const isAuthenticated =
    session.status === 'ready' && session.username !== null

  async function handleLogout(): Promise<void> {
    await logout()
    setSelectedWorkflow(null)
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
          {/* Access panel area */}
          {session.status === 'checking' ? (
            <p className="access-status" role="status">
              Checking session...
            </p>
          ) : session.status === 'error' ? (
            <div className="access-panel">
              <p className="access-error" role="alert">{session.message}</p>
              <button onClick={retrySessionCheck} type="button">Retry</button>
            </div>
          ) : (
            <AccessPanel
              key={session.username ?? 'signed-out'}
              username={session.username}
              message={session.message}
              onLogin={login}
              onLogout={handleLogout}
            />
          )}

          {isAuthenticated && (
            <>
              <UsagePanel backend={backend} />
              <WorkflowStepsPanel workflow={selectedWorkflow} />
              <ToolsPanel backend={backend} />
            </>
          )}
        </aside>

        <section className="chat-main">
          {isAuthenticated ? (
            <ChatPanel
              backend={backend}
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
