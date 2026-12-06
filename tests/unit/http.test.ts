import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  ApiError,
  configureCredentials,
  query,
  request,
  safeLink,
} from '../../src/shared/infrastructure/http'
afterEach(() => vi.unstubAllGlobals())
describe('API transport', () => {
  it('only accepts safe links and encodes filters', () => {
    expect(safeLink('javascript:alert(1)')).toBeUndefined()
    expect(safeLink('https://user:secret@example.com')).toBeUndefined()
    expect(safeLink('https://example.com')).toBe('https://example.com/')
    expect(query({ q: 'música & historias', category: '', offset: 0 })).toBe(
      '?q=m%C3%BAsica+%26+historias&offset=0',
    )
  })
  it('renews once and retries with the new token', async () => {
    let token = 'old'
    const renew = vi.fn(async () => {
      token = 'new'
      return true
    })
    configureCredentials({ token: () => token, revision: () => 1, refresh: renew, clear: vi.fn() })
    const fetcher = vi
      .fn()
      .mockResolvedValueOnce(new Response('{}', { status: 401 }))
      .mockResolvedValueOnce(new Response('{"ok":true}'))
    vi.stubGlobal('fetch', fetcher)
    expect(await request('/articles/mine')).toEqual({ ok: true })
    expect(renew).toHaveBeenCalledTimes(1)
    expect(fetcher.mock.calls[1]?.[1].headers.Authorization).toBe('Bearer new')
  })
  it('does not renew or clear a newer account when an old request returns 401', async () => {
    let revision = 1
    const renew = vi.fn(),
      clear = vi.fn()
    configureCredentials({ token: () => 'old', revision: () => revision, refresh: renew, clear })
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        revision = 2
        return new Response('{}', { status: 401 })
      }),
    )
    await expect(request('/articles/mine')).rejects.toBeInstanceOf(ApiError)
    expect(renew).not.toHaveBeenCalled()
    expect(clear).not.toHaveBeenCalled()
  })
  it('never adds bearer credentials to login or calls another origin through a path', async () => {
    configureCredentials({
      token: () => 'secret',
      revision: () => 1,
      refresh: vi.fn(),
      clear: vi.fn(),
    })
    const fetcher = vi.fn(
      async (_input: RequestInfo | URL, _options?: RequestInit) => new Response('{}'),
    )
    vi.stubGlobal('fetch', fetcher)
    await request('/auth/login', {
      authenticated: false,
      method: 'POST',
      body: { email: 'test@example.com', password: 'test-only' },
    })
    expect(fetcher.mock.calls[0]?.[1]?.headers).not.toHaveProperty('Authorization')
    await expect(request('//other.example.com')).rejects.toBeInstanceOf(ApiError)
  })
})
