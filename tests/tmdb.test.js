import { describe, it, expect } from 'vitest'
import { buildDiscoverParams } from '../src/lib/tmdb.js'
import { NETFLIX_PROVIDER_ID } from '../src/lib/constants.js'

describe('buildDiscoverParams', () => {
  it('siempre restringe a Netflix (flatrate) y filtra ruido por vote_count', () => {
    const p = buildDiscoverParams({}, 1)
    expect(p.with_watch_providers).toBe(NETFLIX_PROVIDER_ID)
    expect(p.with_watch_monetization_types).toBe('flatrate')
    expect(p['vote_count.gte']).toBe(50)
    expect(p.include_adult).toBe(false)
  })

  it('usa CO como región por defecto y respeta la región elegida', () => {
    expect(buildDiscoverParams({}).watch_region).toBe('CO')
    expect(buildDiscoverParams({ region: 'MX' }).watch_region).toBe('MX')
  })

  it('pasa la página recibida', () => {
    expect(buildDiscoverParams({}, 7).page).toBe(7)
  })

  it('une los géneros seleccionados con "|" (OR) y los omite si no hay', () => {
    expect(buildDiscoverParams({ genres: [28, 35] }).with_genres).toBe('28|35')
    expect(buildDiscoverParams({ genres: [] })).not.toHaveProperty('with_genres')
  })

  it('convierte el rango de años en fechas gte/lte', () => {
    const p = buildDiscoverParams({ yearFrom: 2010, yearTo: 2020 })
    expect(p['primary_release_date.gte']).toBe('2010-01-01')
    expect(p['primary_release_date.lte']).toBe('2020-12-31')
  })

  it('aplica calificación mínima, idioma y duración solo cuando vienen', () => {
    const p = buildDiscoverParams({
      minRating: 7,
      language: 'ko',
      runtimeMin: 60,
      runtimeMax: 150,
    })
    expect(p['vote_average.gte']).toBe(7)
    expect(p.with_original_language).toBe('ko')
    expect(p['with_runtime.gte']).toBe(60)
    expect(p['with_runtime.lte']).toBe(150)

    const empty = buildDiscoverParams({})
    expect(empty).not.toHaveProperty('vote_average.gte')
    expect(empty).not.toHaveProperty('with_original_language')
    expect(empty).not.toHaveProperty('with_runtime.gte')
  })
})
