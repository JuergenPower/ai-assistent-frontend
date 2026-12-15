import { useState } from 'react'
import CollapsiblePanel from './CollapsiblePanel'

function ToolsPanel() {
  const [isExpanded, setIsExpanded] = useState(true)

  return (
    <CollapsiblePanel
      className="tools-panel"
      expanded={isExpanded}
      onExpandedChange={setIsExpanded}
      title="Tools"
    />
  )
}

export default ToolsPanel
