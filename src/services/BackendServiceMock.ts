import type {
  AuthenticatedUser,
  BackendClient,
  ResponsesResult,
  ToolsResponse,
  UsageResponse,
} from './BackendService'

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
  subscribeToSessionExpired(): () => void {
    return () => {}
  }

  async login(username: string, _password: string): Promise<AuthenticatedUser> {
    sessionStorage.setItem('applied-ai-lab:mock-username', username)
    return this.createUser(username)
  }

  async getSession(): Promise<AuthenticatedUser | null> {
    const username = sessionStorage.getItem('applied-ai-lab:mock-username')
    return username === null ? null : this.createUser(username)
  }

  async logout(): Promise<void> {
    sessionStorage.removeItem('applied-ai-lab:mock-username')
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

  private createUser(username: string): AuthenticatedUser {
    return { username, is_admin: username === 'admin' }
  }
}
