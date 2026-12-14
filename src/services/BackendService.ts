export type ResponseMessage = {
  role: 'user' | 'assistant'
  content: string
}

export type WorkflowStep = {
  node: string
  message: string
  status: string
}

export type ResponsesResult = {
  text: string
  workflow: WorkflowStep[]
}

export type BillingPeriod = {
  type: 'calendar_month' | 'provider_billing_cycle'
  label: string
  start: string | null
  end: string | null
}

export type UsageData = {
  provider: string
  scope: string
  current_usage: number
  limit: number | null
  unit: string
  billing_period: BillingPeriod
  retrieved_at: string
}

export type UsageError = {
  provider: string
  field: string | null
  code: string
  message: string
}

export type UsageResponse = {
  usage: UsageData[]
  errors: UsageError[]
}

export interface BackendClient {
  setToken(token: string): void
  readonly hasToken: boolean
  validateToken(token: string): Promise<boolean>
  createResponse(messages: ResponseMessage[]): Promise<ResponsesResult>
  getUsage(): Promise<UsageResponse>
}

type TokenValidationResult = {
  valid: boolean
}

type ResponsesRequest = {
  messages: ResponseMessage[]
}

export class BackendServiceError extends Error {
  public readonly status: number

  constructor(message: string, status: number) {
    super(message)
    this.name = 'BackendServiceError'
    this.status = status
  }
}

function isResponsesResult(value: unknown): value is ResponsesResult {
  return (
    typeof value === 'object' &&
    value !== null &&
    'text' in value &&
    typeof value.text === 'string' &&
    'workflow' in value &&
    Array.isArray(value.workflow) &&
    value.workflow.every(isWorkflowStep)
  )
}

function isWorkflowStep(value: unknown): value is WorkflowStep {
  return (
    typeof value === 'object' &&
    value !== null &&
    'node' in value &&
    typeof value.node === 'string' &&
    'message' in value &&
    typeof value.message === 'string' &&
    'status' in value &&
    typeof value.status === 'string'
  )
}

function isTokenValidationResult(
  value: unknown,
): value is TokenValidationResult {
  return (
    typeof value === 'object' &&
    value !== null &&
    'valid' in value &&
    typeof value.valid === 'boolean'
  )
}

function isBillingPeriod(value: unknown): value is BillingPeriod {
  return (
    typeof value === 'object' &&
    value !== null &&
    'type' in value &&
    (value.type === 'calendar_month' ||
    value.type === 'provider_billing_cycle' ||
    value.type === 'daily') &&
    'label' in value &&
    typeof value.label === 'string' &&
    'start' in value &&
    (typeof value.start === 'string' || value.start === null) &&
    'end' in value &&
    (typeof value.end === 'string' || value.end === null)
  )
}

function isUsageData(value: unknown): value is UsageData {
  return (
    typeof value === 'object' &&
    value !== null &&
    'provider' in value &&
    typeof value.provider === 'string' &&
    'scope' in value &&
    typeof value.scope === 'string' &&
    'current_usage' in value &&
    typeof value.current_usage === 'number' &&
    Number.isFinite(value.current_usage) &&
    'limit' in value &&
    (typeof value.limit === 'number' || value.limit === null) &&
    (value.limit === null || Number.isFinite(value.limit)) &&
    'unit' in value &&
    typeof value.unit === 'string' &&
    'billing_period' in value &&
    isBillingPeriod(value.billing_period) &&
    'retrieved_at' in value &&
    typeof value.retrieved_at === 'string'
  )
}

function isUsageError(value: unknown): value is UsageError {
  return (
    typeof value === 'object' &&
    value !== null &&
    'provider' in value &&
    typeof value.provider === 'string' &&
    'field' in value &&
    (typeof value.field === 'string' || value.field === null) &&
    'code' in value &&
    typeof value.code === 'string' &&
    'message' in value &&
    typeof value.message === 'string'
  )
}

function isUsageResponse(value: unknown): value is UsageResponse {
  return (
    typeof value === 'object' &&
    value !== null &&
    'usage' in value &&
    Array.isArray(value.usage) &&
    value.usage.every(isUsageData) &&
    'errors' in value &&
    Array.isArray(value.errors) &&
    value.errors.every(isUsageError)
  )
}

export class BackendService implements BackendClient {
  private readonly baseUrl: string
  private token: string

  constructor(baseUrl: string, token: string) {
    this.baseUrl = baseUrl
    this.token = token
  }

  setToken(token: string): void {
    this.token = token
  }

  get hasToken(): boolean {
    return this.token.length > 0
  }

  async validateToken(token: string): Promise<boolean> {
    const response = await fetch(`${this.baseUrl}/api/auth/validate`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })

    if (response.status === 401 || response.status === 403) {
      return false
    }

    if (!response.ok) {
      throw new BackendServiceError(
        `The backend returned HTTP ${response.status}.`,
        response.status,
      )
    }

    let result: unknown
    try {
      result = await response.json()
    } catch {
      throw new BackendServiceError(
        'The backend returned invalid JSON.',
        response.status,
      )
    }

    if (!isTokenValidationResult(result)) {
      throw new BackendServiceError(
        'The backend response did not contain a valid field.',
        response.status,
      )
    }

    return result.valid
  }

  async createResponse(messages: ResponseMessage[]): Promise<ResponsesResult> {
    const requestBody: ResponsesRequest = { messages }
    const response = await fetch(`${this.baseUrl}/api/responses`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${this.token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestBody),
    })

    if (!response.ok) {
      throw new BackendServiceError(
        `The backend returned HTTP ${response.status}.`,
        response.status,
      )
    }

    let result: unknown
    try {
      result = await response.json()
    } catch {
      throw new BackendServiceError(
        'The backend returned invalid JSON.',
        response.status,
      )
    }

    if (!isResponsesResult(result)) {
      throw new BackendServiceError(
        'The backend response did not contain a text field.',
        response.status,
      )
    }

    return result
  }

  async getUsage(): Promise<UsageResponse> {
    const response = await fetch(`${this.baseUrl}/api/usage`, {
      headers: {
        Authorization: `Bearer ${this.token}`,
      },
    })

    if (!response.ok) {
      throw new BackendServiceError(
        `The backend returned HTTP ${response.status}.`,
        response.status,
      )
    }

    let result: unknown
    try {
      result = await response.json()
    } catch {
      throw new BackendServiceError(
        'The backend returned invalid JSON.',
        response.status,
      )
    }

    if (!isUsageResponse(result)) {
      throw new BackendServiceError(
        'The backend response did not contain valid usage data.',
        response.status,
      )
    }
    return result
  }
}
