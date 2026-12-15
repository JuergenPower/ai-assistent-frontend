import { useId, type ReactNode } from 'react'

type CollapsiblePanelProps = {
  title: string
  className: string
  expanded: boolean
  onExpandedChange: (expanded: boolean) => void
  contentClassName?: string
  ariaBusy?: boolean
  children?: ReactNode
}

function CollapsiblePanel(props: CollapsiblePanelProps) {
  const panelId = useId()
  const headingId = `${panelId}-heading`
  const contentId = `${panelId}-content`

  function handleToggle() {
    props.onExpandedChange(!props.expanded)
  }

  return (
    <section
      aria-busy={props.ariaBusy}
      aria-labelledby={headingId}
      className={`collapsible-panel ${props.className}`}
    >
      <div className="collapsible-panel__header">
        <h2 id={headingId}>{props.title}</h2>
        <button
          aria-controls={contentId}
          aria-expanded={props.expanded}
          aria-label={`${props.expanded ? 'Collapse' : 'Expand'} ${props.title}`}
          className="panel-toggle"
          onClick={handleToggle}
          type="button"
        >
          <span
            aria-hidden="true"
            className={`panel-toggle__icon${props.expanded ? ' panel-toggle__icon--expanded' : ''}`}
          />
        </button>
      </div>
      <div
        className={props.contentClassName}
        hidden={!props.expanded}
        id={contentId}
      >
        {props.children}
      </div>
    </section>
  )
}

export default CollapsiblePanel
