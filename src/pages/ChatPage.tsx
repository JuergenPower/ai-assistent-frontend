import { useState } from 'react'
import ChatPanel from '../components/ChatPanel'
import ToolsPanel from '../components/ToolsPanel'
import UsagePanel from '../components/UsagePanel'
import WorkflowStepsPanel from '../components/WorkflowStepsPanel'
import { useBackend } from '../contexts/backend'
import type { WorkflowStep } from '../services/BackendService'

function ChatPage() {
  const backend = useBackend()
  const [selectedWorkflow, setSelectedWorkflow] = useState<WorkflowStep[] | null>(
    null,
  )

  return (
    <div className="chat-layout">
      <aside aria-label="Agent information" className="chat-sidebar">
        <UsagePanel backend={backend} />
        <WorkflowStepsPanel workflow={selectedWorkflow} />
        <ToolsPanel backend={backend} />
      </aside>
      <section className="chat-main">
        <ChatPanel backend={backend} onWorkflowSelect={setSelectedWorkflow} />
      </section>
    </div>
  )
}

export default ChatPage
