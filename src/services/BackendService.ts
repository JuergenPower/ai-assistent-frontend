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

export type AgentToolInfo = {
  name: string
  description: string
  input_schema: Record<string, unknown>
}

export type ToolsResponse = {
  tools: AgentToolInfo[]
}

export type AuthenticatedUser = {
  username: string
  is_admin: boolean
}

export type ManagedUser = AuthenticatedUser & {
  id: number
  is_active: boolean
  created_at: string
}

export type CreateUserRequest = {
  username: string
  password: string
  is_admin: boolean
}

export interface BackendClient {
  subscribeToSessionExpired(listener: () => void): () => void
  login(username: string, password: string): Promise<AuthenticatedUser>
  getSession(): Promise<AuthenticatedUser | null>
  logout(): Promise<void>
  listUsers(): Promise<ManagedUser[]>
  createUser(user: CreateUserRequest): Promise<ManagedUser>
  deleteUser(userId: number): Promise<void>
  createResponse(messages: ResponseMessage[]): Promise<ResponsesResult>
  getUsage(): Promise<UsageResponse>
  getTools(): Promise<ToolsResponse>
}

type Session = AuthenticatedUser & {
  csrf_token: string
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

function isSession(value: unknown): value is Session {
  return (
    typeof value === 'object' &&
    value !== null &&
    'username' in value &&
    typeof value.username === 'string' &&
    value.username.length > 0 &&
    'is_admin' in value &&
    typeof value.is_admin === 'boolean' &&
    'csrf_token' in value &&
    typeof value.csrf_token === 'string' &&
    value.csrf_token.length > 0
  )
}

function isManagedUser(value: unknown): value is ManagedUser {
  return (
    isRecord(value) &&
    typeof value.id === 'number' &&
    Number.isSafeInteger(value.id) &&
    value.id > 0 &&
    typeof value.username === 'string' &&
    value.username.length > 0 &&
    typeof value.is_active === 'boolean' &&
    typeof value.is_admin === 'boolean' &&
    typeof value.created_at === 'string' &&
    Number.isFinite(Date.parse(value.created_at))
  )
}

function isManagedUserList(value: unknown): value is ManagedUser[] {
  return Array.isArray(value) && value.every(isManagedUser)
}

function getErrorDetail(value: unknown): string | null {
  if (!isRecord(value) || !('detail' in value)) {
    return null
  }
  if (typeof value.detail === 'string') {
    return value.detail
  }
  if (Array.isArray(value.detail)) {
    const messages = value.detail.flatMap((item) =>
      isRecord(item) && typeof item.msg === 'string' ? [item.msg] : [],
    )
    return messages.length > 0 ? messages.join(' ') : null
  }
  return null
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

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isAgentToolInfo(value: unknown): value is AgentToolInfo {
  return (
    isRecord(value) &&
    typeof value.name === 'string' &&
    typeof value.description === 'string' &&
    isRecord(value.input_schema)
  )
}

function isToolsResponse(value: unknown): value is ToolsResponse {
  return isRecord(value) && Array.isArray(value.tools) && value.tools.every(isAgentToolInfo)
}

export class BackendService implements BackendClient {
  private readonly baseUrl: string
  private session: Session | null = null
  private sessionVersion = 0
  private readonly sessionExpiredListeners = new Set<() => void>()

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl
  }

  subscribeToSessionExpired(listener: () => void): () => void {
    this.sessionExpiredListeners.add(listener)
    return () => {
      this.sessionExpiredListeners.delete(listener)
    }
  }

  private setSession(session: Session | null): void {
    this.session = session
    this.sessionVersion += 1
  }

  async login(username: string, password: string): Promise<AuthenticatedUser> {
    const response = await fetch(`${this.baseUrl}/api/auth/login`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    })
    const session = await this.parseJsonResponse(
      response,
      isSession,
      'The backend response did not contain valid session data.',
    )
    this.setSession(session)
    return { username: session.username, is_admin: session.is_admin }
  }

  async getSession(): Promise<AuthenticatedUser | null> {
    const version = this.sessionVersion
    const response = await fetch(`${this.baseUrl}/api/auth/me`, {
      credentials: 'include',
    })

    if (response.status === 401) {
      if (version === this.sessionVersion) {
        this.setSession(null)
      }
      return null
    }

    const session = await this.parseJsonResponse(
      response,
      isSession,
      'The backend response did not contain valid session data.',
    )
    if (version === this.sessionVersion) {
      this.setSession(session)
    }
    return { username: session.username, is_admin: session.is_admin }
  }

  async logout(): Promise<void> {
    const version = this.sessionVersion
    const response = await this.authenticatedFetch('/api/auth/logout', {
      method: 'POST',
    })
    if (response.status !== 401 && !response.ok) {
      throw new BackendServiceError(
        `The backend returned HTTP ${response.status}.`,
        response.status,
      )
    }
    if (version === this.sessionVersion) {
      this.setSession(null)
    }
  }

  async listUsers(): Promise<ManagedUser[]> {
    const response = await this.authenticatedFetch('/api/users')
    return this.parseJsonResponse(
      response,
      isManagedUserList,
      'The backend response did not contain a valid user list.',
    )
  }

  async createUser(user: CreateUserRequest): Promise<ManagedUser> {
    const response = await this.authenticatedFetch('/api/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(user),
    })
    return this.parseJsonResponse(
      response,
      isManagedUser,
      'The backend response did not contain valid user data.',
    )
  }

  async deleteUser(userId: number): Promise<void> {
    const response = await this.authenticatedFetch(`/api/users/${userId}`, {
      method: 'DELETE',
    })
    if (!response.ok) {
      throw await this.createResponseError(response)
    }
  }

  async createResponse(messages: ResponseMessage[]): Promise<ResponsesResult> {
    const requestBody: ResponsesRequest = { messages }
    const response = await this.authenticatedFetch('/api/responses', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestBody),
    })

    return this.parseJsonResponse(
      response,
      isResponsesResult,
      'The backend response did not contain a text field.',
    )
  }

  async getUsage(): Promise<UsageResponse> {
    const response = await this.authenticatedFetch('/api/usage')

    return this.parseJsonResponse(
      response,
      isUsageResponse,
      'The backend response did not contain valid usage data.',
    )
  }

  async getTools(): Promise<ToolsResponse> {
    const response = await this.authenticatedFetch('/api/tools')

    return this.parseJsonResponse(
      response,
      isToolsResponse,
      'The backend response did not contain valid tool data.',
    )
  }

  private async authenticatedFetch(
    path: string,
    options: RequestInit = {},
  ): Promise<Response> {
    if (this.session === null) {
      throw new BackendServiceError('Your session has expired. Please sign in again.', 401)
    }

    const version = this.sessionVersion
    const headers = new Headers(options.headers)
    if (options.method && options.method !== 'GET' && options.method !== 'HEAD') {
      headers.set('X-CSRF-Token', this.session.csrf_token)
    }
    const response = await fetch(`${this.baseUrl}${path}`, {
      ...options,
      headers,
      credentials: 'include',
    })
    if (response.status === 401 && version === this.sessionVersion) {
      this.setSession(null)
      this.sessionExpiredListeners.forEach((listener) => listener())
    }
    return response
  }

  private async parseJsonResponse<T>(
    response: Response,
    isValid: (value: unknown) => value is T,
    invalidResponseMessage: string,
  ): Promise<T> {
    if (!response.ok) {
      throw await this.createResponseError(response)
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

    if (!isValid(result)) {
      throw new BackendServiceError(
        invalidResponseMessage,
        response.status,
      )
    }

    return result
  }

  private async createResponseError(response: Response): Promise<BackendServiceError> {
    let message = `The backend returned HTTP ${response.status}.`
    try {
      const body: unknown = await response.json()
      const detail = getErrorDetail(body)
      if (detail !== null) {
        message = detail
      }
    } catch {
      // Keep the HTTP status message when the error body is empty or invalid.
    }
    return new BackendServiceError(message, response.status)
  }
}
