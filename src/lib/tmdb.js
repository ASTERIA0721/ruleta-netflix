import {
  NETFLIX_PROVIDER_ID,
  TMDB_LANGUAGE,
  IMAGE_BASE,
} from './constants.js'

const API_BASE = '/api/tmdb'

/** Petición GET al proxy de TMDB. Lanza Error con mensaje legible si falla. */
async function tmdbGet(path, params = {}) {
  const url = new URL(API_BASE, window.location.origin)
  url.searchParams.set('path', path)
  url.searchParams.set('language', TMDB_LANGUAGE)
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === '') continue
    url.searchParams.set(key, String(value))
  }

  let res
  try {
    res = await fetch(url)
  } catch {
    throw new Error('Sin conexión con el servidor. Revisa tu internet e inténtalo de nuevo.')
  }

  if (!res.ok) {
    let message = `Error ${res.status} al consultar TMDB.`
    try {
      const data = await res.json()
      message = data.error || data.status_message || message
    } catch {
      /* respuesta sin JSON */
    }
    throw new Error(message)
  }
  return res.json()
}

/**
 * Construye los parámetros de `discover/movie` a partir de los filtros de la UI.
 * Función pura -> testeable sin red.
 */
export function buildDiscoverParams(filters = {}, page = 1) {
  const params = {
    page,
    include_adult: false,
    include_video: false,
    with_watch_providers: NETFLIX_PROVIDER_ID,
    with_watch_monetization_types: 'flatrate',
    watch_region: filters.region || 'CO',
    'vote_count.gte': 50,
    sort_by: 'popularity.desc',
  }

  if (Array.isArray(filters.genres) && filters.genres.length) {
    // "|" = OR -> películas que sean de CUALQUIERA de los géneros elegidos.
    params.with_genres = filters.genres.join('|')
  }
  if (filters.yearFrom) params['primary_release_date.gte'] = `${filters.yearFrom}-01-01`
  if (filters.yearTo) params['primary_release_date.lte'] = `${filters.yearTo}-12-31`
  if (filters.minRating) params['vote_average.gte'] = filters.minRating
  if (filters.language) params.with_original_language = filters.language
  if (filters.runtimeMin) params['with_runtime.gte'] = filters.runtimeMin
  if (filters.runtimeMax) params['with_runtime.lte'] = filters.runtimeMax

  return params
}

export function getGenres() {
  return tmdbGet('genre/movie/list').then((data) => data.genres ?? [])
}

export function discoverMovies(filters, page = 1) {
  return tmdbGet('discover/movie', buildDiscoverParams(filters, page))
}

export function getMovieDetails(id) {
  return tmdbGet(`movie/${id}`, { append_to_response: 'watch/providers,credits' })
}

/** URL de imagen de TMDB (o null). `size` p.ej. 'w500', 'w780', 'original'. */
export function imageUrl(path, size = 'w500') {
  return path ? `${IMAGE_BASE}/${size}${path}` : null
}
