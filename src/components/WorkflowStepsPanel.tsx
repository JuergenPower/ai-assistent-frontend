import { useState } from 'react'
import type { WorkflowStep } from '../services/BackendService'
import CollapsiblePanel from './CollapsiblePanel'

type WorkflowStepsPanelProps = {
  workflow: WorkflowStep[] | null
}

function WorkflowStepsPanel({ workflow }: WorkflowStepsPanelProps) {
  const [isExpanded, setIsExpanded] = useState(false)

  return (
    <CollapsiblePanel
      className="workflow-panel"
      expanded={isExpanded}
      onExpandedChange={setIsExpanded}
      title="Agent steps"
    >
        <p className="workflow-panel__description">
          Workflow for the selected answer.
        </p>
        {workflow === null ? (
          <p className="workflow-empty">
            Select “Agent steps” on an assistant answer to inspect its workflow.
          </p>
        ) : workflow.length === 0 ? (
          <p className="workflow-empty">No workflow steps were reported.</p>
        ) : (
          <ol className="workflow-list">
            {workflow.map((step, index) => (
              <li className="workflow-step" key={`${step.node}-${index}`}>
                <span className={`workflow-step__status workflow-step__status--${step.status}`}>
                  {step.status}
                </span>
                <div>
                  <strong>{step.node}</strong>
                  <p>{step.message}</p>
                </div>
              </li>
            ))}
          </ol>
        )}
    </CollapsiblePanel>
  )
}

export default WorkflowStepsPanel
