import type { WorkflowStep } from '../services/BackendService'

type WorkflowStepsPanelProps = {
  workflow: WorkflowStep[] | null
}

function WorkflowStepsPanel({ workflow }: WorkflowStepsPanelProps) {
  return (
    <section
      aria-labelledby="workflow-steps-heading"
      className="workflow-panel"
    >
      <div className="workflow-panel__header">
        <div>
          <h2 id="workflow-steps-heading">Agent steps</h2>
          <p>Workflow for the selected answer.</p>
        </div>
      </div>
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
    </section>
  )
}

export default WorkflowStepsPanel
