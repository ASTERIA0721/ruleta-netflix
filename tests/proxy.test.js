import { describe, it, expect, vi, afterEach } from 'vitest'
import { proxyTmdb } from '../server/tmdbProxy.js'

const KEY = 'test-key'

afterEach(() => {
  vi.unstubAllGlobals()
})

function stubFetch(impl) {
  const spy = vi.fn(impl)
  vi.stubGlobal('fetch', spy)
  return spy
}

describe('proxyTmdb', () => {
  it('devuelve 500 si no hay API key', async () => {
    const r = await proxyTmdb('genre/movie/list', new URLSearchParams(), undefined)
    expect(r.status).toBe(500)
    expect(JSON.parse(r.body).error).toMatch(/TMDB_API_KEY/)
  })

  it('devuelve 400 si la ruta no está en la allowlist', async () => {
    const r = await proxyTmdb('account/123/favorite', new URLSearchParams(), KEY)
    expect(r.status).toBe(400)
  })

  it('devuelve 400 si falta la ruta', async () => {
    const r = await proxyTmdb(null, new URLSearchParams(), KEY)
    expect(r.status).toBe(400)
  })

  it('reenvía a TMDB con api_key y sin el parámetro `path`', async () => {
    const fetchSpy = stubFetch(async () => ({
      status: 200,
      text: async () => '{"genres":[]}',
      headers: new Map([['content-type', 'application/json']]),
    }))

    const params = new URLSearchParams({ path: 'genre/movie/list', language: 'es-ES' })
    const r = await proxyTmdb('genre/movie/list', params, KEY)

    expect(r.status).toBe(200)
    expect(r.body).toBe('{"genres":[]}')

    const calledUrl = new URL(fetchSpy.mock.calls[0][0])
    expect(calledUrl.origin + calledUrl.pathname).toBe(
      'https://api.themoviedb.org/3/genre/movie/list',
    )
    expect(calledUrl.searchParams.get('api_key')).toBe(KEY)
    expect(calledUrl.searchParams.get('language')).toBe('es-ES')
    expect(calledUrl.searchParams.has('path')).toBe(false)
  })

  it('permite /movie/<id>', async () => {
    stubFetch(async () => ({
      status: 200,
      text: async () => '{}',
      headers: new Map(),
    }))
    const r = await proxyTmdb('movie/603', new URLSearchParams(), KEY)
    expect(r.status).toBe(200)
  })

  it('propaga el status de error de TMDB', async () => {
    stubFetch(async () => ({
      status: 401,
      text: async () => '{"status_message":"Invalid API key"}',
      headers: new Map(),
    }))
    const r = await proxyTmdb('discover/movie', new URLSearchParams(), KEY)
    expect(r.status).toBe(401)
  })

  it('devuelve 502 si fetch lanza', async () => {
    stubFetch(async () => {
      throw new Error('network down')
    })
    const r = await proxyTmdb('discover/movie', new URLSearchParams(), KEY)
    expect(r.status).toBe(502)
  })
})
