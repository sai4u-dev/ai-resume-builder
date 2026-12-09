import { describe, it, expect, beforeEach, vi } from 'vitest'
import { api, clearToken, getToken, setToken } from './api'

describe('api client', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.restoreAllMocks()
  })

  it('stores and clears auth token', () => {
    expect(getToken()).toBeNull()
    setToken('abc123')
    expect(getToken()).toBe('abc123')
    clearToken()
    expect(getToken()).toBeNull()
  })

  it('sends JSON requests and returns data payload', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      headers: new Headers({ 'content-type': 'application/json' }),
      json: async () => ({ data: { result: 'Improved text' } }),
    })
    vi.stubGlobal('fetch', fetchMock)

    const result = await api.enhance({ text: 'hello', action: 'improve' })

    expect(result).toEqual({ result: 'Improved text' })
    expect(fetchMock).toHaveBeenCalledOnce()
    const [url, options] = fetchMock.mock.calls[0]
    expect(url).toBe('/api/enhance')
    expect(options.method).toBe('POST')
    expect(options.headers['Content-Type']).toBe('application/json')
  })

  it('throws a friendly error on failed requests', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: false,
        status: 500,
        headers: new Headers({ 'content-type': 'application/json' }),
        json: async () => ({ error: 'Server unavailable' }),
      }),
    )

    await expect(api.enhance({ text: 'hello' })).rejects.toMatchObject({
      message: 'Server unavailable',
      status: 500,
    })
  })
})
