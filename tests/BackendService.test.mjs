import assert from 'node:assert/strict'
import { afterEach, test } from 'node:test'
import { BackendService, BackendServiceError } from '../src/services/BackendService.ts'

const originalFetch = globalThis.fetch

afterEach(() => {
  globalThis.fetch = originalFetch
})

function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), { status })
}

test('login, protected requests and logout use the session cookie and CSRF token', async () => {
  const calls = []
  globalThis.fetch = async (url, options) => {
    calls.push({ url, options })
    if (url.endsWith('/login')) {
      return jsonResponse({ username: 'alice', is_admin: false, csrf_token: 'csrf-value' })
    }
    if (url.endsWith('/responses')) {
      return jsonResponse({ text: 'answer', workflow: [] })
    }
    if (url.endsWith('/usage')) {
      return jsonResponse({ usage: [], errors: [] })
    }
    return new Response(null, { status: 204 })
  }
  const service = new BackendService('')

  assert.deepEqual(await service.login('alice', 'password'), { username: 'alice', is_admin: false })
  await service.createResponse([{ role: 'user', content: 'hello' }])
  await service.getUsage()
  await service.logout()

  assert.deepEqual(JSON.parse(calls[0].options.body), { username: 'alice', password: 'password' })
  assert.equal(calls[0].options.credentials, 'include')
  for (const call of calls.slice(1)) {
    assert.equal(call.options.credentials, 'include')
    assert.equal(call.options.headers.has('Authorization'), false)
  }
  assert.equal(calls[1].options.headers.get('X-CSRF-Token'), 'csrf-value')
  assert.equal(calls[2].options.headers.has('X-CSRF-Token'), false)
  assert.equal(calls[3].options.headers.get('X-CSRF-Token'), 'csrf-value')
  await assert.rejects(service.getUsage(), (error) => error.status === 401)
})

test('session restoration distinguishes no session from backend errors and invalid data', async () => {
  const service = new BackendService('')
  globalThis.fetch = async (_url, options) => {
    assert.equal(options.credentials, 'include')
    return jsonResponse({ username: 'alice', is_admin: true, csrf_token: 'restored' })
  }
  assert.deepEqual(await service.getSession(), { username: 'alice', is_admin: true })
  globalThis.fetch = async () => new Response(null, { status: 401 })
  assert.equal(await service.getSession(), null)
  globalThis.fetch = async () => new Response(null, { status: 403 })
  await assert.rejects(service.getSession(), (error) => error instanceof BackendServiceError && error.status === 403)
  globalThis.fetch = async () => jsonResponse({ username: 'alice', is_admin: true, csrf_token: '' })
  await assert.rejects(service.getSession(), /valid session data/)
  globalThis.fetch = async () => jsonResponse({ username: 'alice', csrf_token: 'missing-admin' })
  await assert.rejects(service.getSession(), /valid session data/)
})

test('a protected 401 expires the session; a 403 does not', async () => {
  let expired = 0
  let status = 403
  globalThis.fetch = async (url) => url.endsWith('/login')
    ? jsonResponse({ username: 'alice', is_admin: false, csrf_token: 'token' })
    : new Response(null, { status })
  const service = new BackendService('')
  const unsubscribe = service.subscribeToSessionExpired(() => { expired += 1 })
  await service.login('alice', 'password')
  await assert.rejects(service.getTools(), (error) => error.status === 403)
  assert.equal(expired, 0)
  status = 401
  await assert.rejects(service.getTools(), (error) => error.status === 401)
  assert.equal(expired, 1)
  await assert.rejects(service.getTools(), (error) => error.status === 401)
  assert.equal(expired, 1)
  await service.login('alice', 'password')
  unsubscribe()
  await assert.rejects(service.getTools(), (error) => error.status === 401)
  assert.equal(expired, 1)
})

test('a rejected logout leaves the session available for retry', async () => {
  let logoutStatus = 403
  globalThis.fetch = async (url) => {
    if (url.endsWith('/login')) {
      return jsonResponse({ username: 'alice', is_admin: false, csrf_token: 'token' })
    }
    return new Response(null, { status: logoutStatus })
  }
  const service = new BackendService('')
  await service.login('alice', 'password')
  await assert.rejects(service.logout(), (error) => error.status === 403)
  logoutStatus = 204
  await service.logout()
})

test('an old unauthorized response cannot expire a newer login', async () => {
  let expired = 0
  let finishRequest
  globalThis.fetch = async (url) => {
    if (url.endsWith('/login')) {
      return jsonResponse({ username: 'alice', is_admin: false, csrf_token: 'token' })
    }
    return new Promise((resolve) => { finishRequest = resolve })
  }
  const service = new BackendService('')
  service.subscribeToSessionExpired(() => { expired += 1 })
  await service.login('alice', 'password')
  const request = service.getTools()
  await service.login('alice', 'password')
  finishRequest(new Response(null, { status: 401 }))
  await assert.rejects(request, (error) => error.status === 401)
  assert.equal(expired, 0)
})

test('a rejected login does not notify listeners that an existing session expired', async () => {
  let expired = 0
  globalThis.fetch = async () => new Response(null, { status: 401 })
  const service = new BackendService('')
  service.subscribeToSessionExpired(() => { expired += 1 })

  await assert.rejects(service.login('alice', 'wrong-password'), (error) => error.status === 401)
  assert.equal(expired, 0)
})
