import { useEffect, useState } from 'react'
import {
  BackendServiceError,
  type BackendClient,
  type UsageData,
  type UsageError,
} from '../services/BackendService'

const USAGE_POLL_INTERVAL_MS = 60_000

type UsagePanelProps = {
  backend: BackendClient
}

function formatUsage(value: number, unit: string): string {
  return `${value.toLocaleString(undefined, { maximumFractionDigits: 2 })} ${unit}`
}

function usagePercentage(usageData: UsageData): number | null {
  if (usageData.limit === null || usageData.limit <= 0) {
    return null
  }

  return Math.min(100, Math.max(0, (usageData.current_usage / usageData.limit) * 100))
}

function UsageItem({ usageData }: { usageData: UsageData }) {
  const percentage = usagePercentage(usageData)
  const isOverLimit = usageData.limit !== null && usageData.current_usage > usageData.limit

  return (
    <li className="usage-item">
      <div className="usage-item__header">
        <div>
          <h3>{usageData.provider}</h3>
          <p className="usage-item__period">{usageData.billing_period.label}</p>
        </div>
        <strong>
          {formatUsage(usageData.current_usage, usageData.unit)}
          {usageData.limit !== null && ` / ${formatUsage(usageData.limit, usageData.unit)}`}
        </strong>
      </div>
      {percentage === null ? (
        <p className="usage-item__unlimited">No usage limit reported.</p>
      ) : (
        <div
          aria-label={`${usageData.provider} usage: ${percentage.toFixed(0)} percent`}
          aria-valuemax={100}
          aria-valuemin={0}
          aria-valuenow={percentage}
          className={`usage-bar${isOverLimit ? ' usage-bar--over-limit' : ''}`}
          role="progressbar"
        >
          <span style={{ width: `${percentage}%` }} />
        </div>
      )}
    </li>
  )
}

function UsageErrorList({ errors }: { errors: UsageError[] }) {
  if (errors.length === 0) {
    return null
  }

  return (
    <div className="usage-errors" role="alert">
      {errors.map((error, index) => (
        <p key={`${error.provider}-${error.code}-${index}`}>
          {error.provider}: {error.message}
        </p>
      ))}
    </div>
  )
}

function UsagePanel({ backend }: UsagePanelProps) {
  const [usage, setUsage] = useState<UsageData[]>([])
  const [usageErrors, setUsageErrors] = useState<UsageError[]>([])
  const [requestError, setRequestError] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [isExpanded, setIsExpanded] = useState(true)

  useEffect(() => {
    let componentStillInDOM = true
    let timeoutId: number | undefined

    async function loadUsage() {
      try {
        const result = await backend.getUsage()
        if (!componentStillInDOM) {
          return
        }

        setUsage(result.usage)
        setUsageErrors(result.errors)
        setRequestError('')
      } catch (error: unknown) {
        if (!componentStillInDOM) {
          return
        }

        setRequestError(
          error instanceof BackendServiceError
            ? error.message
            : 'Could not load usage information.',
        )
      } finally {
        if (componentStillInDOM) {
          setIsLoading(false)
          timeoutId = window.setTimeout(loadUsage, USAGE_POLL_INTERVAL_MS)
        }
      }
    }

    void loadUsage()

    return () => {
      componentStillInDOM = false
      if (timeoutId !== undefined) {
        window.clearTimeout(timeoutId)
      }
    }
  }, [backend])

  return (
    <section aria-busy={isLoading} className="usage-panel" aria-labelledby="usage-heading">
      <div className="usage-panel__header">
        <h2 id="usage-heading">Usage</h2>
        <button
          aria-controls="usage-panel-content"
          aria-expanded={isExpanded}
          aria-label={`${isExpanded ? 'Collapse' : 'Expand'} Usage`}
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
      <div hidden={!isExpanded} id="usage-panel-content">
        {isLoading && (
          <p className="usage-panel__loading" role="status">
            Loading...
          </p>
        )}
        {requestError && (
          <p className="usage-error" role="alert">
            {requestError}
          </p>
        )}
        {!isLoading && usage.length === 0 && !requestError && (
          <p className="usage-empty">No usage information is available.</p>
        )}
        {usage.length > 0 && (
          <ul className="usage-list">
            {usage.map((item) => (
              <UsageItem key={`${item.provider}-${item.scope}`} usageData={item} />
            ))}
          </ul>
        )}
        <UsageErrorList errors={usageErrors} />
      </div>
    </section>
  )
}

export default UsagePanel
