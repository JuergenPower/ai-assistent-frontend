import type {
  AuthenticatedUser,
  BackendClient,
  CreateUserRequest,
  ManagedUser,
  ResponsesResult,
  ToolsResponse,
  UsageResponse,
} from './BackendService'
import { BackendServiceError } from './BackendService'

const MOCK_RESPONSE =
  'This is a mock response. The frontend is not connected to the LLM yet.'

const MOCK_USAGE: UsageResponse = {
  usage: [
    {
      provider: 'OpenAI',
      scope: 'API usage',
      current_usage: 42,
      limit: 100,
      unit: 'USD',
      billing_period: {
        type: 'calendar_month',
        label: 'December 2026',
        start: '2026-12-01T00:00:00Z',
        end: '2027-01-01T00:00:00Z',
      },
      retrieved_at: '2026-12-09T08:38:53Z',
    },
    {
      provider: 'Tavily',
      scope: 'Search credits',
      current_usage: 125,
      limit: 1000,
      unit: 'credits',
      billing_period: {
        type: 'provider_billing_cycle',
        label: 'Current billing cycle',
        start: null,
        end: null,
      },
      retrieved_at: '2026-12-09T08:38:53Z',
    },
  ],
  errors: [],
}

export class BackendServiceMock implements BackendClient {
  private readonly users: ManagedUser[] = []
  private nextUserId = 1

  subscribeToSessionExpired(): () => void {
    return () => {}
  }

  async login(username: string, _password: string): Promise<AuthenticatedUser> {
    sessionStorage.setItem('applied-ai-lab:mock-username', username)
    return this.ensureUser(username)
  }

  async getSession(): Promise<AuthenticatedUser | null> {
    const username = sessionStorage.getItem('applied-ai-lab:mock-username')
    return username === null ? null : this.ensureUser(username)
  }

  async logout(): Promise<void> {
    sessionStorage.removeItem('applied-ai-lab:mock-username')
  }

  async listUsers(): Promise<ManagedUser[]> {
    return [...this.users]
  }

  async createUser(request: CreateUserRequest): Promise<ManagedUser> {
    const username = request.username.trim()
    if (this.users.some((user) => user.username.toLowerCase() === username.toLowerCase())) {
      throw new BackendServiceError('A user with this username already exists.', 409)
    }

    const user: ManagedUser = {
      id: this.nextUserId++,
      username,
      is_active: true,
      is_admin: request.is_admin,
      created_at: new Date().toISOString(),
    }
    this.users.push(user)
    return user
  }

  async deleteUser(userId: number): Promise<void> {
    const index = this.users.findIndex((user) => user.id === userId)
    if (index === -1) {
      throw new BackendServiceError('User not found.', 404)
    }
    if (this.users[index].username === sessionStorage.getItem('applied-ai-lab:mock-username')) {
      throw new BackendServiceError('Administrators cannot delete their own account.', 403)
    }
    this.users.splice(index, 1)
  }

  async createResponse(): Promise<ResponsesResult> {
    return {
      text: MOCK_RESPONSE,
      workflow: [
        {
          node: 'START',
          message: 'Workflow Entry Point',
          status: 'ok',
        },
        {
          node: 'assistant',
          message: 'Mock assistant produced the answer',
          status: 'ok',
        },
        {
          node: 'END',
          message: 'Workflow exit point',
          status: 'ok',
        },
      ],
    }
  }

  async getUsage(): Promise<UsageResponse> {
    return MOCK_USAGE
  }

  async getTools(): Promise<ToolsResponse> {
    return { tools: [] }
  }

  private ensureUser(username: string): ManagedUser {
    const existingUser = this.users.find((user) => user.username === username)
    if (existingUser !== undefined) {
      return existingUser
    }

    const user: ManagedUser = {
      id: this.nextUserId++,
      username,
      is_active: true,
      is_admin: username === 'admin',
      created_at: new Date().toISOString(),
    }
    this.users.push(user)
    return user
  }
}
