import { useEffect, useState } from 'react'
import {
  BackendServiceError,
  type AgentToolInfo,
  type BackendClient,
} from '../services/BackendService'
import CollapsiblePanel from './CollapsiblePanel'

type ToolsPanelProps = {
  backend: BackendClient
}

function formatInputSchema(inputSchema: AgentToolInfo['input_schema']): string | undefined {
  const schemaForDisplay = { ...inputSchema }
  delete schemaForDisplay.description

  return JSON.stringify(schemaForDisplay, null, 2)
}

function ToolsPanel({ backend }: ToolsPanelProps) {
  const [tools, setTools] = useState<AgentToolInfo[]>([])
  const [requestError, setRequestError] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [isExpanded, setIsExpanded] = useState(false)

  useEffect(() => {
    let componentStillInDOM = true

    async function loadTools() {
      try {
        const result = await backend.getTools()
        if (componentStillInDOM) {
          setTools(result.tools)
          setRequestError('')
        }
      } catch (error: unknown) {
        if (componentStillInDOM) {
          setRequestError(
            error instanceof BackendServiceError
              ? error.message
              : 'Could not load available tools.',
          )
        }
      } finally {
        if (componentStillInDOM) {
          setIsLoading(false)
        }
      }
    }

    void loadTools()

    return () => {
      componentStillInDOM = false
    }
  }, [backend])

  return (
    <CollapsiblePanel
      ariaBusy={isLoading}
      className="tools-panel"
      expanded={isExpanded}
      onExpandedChange={setIsExpanded}
      title="Tools"
    >
      {isLoading && (
        <p className="tools-loading" role="status">
          Loading tools...
        </p>
      )}
      {requestError && (
        <p className="tools-error" role="alert">
          {requestError}
        </p>
      )}
      {!isLoading && !requestError && tools.length === 0 && (
        <p className="tools-empty">No tools are available.</p>
      )}
      {tools.length > 0 && (
        <ul className="tools-list">
          {tools.map((tool) => (
            <li className="tools-list__item" key={tool.name}>
              <h3 className="tools-list__name">{tool.name}</h3>
              <p className="tools-list__description">{tool.description}</p>
              <details className="tools-list__schema">
                <summary>Input schema</summary>
                <pre>
                  <code>{formatInputSchema(tool.input_schema)}</code>
                </pre>
              </details>
            </li>
          ))}
        </ul>
      )}
    </CollapsiblePanel>
  )
}

export default ToolsPanel
