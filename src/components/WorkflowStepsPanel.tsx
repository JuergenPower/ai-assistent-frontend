import { useState } from 'react'
import type { WorkflowStep } from '../services/BackendService'

type WorkflowStepsPanelProps = {
  workflow: WorkflowStep[] | null
}

function WorkflowStepsPanel({ workflow }: WorkflowStepsPanelProps) {
  const [isExpanded, setIsExpanded] = useState(true)

  return (
    <section
      aria-labelledby="workflow-steps-heading"
      className="workflow-panel"
    >
      <div className="workflow-panel__header">
        <h2 id="workflow-steps-heading">Agent steps</h2>
        <button
          aria-controls="workflow-steps-content"
          aria-expanded={isExpanded}
          aria-label={`${isExpanded ? 'Collapse' : 'Expand'} Agent steps`}
          className="panel-toggle"
          onClick={() => setIsExpanded((expanded) => !expanded)}
          type="button"
        >
          <span
            aria-hidden="true"
            className={`panel-toggle__icon${isExpanded ? ' panel-toggle__icon--expanded' : ''}`}
          />
        </button>
      </div>
      <div hidden={!isExpanded} id="workflow-steps-content">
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
      </div>
    </section>
  )
}

export default WorkflowStepsPanel
